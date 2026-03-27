const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('movements', {
    movement_id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    movement_direction: {
      type: DataTypes.ENUM('Entrada','Salida'),
      allowNull: false
    },
    quantity: {
      type: DataTypes.DECIMAL(18,2),
      allowNull: false
    },
    movement_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    unit_price: {
      type: DataTypes.DECIMAL(18,2),
      allowNull: true
    },
    total_price: {
      type: DataTypes.DECIMAL(18,2),
      allowNull: false
    },
    status: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1
    },
    movement_type_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'movement_types',
        key: 'movement_type_id'
      }
    },
    request_detail_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'request_details',
        key: 'request_detail_id'
      }
    },
    entry_detail_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'entry_details',
        key: 'entry_detail_id'
      }
    },
    observations: {
      type: DataTypes.STRING(255),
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
    branch_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'branches',
        key: 'branch_id'
      }
    },
    batch_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'batches',
        key: 'batch_id'
      }
    }
  }, {
    sequelize,
    tableName: 'movements',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "movement_id" },
        ]
      },
      {
        name: "IX_Relationship19",
        using: "BTREE",
        fields: [
          { name: "movement_type_id" },
        ]
      },
      {
        name: "IX_Relationship20",
        using: "BTREE",
        fields: [
          { name: "request_detail_id" },
        ]
      },
      {
        name: "IX_Relationship21",
        using: "BTREE",
        fields: [
          { name: "entry_detail_id" },
        ]
      },
      {
        name: "fk_movements_supply",
        using: "BTREE",
        fields: [
          { name: "supply_id" },
        ]
      },
      {
        name: "fk_movements_branch",
        using: "BTREE",
        fields: [
          { name: "branch_id" },
        ]
      },
      {
        name: "fk_movements_batch",
        using: "BTREE",
        fields: [
          { name: "batch_id" },
        ]
      },
    ]
  });
};
