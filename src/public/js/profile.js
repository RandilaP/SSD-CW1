document.addEventListener('DOMContentLoaded', () => {
  if (!api.getToken()) {
    window.location.href = '/login';
    return;
  }

  // Admins should use the dashboard, not the profile page
  const userRole = localStorage.getItem('userRole');
  if (userRole === 'admin') {
    window.location.href = '/dashboard';
    return;
  }

  const userEmail = document.getElementById('userEmail');
  const logoutBtn = document.getElementById('logoutBtn');
  const profileAlert = document.getElementById('profileAlert');
  
  const displayBio = document.getElementById('displayBio');
  const displayLinkedin = document.getElementById('displayLinkedin');
  const displayRole = document.getElementById('displayRole');
  const profileImage = document.getElementById('profileImage');
  const appearanceCount = document.getElementById('appearanceCount');

  const editProfileBtn = document.getElementById('editProfileBtn');
  const profileForm = document.getElementById('profileForm');
  const profileDisplay = document.getElementById('profileDisplay');
  const cancelEditBtn = document.getElementById('cancelEditBtn');

  const avatarInput = document.getElementById('avatarInput');

  const addQualBtn = document.getElementById('addQualBtn');
  const qualForm = document.getElementById('qualForm');
  const cancelQualBtn = document.getElementById('cancelQualBtn');
  const qualificationsList = document.getElementById('qualificationsList');

  const addEmpBtn = document.getElementById('addEmpBtn');
  const empForm = document.getElementById('empForm');
  const cancelEmpBtn = document.getElementById('cancelEmpBtn');
  const employmentList = document.getElementById('employmentList');

  function showAlert(msg, type = 'success') {
    profileAlert.textContent = msg;
    profileAlert.className = `alert alert-${type}`;
    profileAlert.style.display = 'block';
    setTimeout(() => { profileAlert.style.display = 'none'; }, 3000);
  }

  let qualificationsCache = {
    degrees: [],
    certifications: [],
    licences: [],
    'short-courses': []
  };

  let employmentCache = [];

  async function loadProfile() {
    try {
      const response = await api.request('/profile/me');
      const { profile, degrees, certifications, licences, shortCourses, employmentHistory } = response.data;

      // Update basic fields if they exist
      userEmail.textContent = "My Profile"; 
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
        document.getElementById('linkedinUrl').value = profile.linkedin_url || '';
        document.getElementById('firstName').value = profile.first_name || '';
        document.getElementById('lastName').value = profile.last_name || '';
      }

      // Cache qualifications for rendering
      qualificationsCache.degrees = degrees || [];
      qualificationsCache.certifications = certifications || [];
      qualificationsCache.licences = licences || [];
      qualificationsCache['short-courses'] = shortCourses || [];
      employmentCache = employmentHistory || [];

      renderQualifications();
      renderEmployment();
    } catch (error) {
      if (error.message.includes('No token provided') || error.message.includes('Invalid') || error.message.includes('Unauthorized') || error.message.includes('jwt expired')) {
        api.clearToken();
        localStorage.removeItem('userRole');
        window.location.href = '/login';
      } else {
        showAlert(error.message, 'error');
      }
    }
  }

  function renderQualifications() {
    let allQuals = [];
    Object.keys(qualificationsCache).forEach(section => {
      qualificationsCache[section].forEach(q => {
        allQuals.push({ ...q, section });
      });
    });

    if (allQuals.length === 0) {
      qualificationsList.innerHTML = '<p style="color: var(--text-secondary); font-style: italic;">No qualifications added yet.</p>';
      return;
    }

    qualificationsList.innerHTML = allQuals.map(q => `
      <div class="qualification-card">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <h3 style="margin-bottom: 0.25rem;">${q.title}</h3>
            <p style="color: var(--primary-color); font-size: 0.9rem; text-transform: capitalize; margin-bottom: 0.5rem;">${q.section.replace('-', ' ')}</p>
            <p style="font-size: 0.85rem; color: var(--text-secondary);">Completed: ${new Date(q.completion_date).toLocaleDateString()}</p>
            <a href="${q.source_url}" target="_blank" style="font-size: 0.85rem; display: inline-block; margin-top: 0.5rem;">View Source</a>
          </div>
          <button class="btn btn-outline" style="padding: 0.2rem 0.5rem; font-size: 0.8rem; border-color: var(--danger-color); color: var(--danger-color);" onclick="deleteQualification('${q.section}', ${q.id})">Delete</button>
        </div>
      </div>
    `).join('');
  }

  function renderEmployment() {
    if (employmentCache.length === 0) {
      employmentList.innerHTML = '<p style="color: var(--text-secondary); font-style: italic;">No employment history added yet.</p>';
      return;
    }

    employmentList.innerHTML = employmentCache.map(e => `
      <div class="qualification-card">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <h3 style="margin-bottom: 0.25rem;">${e.role_title}</h3>
            <p style="color: var(--primary-color); font-size: 0.9rem; margin-bottom: 0.5rem;">${e.company_name}</p>
            <p style="font-size: 0.85rem; color: var(--text-secondary);">
              ${new Date(e.start_date).toLocaleDateString()} - ${e.end_date ? new Date(e.end_date).toLocaleDateString() : 'Present'}
            </p>
          </div>
          <button class="btn btn-outline" style="padding: 0.2rem 0.5rem; font-size: 0.8rem; border-color: var(--danger-color); color: var(--danger-color);" onclick="deleteEmployment(${e.id})">Delete</button>
        </div>
      </div>
    `).join('');
  }

  window.deleteEmployment = async (id) => {
    if (!confirm('Are you sure you want to delete this employment record?')) return;
    try {
      await api.request(`/profile/me/employment/${id}`, { method: 'DELETE' });
      showAlert('Employment record deleted');
      loadProfile();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  };

  window.deleteQualification = async (section, id) => {
    if (!confirm('Are you sure you want to delete this qualification?')) return;
    try {
      await api.request(`/profile/me/${section}/${id}`, { method: 'DELETE' });
      showAlert('Qualification deleted');
      loadProfile();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  };

  logoutBtn.addEventListener('click', () => {
    api.clearToken();
    localStorage.removeItem('userRole');
    window.location.href = '/login';
  });

  editProfileBtn.addEventListener('click', () => {
    profileDisplay.style.display = 'none';
    profileForm.style.display = 'block';
  });

  cancelEditBtn.addEventListener('click', () => {
    profileForm.style.display = 'none';
    profileDisplay.style.display = 'block';
  });

  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const bio = document.getElementById('bio').value;
    const linkedinUrl = document.getElementById('linkedinUrl').value;

    try {
      await api.request('/profile/me', {
        method: 'PUT',
        body: JSON.stringify({ 
          firstName,
          lastName,
          biography: bio, 
          linkedinUrl 
        })
      });
      showAlert('Profile updated successfully');
      profileForm.style.display = 'none';
      profileDisplay.style.display = 'block';
      loadProfile();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  });

  avatarInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file); // API expects 'image'

    try {
      const response = await api.request('/profile/me/image', {
        method: 'POST',
        body: formData
      });
      showAlert('Profile picture updated');
      loadProfile(); // reload to get new image
    } catch (error) {
      showAlert(error.message, 'error');
    }
  });

  addQualBtn.addEventListener('click', () => {
    qualForm.style.display = 'block';
  });

  cancelQualBtn.addEventListener('click', () => {
    qualForm.style.display = 'none';
    qualForm.reset();
  });

  qualForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = document.getElementById('qualType').value;
    const title = document.getElementById('qualTitle').value;
    const source_url = document.getElementById('qualUrl').value;
    const completion_date = document.getElementById('qualDate').value;

    try {
      await api.request(`/profile/me/${type}`, {
        method: 'POST',
        body: JSON.stringify({ title, source_url, completion_date })
      });
      showAlert('Qualification added');
      qualForm.style.display = 'none';
      qualForm.reset();
      loadProfile();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  });

  addEmpBtn.addEventListener('click', () => {
    empForm.style.display = 'block';
  });

  cancelEmpBtn.addEventListener('click', () => {
    empForm.style.display = 'none';
    empForm.reset();
  });

  empForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const company_name = document.getElementById('empCompany').value;
    const role_title = document.getElementById('empRole').value;
    const start_date = document.getElementById('empStart').value;
    const end_date = document.getElementById('empEnd').value || null;

    try {
      await api.request(`/profile/me/employment`, {
        method: 'POST',
        body: JSON.stringify({ company_name, role_title, start_date, end_date })
      });
      showAlert('Employment record added');
      empForm.style.display = 'none';
      empForm.reset();
      loadProfile();
    } catch (error) {
      showAlert(error.message, 'error');
    }
  });

  // Init
  loadProfile();
});
