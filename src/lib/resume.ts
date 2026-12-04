import 'server-only';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import sharp from 'sharp';
import type {ContentLocale, Portfolio} from '@/data/portfolio-schema';

type Document = PDFKit.PDFDocument;
type Project = Portfolio['projects'][number];

const ink = '#171533';
const navy = '#191353';
const accent = '#3023a0';
const lilac = '#e5dbff';
const orange = '#ff9d65';
const muted = '#45435e';
const rule = '#ded8ef';
const margin = 46;
const pageWidth = 595.28;
const width = pageWidth-margin*2;

const translate = (locale: ContentLocale) => (es: string, en: string) => locale === 'es' ? es : en;
const displayName = (profile: Portfolio['profile']) => profile.legalName || profile.name;
const shortUrl = (url: string) => url.replace(/^https:\/\/(?:www\.)?/,'').replace(/\/$/,'');
const repositoryUrl = (profile: Portfolio['profile'], project: Project) =>
  profile.github.replace(/\/$/,'')+'/'+project.repo;
const qrCode = (url: string) => QRCode.toBuffer(url,{margin:1,width:320,errorCorrectionLevel:'M'});

async function readPublicImage(path: string, allowed: RegExp) {
  if (!allowed.test(path)) return undefined;
  return readFile(join(process.cwd(), 'public', path.slice(1)));
}

async function preparePortrait(path: string, draft?: File) {
  try {
    const source = draft
      ? Buffer.from(await draft.arrayBuffer())
      : await readPublicImage(path, /^\/(?:profile\.webp|uploads\/[a-z\d_-]+\.(?:webp|jpe?g|png))$/i);
    if (!source) return null;
    const image = sharp(source, {limitInputPixels:32_000_000});
    const {format} = await image.metadata();
    if (format !== 'jpeg' && format !== 'png' && format !== 'webp') return null;

    return await image.rotate().resize(360,360,{fit:'cover',position:'attention'})
      .flatten({background:'#f7f2ff'}).jpeg({quality:88}).toBuffer();
  } catch {
    return null;
  }
}

async function prepareScreenshot(path?: string) {
  try {
    const source = path && await readPublicImage(path, /^\/projects\/[a-z\d_-]+\.(?:webp|jpe?g|png)$/i);
    if (!source) return null;
    const {data, info} = await sharp(source, {limitInputPixels:40_000_000}).rotate()
      .resize({width:1400, withoutEnlargement:true}).flatten({background:'#ffffff'})
      .jpeg({quality:85}).toBuffer({resolveWithObject:true});
    return {data, ratio:info.height/info.width};
  } catch {
    return null;
  }
}

function drawPortrait(doc: Document, x: number, y: number, portrait: Buffer | null) {
  const radius = 49;
  doc.save().circle(x,y,radius).clip();
  if (portrait) {
    doc.image(portrait,x-radius,y-radius,{width:radius*2,height:radius*2});
  } else {
    doc.rect(x-radius,y-radius,radius*2,radius*2).fill('#e7ddff');
    doc.circle(x,y-13,16).fill('#6252b0');
    doc.ellipse(x,y+42,35,24).fill('#6252b0');
  }
  doc.restore();
  doc.lineWidth(1).circle(x,y,radius+5).stroke('#bdb0eb');
  doc.circle(x+43,y-32,6).fill(orange);
}

function createDocument(title: string, author: string) {
  const doc = new PDFDocument({
    size:'A4',
    margins:{top:42,bottom:36,left:margin,right:margin},
    info:{Title:title,Author:author},
  });
  const chunks: Buffer[] = [];
  const data = new Promise<Buffer>((resolve,reject) => {
    doc.on('data',chunk => chunks.push(chunk));
    doc.on('end',() => resolve(Buffer.concat(chunks)));
    doc.on('error',reject);
  });
  return {doc, data};
}

function ensureSpace(doc: Document, height: number) {
  if (doc.y+height > doc.page.height-doc.page.margins.bottom) doc.addPage();
}

function heading(doc: Document, label: string) {
  ensureSpace(doc,57);
  const y = doc.y+13;
  doc.lineWidth(.7).moveTo(margin,y).lineTo(margin+width,y).stroke(rule);
  doc.rect(margin,y-1,20,2).fill(accent);
  doc.font('Helvetica-Bold').fontSize(13.5).fillColor(accent)
    .text(label,margin,y+9).moveDown(.34);
}

