import 'server-only';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import type {ContentLocale, Portfolio} from '@/data/portfolio-schema';

const ink = '#171533';
const navy = '#191353';
const accent = '#3023a0';
const lilac = '#e5dbff';
const orange = '#ff9d65';
const muted = '#45435e';
const rule = '#ded8ef';
const margin = 46;

async function preparePortrait(path: string, draft?: File) {
  try {
    const source = draft
      ? Buffer.from(await draft.arrayBuffer())
      : /^\/(?:profile\.webp|uploads\/[a-z\d_-]+\.(?:webp|jpe?g|png))$/i.test(path)
        ? await readFile(join(process.cwd(), 'public', path.slice(1)))
        : undefined;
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

function drawPortrait(doc: PDFKit.PDFDocument, x: number, y: number, portrait: Buffer | null) {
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

export async function renderResume({profile, projects}: Portfolio, locale: ContentLocale, draftPhoto?: File) {
  const portrait = await preparePortrait(profile.photo,draftPhoto);
  const t = (es: string, en: string) => locale === 'es' ? es : en;
  const name = profile.legalName || profile.name;
  const doc = new PDFDocument({
    size:'A4',
    margins:{top:42,bottom:36,left:margin,right:margin},
    info:{Title:name+' | CV',Author:name},
  });
  const chunks: Buffer[] = [];
  const data = new Promise<Buffer>((resolve,reject) => {
    doc.on('data',chunk => chunks.push(chunk));
    doc.on('end',() => resolve(Buffer.concat(chunks)));
    doc.on('error',reject);
  });

  const width = doc.page.width-margin*2;
  const headerWidth = width-135;
  const nameSize = name.length > 36 ? 27 : 35;
  const link = (url: string) => ({label:url.replace(/^https:\/\/(?:www\.)?/,'').replace(/\/$/,''), href:url});
  const contactLines = [
    ...(profile.location ? [{label:profile.location}] : []),
    {label:profile.email, href:'mailto:'+profile.email},
    ...[profile.website, profile.linkedin, profile.github].filter((url): url is string => !!url).map(link),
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
  drawPortrait(doc, doc.page.width-margin-51, headerHeight/2, portrait);
  doc.x = margin;
  doc.y = headerHeight+6;

  const ensureSpace = (height: number) => {
    if (doc.y+height > doc.page.height-doc.page.margins.bottom) doc.addPage();
  };
  const heading = (label: string) => {
    ensureSpace(57);
    const y = doc.y+13;
    doc.lineWidth(.7).moveTo(margin,y).lineTo(margin+width,y).stroke(rule);
    doc.rect(margin,y-1,20,2).fill(accent);
    doc.font('Helvetica-Bold').fontSize(13.5).fillColor(accent)
      .text(label,margin,y+9).moveDown(.34);
  };
  const paragraph = (value: string) => {
    doc.font('Helvetica').fontSize(11).fillColor(ink).text(value,{lineGap:3});
  };

  heading(t('Perfil y formación','Profile and Education'));
  doc.font('Helvetica-Bold').fontSize(11).fillColor(ink).text(profile.education[locale]).moveDown(.22);
  paragraph(profile.bio[locale]);
  for (const [label, value] of [
    [t('Idiomas: ','Languages: '), profile.languages?.[locale]],
    [t('Modalidad: ','Work arrangement: '), profile.availability?.[locale]],
  ]) {
    if (!value) continue;
    doc.moveDown(.2).font('Helvetica-Bold').fontSize(10.5).fillColor(ink).text(label!,{continued:true});
    doc.font('Helvetica').text(value);
  }

  if (profile.experience?.length) {
    heading(t('Experiencia profesional','Professional Experience'));
    for (const entry of profile.experience) {
      ensureSpace(58);
      doc.font('Helvetica-Bold').fontSize(11).fillColor(ink).text(entry.title[locale]+' · '+entry.organization);
      doc.font('Helvetica').fontSize(9.5).fillColor(muted).text(entry.period).moveDown(.2);
      paragraph(entry.description[locale]);
      doc.moveDown(.5);
    }
  }

  const resumeProjects = projects.filter(project => project.inResume !== false);
  if (resumeProjects.length) {
    heading(t('Proyectos seleccionados','Selected Projects'));
    for (const project of resumeProjects) {
      ensureSpace(56);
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
          width:74,align:'right',link:profile.github.replace(/\/$/,'')+'/'+project.repo,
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
        paragraph(project.description[locale]);
      }
      doc.moveDown(.68);
    }
  }

  if (profile.certifications.length) {
    heading(t('Cursos y certificaciones','Courses and Certifications'));
    for (const entry of profile.certifications) {
      ensureSpace(30);
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor(ink).text(entry.name,{lineGap:2});
      doc.font('Helvetica').fontSize(9.5).fillColor(muted).text(entry.issuer+' · '+entry.date).moveDown(.35);
    }
  }

  if (profile.skills?.length) {
    heading(t('Habilidades técnicas','Technical Skills'));
    for (const skill of profile.skills) {
      doc.font('Helvetica-Bold').fontSize(10.7).fillColor(ink).text(skill.title[locale]+'   ',{continued:true});
      doc.font('Helvetica').fillColor(muted).text(skill.tools.join(', '),{lineGap:3});
    }
  }

  doc.end();
  return data;
}
