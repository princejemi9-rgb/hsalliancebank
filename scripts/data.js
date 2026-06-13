// 💰 data.js – Transaction & Profile Mock Data

// const transactions = [
//   { date: "2019-01-15", description: "Rent Payment", amount: -1200, type: "debit" },
//   { date: "2019-06-30", description: "Salary Credit", amount: 3500, type: "credit" },
//   { date: "2020-04-05", description: "Car Purchase", amount: -15000, type: "debit" },
//   { date: "2021-09-12", description: "Stock Dividend", amount: 2000, type: "credit" },
//   { date: "2022-03-01", description: "Hospital Bill", amount: -800, type: "debit" },
//   { date: "2023-07-18", description: "Real Estate Return", amount: 12000, type: "credit" },
//   { date: "2024-05-10", description: "Flight Ticket", amount: -550, type: "debit" },
//   { date: "2025-01-20", description: "Business Income", amount: 7000, type: "credit" },
// ];

// function populateTransactions() {
//   const tableBody = document.getElementById("transactions-body");
//   if (!tableBody) return;

//   transactions.forEach((tx) => {
//     const row = document.createElement("tr");
//     row.innerHTML = `
//       <td>${tx.date}</td>
//       <td>${tx.description}</td>
//       <td style="color:${tx.type === "credit" ? "green" : "red"};">
//         ${tx.type === "credit" ? "+" : "-"}$${Math.abs(tx.amount).toLocaleString()}
//       </td>
//     `;
//     tableBody.appendChild(row);
//   });
// }
// document.addEventListener("DOMContentLoaded", populateTransactions);

// 🌍 Currency Options
const currencies = ["USD", "EUR", "GBP", "JPY", "CAD", "NGN", "BTC", "ETH"];
function populateCurrencies() {
  const select = document.getElementById("currency-select");
  if (!select) return;
  currencies.forEach((cur) => {
    const opt = document.createElement("option");
    opt.value = cur;
    opt.textContent = cur;
    select.appendChild(opt);
  });
}
document.addEventListener("DOMContentLoaded", populateCurrencies);
