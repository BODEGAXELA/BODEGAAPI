const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('entry_details', {
    entry_detail_id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    unit_quantity: {
      type: DataTypes.DECIMAL(18,2),
      allowNull: false
    },
    entry_price: {
      type: DataTypes.DECIMAL(18,2),
      allowNull: true
    },
    expiration_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    supply_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'supplies',
        key: 'supply_id'
      }
    },
    entry_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'entries',
        key: 'entry_id'
      }
    }
  }, {
    sequelize,
    tableName: 'entry_details',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "entry_detail_id" },
        ]
      },
      {
        name: "IX_Relationship12",
        using: "BTREE",
        fields: [
          { name: "supply_id" },
        ]
      },
      {
        name: "IX_Relationship13",
        using: "BTREE",
        fields: [
          { name: "entry_id" },
        ]
      },
    ]
  });
};
