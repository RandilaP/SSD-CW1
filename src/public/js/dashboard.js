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

  const filterForm = document.getElementById('analyticsFilterForm');
  const filterYearSelect = document.getElementById('filterYear');
  const logoutBtn = document.getElementById('logoutBtn');
  let charts = {};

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

  async function loadDashboard(filters = {}) {
    try {
      let url = '/analytics/dashboard';
      const params = new URLSearchParams();
      if (filters.programme) params.append('programme', filters.programme);
      if (filters.year) params.append('year', filters.year);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await api.request(url);
      const data = response.data;

      // Update summary stats
      document.getElementById('statTotalAlumni').textContent = data.summary.totalAlumni;
      document.getElementById('statTotalBids').textContent = data.summary.totalBids;
      document.getElementById('statTotalFeatured').textContent = data.summary.totalFeatured;
      document.getElementById('statProfiles').textContent = data.summary.totalProfiles;

      renderCharts(data);
      renderGapInsights(data.skillsGap);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  }

  function renderCharts(data) {
    // Destroy existing charts if they exist
    Object.values(charts).forEach(c => c.destroy());

    // 1. Skills Gap Chart (Radar or Bar)
    charts.skillsGap = new Chart(document.getElementById('skillsGapChart'), {
      type: 'bar',
      data: {
        labels: data.skillsGap.map(g => g.skill),
        datasets: [{
          label: 'Alumni Count',
          data: data.skillsGap.map(g => g.alumniCount),
          backgroundColor: data.skillsGap.map(g => {
            if (g.severity === 'critical') return '#dc3545';
            if (g.severity === 'significant') return '#ffc107';
            return '#0d6efd';
          })
        }]
      },
      options: { 
        indexAxis: 'y', 
        responsive: true, 
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true }
        },
        scales: {
          x: {
            title: { display: true, text: 'Number of Alumni' },
            beginAtZero: true
          },
          y: {
            title: { display: true, text: 'Skills' }
          }
        }
      }
    });

    // 2. Industry Distribution (Pie)
    charts.industry = new Chart(document.getElementById('industryChart'), {
      type: 'pie',
      data: {
        labels: data.employment.map(e => e.industry),
        datasets: [{
          data: data.employment.map(e => e.count),
          backgroundColor: ['#0d6efd', '#6610f2', '#6f42c1', '#d63384', '#dc3545', '#fd7e14', '#ffc107', '#198754', '#20c997', '#0dcaf0']
        }]
      }
    });

    // 3. Job Titles (Horizontal Bar)
    charts.jobTitles = new Chart(document.getElementById('jobTitlesChart'), {
      type: 'bar',
      data: {
        labels: data.commonJobTitles.map(j => j.role_title),
        datasets: [{
          label: 'Count',
          data: data.commonJobTitles.map(j => j.count),
          backgroundColor: '#20c997'
        }]
      },
      options: { 
        indexAxis: 'y',
        scales: {
          x: { title: { display: true, text: 'Alumni Count' }, beginAtZero: true },
          y: { title: { display: true, text: 'Job Title' } }
        }
      }
    });

    // 4. Top Employers (Bar)
    charts.employers = new Chart(document.getElementById('employersChart'), {
      type: 'bar',
      data: {
        labels: data.topEmployers.map(e => e.company_name),
        datasets: [{
          label: 'Alumni Count',
          data: data.topEmployers.map(e => e.count),
          backgroundColor: '#0d6efd'
        }]
      },
      options: {
        scales: {
          x: { title: { display: true, text: 'Employer' } },
          y: { title: { display: true, text: 'Alumni Count' }, beginAtZero: true }
        }
      }
    });
    // 5. Geographical Distribution (Doughnut)
    charts.geo = new Chart(document.getElementById('geoChart'), {
      type: 'doughnut',
      data: {
        labels: data.geographical.map(g => g.location),
        datasets: [{
          data: data.geographical.map(g => g.count),
          backgroundColor: ['#fd7e14', '#ffc107', '#198754', '#0dcaf0', '#0d6efd']
        }]
      }
    });

    // 6. Registration Trends (Line)
    charts.reg = new Chart(document.getElementById('regChart'), {
      type: 'line',
      data: {
        labels: data.registrations.map(r => r.month),
        datasets: [{
          label: 'New Alumni',
          data: data.registrations.map(r => r.count),
          borderColor: '#0d6efd',
          tension: 0.3,
          fill: true,
          backgroundColor: 'rgba(13, 110, 253, 0.1)'
        }]
      },
      options: {
        scales: {
          x: { title: { display: true, text: 'Month' } },
          y: { title: { display: true, text: 'New Registrations' }, beginAtZero: true }
        }
      }
    });

    // 7. Employment Timeline (Line)
    charts.timeline = new Chart(document.getElementById('timelineChart'), {
      type: 'line',
      data: {
        labels: data.employmentTimeline.map(t => t.year),
        datasets: [{
          label: 'Job Starts',
          data: data.employmentTimeline.map(t => t.count),
          borderColor: '#198754',
          tension: 0.3
        }]
      },
      options: {
        scales: {
          x: { title: { display: true, text: 'Year' } },
          y: { title: { display: true, text: 'Job Starts' }, beginAtZero: true }
        }
      }
    });

    // 8. Profile Completeness (Doughnut)
    const pc = data.profileCompleteness;
    charts.profile = new Chart(document.getElementById('profileCompChart'), {
      type: 'doughnut',
      data: {
        labels: ['Complete (Bio + LinkedIn + Image)', 'Incomplete'],
        datasets: [{
          data: [pc.withBio, pc.total - pc.withBio],
          backgroundColor: ['#198754', '#e9ecef']
        }]
      }
    });

    // 9. Qualifications (Radar)
    const q = data.qualifications;
    charts.qual = new Chart(document.getElementById('qualChart'), {
      type: 'radar',
      data: {
        labels: ['Degrees', 'Certs', 'Licences', 'Short Courses'],
        datasets: [{
          label: 'Total Count',
          data: [q.degrees, q.certifications, q.licences, q.shortCourses],
          backgroundColor: 'rgba(102, 16, 242, 0.2)',
          borderColor: '#6610f2',
          pointBackgroundColor: '#6610f2'
        }]
      },
      options: {
        scales: {
          r: {
            beginAtZero: true
          }
        }
      }
    });
  }

  function renderGapInsights(gaps) {
    const list = document.getElementById('gapInsightsList');
    list.innerHTML = '';

    if (gaps.length === 0) {
      list.innerHTML = '<p style="color: var(--text-secondary);">No significant gaps detected.</p>';
      return;
    }

    gaps.slice(0, 5).forEach(gap => {
      const color = gap.severity === 'critical' ? '#dc3545' : (gap.severity === 'significant' ? '#ffc107' : '#0d6efd');
      const bg = gap.severity === 'critical' ? '#fff5f5' : (gap.severity === 'significant' ? '#fffbeb' : '#f0f7ff');
      
      const div = document.createElement('div');
      div.style.padding = '1rem';
      div.style.backgroundColor = bg;
      div.style.borderLeft = `4px solid ${color}`;
      div.style.borderRadius = '4px';
      
      div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="text-transform: capitalize;">${gap.skill}</strong>
          <span style="font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 10px; background: ${color}; color: white; text-transform: uppercase;">${gap.severity}</span>
        </div>
        <p style="font-size: 0.85rem; margin-top: 0.5rem; color: #444;">
          ${gap.alumniCount} alumni have acquired this skill independently. Consider integrating into the curriculum.
        </p>
      `;
      list.appendChild(div);
    });
  }

  filterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loadDashboard({
      programme: document.getElementById('filterProgramme').value,
      year: document.getElementById('filterYear').value
    });
  });

  document.getElementById('resetFilters').addEventListener('click', () => {
    filterForm.reset();
    loadDashboard();
  });

  document.getElementById('printBtn').addEventListener('click', () => {
    window.print();
  });

  // Init
  loadDashboard();
});
