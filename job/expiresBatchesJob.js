const cron = require('node-cron');
const { searchBatchExpires } = require('../services/batchService');
const logger = require('../utils/logger');
const config = require('../config/config');
const {fechaLocal} = require('../utils/dateUtils')

const CRON_EXPRESSION = config.cron?.expireBatches || '11 1 * * *';
const TIMEZONE = config.cron?.timezone || 'America/Guatemala';
const RUN_ON_STARTUP = config.cron?.runOnStartup === 'true';

let running = false;

async function runJob(dateNow = new Date()) {
  if (running) {
    logger.warn('[CRON] Job expiracion ya está en ejecución. Se salta esta ejecución.');
    return;
  }
  running = true;
logger.info('[CRON] Inicio job: expiracion de lotes -', fechaLocal());
  try {
    const result = await searchBatchExpires(dateNow);
    logger.info('[CRON] Job expiracion de lotes completado:', result);
  } catch (err) {
    logger.error('[CRON] Falla job expiracion de lotes:', err);
  } finally {
    running = false;
  }
}
const task = cron.schedule(CRON_EXPRESSION, () => {
  runJob();
}, {
  timezone: TIMEZONE,
  scheduled: true
});

async function runOnceNow() {
  await runJob(fechaLocal());
}

if (RUN_ON_STARTUP) {
  setTimeout(() => {
    runOnceNow().catch((err) => logger.error('[CRON] Error runOnStartup', err));
  }, 3000);
}

module.exports = {
  task,
  runOnceNow
};