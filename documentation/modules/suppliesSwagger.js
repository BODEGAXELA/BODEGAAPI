const j2s = require('joi-to-swagger');
const {
    suppliesBaseSchema,
    suppliesParamsSchema,
    suppliesCreateSchema,
    suppliesUpdateSchema,
    listSuppliesSchema
} = require('../../schemas/suppliesSchemas');

const { SuccessResponseSchema, ErrorResponseSchema } = require('./responsesSwagger');

const {swagger: SuppliesBaseSchema} = j2s(suppliesBaseSchema);
const {swagger: SuppliesParamsSchema} = j2s(suppliesParamsSchema);
const {swagger: SuppliesCreateSchema} = j2s(suppliesCreateSchema);
const {swagger: SuppliesUpdateSchema} = j2s(suppliesUpdateSchema);
const {swagger: ListSuppliesSchema} = j2s(listSuppliesSchema);

const SupplySchema = {
    type: "object",
    properties: {
        supply_id: { type: "integer", example: 1 },
        supply_code: { type: "string", example: "ABC-100" },
        supply_name: { type: "string", example: "Insumo de prueba 1" },
        supply_description: { type: "string", example: "Insumo ingresado en desarrollo editado como prueba" },
        status: { type: "boolean", example: false },
        division_id: { type: "integer", example: 1 },
        createdAt: { type: "string", format: "date-time", example: "2025-10-05T21:05:39.000Z" },
        updatedAt: { type: "string", format: "date-time", example: "2025-10-05T21:14:35.000Z" },
        division: {
            type: "object",
            properties: {
                division_name: { type: "string", example: "Medicamentos" }
        }} 
    }
};

const SupplySuccessResponse = SuccessResponseSchema(SupplySchema);

module.exports = {
    SuppliesBaseSchema,
    SuppliesParamsSchema,
    SuppliesCreateSchema,
    SuppliesUpdateSchema,
    ListSuppliesSchema, 
    SupplySuccessResponse,
    SupplySchema
}