function paragraph(doc: Document, value: string) {
  doc.font('Helvetica').fontSize(11).fillColor(ink).text(value,{lineGap:3});
}

async function drawResume(doc: Document, {profile, projects}: Portfolio, locale: ContentLocale, portrait: Buffer | null) {
  const t = translate(locale);
  const name = displayName(profile);
  const qrSize = profile.website ? 62 : 0;
  const headerWidth = width-(qrSize ? 215 : 135);
  const nameSize = name.length > 36 ? 27 : 35;
  const contactLines = [
    ...(profile.location ? [{label:profile.location}] : []),
    ...(profile.phone ? [{label:profile.phone}] : []),
    {label:profile.email, href:'mailto:'+profile.email},
    ...[profile.website, profile.linkedin, profile.github]
      .filter((url): url is string => !!url).map(url => ({label:shortUrl(url), href:url})),
  ];
  const nameHeight = doc.font('Helvetica-Bold').fontSize(nameSize)
    .heightOfString(name,{width:headerWidth});
  const roleHeight = doc.font('Helvetica').fontSize(14)
    .heightOfString(profile.role[locale],{width:headerWidth});
  const contactHeight = contactLines.reduce((height,line) =>
    height+doc.fontSize(9.5).heightOfString(line.label,{width:headerWidth})+3,0);
  const headerHeight = Math.max(154, 32+nameHeight+roleHeight+contactHeight+32);

  doc.rect(0,0,doc.page.width,headerHeight).fill(navy);
  doc.rect(margin,28,26,3).fill(orange);
  doc.font('Helvetica-Bold').fontSize(nameSize).fillColor('#ffffff')
    .text(name,margin,41,{width:headerWidth});
  doc.font('Helvetica').fontSize(14).fillColor(lilac)
    .text(profile.role[locale],{width:headerWidth}).moveDown(.4);
  for (const line of contactLines) {
    doc.fontSize(9.5).text(line.label,{width:headerWidth,link:'href' in line ? line.href : undefined,lineGap:3});
  }
  const portraitX = doc.page.width-margin-51;
  drawPortrait(doc, portraitX, headerHeight/2, portrait);
  if (profile.website) {
    const x = portraitX-54-18-qrSize;
    const y = headerHeight/2-qrSize/2-7;
    doc.roundedRect(x-4,y-4,qrSize+8,qrSize+8,4).fill('#ffffff');
    doc.image(await qrCode(profile.website),x,y,{width:qrSize,link:profile.website});
    doc.font('Helvetica').fontSize(7.5).fillColor(lilac)
      .text(t('Portafolio','Portfolio'),x-10,y+qrSize+8,{width:qrSize+20,align:'center'});
  }
  doc.x = margin;
  doc.y = headerHeight+6;

  heading(doc,t('Perfil y formación','Profile and Education'));
  doc.font('Helvetica-Bold').fontSize(11).fillColor(ink).text(profile.education[locale]).moveDown(.22);
  paragraph(doc,profile.bio[locale]);
  for (const [label, value] of [
    [t('Idiomas: ','Languages: '), profile.languages?.[locale]],
    [t('Modalidad: ','Work arrangement: '), profile.availability?.[locale]],
  ]) {
    if (!value) continue;
    doc.moveDown(.2).font('Helvetica-Bold').fontSize(10.5).fillColor(ink).text(label!,{continued:true});
    doc.font('Helvetica').text(value);
  }

  if (profile.experience?.length) {
    heading(doc,t('Experiencia profesional','Professional Experience'));
    for (const entry of profile.experience) {
      ensureSpace(doc,58);
      doc.font('Helvetica-Bold').fontSize(11).fillColor(ink).text(entry.title[locale]+' · '+entry.organization);
      doc.font('Helvetica').fontSize(9.5).fillColor(muted).text(entry.period).moveDown(.2);
      paragraph(doc,entry.description[locale]);
      doc.moveDown(.5);
    }
  }

  const resumeProjects = projects.filter(project => project.inResume !== false);
  if (resumeProjects.length) {
    heading(doc,t('Proyectos seleccionados','Selected Projects'));
    for (const project of resumeProjects) {
      ensureSpace(doc,56);
      const lineTop = doc.y;
      doc.font('Helvetica-Bold').fontSize(12).fillColor(ink)
        .text(project.title,margin,lineTop,{width:width-120});
      const titleBottom = doc.y;
      if (project.demo) {
        doc.font('Helvetica').fontSize(9).fillColor(accent)
          .text('Demo',margin+width-110,lineTop+2,{width:30,align:'right',link:project.demo});
      }
      doc.font('Helvetica').fontSize(9).fillColor(accent)
        .text(t('Repositorio','Repository'),margin+width-74,lineTop+2,{
          width:74,align:'right',link:repositoryUrl(profile,project),
        });
      doc.x = margin;
      doc.y = Math.max(doc.y,titleBottom)+1;
      if (project.tags.length) {
        doc.fontSize(9.3).fillColor(muted).text(project.tags.join('  /  ')).moveDown(.2);
      }
      doc.fontSize(10.65).fillColor(ink);
      if (project.features[locale].length) {
        doc.list(project.features[locale],{bulletRadius:1.55,textIndent:10,lineGap:3});
      } else {
        paragraph(doc,project.description[locale]);
      }
      doc.moveDown(.68);
    }
  }

  if (profile.certifications.length) {
    heading(doc,t('Cursos y certificaciones','Courses and Certifications'));
    for (const entry of profile.certifications) {
      ensureSpace(doc,30);
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor(ink).text(entry.name,{lineGap:2});
      doc.font('Helvetica').fontSize(9.5).fillColor(muted).text(entry.issuer+' · '+entry.date).moveDown(.35);
    }
  }

  if (profile.skills?.length) {
    heading(doc,t('Habilidades técnicas','Technical Skills'));
    for (const skill of profile.skills) {
      doc.font('Helvetica-Bold').fontSize(10.7).fillColor(ink).text(skill.title[locale]+'   ',{continued:true});
      doc.font('Helvetica').fillColor(muted).text(skill.tools.join(', '),{lineGap:3});
    }
  }
}

