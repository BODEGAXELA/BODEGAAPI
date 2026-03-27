const j2s = require('joi-to-swagger');
const {
    baseBranchTypeSchema,
    updateBranchTypeSchema,
    paramsBranchTypeSchema,
    listBranchTypeSchema
} = require('../../schemas/branchTypeSchema')

const { SuccessResponseSchema, ErrorResponseSchema} = require('./responsesSwagger');

const {swagger: BaseBranchSchema} = j2s(baseBranchTypeSchema);
const {swagger: UpdateBranchSchema} = j2s(updateBranchTypeSchema);
const {swagger: ParamsBranchTypeSchema} = j2s(paramsBranchTypeSchema);
const {swagger: ListBranchTypeSchema} = j2s(listBranchTypeSchema);

const BranchTypeSchema = {
    type:"object",
    properties: { 
        status: {type: "boolean", example: true},
        branch_type_id: {type: "integer", example: 2},
        branch_type: {type: "string", example:"Puesto de salud"},
        createdAt: { type: "string", format: "date-time", example: "2025-10-06T01:45:43.000Z" },
        updatedAt: { type: "string", format: "date-time", example: "2025-10-06T01:45:43.000Z" }
    }
}

const BranchTypeSuccessResponse = SuccessResponseSchema(BranchTypeSchema);

module.exports = {
    BranchTypeSchema,
    BranchTypeSuccessResponse,
    BaseBranchSchema, 
    UpdateBranchSchema,
    ListBranchTypeSchema,
    ParamsBranchTypeSchema
}