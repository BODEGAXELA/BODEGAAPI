/**
 * @param {object} itemSchema 
 */
const SuccessResponseSchema = (itemSchema) => ({
    type: "object",
    properties: {
        success: { type: "boolean", example: true },
        message: { type: "string", example: "Operación realizada exitosamente" },
        data: { 
            type: "array", 
            items: itemSchema 
        },
        errors: { type: "array", items: { type: "string" }, example: [] }
    }
});

const ErrorResponseSchema = {
    type: "object",
    properties: {
        success: { type: "boolean", example: false },
        message: { type: "string", example: "Hubo un error" },
        data: { type: "array", items: { type: "string" }, example: []},
        errors: { type: "array", items: { type: "string" }, example: ["Datos invalidos"] }
    }
};


module.exports = { SuccessResponseSchema, ErrorResponseSchema }