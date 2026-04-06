const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { authenticateJWT } = require('../middlewares/authMiddleware');
const { checkRole } = require('../middlewares/roleMiddleware');

router.get('/',authenticateJWT,checkRole(['Administrador','Encargado de bodega', 'Encargado de bodega central', 'Encargado de logistica']), requestController.listRequests);
router.get('/report/:request_id',authenticateJWT,checkRole(['Administrador','Encargado de bodega', 'Encargado de bodega central', 'Encargado de logistica']), requestController.getReportRequisicion);
router.post('/',authenticateJWT,checkRole(['Administrador','Encargado de bodega', 'Encargado de bodega central','Encargado de logistica']), requestController.createRequestManual);
router.post('/send',authenticateJWT,checkRole(['Administrador','Encargado de bodega', 'Encargado de bodega central']), requestController.createRequestFromDistrit);
router.patch('/authorize/:request_id',authenticateJWT,checkRole(['Administrador','Encargado de bodega', 'Encargado de bodega central','Encargado de logistica']), requestController.authorizeRequest);
router.patch('/complete/:request_id',authenticateJWT,checkRole(['Administrador','Encargado de bodega', 'Encargado de bodega central','Encargado de logistica']), requestController.completeRequest);
router.patch('/review/:request_id',authenticateJWT,checkRole(['Administrador','Encargado de bodega', 'Encargado de bodega central','Encargado de logistica']), requestController.reviewRequest);
router.patch('/ready/:request_id',authenticateJWT,checkRole(['Administrador','Encargado de bodega', 'Encargado de bodega central','Encargado de logistica']), requestController.readyRequest);
router.patch('/cancel/:request_id',authenticateJWT,checkRole(['Administrador','Encargado de bodega', 'Encargado de bodega central','Encargado de logistica']), requestController.canceledRequest);

module.exports = router;