async function drawCover(doc: Document, {profile}: Portfolio, locale: ContentLocale, portrait: Buffer | null) {
  const t = translate(locale);
  const name = displayName(profile).toUpperCase();
  const pageHeight = doc.page.height;

  doc.rect(0,0,pageWidth,10).fill(navy);
  doc.rect(margin,86,34,4).fill(orange);
  doc.font('Helvetica-Bold').fontSize(30).fillColor(ink)
    .text(name,margin,108,{width:width-130,lineGap:2});
  doc.font('Helvetica').fontSize(13).fillColor(accent)
    .text(t('Estudiante de Ingeniería de Software','Software Engineering Student'),{width:width-130}).moveDown(.3);
  doc.fontSize(11).fillColor(muted).text(profile.role[locale],{width:width-130});
  drawPortrait(doc,margin+width-51,140,portrait);

  const titleY = 330;
  doc.lineWidth(.7).moveTo(margin,titleY).lineTo(margin+width,titleY).stroke(rule);
  doc.font('Helvetica-Bold').fontSize(40).fillColor(navy)
    .text(t('CARPETA PROFESIONAL','PROFESSIONAL FOLDER'),margin,titleY+30,{width,characterSpacing:1});
  doc.font('Helvetica').fontSize(12.5).fillColor(muted)
    .text(t('Currículum  ·  Formación  ·  Experiencia  ·  Portafolio','Résumé  ·  Education  ·  Experience  ·  Portfolio'),{width})
    .moveDown(.2);
  const lineY = doc.y+22;
  doc.lineWidth(.7).moveTo(margin,lineY).lineTo(margin+width,lineY).stroke(rule);

  const panelY = pageHeight-280;
  const panelHeight = 210;
  doc.roundedRect(margin,panelY,width,panelHeight,10).fill(navy);
  const qrSize = 140;
  const qrX = margin+28;
  const qrY = panelY+(panelHeight-qrSize)/2;
  if (profile.website) {
    doc.roundedRect(qrX-6,qrY-6,qrSize+12,qrSize+12,6).fill('#ffffff');
    doc.image(await qrCode(profile.website),qrX,qrY,{width:qrSize,link:profile.website});
  }
  const textX = qrX+qrSize+34;
  const textWidth = margin+width-28-textX;
  doc.font('Helvetica-Bold').fontSize(15).fillColor('#ffffff')
    .text(t('PORTAFOLIO DIGITAL','DIGITAL PORTFOLIO'),textX,panelY+32,{width:textWidth,characterSpacing:.6});
  doc.font('Helvetica').fontSize(10.5).fillColor(lilac)
    .text(t('Escanea para conocer mis proyectos','Scan to explore my projects'),{width:textWidth});
  if (profile.website) {
    doc.font('Helvetica-Bold').fontSize(11).fillColor(orange)
      .text(shortUrl(profile.website),{width:textWidth,link:profile.website});
  }
  doc.moveDown(.9).font('Helvetica').fontSize(10).fillColor('#ffffff');
  for (const line of [profile.email, profile.phone, profile.location, profile.linkedin && shortUrl(profile.linkedin)]) {
    if (line) doc.text(line,{width:textWidth,lineGap:2.5});
  }
}

