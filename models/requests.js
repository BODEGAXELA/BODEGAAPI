const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('requests', {
    request_id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    requisition_no: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    issue_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    receipt_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    delivery_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    total: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('Enviada','Autorizada','Lista para recoger','Completada','Cancelada'),
      allowNull: false
    },
    branch_receiver_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'branches',
        key: 'branch_id'
      }
    },
    branch_sender_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'branches',
        key: 'branch_id'
      }
    }
  }, {
    sequelize,
    tableName: 'requests',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "request_id" },
        ]
      },
      {
        name: "IX_Relationship17",
        using: "BTREE",
        fields: [
          { name: "branch_receiver_id" },
        ]
      },
      {
        name: "IX_Relationship18",
        using: "BTREE",
        fields: [
          { name: "branch_sender_id" },
        ]
      },
    ]
  });
};
