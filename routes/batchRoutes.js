const express = require('express');
const router = express.Router();
const batchController = require('../controllers/batchController');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const  {checkRole} = require('../middlewares/roleMiddleware');


router.get('/', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central', 'Encargado de logistica', 'Encargado de bodega', 'Auxiliar de bodega']), batchController.listBatches);

module.exports = router