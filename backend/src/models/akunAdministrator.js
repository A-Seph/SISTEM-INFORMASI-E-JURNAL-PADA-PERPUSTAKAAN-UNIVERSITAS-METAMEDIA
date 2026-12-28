module.exports = (sequelize, DataTypes) => {
  const AkunAdministrator = sequelize.define(
    'AkunAdministrator',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },
      nama: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Nama wajib diisi.' },
          len: { args: [2, 100], msg: 'Nama harus 2-100 karakter.' },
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
      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Password hash wajib diisi.' },
        },
      },
      status: {
        type: DataTypes.ENUM('aktif', 'nonaktif'),
        allowNull: false,
        defaultValue: 'aktif',
        validate: {
          isIn: { args: [['aktif', 'nonaktif']], msg: 'Status harus aktif atau nonaktif.' },
        },
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: 'akun_administrator',
      timestamps: false,
      underscored: true,
    }
  );

  AkunAdministrator.prototype.toJSON = function toJSON() {
    const values = { ...this.get() };
    delete values.password_hash;
    return values;
  };

  return AkunAdministrator;
};
