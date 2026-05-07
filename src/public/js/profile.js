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

  // DOM refs
  const userEmail = document.getElementById('userEmail');
  const logoutBtn = document.getElementById('logoutBtn');
  const profileAlert = document.getElementById('profileAlert');
  const profileImage = document.getElementById('profileImage');
  const avatarInput = document.getElementById('avatarInput');
  const displayBio = document.getElementById('displayBio');
  const displayLinkedin = document.getElementById('displayLinkedin');
  const appearanceCount = document.getElementById('appearanceCount');
  const editProfileBtn = document.getElementById('editProfileBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const profileForm = document.getElementById('profileForm');
  const profileDisplay = document.getElementById('profileDisplay');

  function showAlert(msg, type = 'success') {
    profileAlert.textContent = msg;
    profileAlert.className = `alert alert-${type}`;
    profileAlert.style.display = 'block';
    setTimeout(() => { profileAlert.style.display = 'none'; }, 4000);
  }

  // Populate graduation year dropdown
  const degreeYearSelect = document.getElementById('degreeYear');
  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= 1970; y--) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    degreeYearSelect.appendChild(opt);
  }

  // Data cache
  let profileData = {};

  // ========================
  // LOAD PROFILE
  // ========================
  async function loadProfile() {
    try {
      const response = await api.request('/profile/me');
      const { profile, degrees, certifications, licences, shortCourses, employmentHistory } = response.data;
      profileData = response.data;

      if (profile) {
        const displayName = document.getElementById('displayName');
        if (displayName) {
          displayName.textContent = (profile.first_name || profile.last_name) ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() : 'Alumni User';
        }
        displayBio.textContent = profile.biography || 'No biography provided.';
        if (profile.linkedin_url) {
          displayLinkedin.href = profile.linkedin_url;
          displayLinkedin.textContent = profile.linkedin_url;
        } else {
          displayLinkedin.removeAttribute('href');
          displayLinkedin.textContent = 'Not provided';
        }
        if (profile.profile_image_url) {
          profileImage.src = profile.profile_image_url.startsWith('http') ? profile.profile_image_url : `/${profile.profile_image_url}`;
        }
        appearanceCount.textContent = profile.appearance_count || 0;
        document.getElementById('bio').value = profile.biography || '';
        document.getElementById('location').value = profile.location || '';
        document.getElementById('linkedinUrl').value = profile.linkedin_url || '';
        document.getElementById('firstName').value = profile.first_name || '';
        document.getElementById('lastName').value = profile.last_name || '';
      }

      renderDegrees(degrees || []);
      renderEmployment(employmentHistory || []);
      renderCertifications(certifications || []);
      renderLicences(licences || []);
      renderCourses(shortCourses || []);
    } catch (error) {
      if (error.message.includes('No token') || error.message.includes('Invalid') || error.message.includes('Unauthorized')) {
        api.clearToken();
        localStorage.removeItem('userRole');
        window.location.href = '/login';
      } else {
        showAlert(error.message, 'error');
      }
    }
  }

  // ========================
  // RENDER FUNCTIONS
  // ========================
  function renderDegrees(items) {
    const list = document.getElementById('degreesList');
    if (!items.length) { list.innerHTML = '<p style="color:var(--text-secondary); font-style:italic;">No degrees added yet.</p>'; return; }
    list.innerHTML = items.map(d => `
      <div class="qualification-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <h3 style="margin-bottom:0.25rem;">${d.title}</h3>
            <p style="font-size:0.85rem; color:var(--text-secondary);">Graduated: ${new Date(d.completion_date).getFullYear()}</p>
            <a href="${d.source_url}" target="_blank" style="font-size:0.85rem;">View Certificate</a>
          </div>
          <button class="btn btn-outline" style="padding:0.2rem 0.5rem; font-size:0.8rem; border-color:var(--danger-color); color:var(--danger-color);" onclick="deleteItem('degrees', ${d.id})">Delete</button>
        </div>
      </div>
    `).join('');
  }

  function renderEmployment(items) {
    const list = document.getElementById('employmentList');
    if (!items.length) { list.innerHTML = '<p style="color:var(--text-secondary); font-style:italic;">No employment history added yet.</p>'; return; }
    list.innerHTML = items.map(e => `
      <div class="qualification-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <h3 style="margin-bottom:0.25rem;">${e.role_title}</h3>
            <p style="color:var(--primary-color); font-size:0.9rem;">${e.company_name}</p>
            ${e.industry ? `<p style="font-size:0.85rem; color:var(--text-secondary);">Industry: ${e.industry}</p>` : ''}
            <p style="font-size:0.85rem; color:var(--text-secondary);">${new Date(e.start_date).toLocaleDateString()} - ${e.end_date ? new Date(e.end_date).toLocaleDateString() : 'Present'}</p>
          </div>
          <button class="btn btn-outline" style="padding:0.2rem 0.5rem; font-size:0.8rem; border-color:var(--danger-color); color:var(--danger-color);" onclick="deleteItem('employment', ${e.id})">Delete</button>
        </div>
      </div>
    `).join('');
  }

  function renderCertifications(items) {
    const list = document.getElementById('certificationsList');
    if (!items.length) { list.innerHTML = '<p style="color:var(--text-secondary); font-style:italic;">No certifications added yet.</p>'; return; }
    list.innerHTML = items.map(c => `
      <div class="qualification-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <h3 style="margin-bottom:0.25rem;">${c.title}</h3>
            ${c.skills ? `<p style="font-size:0.85rem; color:var(--text-secondary);">Skills: ${c.skills}</p>` : ''}
            <p style="font-size:0.85rem; color:var(--text-secondary);">Completed: ${new Date(c.completion_date).toLocaleDateString()}</p>
            <a href="${c.source_url}" target="_blank" style="font-size:0.85rem;">View Certificate</a>
          </div>
          <button class="btn btn-outline" style="padding:0.2rem 0.5rem; font-size:0.8rem; border-color:var(--danger-color); color:var(--danger-color);" onclick="deleteItem('certifications', ${c.id})">Delete</button>
        </div>
      </div>
    `).join('');
  }

  function renderLicences(items) {
    const list = document.getElementById('licencesList');
    if (!items.length) { list.innerHTML = '<p style="color:var(--text-secondary); font-style:italic;">No licences added yet.</p>'; return; }
    list.innerHTML = items.map(l => `
      <div class="qualification-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <h3 style="margin-bottom:0.25rem;">${l.title}</h3>
            ${l.skills ? `<p style="font-size:0.85rem; color:var(--text-secondary);">Skills: ${l.skills}</p>` : ''}
            <p style="font-size:0.85rem; color:var(--text-secondary);">Issued: ${new Date(l.completion_date).toLocaleDateString()}</p>
            <a href="${l.source_url}" target="_blank" style="font-size:0.85rem;">View Licence</a>
          </div>
          <button class="btn btn-outline" style="padding:0.2rem 0.5rem; font-size:0.8rem; border-color:var(--danger-color); color:var(--danger-color);" onclick="deleteItem('licences', ${l.id})">Delete</button>
        </div>
      </div>
    `).join('');
  }

  function renderCourses(items) {
    const list = document.getElementById('coursesList');
    if (!items.length) { list.innerHTML = '<p style="color:var(--text-secondary); font-style:italic;">No short courses added yet.</p>'; return; }
    list.innerHTML = items.map(c => `
      <div class="qualification-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <h3 style="margin-bottom:0.25rem;">${c.title}</h3>
            ${c.skills ? `<p style="font-size:0.85rem; color:var(--text-secondary);">Skills: ${c.skills}</p>` : ''}
            <p style="font-size:0.85rem; color:var(--text-secondary);">Completed: ${new Date(c.completion_date).toLocaleDateString()}</p>
            <a href="${c.source_url}" target="_blank" style="font-size:0.85rem;">View Certificate</a>
          </div>
          <button class="btn btn-outline" style="padding:0.2rem 0.5rem; font-size:0.8rem; border-color:var(--danger-color); color:var(--danger-color);" onclick="deleteItem('short-courses', ${c.id})">Delete</button>
        </div>
      </div>
    `).join('');
  }

  // ========================
  // DELETE ITEM (global)
  // ========================
  window.deleteItem = async (section, id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await api.request(`/profile/me/${section}/${id}`, { method: 'DELETE' });
      showAlert('Item deleted');
      loadProfile();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  };

  // ========================
  // PROFILE EDIT
  // ========================
  editProfileBtn.addEventListener('click', () => {
    profileForm.style.display = 'block';
    profileDisplay.style.display = 'none';
    editProfileBtn.style.display = 'none';
  });

  cancelEditBtn.addEventListener('click', () => {
    profileForm.style.display = 'none';
    profileDisplay.style.display = 'block';
    editProfileBtn.style.display = 'inline-block';
  });

  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api.request('/profile/me', {
        method: 'PUT',
        body: JSON.stringify({
          firstName: document.getElementById('firstName').value,
          lastName: document.getElementById('lastName').value,
          biography: document.getElementById('bio').value,
          location: document.getElementById('location').value,
          linkedin_url: document.getElementById('linkedinUrl').value
        })
      });
      showAlert('Profile saved');
      profileForm.style.display = 'none';
      profileDisplay.style.display = 'block';
      editProfileBtn.style.display = 'inline-block';
      loadProfile();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  });

  // Avatar upload
  document.querySelector('.profile-image-container').addEventListener('click', () => avatarInput.click());
  avatarInput.addEventListener('change', async () => {
    if (!avatarInput.files.length) return;
    const formData = new FormData();
    formData.append('image', avatarInput.files[0]);
    try {
      const token = api.getToken();
      const response = await fetch('/api/profile/me/image', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      showAlert('Profile image updated');
      loadProfile();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  });

  // ========================
  // FORM TOGGLES & SUBMISSIONS
  // ========================
  function setupFormToggle(addBtnId, formId, cancelBtnId) {
    document.getElementById(addBtnId).addEventListener('click', () => {
      document.getElementById(formId).style.display = 'block';
    });
    document.getElementById(cancelBtnId).addEventListener('click', () => {
      const form = document.getElementById(formId);
      form.style.display = 'none';
      form.reset();
    });
  }

  // Degree form
  setupFormToggle('addDegreeBtn', 'degreeForm', 'cancelDegreeBtn');
  document.getElementById('degreeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('degreeTitle').value;
    const year = document.getElementById('degreeYear').value;
    const source_url = document.getElementById('degreeUrl').value;
    try {
      await api.request('/profile/me/degrees', {
        method: 'POST',
        body: JSON.stringify({ title, source_url, completion_date: `${year}-06-01` })
      });
      showAlert('Degree added');
      document.getElementById('degreeForm').style.display = 'none';
      document.getElementById('degreeForm').reset();
      loadProfile();
    } catch (error) { showAlert(error.message, 'error'); }
  });

  // Employment form
  setupFormToggle('addEmpBtn', 'empForm', 'cancelEmpBtn');
  document.getElementById('empForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api.request('/profile/me/employment', {
        method: 'POST',
        body: JSON.stringify({
          company_name: document.getElementById('empCompany').value,
          role_title: document.getElementById('empRole').value,
          industry: document.getElementById('empIndustry').value,
          start_date: document.getElementById('empStart').value,
          end_date: document.getElementById('empEnd').value || null
        })
      });
      showAlert('Employment record added');
      document.getElementById('empForm').style.display = 'none';
      document.getElementById('empForm').reset();
      loadProfile();
    } catch (error) { showAlert(error.message, 'error'); }
  });

  // Certification form
  setupFormToggle('addCertBtn', 'certForm', 'cancelCertBtn');
  document.getElementById('certForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const selectedSkills = Array.from(document.getElementById('certSkills').selectedOptions).map(o => o.value).join(', ');
    try {
      await api.request('/profile/me/certifications', {
        method: 'POST',
        body: JSON.stringify({
          title: document.getElementById('certTitle').value,
          skills: selectedSkills,
          completion_date: document.getElementById('certDate').value,
          source_url: document.getElementById('certUrl').value
        })
      });
      showAlert('Certification added');
      document.getElementById('certForm').style.display = 'none';
      document.getElementById('certForm').reset();
      loadProfile();
    } catch (error) { showAlert(error.message, 'error'); }
  });

  // Licence form
  setupFormToggle('addLicBtn', 'licForm', 'cancelLicBtn');
  document.getElementById('licForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const selectedSkills = Array.from(document.getElementById('licSkills').selectedOptions).map(o => o.value).join(', ');
    try {
      await api.request('/profile/me/licences', {
        method: 'POST',
        body: JSON.stringify({
          title: document.getElementById('licTitle').value,
          skills: selectedSkills,
          completion_date: document.getElementById('licDate').value,
          source_url: document.getElementById('licUrl').value
        })
      });
      showAlert('Licence added');
      document.getElementById('licForm').style.display = 'none';
      document.getElementById('licForm').reset();
      loadProfile();
    } catch (error) { showAlert(error.message, 'error'); }
  });

  // Short Course form
  setupFormToggle('addCourseBtn', 'courseForm', 'cancelCourseBtn');
  document.getElementById('courseForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const selectedSkills = Array.from(document.getElementById('courseSkills').selectedOptions).map(o => o.value).join(', ');
    try {
      await api.request('/profile/me/short-courses', {
        method: 'POST',
        body: JSON.stringify({
          title: document.getElementById('courseTitle').value,
          skills: selectedSkills,
          completion_date: document.getElementById('courseDate').value,
          source_url: document.getElementById('courseUrl').value
        })
      });
      showAlert('Short course added');
      document.getElementById('courseForm').style.display = 'none';
      document.getElementById('courseForm').reset();
      loadProfile();
    } catch (error) { showAlert(error.message, 'error'); }
  });

  // Logout
  logoutBtn.addEventListener('click', () => {
    api.clearToken();
    localStorage.removeItem('userRole');
    window.location.href = '/login';
  });

  // ========================
  // SIDEBAR BIDDING
  // ========================
  let currentActiveBidId = null;

  async function checkSidebarBidStatus() {
    try {
      const response = await api.request('/bids/active-bid');
      const status = response.data;
      if (status) {
        currentActiveBidId = status.bidId;
        document.getElementById('sidebarBidInfo').style.display = 'block';
        const statusEl = document.getElementById('sidebarBidStatus');
        statusEl.textContent = status.status;
        statusEl.style.color = status.status === 'WINNING' ? 'var(--success-color)' : 'var(--danger-color)';
      } else {
        document.getElementById('sidebarBidInfo').style.display = 'none';
      }
    } catch (error) {
      // Non-critical
    }
  }

  const sidebarIncreaseForm = document.getElementById('sidebarIncreaseForm');
  if (sidebarIncreaseForm) {
    sidebarIncreaseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const amount = parseFloat(document.getElementById('sidebarIncreaseAmount').value);
      if (!currentActiveBidId) return;

      try {
        await api.request(`/bids/${currentActiveBidId}/increase`, {
          method: 'PUT',
          body: JSON.stringify({ amount })
        });
        showAlert('Bid increased successfully!');
        sidebarIncreaseForm.reset();
        await checkSidebarBidStatus();
      } catch (error) {
        showAlert(error.message, 'error');
      }
    });
  }

  // Init
  loadProfile();
  checkSidebarBidStatus();
});
