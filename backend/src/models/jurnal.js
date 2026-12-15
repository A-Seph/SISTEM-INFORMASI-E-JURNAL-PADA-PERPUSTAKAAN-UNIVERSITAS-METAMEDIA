module.exports = (sequelize, DataTypes) => {
  const Jurnal = sequelize.define(
    'Jurnal',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      judul: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Judul wajib diisi.' },
          len: { args: [3, 255], msg: 'Judul harus 3-255 karakter.' },
        },
      },
      penulis: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Penulis wajib diisi.' },
        },
      },
      abstrak: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Abstrak wajib diisi.' },
        },
      },
      tahun_terbit: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isInt: { msg: 'Tahun terbit harus berupa angka.' },
          min: { args: [1900], msg: 'Tahun terbit tidak valid.' },
          max: { args: [2100], msg: 'Tahun terbit tidak valid.' },
        },
      },
      kata_kunci: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Kata kunci wajib diisi.' },
        },
      },
      kategori_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        validate: {
          notNull: { msg: 'Kategori wajib dipilih.' },
        },
      },
      penerbit: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Penerbit wajib diisi.' },
        },
      },
      status_publikasi: {
        type: DataTypes.ENUM('published', 'draft'),
        allowNull: false,
        defaultValue: 'published',
        validate: {
          isIn: {
            args: [['published', 'draft']],
            msg: 'Status publikasi harus published atau draft.',
          },
        },
      },
      cover_path: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      tableName: 'jurnal',
      timestamps: false,
      underscored: true,
      indexes: [
        { fields: ['kategori_id'], name: 'jurnal_kategori_id_idx' },
        { fields: ['status_publikasi'], name: 'jurnal_status_publikasi_idx' },
        { fields: ['tahun_terbit'], name: 'jurnal_tahun_terbit_idx' },
      ],
    }
  );

  return Jurnal;
};
