const { query, withTransaction } = require('../config/database');

async function getOrCreateTodaySlot() {
  const rows = await query(
    `SELECT * FROM featured_slots
     WHERE bid_date = CURRENT_DATE() LIMIT 1`
  );

  if (rows.length) {
    return rows[0];
  }

  const result = await query(
    `INSERT INTO featured_slots (bid_date, display_date, status)
     VALUES (CURRENT_DATE(), DATE_ADD(CURRENT_DATE(), INTERVAL 1 DAY), 'OPEN')`
  );

  const created = await query('SELECT * FROM featured_slots WHERE id = ?', [result.insertId]);
  return created[0];
}

async function placeBid(userId, amount) {
  return withTransaction(async (connection) => {
    const [slots] = await connection.execute(
      `SELECT * FROM featured_slots WHERE bid_date = CURRENT_DATE() LIMIT 1`
    );

    let slot = slots[0];
    if (!slot) {
      const [insertResult] = await connection.execute(
        `INSERT INTO featured_slots (bid_date, display_date, status)
         VALUES (CURRENT_DATE(), DATE_ADD(CURRENT_DATE(), INTERVAL 1 DAY), 'OPEN')`
      );
      const [newRows] = await connection.execute('SELECT * FROM featured_slots WHERE id = ?', [insertResult.insertId]);
      slot = newRows[0];
    }

    const [existing] = await connection.execute(
      'SELECT * FROM bids WHERE slot_id = ? AND user_id = ? LIMIT 1',
      [slot.id, userId]
    );

    if (existing.length) {
      throw Object.assign(new Error('Bid already exists for today. Use increase endpoint.'), { status: 400 });
    }

    const [insertBid] = await connection.execute(
      'INSERT INTO bids (slot_id, user_id, amount, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())',
      [slot.id, userId, amount]
    );

    return { slotId: slot.id, bidId: insertBid.insertId };
  });
}

async function increaseBid(userId, bidId, newAmount) {
  return withTransaction(async (connection) => {
    const [rows] = await connection.execute('SELECT * FROM bids WHERE id = ? AND user_id = ? LIMIT 1', [bidId, userId]);
    if (!rows.length) {
      throw Object.assign(new Error('Bid not found'), { status: 404 });
    }

    const bid = rows[0];
    if (Number(newAmount) <= Number(bid.amount)) {
      throw Object.assign(new Error('New amount must be greater than current amount'), { status: 400 });
    }

    await connection.execute('UPDATE bids SET amount = ?, updated_at = NOW() WHERE id = ?', [newAmount, bidId]);
    return { ...bid, amount: newAmount };
  });
}

async function getBidStatus(userId, bidId) {
  const rows = await query(
    `SELECT b.*, fs.status AS slot_status
     FROM bids b
     INNER JOIN featured_slots fs ON fs.id = b.slot_id
     WHERE b.id = ? AND b.user_id = ? LIMIT 1`,
    [bidId, userId]
  );

  if (!rows.length) {
    return null;
  }

  const bid = rows[0];
  // Blind bidding: expose only relative state, never the highest amount.
  const highestRows = await query('SELECT MAX(amount) AS highest_amount FROM bids WHERE slot_id = ?', [bid.slot_id]);
  const highestAmount = Number(highestRows[0].highest_amount || 0);
  const status = Number(bid.amount) >= highestAmount ? 'WINNING' : 'LOSING';

  return {
    bidId: bid.id,
    slotId: bid.slot_id,
    status,
    slotStatus: bid.slot_status
  };
}

async function getMonthlyWinInfo(userId) {
  const winsRows = await query(
    `SELECT COUNT(*) AS wins
     FROM featured_slots
     WHERE winner_user_id = ?
       AND YEAR(display_date) = YEAR(CURRENT_DATE())
       AND MONTH(display_date) = MONTH(CURRENT_DATE())
       AND status IN ('SCHEDULED', 'ACTIVE', 'CLOSED')`,
    [userId]
  );

  const eventRows = await query(
    `SELECT COUNT(*) AS event_count
     FROM event_participations
     WHERE user_id = ?
       AND event_month = MONTH(CURRENT_DATE())
       AND event_year = YEAR(CURRENT_DATE())
       AND verified = 1`,
    [userId]
  );

  const wins = Number(winsRows[0].wins || 0);
  const bonusAllowed = Number(eventRows[0].event_count || 0) > 0;
  const max = bonusAllowed ? 4 : 3;

  return {
    winsThisMonth: wins,
    maxWinsThisMonth: max,
    remainingSlots: Math.max(0, max - wins)
  };
}

async function findEligibleWinnerForSlot(slotId) {
  // Eligibility rule: max 3 wins/month, or 4 with verified event participation in current month.
  return query(
    `SELECT b.id, b.user_id, b.amount
     FROM bids b
     WHERE b.slot_id = ?
       AND (
         SELECT COUNT(*)
         FROM featured_slots fs2
         WHERE fs2.winner_user_id = b.user_id
           AND YEAR(fs2.display_date) = YEAR(CURRENT_DATE())
           AND MONTH(fs2.display_date) = MONTH(CURRENT_DATE())
           AND fs2.status IN ('SCHEDULED', 'ACTIVE', 'CLOSED')
       ) < (
         CASE
           WHEN EXISTS (
             SELECT 1 FROM event_participations ep
             WHERE ep.user_id = b.user_id
               AND ep.event_month = MONTH(CURRENT_DATE())
               AND ep.event_year = YEAR(CURRENT_DATE())
               AND ep.verified = 1
           ) THEN 4
           ELSE 3
         END
       )
     ORDER BY b.amount DESC, b.updated_at ASC
     LIMIT 1`,
    [slotId]
  );
}

