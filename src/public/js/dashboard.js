document.addEventListener('DOMContentLoaded', () => {
  if (!api.getToken()) {
    window.location.href = '/login';
    return;
  }

  // Only admins can access the dashboard
  const userRole = localStorage.getItem('userRole');
  if (userRole !== 'admin') {
    window.location.href = '/profile';
    return;
  }

  const dashAlert = document.getElementById('dashAlert');
  const logoutBtn = document.getElementById('logoutBtn');

  function showAlert(msg, type = 'error') {
    dashAlert.textContent = msg;
    dashAlert.className = `alert alert-${type}`;
    dashAlert.style.display = 'block';
    setTimeout(() => { dashAlert.style.display = 'none'; }, 4000);
  }

  logoutBtn.addEventListener('click', () => {
    api.clearToken();
    localStorage.removeItem('userRole');
    window.location.href = '/login';
  });

  // Color palette for charts
  const COLORS = [
    '#0056b3', '#28a745', '#dc3545', '#ffc107',
    '#17a2b8', '#6f42c1', '#fd7e14', '#20c997',
    '#e83e8c', '#6610f2', '#007bff', '#343a40'
  ];

  async function loadDashboard() {
    try {
      const response = await api.request('/analytics/dashboard');
      const data = response.data;

      // Summary cards
      document.getElementById('totalAlumni').textContent = data.summary.totalAlumni;
      document.getElementById('totalProfiles').textContent = data.summary.totalProfiles;
      document.getElementById('totalBids').textContent = data.summary.totalBids;
      document.getElementById('totalFeatured').textContent = data.summary.totalFeatured;

      // 1. Qualification Distribution - Bar Chart
      new Chart(document.getElementById('qualChart'), {
        type: 'bar',
        data: {
          labels: ['Degrees', 'Certifications', 'Licences', 'Short Courses'],
          datasets: [{
            label: 'Count',
            data: [
              data.qualifications.degrees,
              data.qualifications.certifications,
              data.qualifications.licences,
              data.qualifications.shortCourses
            ],
            backgroundColor: COLORS.slice(0, 4)
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } }
        }
      });

      // 2. Registration Trends - Line Chart
      new Chart(document.getElementById('regChart'), {
        type: 'line',
        data: {
          labels: data.registrations.map(r => r.month),
          datasets: [{
            label: 'New Registrations',
            data: data.registrations.map(r => r.count),
            borderColor: COLORS[0],
            backgroundColor: 'rgba(0, 86, 179, 0.1)',
            fill: true,
            tension: 0.3
          }]
        },
        options: { responsive: true }
      });

      // 3. Employment by Company - Pie Chart
      new Chart(document.getElementById('empChart'), {
        type: 'pie',
        data: {
          labels: data.employment.map(e => e.company_name),
          datasets: [{
            data: data.employment.map(e => e.count),
            backgroundColor: COLORS
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 } } }
          }
        }
      });

      // 4. Skills Gap Analysis - Radar Chart
      new Chart(document.getElementById('skillsChart'), {
        type: 'radar',
        data: {
          labels: data.skillsGap.map(s => s.moduleCode),
          datasets: [{
            label: 'Alumni Coverage %',
            data: data.skillsGap.map(s => s.coveragePercent),
            backgroundColor: 'rgba(0, 86, 179, 0.2)',
            borderColor: COLORS[0],
            pointBackgroundColor: COLORS[0]
          }]
        },
        options: {
          responsive: true,
          scales: {
            r: { min: 0, max: 100, ticks: { stepSize: 20 } }
          }
        }
      });

      // 5. Profile Completeness - Doughnut Chart
      new Chart(document.getElementById('profileChart'), {
        type: 'doughnut',
        data: {
          labels: ['With Bio', 'Without Bio', 'With LinkedIn', 'Without LinkedIn', 'With Image', 'Without Image'],
          datasets: [{
            data: [
              data.profileCompleteness.withBio,
              data.profileCompleteness.withoutBio,
              data.profileCompleteness.withLinkedin,
              data.profileCompleteness.withoutLinkedin,
              data.profileCompleteness.withImage,
              data.profileCompleteness.withoutImage
            ],
            backgroundColor: [COLORS[1], COLORS[2], COLORS[4], COLORS[3], COLORS[5], COLORS[6]]
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 } } }
          }
        }
      });

      // 6. Bidding Trends - Line Chart
      new Chart(document.getElementById('bidChart'), {
        type: 'line',
        data: {
          labels: data.biddingTrends.map(b => b.bid_date),
          datasets: [
            {
              label: 'Average Bid (£)',
              data: data.biddingTrends.map(b => b.avg_amount),
              borderColor: COLORS[0],
              tension: 0.3
            },
            {
              label: 'Max Bid (£)',
              data: data.biddingTrends.map(b => b.max_amount),
              borderColor: COLORS[2],
              tension: 0.3,
              borderDash: [5, 5]
            }
          ]
        },
        options: { responsive: true }
      });

      // 7. Top Featured Alumni - Horizontal Bar Chart
      new Chart(document.getElementById('featuredChart'), {
        type: 'bar',
        data: {
          labels: data.topFeatured.map(f => `${f.first_name || ''} ${f.last_name || ''}`.trim() || f.email),
          datasets: [{
            label: 'Wins',
            data: data.topFeatured.map(f => f.win_count),
            backgroundColor: COLORS[5]
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          plugins: { legend: { display: false } }
        }
      });

      // 8. Monthly Active Users - Polar Area Chart
      new Chart(document.getElementById('mauChart'), {
        type: 'polarArea',
        data: {
          labels: data.monthlyActive.map(m => m.month),
          datasets: [{
            data: data.monthlyActive.map(m => m.active_users),
            backgroundColor: COLORS.map(c => c + '99')
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 } } }
          }
        }
      });

    } catch (error) {
      if (error.message.includes('Unauthorized') || error.message.includes('Forbidden') || error.message.includes('admin')) {
        showAlert('Access denied. Admin account required for the analytics dashboard.', 'error');
      } else {
        showAlert(error.message, 'error');
      }
    }
  }

  // Export CSV buttons
  document.querySelectorAll('.export-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const type = btn.dataset.type;
      try {
        const token = api.getToken();
        const response = await fetch(`/api/analytics/export/${type}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
          throw new Error('Export failed');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        showAlert('CSV downloaded successfully', 'success');
      } catch (error) {
        showAlert(error.message, 'error');
      }
    });
  });

  // Download chart as image
  document.querySelectorAll('canvas').forEach(canvas => {
    canvas.addEventListener('dblclick', () => {
      const link = document.createElement('a');
      link.download = `${canvas.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showAlert('Chart image downloaded', 'success');
    });
  });

  loadDashboard();
});
