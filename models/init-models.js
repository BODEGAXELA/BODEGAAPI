var DataTypes = require("sequelize").DataTypes;
var _batches = require("./batches");
var _branch_types = require("./branch_types");
var _branches = require("./branches");
var _demand_averages = require("./demand_averages");
var _divisions = require("./divisions");
var _entries = require("./entries");
var _entry_details = require("./entry_details");
var _logs = require("./logs");
var _movement_types = require("./movement_types");
var _movements = require("./movements");
var _municipalities = require("./municipalities");
var _request_details = require("./request_details");
var _requests = require("./requests");
var _roles = require("./roles");
var _stocks = require("./stocks");
var _supplies = require("./supplies");
var _tokens = require("./tokens");
var _users = require("./users");

function initModels(sequelize) {
  var batches = _batches(sequelize, DataTypes);
  var branch_types = _branch_types(sequelize, DataTypes);
  var branches = _branches(sequelize, DataTypes);
  var demand_averages = _demand_averages(sequelize, DataTypes);
  var divisions = _divisions(sequelize, DataTypes);
  var entries = _entries(sequelize, DataTypes);
  var entry_details = _entry_details(sequelize, DataTypes);
  var logs = _logs(sequelize, DataTypes);
  var movement_types = _movement_types(sequelize, DataTypes);
  var movements = _movements(sequelize, DataTypes);
  var municipalities = _municipalities(sequelize, DataTypes);
  var request_details = _request_details(sequelize, DataTypes);
  var requests = _requests(sequelize, DataTypes);
  var roles = _roles(sequelize, DataTypes);
  var stocks = _stocks(sequelize, DataTypes);
  var supplies = _supplies(sequelize, DataTypes);
  var tokens = _tokens(sequelize, DataTypes);
  var users = _users(sequelize, DataTypes);

  movements.belongsTo(batches, { as: "batch", foreignKey: "batch_id"});
  batches.hasMany(movements, { as: "movements", foreignKey: "batch_id"});
  branches.belongsTo(branch_types, { as: "branch_type", foreignKey: "branch_type_id"});
  branch_types.hasMany(branches, { as: "branches", foreignKey: "branch_type_id"});
  branches.belongsTo(branches, { as: "belongs_to_branch", foreignKey: "belongs_to"});
  branches.hasMany(branches, { as: "branches", foreignKey: "belongs_to"});
  demand_averages.belongsTo(branches, { as: "branch", foreignKey: "branch_id"});
  branches.hasMany(demand_averages, { as: "demand_averages", foreignKey: "branch_id"});
  entries.belongsTo(branches, { as: "branch", foreignKey: "branch_id"});
  branches.hasMany(entries, { as: "entries", foreignKey: "branch_id"});
  movements.belongsTo(branches, { as: "branch", foreignKey: "branch_id"});
  branches.hasMany(movements, { as: "movements", foreignKey: "branch_id"});
  requests.belongsTo(branches, { as: "branch_receiver", foreignKey: "branch_receiver_id"});
  branches.hasMany(requests, { as: "requests", foreignKey: "branch_receiver_id"});
  requests.belongsTo(branches, { as: "branch_sender", foreignKey: "branch_sender_id"});
  branches.hasMany(requests, { as: "branch_sender_requests", foreignKey: "branch_sender_id"});
  stocks.belongsTo(branches, { as: "branch", foreignKey: "branch_id"});
  branches.hasMany(stocks, { as: "stocks", foreignKey: "branch_id"});
  users.belongsTo(branches, { as: "branch", foreignKey: "branch_id"});
  branches.hasMany(users, { as: "users", foreignKey: "branch_id"});
  supplies.belongsTo(divisions, { as: "division", foreignKey: "division_id"});
  divisions.hasMany(supplies, { as: "supplies", foreignKey: "division_id"});
  batches.belongsTo(entries, { as: "entry", foreignKey: "entry_id"});
  entries.hasMany(batches, { as: "batches", foreignKey: "entry_id"});
  entry_details.belongsTo(entries, { as: "entry", foreignKey: "entry_id"});
  entries.hasMany(entry_details, { as: "entry_details", foreignKey: "entry_id"});
  movements.belongsTo(entry_details, { as: "entry_detail", foreignKey: "entry_detail_id"});
  entry_details.hasMany(movements, { as: "movements", foreignKey: "entry_detail_id"});
  movements.belongsTo(movement_types, { as: "movement_type", foreignKey: "movement_type_id"});
  movement_types.hasMany(movements, { as: "movements", foreignKey: "movement_type_id"});
  branches.belongsTo(municipalities, { as: "municipality", foreignKey: "municipality_id"});
  municipalities.hasMany(branches, { as: "branches", foreignKey: "municipality_id"});
  movements.belongsTo(request_details, { as: "request_detail", foreignKey: "request_detail_id"});
  request_details.hasMany(movements, { as: "movements", foreignKey: "request_detail_id"});
  request_details.belongsTo(requests, { as: "request", foreignKey: "request_id"});
  requests.hasMany(request_details, { as: "request_details", foreignKey: "request_id"});
  users.belongsTo(roles, { as: "role", foreignKey: "role_id"});
  roles.hasMany(users, { as: "users", foreignKey: "role_id"});
  batches.belongsTo(stocks, { as: "stock", foreignKey: "stock_id"});
  stocks.hasMany(batches, { as: "batches", foreignKey: "stock_id"});
  demand_averages.belongsTo(supplies, { as: "supply", foreignKey: "supply_id"});
  supplies.hasMany(demand_averages, { as: "demand_averages", foreignKey: "supply_id"});
  entry_details.belongsTo(supplies, { as: "supply", foreignKey: "supply_id"});
  supplies.hasMany(entry_details, { as: "entry_details", foreignKey: "supply_id"});
  movements.belongsTo(supplies, { as: "supply", foreignKey: "supply_id"});
  supplies.hasMany(movements, { as: "movements", foreignKey: "supply_id"});
  request_details.belongsTo(supplies, { as: "supply", foreignKey: "supply_id"});
  supplies.hasMany(request_details, { as: "request_details", foreignKey: "supply_id"});
  stocks.belongsTo(supplies, { as: "supply", foreignKey: "supply_id"});
  supplies.hasMany(stocks, { as: "stocks", foreignKey: "supply_id"});
  logs.belongsTo(users, { as: "user", foreignKey: "user_id"});
  users.hasMany(logs, { as: "logs", foreignKey: "user_id"});
  tokens.belongsTo(users, { as: "user", foreignKey: "user_id"});
  users.hasMany(tokens, { as: "tokens", foreignKey: "user_id"});

  return {
    batches,
    branch_types,
    branches,
    demand_averages,
    divisions,
    entries,
    entry_details,
    logs,
    movement_types,
    movements,
    municipalities,
    request_details,
    requests,
    roles,
    stocks,
    supplies,
    tokens,
    users,
  };
}
module.exports = initModels;
module.exports.initModels = initModels;
module.exports.default = initModels;
