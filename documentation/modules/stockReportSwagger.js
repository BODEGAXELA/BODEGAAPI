const j2s = require('joi-to-swagger');
const { listStocksAverageSchema } = require('../../schemas/stockReportSchema');
const { SuccessResponseSchema, ErrorResponseSchema } = require('./responsesSwagger');

const { swagger: ListStocksAverageSchema } = j2s(listStocksAverageSchema);

const StockAverageReportSchema = {
  type: 'object',
  properties: {
    supply_id: { type: 'integer', example: 3 },
    supply_code: { type: 'string', example: 'ABC-101' },
    supply_name: { type: 'string', example: 'Insumo de prueba 1' },
    supply_description: { type: 'string', example: 'Insumo ingresado en desarrollo como prueba' },
    branch_id: { type: 'integer', example: 1 },
    branch_name: { type: 'string', example: 'Distrito de prueba editada 2' },
    average_demand: { type: 'string', example: '10.00' },
    stock_quantity: { type: 'integer', nullable: true, example: 150 },
    meses_restantes: { type: 'string', nullable: true, example: '15.00' },
    nivel_abastecimiento: { type: 'string', example: 'Sobreabastecimiento' }
  }
};

const StockAverageReportSuccessResponse = SuccessResponseSchema(StockAverageReportSchema);

module.exports = {
  ListStocksAverageSchema,
  StockAverageReportSchema,
  StockAverageReportSuccessResponse,
  ErrorResponseSchema
};
