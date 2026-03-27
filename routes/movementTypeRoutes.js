const express = require('express');
const router = express.Router();
const { authenticateJWT } = require('../middlewares/authMiddleware');
const  {checkRole} = require('../middlewares/roleMiddleware');
const movementTypeController = require('../controllers/movementTypeController');

router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega','Auxiliar de bodega']), movementTypeController.listMovementType);
router.post('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), movementTypeController.createMovementType);
router.put('/:movement_type_id', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica']), movementTypeController.updateMovementType);

module.exports = router