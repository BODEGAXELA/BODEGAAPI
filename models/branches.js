const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('branches', {
    branch_id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    branch_name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    representative_name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    representative_phone: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    meses_abastecimiento_minimo: {
      type: DataTypes.DECIMAL(4,2),
      allowNull: false,
      defaultValue: 2.00
    },
    meses_abastecimiento_maximo: {
      type: DataTypes.DECIMAL(4,2),
      allowNull: false,
      defaultValue: 4.00
    },
    status: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: 1
    },
    branch_type_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'branch_types',
        key: 'branch_type_id'
      }
    },
    municipality_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'municipalities',
        key: 'municipality_id'
      }
    },
    belongs_to: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'branches',
        key: 'branch_id'
      }
    }
  }, {
    sequelize,
    tableName: 'branches',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "branch_id" },
        ]
      },
      {
        name: "IX_Relationship8",
        using: "BTREE",
        fields: [
          { name: "branch_type_id" },
        ]
      },
      {
        name: "Relationship28",
        using: "BTREE",
        fields: [
          { name: "municipality_id" },
        ]
      },
      {
        name: "fk_branches_belongs_to",
        using: "BTREE",
        fields: [
          { name: "belongs_to" },
        ]
      },
    ]
  });
};
