// 📊 charts.js – Visual analytics for account
document.addEventListener("DOMContentLoaded", () => {
  const ctx = document.getElementById("balanceChart");
  if (!ctx) return;

  const checkingBalance = parseInt(localStorage.getItem('checkingBalance')) || 5000;
  const savingsBalance = parseInt(localStorage.getItem('savingsBalance')) || 10000;

  new Chart(ctx, {
    type: "line",
    data: {
      labels: ["6 months ago", "5 months ago", "4 months ago", "3 months ago", "2 months ago", "Last month", "Today"],
      datasets: [
        {
          label: "Checking Balance",
          data: [
            checkingBalance - 2000,
            checkingBalance - 1500,
            checkingBalance - 1000,
            checkingBalance - 500,
            checkingBalance + 200,
            checkingBalance + 500,
            checkingBalance
          ],
          borderColor: "#0044cc",
          backgroundColor: "rgba(0, 68, 204, 0.05)",
          fill: true,
          tension: 0.3,
        },
        {
          label: "Savings Balance",
          data: [
            savingsBalance - 1000,
            savingsBalance - 500,
            savingsBalance,
            savingsBalance + 500,
            savingsBalance + 800,
            savingsBalance + 1000,
            savingsBalance
          ],
          borderColor: "#00b4d8",
          backgroundColor: "rgba(0, 180, 216, 0.05)",
          fill: true,
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "top" },
      },
      scales: {
        y: { beginAtZero: true },
      },
    },
  });
});
