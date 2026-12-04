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
const soft = '#f5f2ff';
const pill = '#e9e3ff';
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
  // Buffered pages let the résumé sidebar be drawn after the main column has paginated.
  const doc = new PDFDocument({
    size:'A4',
    bufferPages:true,
    margins:{top:42,bottom:40,left:margin,right:margin},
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

const bottomLimit = (doc: Document) => doc.page.height-doc.page.margins.bottom;
const lastPage = (doc: Document) => {
  const {start, count} = doc.bufferedPageRange();
  return start+count-1;
};

function ensureSpace(doc: Document, height: number) {
  if (doc.y+height > bottomLimit(doc)) doc.addPage();
}

// Draws wrapped tag pills and returns the y below the last row.
function drawPills(doc: Document, items: string[], x: number, y: number, maxWidth: number, size = 7.6) {
  const height = size+6.5;
  let cursorX = x;
  let cursorY = y;
  doc.font('Helvetica-Bold').fontSize(size);
  for (const item of items) {
    const pillWidth = doc.widthOfString(item)+11;
    if (cursorX+pillWidth > x+maxWidth && cursorX > x) {
      cursorX = x;
      cursorY += height+4;
    }
    doc.roundedRect(cursorX,cursorY,pillWidth,height,height/2).fill(pill);
    doc.fillColor(accent).text(item,cursorX+5.5,cursorY+3.4,{lineBreak:false});
    cursorX += pillWidth+4;
  }
  return items.length ? cursorY+height : y;
}

function sectionLabel(doc: Document, label: string, x: number, y: number, columnWidth: number) {
  doc.rect(x,y,16,2.4).fill(orange);
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor(accent)
    .text(label.toUpperCase(),x+22,y-3.6,{width:columnWidth-22,characterSpacing:1.1,lineBreak:false});
  return y+16;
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

  const sideWidth = 150;
  const sideX = pageWidth-margin-sideWidth;
  const sideBackground = sideX-20;
  const mainWidth = sideBackground-22-margin;
  const firstPage = lastPage(doc);
  const paintSidebar = () => doc.rect(sideBackground,0,pageWidth-sideBackground,doc.page.height).fill(soft);
  doc.on('pageAdded',paintSidebar);

  doc.rect(sideBackground,headerHeight,pageWidth-sideBackground,doc.page.height-headerHeight).fill(soft);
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

  // Main column: profile, experience timeline and projects.
  doc.y = headerHeight+26;
  // Reserve room for the first entry so a heading never sits alone at the bottom of a page.
  const mainHeading = (label: string) => {
    ensureSpace(doc,120);
    doc.y = sectionLabel(doc,label,margin,doc.y,mainWidth);
  };

  mainHeading(t('Perfil','Profile'));
  doc.font('Helvetica').fontSize(9.8).fillColor(ink)
    .text(profile.bio[locale],margin,doc.y,{width:mainWidth,lineGap:2.4});
  doc.y += 18;

  if (profile.experience.length) {
    mainHeading(t('Experiencia','Experience'));
    const textX = margin+16;
    const textWidth = mainWidth-16;
    profile.experience.forEach((entry, index) => {
      const titleHeight = doc.font('Helvetica-Bold').fontSize(10.4).heightOfString(entry.title[locale],{width:textWidth});
      const bodyHeight = doc.font('Helvetica').fontSize(9.2).heightOfString(entry.description[locale],{width:textWidth,lineGap:2});
      ensureSpace(doc,titleHeight+bodyHeight+40);
      const top = doc.y;
      doc.circle(margin+4,top+5,3.6).fill(index === 0 ? orange : accent);
      doc.font('Helvetica-Bold').fontSize(8).fillColor(muted).text(entry.period,textX,top,{width:textWidth});
      doc.font('Helvetica-Bold').fontSize(10.4).fillColor(ink).text(entry.title[locale],textX,doc.y+2,{width:textWidth});
      doc.font('Helvetica-Bold').fontSize(9).fillColor(accent).text(entry.organization,textX,doc.y+1,{width:textWidth});
      doc.font('Helvetica').fontSize(9.2).fillColor(muted).text(entry.description[locale],textX,doc.y+3,{width:textWidth,lineGap:2});
      const bottom = doc.y+12;
      if (index < profile.experience.length-1) {
        doc.lineWidth(1).moveTo(margin+4,top+11).lineTo(margin+4,bottom+3).stroke(rule);
      }
      doc.y = bottom;
    });
    doc.y += 6;
  }

  const resumeProjects = projects.filter(project => project.inResume !== false);
  if (resumeProjects.length) {
    mainHeading(t('Proyectos destacados','Featured projects'));
    for (const project of resumeProjects) {
      const bodyHeight = doc.font('Helvetica').fontSize(9.2).heightOfString(project.description[locale],{width:mainWidth,lineGap:2});
      ensureSpace(doc,bodyHeight+48);
      const top = doc.y;
      const links = [
        ...(project.demo ? [{label:'Demo',href:project.demo}] : []),
        {label:t('Código','Code'),href:repositoryUrl(profile,project)},
      ];
      let linkX = margin+mainWidth;
      doc.font('Helvetica-Bold').fontSize(8);
      for (const link of [...links].reverse()) {
        const linkWidth = doc.widthOfString(link.label)+12;
        linkX -= linkWidth;
        doc.roundedRect(linkX,top,linkWidth,13,3).lineWidth(.8).stroke(accent);
        doc.fillColor(accent).text(link.label,linkX+6,top+3.2,{lineBreak:false,link:link.href});
        linkX -= 4;
      }
      doc.font('Helvetica-Bold').fontSize(10.6).fillColor(ink).text(project.title,margin,top+1,{width:linkX-margin-6,lineBreak:false});
      doc.font('Helvetica').fontSize(9.2).fillColor(muted)
        .text(project.description[locale],margin,top+17,{width:mainWidth,lineGap:2});
      doc.y = drawPills(doc,project.tags,margin,doc.y+4,mainWidth)+13;
    }
  }
  const mainEnd = lastPage(doc);

  // Sidebar: education, languages, skills and certifications.
  let page = firstPage;
  doc.switchToPage(page);
  let y = headerHeight+26;
  const reserve = (height: number) => {
    if (y+height <= bottomLimit(doc)) return;
    page += 1;
    if (page > lastPage(doc)) doc.addPage();
    else doc.switchToPage(page);
    y = doc.page.margins.top+10;
  };
  const sideHeading = (label: string) => {
    reserve(40);
    y = sectionLabel(doc,label,sideX,y,sideWidth);
  };
  const sideText = (value: string, options: {bold?: boolean; size?: number; color?: string; gap?: number} = {}) => {
    doc.font(options.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(options.size ?? 8.8);
    const height = doc.heightOfString(value,{width:sideWidth,lineGap:1.6});
    reserve(height);
    doc.fillColor(options.color ?? ink).text(value,sideX,y,{width:sideWidth,lineGap:1.6});
    y += height+(options.gap ?? 3);
  };

  sideHeading(t('Formación','Education'));
  sideText(profile.education[locale],{bold:true,gap:14});
  if (profile.languages) {
    sideHeading(t('Idiomas','Languages'));
    for (const language of profile.languages[locale].split('·')) sideText(language.trim());
    y += 11;
  }
  if (profile.availability) {
    sideHeading(t('Modalidad','Work arrangement'));
    sideText(profile.availability[locale],{gap:14});
  }
  if (profile.skills.length) {
    sideHeading(t('Habilidades','Skills'));
    for (const skill of profile.skills) {
      sideText(skill.title[locale],{bold:true,size:8.6,gap:4});
      reserve(36);
      y = drawPills(doc,skill.tools,sideX,y,sideWidth,7.3)+10;
    }
    y += 4;
  }
  if (profile.certifications.length) {
    sideHeading(t('Certificaciones','Certifications'));
    for (const entry of profile.certifications) {
      const nameHeight = doc.font('Helvetica-Bold').fontSize(8.4).heightOfString(entry.name,{width:sideWidth,lineGap:1.6});
      reserve(nameHeight+24);
      sideText(entry.name,{bold:true,size:8.4,gap:1.5});
      sideText(entry.issuer+' · '+entry.date,{size:7.8,color:muted,gap:9});
    }
  }

  doc.removeListener('pageAdded',paintSidebar);
  doc.switchToPage(Math.max(mainEnd,page,lastPage(doc)));
}

async function drawCover(doc: Document, {profile}: Portfolio, locale: ContentLocale, portrait: Buffer | null) {
  const t = translate(locale);
  const name = displayName(profile);
  const bandHeight = 380;

  doc.rect(0,0,pageWidth,bandHeight).fill(navy);
  doc.save().rect(0,0,pageWidth,bandHeight).clip().lineWidth(1.2).strokeColor('#3a2aa4');
  doc.circle(pageWidth-40,bandHeight-30,150).stroke();
  doc.circle(pageWidth-40,bandHeight-30,215).stroke();
  doc.restore();
  doc.rect(margin,78,30,3.5).fill(orange);
  doc.font('Helvetica-Bold').fontSize(10.5).fillColor(lilac)
    .text(t('CARPETA PROFESIONAL','PROFESSIONAL FOLDER'),margin+40,73.5,{characterSpacing:2.4,lineBreak:false});
  doc.font('Helvetica-Bold').fontSize(38).fillColor('#ffffff')
    .text(name,margin,128,{width:330,lineGap:1});
  doc.font('Helvetica').fontSize(15).fillColor(lilac)
    .text(t('Estudiante de Ingeniería de Software','Software Engineering Student'),margin,doc.y+12,{width:330});
  doc.font('Helvetica-Bold').fontSize(11).fillColor(orange)
    .text(profile.role[locale],margin,doc.y+6,{width:330});
  drawPortrait(doc,pageWidth-margin-70,190,portrait);

  let y = bandHeight+44;
  y = sectionLabel(doc,t('Contenido','Contents'),margin,y,width)+6;
  const contents = [
    ['01', t('Currículum vitae','Résumé'), t('Perfil, experiencia, formación, habilidades y certificaciones.','Profile, experience, education, skills and certifications.')],
    ['02', t('Portafolio de proyectos','Project portfolio'), t('Proyectos destacados con capturas, tecnologías y enlaces.','Featured projects with screenshots, technologies and links.')],
  ];
  for (const [number, title, description] of contents) {
    doc.font('Helvetica-Bold').fontSize(22).fillColor(pill).text(number,margin,y,{lineBreak:false});
    doc.font('Helvetica-Bold').fontSize(13).fillColor(ink).text(title,margin+48,y+1,{width:width-48});
    doc.font('Helvetica').fontSize(9.5).fillColor(muted).text(description,margin+48,doc.y+2,{width:width-48});
    y = doc.y+16;
    doc.lineWidth(.7).moveTo(margin,y-8).lineTo(margin+width,y-8).stroke(rule);
  }

  const cardHeight = 176;
  const cardY = doc.page.height-margin-cardHeight;
  doc.roundedRect(margin,cardY,width,cardHeight,12).fill(soft);
  const qrSize = 128;
  const qrX = margin+24;
  const qrY = cardY+(cardHeight-qrSize)/2;
  if (profile.website) {
    doc.roundedRect(qrX-6,qrY-6,qrSize+12,qrSize+12,8).fill('#ffffff');
    doc.image(await qrCode(profile.website),qrX,qrY,{width:qrSize,link:profile.website});
  }
  const textX = qrX+qrSize+30;
  const textWidth = margin+width-24-textX;
  doc.font('Helvetica-Bold').fontSize(13).fillColor(navy)
    .text(t('PORTAFOLIO DIGITAL','DIGITAL PORTFOLIO'),textX,cardY+24,{width:textWidth,characterSpacing:1});
  doc.font('Helvetica').fontSize(9.5).fillColor(muted)
    .text(t('Escanea el código para ver todos mis proyectos','Scan the code to see all my projects'),textX,doc.y+2,{width:textWidth});
  if (profile.website) {
    doc.font('Helvetica-Bold').fontSize(11.5).fillColor(accent)
      .text(shortUrl(profile.website),textX,doc.y+4,{width:textWidth,link:profile.website});
  }
  const contacts = [
    [t('Correo','Email'), profile.email],
    [t('Teléfono','Phone'), profile.phone],
    [t('Ciudad','City'), profile.location],
    ['LinkedIn', profile.linkedin && shortUrl(profile.linkedin)],
  ].filter((entry): entry is [string, string] => !!entry[1]);
  const columnWidth = textWidth/2;
  const contactY = doc.y+14;
  contacts.forEach(([label, value], index) => {
    const x = textX+(index % 2)*columnWidth;
    const rowY = contactY+Math.floor(index/2)*30;
    doc.font('Helvetica-Bold').fontSize(7).fillColor(muted).text(label.toUpperCase(),x,rowY,{characterSpacing:.8,lineBreak:false});
    doc.font('Helvetica').fontSize(9).fillColor(ink).text(value,x,rowY+10,{width:columnWidth-8,lineBreak:false});
  });
}

async function drawProjects(doc: Document, {profile, projects}: Portfolio, locale: ContentLocale) {
  const t = translate(locale);
  const printed = projects.filter(project => project.inResume !== false);
  const bandHeight = 104;

  doc.rect(0,0,pageWidth,bandHeight).fill(navy);
  doc.rect(margin,34,26,3).fill(orange);
  doc.font('Helvetica-Bold').fontSize(24).fillColor('#ffffff').text(t('Portafolio de proyectos','Project portfolio'),margin,46);
  doc.font('Helvetica').fontSize(9.5).fillColor(lilac)
    .text(t('Selección de proyectos. Todos los proyectos están en ','A selection of projects. Every project is at '),margin,doc.y+4,{continued:!!profile.website});
  if (profile.website) doc.font('Helvetica-Bold').fillColor(orange).text(shortUrl(profile.website),{link:profile.website});
  doc.y = bandHeight+22;

  const padding = 14;
  const imageWidth = 236;
  const textX = margin+padding+imageWidth+18;
  const textWidth = margin+width-padding-textX;
  const qrSize = 50;

  for (const project of printed) {
    const screenshot = await prepareScreenshot(project.image);
    const imageHeight = screenshot ? Math.min(imageWidth*screenshot.ratio, 175) : 0;
    const target = project.demo || repositoryUrl(profile,project);

    doc.font('Helvetica-Bold').fontSize(14);
    let textHeight = doc.heightOfString(project.title,{width:textWidth})+16;
    doc.font('Helvetica').fontSize(8.9);
    textHeight += doc.heightOfString(project.description[locale],{width:textWidth,lineGap:1.8})+8;
    for (const feature of project.features[locale]) textHeight += doc.heightOfString(feature,{width:textWidth-9,lineGap:1.5})+3;
    textHeight += 22+qrSize+8;
    const cardHeight = Math.max(imageHeight,textHeight)+padding*2;

    if (doc.y+cardHeight > bottomLimit(doc)) {
      doc.addPage();
      doc.y = doc.page.margins.top;
    }
    const top = doc.y;
    doc.roundedRect(margin,top,width,cardHeight,10).lineWidth(.8).fillAndStroke('#ffffff',rule);
    doc.rect(margin,top+12,3,cardHeight-24).fill(accent);

    if (screenshot) {
      const imageY = top+(cardHeight-imageHeight)/2;
      doc.image(screenshot.data,margin+padding,imageY,{width:imageWidth,height:imageHeight});
      doc.lineWidth(.6).rect(margin+padding,imageY,imageWidth,imageHeight).stroke(rule);
    }

    doc.font('Helvetica-Bold').fontSize(14).fillColor(ink).text(project.title,textX,top+padding,{width:textWidth});
    doc.font('Helvetica-Bold').fontSize(9).fillColor(accent).text(project.summary[locale],textX,doc.y+1,{width:textWidth});
    doc.font('Helvetica').fontSize(8.9).fillColor(muted)
      .text(project.description[locale],textX,doc.y+5,{width:textWidth,lineGap:1.8});
    let featureY = doc.y+5;
    for (const feature of project.features[locale]) {
      doc.circle(textX+2,featureY+4,1.5).fill(orange);
      doc.font('Helvetica').fontSize(8.4).fillColor(ink).text(feature,textX+9,featureY,{width:textWidth-9,lineGap:1.5});
      featureY = doc.y+3;
    }
    const pillsBottom = drawPills(doc,project.tags,textX,featureY+3,textWidth,7.2);

    const qrY = Math.max(pillsBottom+8, top+cardHeight-padding-qrSize);
    doc.image(await qrCode(target),textX,qrY,{width:qrSize,link:target});
    const linkX = textX+qrSize+10;
    doc.font('Helvetica-Bold').fontSize(7.5).fillColor(muted)
      .text((project.demo ? t('ESCANEA PARA VER LA DEMO','SCAN FOR THE LIVE DEMO') : t('ESCANEA PARA VER EL CÓDIGO','SCAN FOR THE SOURCE CODE')),linkX,qrY+6,{width:textX+textWidth-linkX,characterSpacing:.5});
    if (project.demo) {
      doc.font('Helvetica').fontSize(8).fillColor(accent).text(shortUrl(project.demo),linkX,doc.y+3,{width:textX+textWidth-linkX,link:project.demo});
    }
    doc.font('Helvetica').fontSize(8).fillColor(accent)
      .text(shortUrl(repositoryUrl(profile,project)),linkX,doc.y+2,{width:textX+textWidth-linkX,link:repositoryUrl(profile,project)});

    doc.y = top+cardHeight+14;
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
