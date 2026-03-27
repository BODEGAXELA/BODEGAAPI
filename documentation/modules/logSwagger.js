const j2s = require('joi-to-swagger');
const { userQuerySchema, branchQuerySchema } = require('../../schemas/logSchema');

const { swagger: UserQuerySchema } = j2s(userQuerySchema);
const { swagger: BranchQuerySchema } = j2s(branchQuerySchema);

module.exports = {
  UserQuerySchema,
  BranchQuerySchema
};