const cron = require('node-cron');
const { deleteExpiredRefreshTokens } = require('../services/tokenService');
const logger = require('../utils/logger');
const config = require('../config/config');

const CRON_EXPRESSION = config.cron?.deleteRefreshTokens || '0 3 * * *';
const TIMEZONE = config.cron?.timezone || 'America/Guatemala';
const RUN_ON_STARTUP = config.cron?.deleteRefreshTokensRunOnStartup === 'true' || config.cron?.runOnStartup === 'true';

let running = false;

async function runJob(dateNow = new Date()) {
  if (running) {
    logger.warn('[CRON] deleteRefreshTokens: job ya está en ejecución. Se salta esta ejecución.');
    return;
  }
  running = true;
  logger.info('[CRON] Inicio job: deleteRefreshTokens -', new Date().toISOString());
  try {
    const deletedCount = await deleteExpiredRefreshTokens(dateNow);
    logger.info('[CRON] deleteRefreshTokens completado. Tokens eliminados:', deletedCount);
    return deletedCount;
  } catch (err) {
    logger.error('[CRON] Falla deleteRefreshTokens:', err);
    throw err;
  } finally {
    running = false;
  }
}

const task = cron.schedule(CRON_EXPRESSION, () => {
  runJob().catch(err => logger.error('[CRON] Error en scheduled deleteRefreshTokens', err));
}, {
  timezone: TIMEZONE,
  scheduled: true
});

async function runOnceNow() {
  return runJob(new Date());
}

if (RUN_ON_STARTUP) {
  setTimeout(() => {
    runOnceNow().catch((err) => logger.error('[CRON] Error deleteRefreshTokens runOnStartup', err));
  }, 3000);
}

module.exports = {
  task,
  runOnceNow
};
