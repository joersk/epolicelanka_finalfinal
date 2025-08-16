module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      role: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          isIn: {
            args: [["admin", "citizen", "police_officer"]],
            msg: "Role must be one of: admin, citizen, police_officer",
          },
        },
      },
    },
    {
      tableName: "users",
      timestamps: false,
    }
  );

  // ✅ Associations
  User.associate = (models) => {
    // A user can be linked to exactly one police officer (only for officer accounts)
    User.hasOne(models.PoliceOfficer, {
      foreignKey: "user_id",
      onDelete: "CASCADE",
    });
  };

  return User;
};
