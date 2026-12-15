module.exports = (sequelize, DataTypes) => {
  const Mahasiswa = sequelize.define(
    'Mahasiswa',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      nim: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: { msg: 'NIM wajib diisi.' },
          len: { args: [5, 30], msg: 'NIM harus 5-30 karakter.' },
        },
        set(value) {
          this.setDataValue('nim', String(value).trim());
        },
      },
      nama: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Nama mahasiswa wajib diisi.' },
          len: { args: [2, 100], msg: 'Nama harus 2-100 karakter.' },
        },
      },
      prodi: {
        type: DataTypes.STRING(100),
        allowNull: false,
        defaultValue: 'Sistem Informasi',
      },
      angkatan: {
        type: DataTypes.SMALLINT.UNSIGNED,
        allowNull: true,
      },
      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('aktif', 'nonaktif'),
        allowNull: false,
        defaultValue: 'aktif',
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: 'mahasiswa',
      timestamps: false,
      underscored: true,
    }
  );

  return Mahasiswa;
};
