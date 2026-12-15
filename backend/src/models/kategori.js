module.exports = (sequelize, DataTypes) => {
  const Kategori = sequelize.define(
    'Kategori',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      nama_kategori: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: { msg: 'Nama kategori wajib diisi.' },
          len: { args: [2, 100], msg: 'Nama kategori harus 2-100 karakter.' },
        },
        set(value) {
          this.setDataValue('nama_kategori', String(value).trim());
        },
      },
      deskripsi: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'kategori',
      timestamps: false,
      underscored: true,
    }
  );

  return Kategori;
};
