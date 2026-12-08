import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import PDFDocument from 'pdfkit';

const fractions = { '¼': '1/4', '½': '1/2', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅛': '1/8' };
const printable = (text) => text.replace(/[¼½¾⅓⅔⅛]/g, (fraction, offset) =>
  (offset && /\d/.test(text[offset - 1]) ? ' ' : '') + fractions[fraction]);

export async function writeRecipePdf(path, recipe, { canonical, blend, allergenText }) {
  const pdf = new PDFDocument({
    size: 'A4', margin: 44, displayTitle: true, lang: 'en-GB',
    info: { Title: `${recipe.title} | TAVAAZO`, Author: 'TAVAAZO' },
  });
  const written = pipeline(pdf, createWriteStream(path));
  const heading = (text) => {
    if (pdf.y > pdf.page.maxY() - 50) pdf.addPage();
    pdf.font('Helvetica-Bold').fontSize(14).fillColor('#104637').text(text);
    pdf.moveDown(0.3).font('Helvetica').fontSize(11).fillColor('#151515');
  };
  const paragraph = (text, options) => pdf.text(printable(text), { lineGap: 3, ...options });

  pdf.font('Helvetica-Bold').fontSize(12).fillColor('#104637').text('TAVAAZO');
  pdf.moveDown(0.5).fontSize(26).text(recipe.title);
  pdf.moveDown(0.4).font('Helvetica').fontSize(11).fillColor('#151515');
  paragraph(recipe.blurb);
  pdf.moveDown(0.6);
  const yieldLabel = /^\d+$/.test(recipe.serves) ? 'Serves' : 'Makes';
  const cookTime = recipe.cookDisplay || `${recipe.cookMinutes} min`;
  const waitTime = recipe.waitMinutes ? `   Wait: ${recipe.waitMinutes} min` : '';
  paragraph(`Prep: ${recipe.prepMinutes} min   Cook: ${cookTime}${waitTime}   ${yieldLabel}: ${recipe.serves}   Spice: ${recipe.heat}`);
  paragraph(`With TAVAAZO ${blend}`);
  pdf.moveDown(0.8);

  heading('Ingredients');
  for (const group of recipe.ingredients) {
    if (group.title) paragraph(group.title);
    for (const ingredient of group.items) paragraph(`• ${ingredient}`);
  }
  pdf.moveDown(0.8);
  heading('Method');
  for (const [index, step] of recipe.steps.entries()) {
    paragraph(`${index + 1}. ${step}`);
    pdf.moveDown(0.35);
  }
  pdf.moveDown(0.4);
  heading('Allergen notes');
  paragraph(allergenText);
  pdf.moveDown(0.8);
  paragraph(canonical, { link: canonical, underline: true });
  pdf.end();
  await written;
}
