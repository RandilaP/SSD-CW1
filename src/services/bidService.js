const bidModel = require('../models/bidModel');
const userModel = require('../models/userModel');

async function chooseDailyWinner() {
  const slot = await bidModel.getOpenSlotForToday();
  if (!slot) {
    return { message: 'No open slot to resolve today' };
  }

  // SQL already enforces monthly-cap eligibility; the service only orchestrates outcomes.
  const winnerRows = await bidModel.findEligibleWinnerForSlot(slot.id);
  if (!winnerRows.length) {
    await bidModel.closeWithoutWinner(slot.id);
    return { message: 'No eligible bids found for this slot' };
  }

  const winner = winnerRows[0];
  await bidModel.setWinner(slot.id, winner.user_id, winner.id, winner.amount);
  await userModel.createEmailNotification({
    userId: winner.user_id,
    emailType: 'WINNER_SELECTED',
    subject: 'You are Alumni of the Day winner',
    body: `You won slot ${slot.id} with bid ${winner.amount}.`
  });

  return {
    message: 'Winner selected',
    slotId: slot.id,
    winnerUserId: winner.user_id,
    winningBidId: winner.id
  };
}

async function activateFeaturedProfiles() {
  // Midnight job transitions SCHEDULED->ACTIVE and closes stale slots.
  await bidModel.activateTodaysFeatured();
  return { message: 'Featured profile statuses updated for today' };
}

module.exports = {
  chooseDailyWinner,
  activateFeaturedProfiles
};
