

const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const transactionList = document.getElementById("transaction-list");
const filterInput = document.getElementById("transaction-filter");

let transactions = JSON.parse(
  localStorage.getItem("transactions") || "[]"
);

function saveTransactions() {
  localStorage.setItem(
    "transactions",
    JSON.stringify(transactions)
  );
}

function formatMoney(amount) {
  return "₦" + amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function getCurrentMonthKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return year + "-" + month;
}

function getMonthKey(item) {
  if (item.monthKey) {
    return item.monthKey;
  }

  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(
    item.date || ""
  );

  if (match) {
    return match[3] + "-" + match[2].padStart(2, "0");
  }

  return "";
}

function updateTracker() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const expenses = transactions
    .filter(item => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  const currentMonth = getCurrentMonthKey();

  const monthlyTransactions = transactions.filter(
    item => getMonthKey(item) === currentMonth
  );

  const monthlyIncome = monthlyTransactions
    .filter(item => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const monthlyExpenses = monthlyTransactions
    .filter(item => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  document.getElementById("total-income").textContent =
    formatMoney(income);

  document.getElementById("total-expenses").textContent =
    formatMoney(expenses);

  document.getElementById("balance").textContent =
    formatMoney(income - expenses);

  document.getElementById("monthly-income").textContent =
    formatMoney(monthlyIncome);

  document.getElementById("monthly-expenses").textContent =
    formatMoney(monthlyExpenses);

  document.getElementById("monthly-balance").textContent =
    formatMoney(monthlyIncome - monthlyExpenses);

  renderTransactions();
  renderExpenseChart();
}

function renderTransactions() {
  transactionList.innerHTML = "";

  const selectedFilter = filterInput.value;

  const filteredTransactions = transactions.filter(item =>
    selectedFilter === "all" || item.type === selectedFilter
  );

  if (filteredTransactions.length === 0) {
    const message = document.createElement("p");
    message.textContent = "No transactions found.";
    transactionList.appendChild(message);
    return;
  }

  filteredTransactions.forEach(item => {
    const row = document.createElement("div");
    row.className = "transaction";

    const details = document.createElement("div");

    const title = document.createElement("strong");
    title.textContent = item.description;

    const info = document.createElement("p");
    info.textContent = item.category + " • " + item.date;
    info.style.textAlign = "left";

    const value = document.createElement("strong");

    value.textContent =
      (item.type === "income" ? "+" : "-") +
      formatMoney(item.amount);

    value.className = item.type;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", () => {
      transactions = transactions.filter(
        transaction => transaction.id !== item.id
      );

      saveTransactions();
      updateTracker();
    });

    details.append(title, info);
    row.append(details, value, deleteButton);
    transactionList.appendChild(row);
  });
}

function renderExpenseChart() {
  const chart = document.getElementById("expense-chart");
  const legend = document.getElementById("expense-legend");

  const colors = [
    "#2563eb",
    "#16a34a",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#06b6d4",
    "#ec4899",
    "#64748b"
  ];

  const totals = {};

  transactions
    .filter(item => item.type === "expense")
    .forEach(item => {
      const category = item.category || "Other";

      totals[category] =
        (totals[category] || 0) + item.amount;
    });

  const entries = Object.entries(totals);

  const total = entries.reduce(
    (sum, item) => sum + item[1],
    0
  );

  legend.innerHTML = "";

  if (total === 0) {
    chart.style.background = "#e5e7eb";

    const message = document.createElement("p");
    message.textContent =
      "Add an expense to see your spending breakdown.";

    legend.appendChild(message);
    return;
  }

  let start = 0;
  const gradients = [];

  entries.forEach(([category, amount], index) => {
    const percentage = (amount / total) * 100;
    const end = start + percentage;
    const color = colors[index % colors.length];

    gradients.push(`${color} ${start}% ${end}%`);
    start = end;

    const item = document.createElement("div");

    item.style.display = "flex";
    item.style.justifyContent = "space-between";
    item.style.alignItems = "center";
    item.style.gap = "10px";
    item.style.margin = "12px 0";

    const label = document.createElement("span");

    label.textContent =
      `${category} (${percentage.toFixed(1)}%)`;

    const amountLabel = document.createElement("strong");
    amountLabel.textContent = formatMoney(amount);

    const marker = document.createElement("span");

    marker.style.display = "inline-block";
    marker.style.width = "12px";
    marker.style.height = "12px";
    marker.style.borderRadius = "50%";
    marker.style.background = color;
    marker.style.marginRight = "8px";

    const left = document.createElement("div");
    left.append(marker, label);

    item.append(left, amountLabel);
    legend.appendChild(item);
  });

  chart.style.background =
    `conic-gradient(${gradients.join(", ")})`;
}

function exportTransactionsToCSV() {
  if (transactions.length === 0) {
    alert("There are no transactions to export.");
    return;
  }

  const headers = [
    "Description",
    "Amount",
    "Type",
    "Category",
    "Date"
  ];

  const rows = transactions.map(item => [
    item.description,
    item.amount,
    item.type,
    item.category,
    item.date
  ]);

  function escapeCSV(value) {
    return '"' + String(value ?? "").replace(/"/g, '""') + '"';
  }

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map(row => row.map(escapeCSV).join(","))
  ].join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement("a");

  downloadLink.href = url;
  downloadLink.download = "my-expense-transactions.csv";

  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);

  URL.revokeObjectURL(url);
}

document.getElementById("export-csv").addEventListener(
  "click",
  exportTransactionsToCSV
);

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);

  if (
    !description ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    alert("Please enter a description and a valid amount.");
    return;
  }

  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  const transaction = {
    id: Date.now().toString() +
      Math.random().toString(16).slice(2),

    description: description,
    amount: amount,
    type: typeInput.value,
    category: categoryInput.value,

    date: now.toLocaleDateString("en-NG"),

    monthKey: year + "-" + month
  };

  transactions.unshift(transaction);

  saveTransactions();
  updateTracker();

  form.reset();
});

filterInput.addEventListener("change", renderTransactions);

updateTracker();
