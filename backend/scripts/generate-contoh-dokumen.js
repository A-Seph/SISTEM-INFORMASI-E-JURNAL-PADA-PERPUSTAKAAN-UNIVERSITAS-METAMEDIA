const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { sequelize, DokumenJurnal, Jurnal } = require('../src/models');
const { rootDir } = require('../src/config/storage');

function toAscii(text) {
  return String(text).replace(/[^\x20-\x7E]/g, '?');
}

function escapePdfText(text) {
  return toAscii(text).replace(/([\\()])/g, '\\$1');
}

function buildPdf({ judul, penulis }) {
  const stream = [
    'BT',
    '/F1 16 Tf',
    '72 760 Td',
    `(${escapePdfText(judul)}) Tj`,
    '0 -28 Td',
    '/F1 11 Tf',
    `(${escapePdfText(penulis)}) Tj`,
    '0 -22 Td',
    '(Dokumen contoh untuk pengujian fitur baca online.) Tj',
    'ET',
  ].join('\n');

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefStart = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdf, 'latin1');
}

async function main() {
  const dokumen = await DokumenJurnal.findAll({
    include: [{ model: Jurnal, as: 'jurnal', attributes: ['judul', 'penulis'] }],
  });

  let dibuat = 0;
  let dilewati = 0;

  for (const item of dokumen) {
    const absolute = path.resolve(rootDir, item.lokasi_file);

    if (fs.existsSync(absolute)) {
      dilewati += 1;
      continue;
    }

    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(
      absolute,
      buildPdf({ judul: item.jurnal.judul, penulis: item.jurnal.penulis })
    );

    await item.update({ ukuran_file: fs.statSync(absolute).size });
    dibuat += 1;
  }

  console.log(`[CONTOH DOKUMEN] dibuat: ${dibuat} | sudah ada: ${dilewati}`);
  await sequelize.close();
}

main().catch(async (error) => {
  console.error('[CONTOH DOKUMEN] gagal:', error);
  await sequelize.close();
  process.exit(1);
});
