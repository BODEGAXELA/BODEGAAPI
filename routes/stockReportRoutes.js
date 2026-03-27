const express = require('express');
const router = express.Router();
const stocksReportController = require('../controllers/stockReportController');
const {authenticateJWT} = require('../middlewares/authMiddleware');
const {checkRole} = require('../middlewares/roleMiddleware');

/**
 * @swagger
 * /stockReports:
 *   get:
 *     summary: Reporte de existencias promedio por insumo y sucursal
 *     description: Genera un reporte que muestra la cantidad en existencia, promedio de demanda, meses de abastecimiento y nivel de abastecimiento de cada insumo por sucursal.
 *     operationId: averageStockReport
 *     tags:
 *       - REPORTES
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filtrar solo existencias activas (true o false)
 *         example: true
 *       - in: query
 *         name: stock_id
 *         schema:
 *           type: integer
 *         description: Filtrar por ID de existencia
 *         example: 1
 *       - in: query
 *         name: supply_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: Filtrar por ID o lista de IDs de insumo
 *         example: [1, 3]
 *       - in: query
 *         name: branch_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: Filtrar por ID o lista de IDs de sucursal
 *         example: [1]
 *     responses:
 *       200:
 *         description: Reporte generado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StockAverageReportSuccessResponse'
 *       400:
 *         description: Error en la query (datos inválidos)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), stocksReportController.averageStockReport);

module.exports = router