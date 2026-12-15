module.exports = (sequelize, DataTypes) => {
  const DokumenJurnal = sequelize.define(
    'DokumenJurnal',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      jurnal_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        validate: {
          notNull: { msg: 'Jurnal wajib diisi.' },
        },
      },
      nama_file: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Nama file wajib diisi.' },
        },
      },
      lokasi_file: {
        type: DataTypes.STRING(500),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Lokasi file wajib diisi.' },
        },
      },
      format_file: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'PDF',
        validate: {
          notEmpty: { msg: 'Format file wajib diisi.' },
        },
      },
      ukuran_file: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
        validate: {
          isInt: { msg: 'Ukuran file harus berupa angka.' },
          min: { args: [0], msg: 'Ukuran file tidak boleh negatif.' },
        },
      },
      status_akses: {
        type: DataTypes.ENUM('diizinkan', 'dibatasi'),
        allowNull: false,
        defaultValue: 'diizinkan',
        validate: {
          isIn: {
            args: [['diizinkan', 'dibatasi']],
            msg: 'Status akses harus diizinkan atau dibatasi.',
          },
        },
      },
    },
    {
      tableName: 'dokumen_jurnal',
      timestamps: false,
      underscored: true,
      indexes: [{ fields: ['jurnal_id'], name: 'dokumen_jurnal_jurnal_id_idx' }],
    }
  );

  return DokumenJurnal;
};
