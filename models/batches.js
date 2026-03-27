const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('batches', {
    batch_id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    batch_code: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    initial_quantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    remaining_quantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    expiration_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1
    },
    stock_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'stocks',
        key: 'stock_id'
      }
    },
    entry_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'entries',
        key: 'entry_id'
      }
    }
  }, {
    sequelize,
    tableName: 'batches',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "batch_id" },
        ]
      },
      {
        name: "IX_Relationship14",
        using: "BTREE",
        fields: [
          { name: "stock_id" },
        ]
      },
      {
        name: "IX_Relationship25",
        using: "BTREE",
        fields: [
          { name: "entry_id" },
        ]
      },
    ]
  });
};
