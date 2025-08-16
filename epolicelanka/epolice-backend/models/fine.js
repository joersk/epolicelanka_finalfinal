// models/fine.js
module.exports = (sequelize, DataTypes) => {
  const Fine = sequelize.define(
    "Fine",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },

      officer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "police_officers", key: "id" },
        onDelete: "CASCADE",
      },

      citizen_id: {
        type: DataTypes.INTEGER,
        allowNull: true, // ✅ Now optional
        references: { model: "citizens", key: "id" },
        onDelete: "SET NULL", // ✅ Keep fine record even if citizen is deleted
      },

      citizen_identity_type: {
        type: DataTypes.ENUM("NIC", "Passport"),
        allowNull: false,
      },

      citizen_identity_number: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      vehicle_number: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      // ==== New Incident Details Fields ====
      incident_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      incident_location: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      offense_type: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      speed_recorded: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
      },

      speed_limit: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
      },

      court_required: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      // ======================================

      status: {
        type: DataTypes.ENUM("unpaid", "paid"),
        defaultValue: "unpaid",
      },

      issued_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },

      paid_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      payment_reference: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      tableName: "fines",
      timestamps: false,
      indexes: [
        {
          fields: ["citizen_identity_type", "citizen_identity_number"], // ✅ Speeds up search
        },
      ],
    }
  );

  Fine.associate = (models) => {
    Fine.belongsTo(models.PoliceOfficer, {
      foreignKey: "officer_id",
      as: "officer",
    });

    Fine.belongsTo(models.Citizen, {
      foreignKey: "citizen_id",
      as: "citizen",
    });
  };

  return Fine;
};