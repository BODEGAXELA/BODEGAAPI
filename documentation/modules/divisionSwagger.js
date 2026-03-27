const j2s = require('joi-to-swagger')
const {
    baseDivisionSchema,
    createDivisionSchema,
    paramsDivisionSchema,
    updateDivisionSchema,
    listDivisionSchema
} = require('../../schemas/divisionSchema');

const { SuccessResponseSchema, ErrorResponseSchema } = require('./responsesSwagger');

const {swagger: BaseDivisionsSchema} = j2s(baseDivisionSchema);
const {swagger: CreateDivisionSchema} = j2s(createDivisionSchema);
const {swagger: ParamsDivisionSchema} = j2s(paramsDivisionSchema);
const {swagger: UpdateDivisionSchema} = j2s(updateDivisionSchema);
const {swagger: ListDivisionsSchema} = j2s(listDivisionSchema);

const DivisionSchema = {
    type: "object",
    properties: {
        division_id: { type: "integer", example: 1 },
        division_name: { type: "string", example: "Medicamentos" },
        division_description: { type: "string", example: "Almacén de medicamentos" },
        status: { type: "boolean", example: true },
        createdAt: { type: "string", format: "date-time", example: "2025-10-05T21:02:24.000Z" },
        updatedAt: { type: "string", format: "date-time", example: "2025-10-05T21:02:24.000Z" }
    }
};

const DivisionSuccessSchema = SuccessResponseSchema(DivisionSchema);
module.exports = {
    BaseDivisionsSchema,
    CreateDivisionSchema,
    ParamsDivisionSchema,
    UpdateDivisionSchema,
    ListDivisionsSchema,
    DivisionSchema,
    DivisionSuccessSchema
}