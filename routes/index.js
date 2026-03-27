const express = require('express');
const router = express.Router();
const config = require('../config/config');

const { authenticateJWT } = require('../middlewares/authMiddleware');
const { checkRole } = require('../middlewares/roleMiddleware');
const rolesRoutes = require('./rolesRoutes');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const suppliesRoutes = require('./suppliesRoutes')
const branchRoutes = require('./branchRoutes');
const branchTypeRoutes = require('./branchTypeRoutes');
const divisionRoutes = require('./divisionRoutes');
const averageRoutes = require('./demandAverageRoutes');
const stocksRoutes = require('./stockRoutes');
const stockReportsRoutes = require('./stockReportRoutes');
const logRoutes = require('./logRoutes');
const entryRoutes = require('./entriesRoutes')
const batchesRoutes = require('./batchRoutes')
const movementsRoutes = require('./movementRoutes')
const requestRoutes = require('./requestRoutes');
const movementTypeRoutes = require('./movementTypeRoutes')
const reportsRoutes = require('./reportRoutes')

router.use('/auth', authRoutes);
router.use('/branches', branchRoutes);
router.use('/users', userRoutes);
router.use('/roles', authenticateJWT, checkRole(['Administrador', 'Encargado de bodega central','Encargado de logistica','Encargado de bodega']), rolesRoutes);
router.use('/supplies', suppliesRoutes);
router.use('/branchTypes', branchTypeRoutes);
router.use('/averages', averageRoutes);
router.use('/stocks', stocksRoutes);
router.use('/stockReports', stockReportsRoutes);
router.use('/divisions', divisionRoutes);
router.use('/logs', logRoutes);
router.use('/entries', entryRoutes);
router.use('/batches', batchesRoutes);
router.use('/movements', movementsRoutes );
router.use('/requests', requestRoutes );
router.use('/movementTypes', movementTypeRoutes);
router.use('/reports', reportsRoutes);

router.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: `${config.app.name.toUpperCase()} API running successfully`,
    version: config.app.version,
    environment: config.env,
    docs: config.env !== 'production' ? `${config.protocol}://${config.host}:${config.port}/doc` : undefined,
  });
})
    
module.exports = router;