async function setWinner(slotId, winnerUserId, winningBidId, winningAmount) {
  await query(
    `UPDATE featured_slots
     SET winner_user_id = ?, winning_bid_id = ?, winning_amount = ?, status = 'SCHEDULED', updated_at = NOW()
     WHERE id = ?`,
    [winnerUserId, winningBidId, winningAmount, slotId]
  );
}

async function closeWithoutWinner(slotId) {
  await query(
    `UPDATE featured_slots
     SET status = 'CLOSED', updated_at = NOW()
     WHERE id = ?`,
    [slotId]
  );
}

async function getOpenSlotForToday() {
  const rows = await query('SELECT * FROM featured_slots WHERE bid_date = CURRENT_DATE() AND status = "OPEN" LIMIT 1');
  return rows[0] || null;
}

async function activateTodaysFeatured() {
  // Activate today's scheduled winner.
  await query(
    `UPDATE featured_slots
     SET status = 'ACTIVE', updated_at = NOW()
     WHERE display_date = CURRENT_DATE() AND status = 'SCHEDULED'`
  );

  // Increment appearance count for the activated winner.
  await query(
    `UPDATE alumni_profiles ap
     INNER JOIN featured_slots fs ON fs.winner_user_id = ap.user_id
     SET ap.appearance_count = ap.appearance_count + 1
     WHERE fs.display_date = CURRENT_DATE() AND fs.status = 'ACTIVE'`
  );

  // Close outdated slots so only one day remains active at a time.
  await query(
    `UPDATE featured_slots
     SET status = 'CLOSED', updated_at = NOW()
     WHERE display_date < CURRENT_DATE() AND status IN ('ACTIVE', 'SCHEDULED', 'OPEN')`
  );
}

async function getTodaysFeaturedAlumnus() {
  const rows = await query(
    `SELECT fs.id AS slot_id, fs.display_date, fs.winning_amount, ap.first_name, ap.last_name,
            ap.biography, ap.linkedin_url, ap.profile_image_url
     FROM featured_slots fs
     INNER JOIN alumni_profiles ap ON ap.user_id = fs.winner_user_id
     WHERE fs.display_date = CURRENT_DATE() AND fs.status = 'ACTIVE'
     LIMIT 1`
  );

  return rows[0] || null;
}

async function getRandomAlumni() {
  const rows = await query('SELECT user_id FROM alumni_profiles ORDER BY RAND() LIMIT 1');
  return rows;
}

async function createDemoActiveSlot(userId) {
  await query(
    `INSERT INTO featured_slots (bid_date, display_date, status, winner_user_id, winning_amount)
     VALUES (DATE_SUB(CURRENT_DATE(), INTERVAL 1 DAY), CURRENT_DATE(), 'ACTIVE', ?, 0)`,
    [userId]
  );
  // Also increment appearance count
  await query(
    `UPDATE alumni_profiles SET appearance_count = appearance_count + 1 WHERE user_id = ?`,
    [userId]
  );
}

async function getActiveBidForUser(userId) {
  const rows = await query(
    `SELECT b.*, fs.status AS slot_status, fs.display_date
     FROM bids b
     INNER JOIN featured_slots fs ON fs.id = b.slot_id
     WHERE b.user_id = ? AND fs.status = 'OPEN'
     ORDER BY b.created_at DESC LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

async function getMyBiddingHistory(userId) {
  return query(
    `SELECT b.*, fs.display_date, fs.status AS slot_status
     FROM bids b
     INNER JOIN featured_slots fs ON fs.id = b.slot_id
     WHERE b.user_id = ?
     ORDER BY b.created_at DESC`,
    [userId]
  );
}

async function cancelBid(userId, bidId) {
  return withTransaction(async (connection) => {
    const [rows] = await connection.execute(
      `SELECT b.*, fs.status AS slot_status
       FROM bids b
       INNER JOIN featured_slots fs ON fs.id = b.slot_id
       WHERE b.id = ? AND b.user_id = ? LIMIT 1`,
      [bidId, userId]
    );

    if (!rows.length) {
      throw Object.assign(new Error('Bid not found'), { status: 404 });
    }

    if (rows[0].slot_status !== 'OPEN') {
      throw Object.assign(new Error('Cannot cancel a bid for a closed auction'), { status: 400 });
    }

    await connection.execute('DELETE FROM bids WHERE id = ?', [bidId]);
    return true;
  });
}

module.exports = {
  getOrCreateTodaySlot,
  placeBid,
  increaseBid,
  getBidStatus,
  getMonthlyWinInfo,
  getOpenSlotForToday,
  getActiveBidForUser,
  findEligibleWinnerForSlot,
  setWinner,
  closeWithoutWinner,
  activateTodaysFeatured,
  getTodaysFeaturedAlumnus,
  getRandomAlumni,
  createDemoActiveSlot,
  getMyBiddingHistory,
  cancelBid
};
