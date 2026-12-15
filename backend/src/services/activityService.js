const { RiwayatAktivitas } = require('../models');

async function logActivity({ akunId = null, tindakan, keterangan = null }) {
  try {
    await RiwayatAktivitas.create({
      akun_id: akunId,
      tindakan,
      keterangan: keterangan ? String(keterangan).slice(0, 2000) : null,
      waktu: new Date(),
    });
  } catch (error) {
    console.error('[GAGAL MENCATAT AKTIVITAS]', error.message);
  }
}

module.exports = { logActivity };
