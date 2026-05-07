document.addEventListener('DOMContentLoaded', () => {
  if (!api.getToken()) {
    window.location.href = '/login';
    return;
  }

  const userRole = localStorage.getItem('userRole');
  if (userRole === 'admin') {
    window.location.href = '/dashboard';
    return;
  }

  const bidAlert = document.getElementById('bidAlert');
  const logoutBtn = document.getElementById('logoutBtn');
  const placeBidForm = document.getElementById('placeBidForm');
  const increaseBidForm = document.getElementById('increaseBidForm');
  const currentBidInfo = document.getElementById('currentBidInfo');

  let currentBidId = null;

  function showAlert(msg, type = 'success') {
    bidAlert.textContent = msg;
    bidAlert.className = `alert alert-${type}`;
    bidAlert.style.display = 'block';
    setTimeout(() => { bidAlert.style.display = 'none'; }, 4000);
  }

  logoutBtn.addEventListener('click', () => {
    api.clearToken();
    localStorage.removeItem('userRole');
    window.location.href = '/login';
  });

  // Load monthly win info
  async function loadMonthlyInfo() {
    try {
      const response = await api.request('/bids/monthly-info');
      const info = response.data;
      document.getElementById('monthlyWins').textContent = info.winsThisMonth;
      document.getElementById('monthlyMax').textContent = info.maxWinsThisMonth;
      document.getElementById('monthlyRemaining').textContent = info.remainingSlots;
    } catch (error) {
      // Non-critical, ignore
    }
  }

  // Load today's featured alumnus
  async function loadFeatured() {
    try {
      const response = await api.request('/featured/today');
      const featured = response.data;
      const container = document.getElementById('featuredToday');
      if (featured) {
        const imageUrl = featured.profile_image_url 
          ? (featured.profile_image_url.startsWith('http') ? featured.profile_image_url : `/${featured.profile_image_url}`)
          : 'https://via.placeholder.com/60/dddddd/666666?text=Alumni';

        container.innerHTML = `
          <div style="display: flex; gap: 1rem; align-items: center;">
            <img src="${imageUrl}" style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover; border: 2px solid var(--primary-color);">
            <div>
              <p style="margin: 0; font-weight: bold; color: var(--primary-color);">${featured.first_name || ''} ${featured.last_name || ''}</p>
              <p style="margin: 0; font-size: 0.85rem; color: var(--text-secondary); line-height: 1.2;">${featured.biography ? featured.biography.substring(0, 80) + '...' : 'Featured Alumnus of the Day'}</p>
            </div>
          </div>
        `;
      } else {
        container.innerHTML = '<p style="color: var(--text-secondary); font-style: italic;">No featured alumnus today.</p>';
      }
    } catch (error) {
      document.getElementById('featuredToday').innerHTML = '<p style="color: var(--text-secondary); font-style: italic;">No featured alumnus today.</p>';
    }
  }

  // Place bid
  placeBidForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('bidAmount').value);

    try {
      const response = await api.request('/bids', {
        method: 'POST',
        body: JSON.stringify({ amount })
      });
      currentBidId = response.data.bidId;
      showAlert('Bid placed successfully!');
      placeBidForm.reset();

      // Now check bid status
      await checkBidStatus();
      loadMonthlyInfo();
      loadBiddingHistory();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  });

  // Increase bid
  increaseBidForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('increaseAmount').value);

    if (!currentBidId) {
      showAlert('No active bid to increase', 'error');
      return;
    }

    try {
      await api.request(`/bids/${currentBidId}/increase`, {
        method: 'PUT',
        body: JSON.stringify({ amount })
      });
      showAlert('Bid increased successfully!');
      increaseBidForm.reset();
      await checkBidStatus();
      loadBiddingHistory();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  });

  // Check bid status (WINNING / LOSING)
  async function checkBidStatus() {
    if (!currentBidId) return;

    try {
      const response = await api.request(`/bids/${currentBidId}/status`);
      const status = response.data;

      currentBidInfo.style.display = 'block';
      document.getElementById('currentBidId').textContent = status.bidId;

      const statusEl = document.getElementById('currentBidStatus');
      statusEl.textContent = status.status;
      statusEl.style.color = status.status === 'WINNING' ? 'var(--success-color)' : 'var(--danger-color)';

      // Hide the place bid form since user already has a bid
      document.getElementById('placeBidBtn').textContent = 'Bid Already Placed';
      document.getElementById('placeBidBtn').disabled = true;
    } catch (error) {
      // Bid may not exist yet, that's ok
    }
  }

  // Check if user already has an active bid
  async function loadActiveBid() {
    try {
      const response = await api.request('/bids/active-bid');
      if (response.data) {
        currentBidId = response.data.bidId;
        await checkBidStatus();
      }
    } catch (error) {
      // No active bid, that's fine
    }
  }

  // Load bidding history
  async function loadBiddingHistory() {
    const list = document.getElementById('biddingHistoryList');
    try {
      const response = await api.request('/bids/history');
      const history = response.data;

      if (!history || history.length === 0) {
        list.innerHTML = '<p style="color: var(--text-secondary); font-style: italic;">No bidding history found.</p>';
        return;
      }

      list.innerHTML = `
        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
          <thead style="border-bottom: 2px solid var(--surface-border); background: #f8f9fa;">
            <tr>
              <th style="padding: 0.75rem;">Date</th>
              <th style="padding: 0.75rem;">Slot Date</th>
              <th style="padding: 0.75rem;">Amount (£)</th>
              <th style="padding: 0.75rem;">Slot Status</th>
            </tr>
          </thead>
          <tbody>
            ${history.map(b => {
              return `
                <tr style="border-bottom: 1px solid var(--surface-border);">
                  <td style="padding: 0.75rem;">${new Date(b.created_at).toLocaleDateString()}</td>
                  <td style="padding: 0.75rem;">${new Date(b.display_date).toLocaleDateString()}</td>
                  <td style="padding: 0.75rem;">£${parseFloat(b.amount).toFixed(2)}</td>
                  <td style="padding: 0.75rem;"><span class="badge" style="background: ${getSlotStatusColor(b.slot_status)};">${b.slot_status}</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } catch (error) {
      list.innerHTML = '<p style="color: var(--text-secondary); font-style: italic;">Failed to load history.</p>';
    }
  }

  function getSlotStatusColor(status) {
    switch (status) {
      case 'OPEN': return '#0d6efd';
      case 'SCHEDULED': return '#6610f2';
      case 'ACTIVE': return '#198754';
      case 'CLOSED': return '#6c757d';
      default: return '#000';
    }
  }

  // Init
  loadMonthlyInfo();
  loadFeatured();
  loadActiveBid();
  loadBiddingHistory();
});