async function drawProjects(doc: Document, {profile, projects}: Portfolio, locale: ContentLocale) {
  const t = translate(locale);
  const printed = projects.filter(project => project.inResume !== false);

  doc.font('Helvetica-Bold').fontSize(24).fillColor(navy).text(t('Portafolio de proyectos','Project Portfolio'),margin,50);
  doc.font('Helvetica').fontSize(10.5).fillColor(muted)
    .text(t('Selección de proyectos. La versión completa, con todos los proyectos, está en ','A selection of projects. The full version, with every project, is at '),{continued:!!profile.website});
  if (profile.website) doc.fillColor(accent).text(shortUrl(profile.website),{link:profile.website});

  for (const project of printed) {
    const screenshot = await prepareScreenshot(project.image);
    const imageHeight = screenshot ? Math.min(width*screenshot.ratio, 150) : 0;
    const qrSize = 58;
    const target = project.demo || repositoryUrl(profile,project);

    ensureSpace(doc,(screenshot ? imageHeight+12 : 0)+200);
    heading(doc,project.title);
    const top = doc.y;
    const textWidth = width-qrSize-22;
    doc.font('Helvetica-Bold').fontSize(11).fillColor(ink).text(project.summary[locale],margin,top,{width:textWidth});
    doc.font('Helvetica').fontSize(9.3).fillColor(muted).text(project.tags.join('  /  '),{width:textWidth});
    doc.image(await qrCode(target),margin+width-qrSize,top-4,{width:qrSize,link:target});
    doc.font('Helvetica').fontSize(7).fillColor(muted)
      .text(project.demo ? 'Demo' : t('Repositorio','Repository'),margin+width-qrSize,top+qrSize-2,{width:qrSize,align:'center'});
    doc.x = margin;
    doc.y = Math.max(doc.y,top+qrSize+10)+4;

    if (screenshot) {
      const imageWidth = imageHeight/screenshot.ratio;
      const x = margin+(width-imageWidth)/2;
      doc.image(screenshot.data,x,doc.y,{width:imageWidth,height:imageHeight});
      doc.lineWidth(.7).rect(x,doc.y,imageWidth,imageHeight).stroke(rule);
      doc.x = margin;
      doc.y += imageHeight+12;
    }

    doc.font('Helvetica').fontSize(10.5).fillColor(ink).text(project.description[locale],margin,doc.y,{width,lineGap:2.5}).moveDown(.3);
    if (project.features[locale].length) {
      doc.fontSize(10).list(project.features[locale],{bulletRadius:1.55,textIndent:10,lineGap:2.5});
    }
    doc.moveDown(.3).font('Helvetica').fontSize(9).fillColor(accent);
    if (project.demo) doc.text('Demo: '+shortUrl(project.demo),margin,doc.y,{width,link:project.demo});
    doc.text(t('Repositorio: ','Repository: ')+shortUrl(repositoryUrl(profile,project)),margin,doc.y,{width,link:repositoryUrl(profile,project)});
    doc.moveDown(.6);
  }
}

export async function renderResume(portfolio: Portfolio, locale: ContentLocale, draftPhoto?: File) {
  const name = displayName(portfolio.profile);
  const {doc, data} = createDocument(name+' | CV', name);
  await drawResume(doc, portfolio, locale, await preparePortrait(portfolio.profile.photo,draftPhoto));
  doc.end();
  return data;
}

export async function renderFolder(portfolio: Portfolio, locale: ContentLocale) {
  const t = translate(locale);
  const name = displayName(portfolio.profile);
  const {doc, data} = createDocument(name+' | '+t('Carpeta profesional','Professional folder'), name);
  const portrait = await preparePortrait(portfolio.profile.photo);
  await drawCover(doc, portfolio, locale, portrait);
  doc.addPage();
  await drawResume(doc, portfolio, locale, portrait);
  doc.addPage();
  await drawProjects(doc, portfolio, locale);
  doc.end();
  return data;
}
