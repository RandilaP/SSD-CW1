const cron = require('node-cron');
const bidService = require('../services/bidService');

function startScheduler() {
  // 6:00 PM daily - close bidding and select winner for tomorrow.
  cron.schedule('0 18 * * *', async () => {
    try {
      const result = await bidService.chooseDailyWinner();
      console.log('[CRON 18:00] Winner job:', result.message);
    } catch (error) {
      console.error('[CRON 18:00] Winner job failed:', error.message);
    }
  });

  // 12:00 AM daily - activate today's featured alumnus.
  cron.schedule('0 0 * * *', async () => {
    try {
      const result = await bidService.activateFeaturedProfiles();
      console.log('[CRON 00:00] Activation job:', result.message);
    } catch (error) {
      console.error('[CRON 00:00] Activation job failed:', error.message);
    }
  });
}

module.exports = {
  startScheduler
};
