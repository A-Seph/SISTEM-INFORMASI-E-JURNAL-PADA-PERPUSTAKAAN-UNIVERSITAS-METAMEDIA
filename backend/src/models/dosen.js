module.exports = (sequelize, DataTypes) => {
  const Dosen = sequelize.define(
    'Dosen',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      nidn: {
        type: DataTypes.STRING(30),
        allowNull: true,
        unique: true,
      },
      username: {
        type: DataTypes.STRING(60),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: { msg: 'Username wajib diisi.' },
          len: { args: [3, 60], msg: 'Username harus 3-60 karakter.' },
        },
        set(value) {
          this.setDataValue('username', String(value).trim().toLowerCase());
        },
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: { msg: 'Email wajib diisi.' },
          isEmail: { msg: 'Format email tidak valid.' },
        },
        set(value) {
          this.setDataValue('email', String(value).trim().toLowerCase());
        },
      },
      nama: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Nama dosen wajib diisi.' },
          len: { args: [2, 100], msg: 'Nama harus 2-100 karakter.' },
        },
      },
      prodi: {
        type: DataTypes.STRING(100),
        allowNull: false,
        defaultValue: 'Teknik Informatika',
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
      tableName: 'dosen',
      timestamps: false,
      underscored: true,
    }
  );

  return Dosen;
};
