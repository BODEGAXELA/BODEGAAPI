const j2s = require('joi-to-swagger');
const { 
    createDistrictSchema,
    baseBrachSchema,
    paramsBranchSchema,
    updateBrancSchema,
    updateDistrictSchema,
    listBranchQuerySchema
} = require('../../schemas/branchSchema');

const { SuccessResponseSchema, ErrorResponseSchema } = require('./responsesSwagger');

const {swagger: CreateDistrictSchema} = j2s(createDistrictSchema);
const {swagger: BaseBranchSchema} = j2s(baseBrachSchema);
const {swagger: ParamsBranchSchema} = j2s(paramsBranchSchema);
const {swagger: UpdateBranchSchema} = j2s(updateBrancSchema);
const {swagger: UpdateDistrictSchema} = j2s(updateDistrictSchema);
const {swagger: ListBranchQuerySchema} = j2s(listBranchQuerySchema);

const BranchSchema = {
    type: "object",
    properties: {
        branch_id: { type: "integer", example: 3 },
        branch_name: { type: "string", example: "Sede de prueba 2" },
        representative_name: { type: "string", example: "Representante de la sede" },
        representative_phone: { type: "string", example: "1111" },
        meses_abastecimiento_minimo: {type:"integer", example: 2},
        meses_abastecimiento_maximo : {type:"integer", example: 4},
        status: { type: "boolean", example: true },
        branch_type_id: { type: "integer", example: 3 },
        municipality_id: { type: "integer", example: 1 },
        createdAt: { type: "string", format: "date-time", example: "2025-10-06T01:45:43.000Z" },
        updatedAt: { type: "string", format: "date-time", example: "2025-10-06T01:45:43.000Z" },
        municipality: {
            type: "object",
            properties: {
                municipality: { type: "string", example: "Almolonga" }
            }
        },
        branch_type: {
            type: "object",
            properties: {
                branch_type: { type: "string", example: "Centro de Atencion Permanente" }
            }
        },

    }
};

const BranchSuccessResponse = SuccessResponseSchema(BranchSchema);

module.exports = {
    CreateDistrictSchema,
    BaseBranchSchema,
    ParamsBranchSchema,
    UpdateBranchSchema,
    UpdateDistrictSchema,
    ListBranchQuerySchema,
    BranchSchema,
    BranchSuccessResponse
};
