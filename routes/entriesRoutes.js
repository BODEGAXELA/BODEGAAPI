const express = require('express');
const router = express.Router();
const entryController = require('../controllers/entryController');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const  {checkRole} = require('../middlewares/roleMiddleware');


/**
 * @swagger
 * /entries:
 *   get:
 *     summary: Lista las entradas de insumos almacenadas en el sistema
 *     description: >
 *       Devuelve todas las entradas registradas, con opción de filtrar por estado, identificador, insumo, sucursal y rango de fechas.
 *       Requiere autenticación mediante JWT y permisos de roles específicos.
 *     tags:
 *       - Entradas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filtra las entradas según su estado activo (true o false).
 *       - in: query
 *         name: entry_id
 *         schema:
 *           type: integer
 *         description: ID de una entrada específica.
 *       - in: query
 *         name: supply_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: Uno o varios IDs de insumos asociados a las entradas.
 *       - in: query
 *         name: branch_id
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: array
 *               items:
 *                 type: integer
 *         description: Uno o varios IDs de sucursales.
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha inicial del rango de búsqueda (YYYY-MM-DD).
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha final del rango de búsqueda (YYYY-MM-DD).
 *     responses:
 *       200:
 *         description: Lista de entradas obtenida exitosamente.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Entradas listadas exitosamente"
 *               data:
 *                 - entry_id: 3
 *                   entry_date: "2025-10-10"
 *                   total: "755.00"
 *                   reference_document: "FACT-00123"
 *                   branch_id: 1
 *                   status: true
 *                   createdAt: "2025-10-11T08:40:11.000Z"
 *                   updatedAt: "2025-10-11T08:40:12.000Z"
 *                   branch:
 *                     branch_id: 1
 *                     branch_name: "Distrito de prueba editada 2"
 *                   entry_details:
 *                     - entry_detail_id: 3
 *                       unit_quantity: "10.00"
 *                       entry_price: "25.50"
 *                       expiration_date: "2025-12-31"
 *                       supply_id: 1
 *                       entry_id: 3
 *                       supply:
 *                         supply_id: 1
 *                         supply_name: "Insumo de prueba 1"
 *       400:
 *         description: Parámetros de consulta inválidos.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "Datos de la query invalidos"
 *               errors:
 *                 - "branch_id debe ser un número entero"
 *       401:
 *         description: Token JWT no válido o no proporcionado.
 *       403:
 *         description: El usuario no tiene permisos para acceder a este recurso.
 *       500:
 *         description: Error interno del servidor al listar las entradas.
 *
 */
router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), entryController.listEntries);

/**
 * @swagger
 * /entries:
 *   post:
 *     summary: Registrar una nueva entrada de insumos
 *     description: >
 *       Crea una nueva entrada en el sistema junto con sus detalles, actualiza el total automáticamente,
 *       incrementa el stock de los insumos, genera los lotes correspondientes y registra los movimientos de inventario.
 *     tags:
 *       - Entradas
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               entry_date:
 *                 type: string
 *                 format: date
 *                 example: "2025-10-10"
 *               reference_document:
 *                 type: string
 *                 example: "FACT-PRUEBA1"
 *               branch_id:
 *                 type: integer
 *                 example: 1
 *               details:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     unit_quantity:
 *                       type: number
 *                       example: 2
 *                       description: Cantidad de unidades del insumo.
 *                     entry_price:
 *                       type: number
 *                       format: float
 *                       example: 25.50
 *                       description: Precio unitario de compra del insumo.
 *                     expiration_date:
 *                       type: string
 *                       format: date
 *                       example: "2025-12-31"
 *                       description: Fecha de vencimiento del insumo.
 *                     supply_id:
 *                       type: integer
 *                       example: 4
 *                       description: ID del insumo.
 *                     batch_code:
 *                       type: string
 *                       example: "Lote-XYZ-2025"
 *                       description: Código del lote del insumo.
 *             required:
 *               - entry_date
 *               - reference_document
 *               - branch_id
 *               - details
 *     responses:
 *       201:
 *         description: Entrada registrada exitosamente.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Se agregó la entrada"
 *               data:
 *                 entry_id: 16
 *                 entry_date: "2025-10-10"
 *                 total: "76.50"
 *                 reference_document: "FACT-PRUEBA1"
 *                 branch_id: 1
 *                 status: true
 *                 createdAt: "2025-10-12T00:21:50.000Z"
 *                 updatedAt: "2025-10-12T00:21:50.000Z"
 *                 branch:
 *                   branch_id: 1
 *                   branch_name: "Distrito de prueba editada 2"
 *                 entry_details:
 *                   - entry_detail_id: 27
 *                     unit_quantity: "1.00"
 *                     entry_price: "25.50"
 *                     expiration_date: "2025-12-31"
 *                     supply_id: 4
 *                     entry_id: 16
 *                     supply:
 *                       supply_id: 4
 *                       supply_name: "Insumo de prueba 3"
 *                   - entry_detail_id: 28
 *                     unit_quantity: "2.00"
 *                     entry_price: "25.50"
 *                     expiration_date: "2025-12-31"
 *                     supply_id: 1
 *                     entry_id: 16
 *                     supply:
 *                       supply_id: 1
 *                       supply_name: "Insumo de prueba 1"
 *               errors: []
 *       400:
 *         description: Datos inválidos en la solicitud.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "Datos inválidos"
 *               errors:
 *                 - "branch_id es requerido"
 *       401:
 *         description: Token JWT no válido o no proporcionado.
 *       403:
 *         description: El usuario no tiene permisos para crear entradas.
 *       500:
 *         description: Error interno del servidor al crear la entrada.
 *
 * @route POST /entries
 * @access Roles permitidos: Administrador, Encargado de bodega central, Encargado de logística, Encargado de bodega, Auxiliar de bodega
 * @middleware authenticateJWT, checkRole
 */
router.post('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), entryController.createEntry);

/**
 * @swagger
 * /entries/{entry_id}:
 *   delete:
 *     summary: Anular una entrada
 *     description: >
 *       Cambia el estado de la entrada a anulada (status = 0), actualiza los movimientos,
 *       lotes y stock asociados a los detalles de la entrada.
 *     tags:
 *       - Entradas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: entry_id
 *         required: true
 *         schema:
 *           type: integer
 *           example: 16
 *         description: ID de la entrada que se desea anular.
 *     responses:
 *       200:
 *         description: Entrada anulada exitosamente.
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: "Se ha anulado la entrada"
 *               data: null
 *               errors: []
 *       400:
 *         description: Entrada no encontrada.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: "No existe la entrada"
 *               data: null
 *               errors: []
 *       401:
 *         description: Token JWT no válido o no proporcionado.
 *       403:
 *         description: El usuario no tiene permisos para anular entradas.
 *       500:
 *         description: Error interno del servidor al anular la entrada.
 *
 * @route DELETE /entries/{entry_id}
 * @access Roles permitidos: Administrador, Encargado de bodega central, Encargado de bodega
 * @middleware authenticateJWT, checkRole
 */
router.delete('/:entry_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de bodega','Auxiliar de bodega', 'Encargado de logistica']), entryController.cancelEntry)
module.exports = router