const { sequelize, Sequelize } = require('../config/database');
const { DataTypes } = Sequelize;

const AkunAdministrator = require('./akunAdministrator')(sequelize, DataTypes);
const Mahasiswa = require('./mahasiswa')(sequelize, DataTypes);
const Dosen = require('./dosen')(sequelize, DataTypes);
const Kategori = require('./kategori')(sequelize, DataTypes);
const Jurnal = require('./jurnal')(sequelize, DataTypes);
const DokumenJurnal = require('./dokumenJurnal')(sequelize, DataTypes);
const RiwayatAktivitas = require('./riwayatAktivitas')(sequelize, DataTypes);

Kategori.hasMany(Jurnal, {
  foreignKey: 'kategori_id',
  as: 'daftar_jurnal',
  onUpdate: 'CASCADE',
  onDelete: 'RESTRICT',
});
Jurnal.belongsTo(Kategori, {
  foreignKey: 'kategori_id',
  as: 'kategori',
  onUpdate: 'CASCADE',
  onDelete: 'RESTRICT',
});

Jurnal.hasMany(DokumenJurnal, {
  foreignKey: 'jurnal_id',
  as: 'daftar_dokumen',
  onUpdate: 'CASCADE',
  onDelete: 'CASCADE',
});
DokumenJurnal.belongsTo(Jurnal, {
  foreignKey: 'jurnal_id',
  as: 'jurnal',
  onUpdate: 'CASCADE',
  onDelete: 'CASCADE',
});

AkunAdministrator.hasMany(RiwayatAktivitas, {
  foreignKey: 'akun_id',
  as: 'daftar_aktivitas',
  onUpdate: 'CASCADE',
  onDelete: 'SET NULL',
});
RiwayatAktivitas.belongsTo(AkunAdministrator, {
  foreignKey: 'akun_id',
  as: 'akun',
  onUpdate: 'CASCADE',
  onDelete: 'SET NULL',
});

module.exports = {
  sequelize,
  Sequelize,
  AkunAdministrator,
  Mahasiswa,
  Dosen,
  Kategori,
  Jurnal,
  DokumenJurnal,
  RiwayatAktivitas,
};
