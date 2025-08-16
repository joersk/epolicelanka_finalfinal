module.exports = (sequelize, DataTypes) => {
  const PoliceOfficer = sequelize.define(
    "PoliceOfficer",
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      rank: {
        type: DataTypes.STRING,
      },
      branch: {
        type: DataTypes.STRING,
        allowNull: true, // Optional field
        validate: {
          isIn: {
            args: [
              [
                "Traffic Branch",
                "Crime Branch",
                "Minor Offense Branch",
                "Traffic Fine Branch" // ✅ Added new branch
              ]
            ],
            msg: "Branch must be one of Traffic Branch, Crime Branch, Minor Offense Branch, or Traffic Fine Branch",
          },
        },
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false, // Every officer must have a linked user account
        references: {
          model: "users",
          key: "id",
        },
        onDelete: "CASCADE",
      },
    },
    {
      tableName: "police_officers",
      timestamps: false,
    }
  );

  PoliceOfficer.associate = (models) => {
    PoliceOfficer.belongsTo(models.User, {
      foreignKey: "user_id",
      onDelete: "CASCADE",
    });

    PoliceOfficer.hasMany(models.SlotOfficer, {
      foreignKey: "officer_id",
      onDelete: "CASCADE",
    });
  };

  return PoliceOfficer;
};