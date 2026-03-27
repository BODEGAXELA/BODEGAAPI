const j2s = require('joi-to-swagger');
const { listStocksSchema } = require('../../schemas/stockSchemas');
const { SuccessResponseSchema, ErrorResponseSchema } = require('./responsesSwagger');

const { swagger: ListStocksSchema } = j2s(listStocksSchema);

const StockSchema = {
  type: 'object',
  properties: {
    stock_id: { type: 'integer', example: 1 },
    unit_quantity: { type: 'number', example: 50 },
    status: { type: 'boolean', example: true },
    supply_id: { type: 'integer', example: 1 },
    branch_id: { type: 'integer', example: 1 },
    createdAt: { type: 'string', format: 'date-time', example: '2025-10-09T22:25:43.000Z' },
    updatedAt: { type: 'string', format: 'date-time', example: '2025-10-09T22:25:43.000Z' },
    supply: {
      type: 'object',
      properties: {
        supply_code: { type: 'string', example: 'ABC-100' },
        supply_name: { type: 'string', example: 'Insumo de prueba 1' },
        supply_description: { type: 'string', example: 'Insumo ingresado en desarrollo editado como prueba' }
      }
    },
    branch: {
      type: 'object',
      properties: {
        branch_name: { type: 'string', example: 'Distrito de prueba editada 2' }
      }
    }
  }
};

const StockSuccessResponse = SuccessResponseSchema(StockSchema);

module.exports = {
  ListStocksSchema,
  StockSchema,
  StockSuccessResponse,
  ErrorResponseSchema
};
