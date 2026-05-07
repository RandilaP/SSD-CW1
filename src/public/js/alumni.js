document.addEventListener('DOMContentLoaded', () => {
  if (!api.getToken()) {
    window.location.href = '/login';
    return;
  }

  const userRole = localStorage.getItem('userRole');
  if (userRole !== 'admin') {
    window.location.href = '/profile';
    return;
  }

  const alumniTableBody = document.getElementById('alumniTableBody');
  const filterForm = document.getElementById('filterForm');
  const filterYearSelect = document.getElementById('filterYear');
  const noResults = document.getElementById('noResults');
  const logoutBtn = document.getElementById('logoutBtn');
  const dirAlert = document.getElementById('dirAlert');

  function showAlert(msg, type = 'success') {
    dirAlert.textContent = msg;
    dirAlert.className = `alert alert-${type}`;
    dirAlert.style.display = 'block';
    setTimeout(() => { dirAlert.style.display = 'none'; }, 4000);
  }

  // Populate graduation year dropdown
  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= 1970; y--) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    filterYearSelect.appendChild(opt);
  }

  logoutBtn.addEventListener('click', () => {
    api.clearToken();
    localStorage.removeItem('userRole');
    window.location.href = '/login';
  });

  async function loadAlumni(filters = {}) {
    try {
      alumniTableBody.innerHTML = '<tr><td colspan="6" style="padding: 2rem; text-align: center;">Loading...</td></tr>';
      
      let query = '/analytics/alumni';
      const params = new URLSearchParams();
      if (filters.programme) params.append('programme', filters.programme);
      if (filters.year) params.append('year', filters.year);
      if (filters.industry) params.append('industry', filters.industry);
      
      if (params.toString()) {
        query += `?${params.toString()}`;
      }

      const response = await api.request(query);
      const alumni = response.data;

      if (!alumni || alumni.length === 0) {
        alumniTableBody.innerHTML = '';
        noResults.style.display = 'block';
        return;
      }

      noResults.style.display = 'none';
      alumniTableBody.innerHTML = alumni.map(a => `
        <tr style="border-bottom: 1px solid var(--surface-border); hover: background-color: #f8f9fa;">
          <td style="padding: 1rem;">
            <div style="display: flex; gap: 0.75rem; align-items: center;">
              <img src="${a.profile_image_url ? (a.profile_image_url.startsWith('http') ? a.profile_image_url : '/' + a.profile_image_url) : 'https://via.placeholder.com/40/dddddd/666666?text=' + (a.first_name ? a.first_name[0] : 'U')}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
              <div>
                <div style="font-weight: bold;">${a.first_name || ''} ${a.last_name || ''}</div>
                <div style="font-size: 0.8rem; color: var(--text-secondary);">${a.biography ? a.biography.substring(0, 50) + '...' : ''}</div>
              </div>
            </div>
          </td>
          <td style="padding: 1rem;">${a.degree_programme || 'N/A'}</td>
          <td style="padding: 1rem;">${a.graduation_year || 'N/A'}</td>
          <td style="padding: 1rem;">${a.industry || 'N/A'}</td>
          <td style="padding: 1rem;"><a href="mailto:${a.email}" style="color: var(--primary-color);">${a.email}</a></td>
          <td style="padding: 1rem;">${a.login_count || 0}</td>
          <td style="padding: 1rem; text-align: center;">${a.appearance_count || 0}</td>
        </tr>
      `).join('');

    } catch (error) {
      showAlert(error.message, 'error');
    }
  }

  filterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loadAlumni({
      programme: document.getElementById('filterProgramme').value,
      year: document.getElementById('filterYear').value,
      industry: document.getElementById('filterIndustry').value
    });
  });

  document.getElementById('resetFilters').addEventListener('click', () => {
    filterForm.reset();
    loadAlumni();
  });

  const getFeaturedBtn = document.getElementById('getFeaturedBtn');
  const featuredAlumniContainer = document.getElementById('featuredAlumniContainer');
  if (getFeaturedBtn) {
    getFeaturedBtn.addEventListener('click', async () => {
      getFeaturedBtn.disabled = true;
      getFeaturedBtn.textContent = 'Fetching...';
      try {
        const response = await api.request('/analytics/featured-alumni', { method: 'GET' });
        if (response.data) {
          const a = response.data;
          featuredAlumniContainer.style.display = 'block';
          featuredAlumniContainer.innerHTML = `
            <div style="display: flex; gap: 1.5rem; align-items: center;">
              <img src="${a.profile_image_url ? (a.profile_image_url.startsWith('http') ? a.profile_image_url : '/' + a.profile_image_url) : 'https://via.placeholder.com/80/0d6efd/ffffff?text=' + (a.first_name ? a.first_name[0] : '★')}" style="width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--primary-color); object-fit: cover;">
              <div>
                <div style="color: var(--primary-color); font-weight: bold; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.2rem;">★ Alumni of the Day</div>
                <h3 style="margin: 0; font-size: 1.5rem;">${a.first_name || ''} ${a.last_name || ''}</h3>
                <p style="margin: 0.2rem 0 0 0; color: var(--text-secondary); font-size: 0.9rem;">${a.biography || 'No biography available.'}</p>
                ${a.winning_amount ? `<p style="margin: 0.5rem 0 0 0; font-size: 0.8rem; color: var(--success-color); font-weight: bold;">Winning Bid: $${a.winning_amount}</p>` : ''}
              </div>
            </div>
          `;
        } else {
          showAlert(response.message || 'No featured alumni found', 'info');
        }
      } catch (error) {
        showAlert(error.message, 'error');
      } finally {
        getFeaturedBtn.disabled = false;
        getFeaturedBtn.textContent = 'Get Featured Alumni Today';
      }
    });
  }

  // Init
  loadAlumni();
});
