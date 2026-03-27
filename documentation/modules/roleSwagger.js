const j2s = require('joi-to-swagger');
const { createRoleSchema, listRolesQuerySchema, roleIdParamSchema } = require('../../schemas/roleSchema');

const { swagger: CreateRoleSchema } = j2s(createRoleSchema);
const { swagger: ListRolesQuerySchema } = j2s(listRolesQuerySchema);
const { swagger: RoleIdParamSchema } = j2s(roleIdParamSchema);

module.exports = {
  CreateRoleSchema,
  ListRolesQuerySchema,
  RoleIdParamSchema,
};