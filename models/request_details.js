const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('request_details', {
    request_detail_id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    requested_quantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    authorized_quantity: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    unit_price: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: false
    },
    subtotal: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: true
    },
    request_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'requests',
        key: 'request_id'
      }
    },
    supply_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'supplies',
        key: 'supply_id'
      }
    }
  }, {
    sequelize,
    tableName: 'request_details',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "request_detail_id" },
        ]
      },
      {
        name: "IX_Relationship15",
        using: "BTREE",
        fields: [
          { name: "request_id" },
        ]
      },
      {
        name: "IX_Relationship16",
        using: "BTREE",
        fields: [
          { name: "supply_id" },
        ]
      },
    ]
  });
};
