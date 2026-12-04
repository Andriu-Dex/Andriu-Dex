import PDFDocument from 'pdfkit';
import type {ContentLocale, Portfolio} from '@/data/portfolio-schema';

const ink = '#151533';
const accent = '#3023a0';

export function renderResume({profile, projects}: Portfolio, locale: ContentLocale) {
  const t = (es: string, en: string) => locale === 'es' ? es : en;
  const doc = new PDFDocument({
    size: 'A4',
    margins: {top: 48, bottom: 44, left: 48, right: 48},
    info: {Title: profile.name+' | CV', Author: profile.name},
  });
  const chunks: Buffer[] = [];
  const data = new Promise<Buffer>((resolve, reject) => {
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const heading = (label: string) => {
    doc.moveDown(.85).font('Helvetica-Bold').fontSize(14).fillColor(accent).text(label).moveDown(.32);
  };
  const paragraph = (value: string) => {
    doc.font('Helvetica').fontSize(11).fillColor(ink).text(value, {lineGap: 4});
  };

  doc.rect(0, 0, doc.page.width, 9).fill(accent);
  doc.font('Helvetica-Bold').fontSize(40).fillColor(ink).text(profile.name);
  doc.font('Helvetica').fontSize(15).fillColor(accent).text(profile.role[locale]).moveDown(.35);
  doc.fontSize(10).text(profile.email, {link:'mailto:'+profile.email, continued:true})
    .text('   /   ', {link:null, continued:true})
    .text(profile.github.replace(/^https:\/\//,''), {link:profile.github});
  const contactBottom = doc.y + 12;
  doc.moveTo(48, contactBottom).lineTo(doc.page.width - 48, contactBottom).stroke('#d5d4e8');
  doc.y = contactBottom + 8;

  heading(t('Perfil y formación', 'Profile and Education'));
  doc.font('Helvetica-Bold').fontSize(11).fillColor(ink).text(profile.education[locale]).moveDown(.25);
  paragraph(profile.bio[locale]);

  if (profile.experience?.length) {
    heading(t('Experiencia profesional', 'Professional Experience'));
    for (const entry of profile.experience) {
      doc.font('Helvetica-Bold').fontSize(11).fillColor(ink).text(entry.title[locale]+' · '+entry.organization);
      doc.font('Helvetica').fontSize(10).fillColor(accent).text(entry.period).moveDown(.2);
      paragraph(entry.description[locale]);
      doc.moveDown(.45);
    }
  }

  if (projects.length) {
    heading(t('Proyectos seleccionados', 'Selected Projects'));
    for (const project of projects) {
      doc.font('Helvetica-Bold').fontSize(12).fillColor(ink).text(project.title+'   ', {continued:true});
      doc.font('Helvetica').fontSize(9).fillColor(accent)
        .text(t('Repositorio','Repository'), {link:profile.github.replace(/\/$/,'')+'/'+project.repo});
      doc.fontSize(9.5).text(project.tags.join(' / ')).moveDown(.22);
      doc.fontSize(10.5).fillColor(ink).list(project.features[locale], {bulletRadius:1.7, textIndent:10, lineGap:3});
      doc.moveDown(.55);
    }
  }

  if (profile.skills?.length) {
    heading(t('Habilidades técnicas', 'Technical Skills'));
    for (const skill of profile.skills) {
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor(ink).text(skill.title[locale]+'   ', {continued:true});
      doc.font('Helvetica').text(skill.tools.join(', '), {lineGap:3});
    }
  }

  doc.end();
  return data;
}
