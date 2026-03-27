const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('supplies', {
    supply_id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    supply_code: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: "supply_code"
    },
    supply_name: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    supply_description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    unit_price: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: true
    },
    status: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1
    },
    division_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'divisions',
        key: 'division_id'
      }
    }
  }, {
    sequelize,
    tableName: 'supplies',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "supply_id" },
        ]
      },
      {
        name: "supply_code",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "supply_code" },
        ]
      },
      {
        name: "IX_Relationship2",
        using: "BTREE",
        fields: [
          { name: "division_id" },
        ]
      },
    ]
  });
};
