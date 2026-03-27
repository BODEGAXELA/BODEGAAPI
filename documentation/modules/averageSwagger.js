const j2s = require('joi-to-swagger');
const {
    baseAverageSchema,
    createAverageSchema,
    paramsAverageSchema,
    updateAverageSchema,
    listAverageSchema
} = require('../../schemas/demandAverageSchema');

const {SuccessResponseSchema, ErrorResponseSchema} = require('./responsesSwagger')

const {swagger: BaseAverageSchema} = j2s(baseAverageSchema);
const {swagger: CreateAverageSchema} = j2s(createAverageSchema);
const {swagger: ParamsAverageSchema} = j2s(paramsAverageSchema);
const {swagger: UpdateAverageSchema} = j2s(updateAverageSchema);
const {swagger: ListAverageSchema} = j2s(listAverageSchema);

const DemandAverageSchema = {
    type: "object",
    properties: {
        average_id: { type: "integer", example: 1 },
        average: { type: "string", example: "30.00" },
        estado: { type: "boolean", example: true },
        supply_id: { type: "integer", example: 1 },
        branch_id: { type: "integer", example: 1 },
        createdAt: { type: "string", format: "date-time", example: "2025-10-07T06:57:30.000Z" },
        updatedAt: { type: "string", format: "date-time", example: "2025-10-07T06:58:16.000Z" },
        supply: {
            type: "object",
            properties: {
                supply_code: { type: "string", example: "ABC-100" },
                supply_name: { type: "string", example: "Insumo de prueba 1" },
                supply_description: { type: "string", example: "Insumo ingresado en desarrollo editado como prueba" }
            }
        },
        branch: {
            type: "object",
            properties: {
                branch_name: { type: "string", example: "Distrito de prueba editada 2" }
            }
        }
    }
};


const AverageSuccessResponse = SuccessResponseSchema(DemandAverageSchema)

module.exports = {
    BaseAverageSchema,
    CreateAverageSchema,
    ParamsAverageSchema, 
    UpdateAverageSchema,
    ListAverageSchema,
    AverageSuccessResponse
}
