module.exports = (sequelize, DataTypes) => {
  const RiwayatAktivitas = sequelize.define(
    'RiwayatAktivitas',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      akun_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      tindakan: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Tindakan wajib diisi.' },
        },
      },
      waktu: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      keterangan: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'riwayat_aktivitas',
      timestamps: false,
      underscored: true,
      indexes: [
        { fields: ['akun_id'], name: 'riwayat_aktivitas_akun_id_idx' },
        { fields: ['waktu'], name: 'riwayat_aktivitas_waktu_idx' },
      ],
    }
  );

  return RiwayatAktivitas;
};
