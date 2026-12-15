const { Jurnal, Kategori, DokumenJurnal, AkunAdministrator, RiwayatAktivitas } = require('../models');

async function ringkasan() {
  const [
    totalJurnal,
    jurnalPublished,
    jurnalDraft,
    totalKategori,
    totalDokumen,
    totalUkuranDokumen,
    totalAkun,
    akunAktif,
    aktivitasTerbaru,
    jurnalTerbaru,
  ] = await Promise.all([
    Jurnal.count(),
    Jurnal.count({ where: { status_publikasi: 'published' } }),
    Jurnal.count({ where: { status_publikasi: 'draft' } }),
    Kategori.count(),
    DokumenJurnal.count(),
    DokumenJurnal.sum('ukuran_file'),
    AkunAdministrator.count(),
    AkunAdministrator.count({ where: { status: 'aktif' } }),
    RiwayatAktivitas.findAll({
      attributes: ['id', 'akun_id', 'tindakan', 'waktu', 'keterangan'],
      include: [{ model: AkunAdministrator, as: 'akun', attributes: ['id', 'nama'] }],
      order: [['waktu', 'DESC']],
      limit: 5,
    }),
    Jurnal.findAll({
      attributes: ['id', 'judul', 'penulis', 'tahun_terbit', 'status_publikasi'],
      include: [{ model: Kategori, as: 'kategori', attributes: ['id', 'nama_kategori'] }],
      order: [['id', 'DESC']],
      limit: 5,
    }),
  ]);

  return {
    statistik: {
      total_jurnal: totalJurnal,
      jurnal_published: jurnalPublished,
      jurnal_draft: jurnalDraft,
      total_kategori: totalKategori,
      total_dokumen: totalDokumen,
      total_ukuran_dokumen: Number(totalUkuranDokumen || 0),
      total_akun: totalAkun,
      akun_aktif: akunAktif,
    },
    aktivitas_terbaru: aktivitasTerbaru,
    jurnal_terbaru: jurnalTerbaru,
  };
}

module.exports = { ringkasan };
