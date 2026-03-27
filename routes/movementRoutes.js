const express = require('express');
const router = express.Router();
const { authenticateJWT } = require('../middlewares/authMiddleware');
const  {checkRole} = require('../middlewares/roleMiddleware');
const movementController = require('../controllers/movementController')


/**
 * @swagger
 * /movements:
 *   post:
 *     summary: Crea un nuevo movimiento de inventario
 *     description: 
 *       Crea un movimiento de tipo **Entrada** o **Salida** personalizado dependiendo del campo `movement_direction`.  
 *       Solo pueden acceder los usuarios con rol **Administrador**, **Encargado de bodega central** o **Encargado de logística**.
 *     tags:
 *       - Movements
 *     security:
 *       - bearerAuth: []  
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - $ref: '#/components/schemas/EntryMovementSchema'
 *               - $ref: '#/components/schemas/CreateMovementSchema'
 *           examples:
 *             Entrada:
 *               summary: Ejemplo de movimiento de entrada
 *               value:
 *                 movement_direction: "Entrada"
 *                 quantity: 20
 *                 movement_date: "2025-10-15"
 *                 unit_price: 25.5
 *                 movement_type_id: 1
 *                 supply_id: 3
 *                 branch_id: 4
 *                 batch_code: "Lote-A25"
 *                 expiration_date: "2026-03-10"
 *                 observations: "Ingreso de proveedor principal"
 *     responses:
 *       201:
 *         description: Movimiento creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Movimiento creado correctamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: boolean
 *                       example: true
 *                     movement_id:
 *                       type: integer
 *                       example: 38
 *                     movement_direction:
 *                       type: string
 *                       enum: [Entrada, Salida]
 *                       example: "Entrada"
 *                     quantity:
 *                       type: number
 *                       format: float
 *                       example: 20
 *                     movement_date:
 *                       type: string
 *                       format: date
 *                       example: "2025-10-14"
 *                     unit_price:
 *                       type: number
 *                       format: float
 *                       example: 25.5
 *                     movement_type_id:
 *                       type: integer
 *                       example: 1
 *                     supply_id:
 *                       type: integer
 *                       example: 3
 *                     branch_id:
 *                       type: integer
 *                       example: 4
 *                     batch_id:
 *                       type: integer
 *                       example: 47
 *                     total_price:
 *                       type: number
 *                       format: float
 *                       example: 510
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-10-15T22:37:49.563Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-10-15T22:37:49.563Z"
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: []
 *       400:
 *         description: Datos inválidos o dirección no válida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 *       401:
 *         description: No autorizado (token faltante o inválido)
 *       403:
 *         description: Acceso denegado por rol
 *       500:
 *         description: Error interno al crear el movimiento
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponseSchema'
 */
router.post('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), movementController.createMovement);

/**
 * @swagger
 * /movements:
 *   get:
 *     summary: Obtiene la lista de movimientos de inventario
 *     description: Lista movimientos de entrada o salida filtrando por varios parámetros como fecha, sede, insumo, tipo de movimiento y división.
 *     tags:
 *       - Movements
 *     security:
 *       - bearerAuth: []  
 *     parameters:
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filtra movimientos activos o inactivos
 *       - in: query
 *         name: movement_id
 *         schema:
 *           type: integer
 *         description: Filtra por ID específico del movimiento
 *       - in: query
 *         name: supply_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: Filtra por ID(s) de insumo(s)
 *       - in: query
 *         name: branch_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: Filtra por ID(s) de sede(s)
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha mínima para filtrar movimientos (YYYY-MM-DD)
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha máxima para filtrar movimientos (YYYY-MM-DD)
 *       - in: query
 *         name: movement_direction
 *         schema:
 *           type: string
 *           enum: [Entrada, Salida]
 *         description: Filtra por dirección del movimiento
 *       - in: query
 *         name: movement_type_id
 *         schema:
 *           type: integer
 *         description: Filtra por tipo de movimiento
 *       - in: query
 *         name: division_id
 *         schema:
 *           type: integer
 *         description: Filtra movimientos por la división del insumo
 *     responses:
 *       200:
 *         description: Movimientos obtenidos correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       movement_id:
 *                         type: integer
 *                       movement_direction:
 *                         type: string
 *                       quantity:
 *                         type: string
 *                       movement_date:
 *                         type: string
 *                       unit_price:
 *                         type: string
 *                       total_price:
 *                         type: string
 *                       status:
 *                         type: boolean
 *                       movement_type_id:
 *                         type: integer
 *                       request_detail_id:
 *                         type: integer
 *                       entry_detail_id:
 *                         type: integer
 *                       observations:
 *                         type: string
 *                       supply_id:
 *                         type: integer
 *                       branch_id:
 *                         type: integer
 *                       batch_id:
 *                         type: integer
 *                       supply:
 *                         type: object
 *                         properties:
 *                           supply_id: { type: integer }
 *                           supply_name: { type: string }
 *                           supply_code: { type: string }
 *                           division_id: { type: integer }
 *                       branch:
 *                         type: object
 *                         properties:
 *                           branch_id: { type: integer }
 *                           branch_name: { type: string }
 *                       movement_type:
 *                         type: object
 *                         properties:
 *                           movement_type_id: { type: integer }
 *                           movement_type: { type: string }
 *                       batch:
 *                         type: object
 *                         properties:
 *                           batch_id: { type: integer }
 *                           batch_code: { type: string }
 *                           expiration_date: { type: string }
 *       400:
 *         description: Datos de query inválidos
 *       500:
 *         description: Error interno al obtener movimientos
 */
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), movementController.listMovements);

router.get('/summary', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), movementController.listInventorySummary);

router.patch('/:movement_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), movementController.cancelManualEntry);
module.exports = router