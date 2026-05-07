// Smart Ads Manager - Client-side JavaScript

document.addEventListener('DOMContentLoaded', () => {
  initPerformanceChart();
  initFormHandlers();
  highlightActiveSidebarLink();
});

// ==================
// Performance Chart
// ==================
function initPerformanceChart() {
  const canvas = document.getElementById('performanceChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Clicks',
          data: [0, 0, 0, 0, 0, 0, 0],
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
        {
          label: 'Impressions',
          data: [0, 0, 0, 0, 0, 0, 0],
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
        {
          label: 'Conversions',
          data: [0, 0, 0, 0, 0, 0, 0],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: 'index',
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            usePointStyle: true,
            padding: 20,
            font: { family: 'Inter', size: 12 },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(0,0,0,0.05)' },
          ticks: { font: { family: 'Inter', size: 11 } },
        },
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Inter', size: 11 } },
        },
      },
    },
  });
}

// ==================
// Form Handlers
// ==================
function initFormHandlers() {
  // Bidding strategy toggle
  const biddingSelect = document.getElementById('biddingStrategy');
  if (biddingSelect) {
    biddingSelect.addEventListener('change', (e) => {
      const targetFields = document.getElementById('targetFields');
      if (targetFields) {
        const showTarget = ['target_cpa', 'target_roas'].includes(e.target.value);
        targetFields.style.display = showTarget ? 'flex' : 'none';
      }
    });
  }

  // Character counter for headlines/descriptions
  document.querySelectorAll('textarea[name="headlines"], textarea[name="descriptions"]').forEach(textarea => {
    textarea.addEventListener('input', () => {
      const lines = textarea.value.split('\n').filter(l => l.trim());
      const maxLen = textarea.name === 'headlines' ? 30 : 90;
      const max = textarea.name === 'headlines' ? 15 : 4;

      let feedback = `${lines.length}/${max} items`;
      const overLimit = lines.filter(l => l.length > maxLen);
      if (overLimit.length > 0) {
        feedback += ` (${overLimit.length} over ${maxLen} chars)`;
      }

      let helpEl = textarea.nextElementSibling;
      if (!helpEl || !helpEl.classList.contains('char-counter')) {
        helpEl = document.createElement('div');
        helpEl.className = 'char-counter form-text';
        textarea.parentNode.insertBefore(helpEl, textarea.nextSibling);
      }
      helpEl.textContent = feedback;
      helpEl.className = `char-counter form-text ${overLimit.length > 0 ? 'text-danger' : 'text-muted'}`;
    });
  });
}

// ==================
// Sidebar Active Link
// ==================
function highlightActiveSidebarLink() {
  const path = window.location.pathname;
  document.querySelectorAll('.sidebar-link').forEach(link => {
    if (link.getAttribute('href') === path) {
      link.classList.add('active');
    }
  });
}

// ==================
// Password Toggle
// ==================
function togglePassword(inputId) {
  const input = document.getElementById(inputId);
  const icon = input.nextElementSibling?.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    if (icon) icon.className = 'bi bi-eye-slash';
  } else {
    input.type = 'password';
    if (icon) icon.className = 'bi bi-eye';
  }
}

// ==================
// Delete Campaign
// ==================
async function deleteCampaign(id) {
  if (!confirm('Are you sure you want to delete this campaign?')) return;

  try {
    const res = await fetch(`/campaigns/${id}`, {
      method: 'DELETE',
      headers: { 'Accept': 'application/json' },
    });
    if (res.ok) {
      window.location.reload();
    }
  } catch (err) {
    console.error('Delete failed:', err);
  }
}

// ==================
// Delete Ad
// ==================
async function deleteAd(id) {
  if (!confirm('Are you sure you want to delete this ad?')) return;

  try {
    const res = await fetch(`/ads/${id}`, {
      method: 'DELETE',
      headers: { 'Accept': 'application/json' },
    });
    if (res.ok) {
      window.location.reload();
    }
  } catch (err) {
    console.error('Delete failed:', err);
  }
}

// ==================
// Delete Keyword
// ==================
async function deleteKeyword(id) {
  if (!confirm('Are you sure you want to delete this keyword?')) return;

  try {
    const res = await fetch(`/keywords/${id}`, {
      method: 'DELETE',
      headers: { 'Accept': 'application/json' },
    });
    if (res.ok) {
      window.location.reload();
    }
  } catch (err) {
    console.error('Delete failed:', err);
  }
}
