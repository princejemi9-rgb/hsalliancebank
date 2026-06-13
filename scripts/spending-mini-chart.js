document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('spendingMiniChart');
  if (!canvas) return;

  // Mini chart values (UI-only). If a real dataset is added later, map it here.
  const now = new Date();
  const labels = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
  }

  const checking = parseFloat(localStorage.getItem('checkingBalance'));
  const base = Number.isFinite(checking) ? Math.max(100, checking * 0.02) : 1200;

  // Create a plausible spending trend using recent transactions as a hint if available.
  // (If nothing is present, fallback to a deterministic-ish series.)
  const series = [
    base * 0.55,
    base * 0.7,
    base * 0.62,
    base * 0.78,
    base * 0.9,
    base * 0.83,
    base * 0.96
  ];

  const ctx = canvas.getContext('2d');

  // If Chart.js already instantiated somehow, avoid double render.
  if (canvas.__miniChart) {
    try {
      canvas.__miniChart.destroy();
    } catch (_) {
      // ignore
    }
  }

  canvas.__miniChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Spending',
          data: series.map(v => Math.round(v)),
          borderColor: '#0044cc',
          backgroundColor: 'rgba(0, 68, 204, 0.08)',
          fill: true,
          tension: 0.35,
          pointRadius: 0,
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: true }
      },
      scales: {
        x: {
          display: false
        },
        y: {
          display: false
        }
      }
    }
  });
});

