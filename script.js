
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const transactionList = document.getElementById("transaction-list");
const filterInput = document.getElementById("transaction-filter");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function formatMoney(amount) {
  return "₦" + amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function getMonthKey(item) {
  if (item.monthKey) return item.monthKey;

  // Support transactions saved by the earlier version.
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(item.date || "");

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

  const currentMonth = new Date().toISOString().slice(0, 7);

  const monthlyTransactions = transactions.filter(
    item => getMonthKey(item) === currentMonth
  );

  const monthlyIncome = monthlyTransactions
    .filter(item => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const monthlyExpenses = monthlyTransactions
    .filter(item => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  document.getElementById("total-income").textContent = formatMoney(income);
  document.getElementById("total-expenses").textContent = formatMoney(expenses);
  document.getElementById("balance").textContent = formatMoney(income - expenses);

  document.getElementById("monthly-income").textContent = formatMoney(monthlyIncome);
  document.getElementById("monthly-expenses").textContent = formatMoney(monthlyExpenses);
  document.getElementById("monthly-balance").textContent =
    formatMoney(monthlyIncome - monthlyExpenses);

  renderTransactions();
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
    const info = document.createElement("p");
    const value = document.createElement("strong");
    const deleteButton = document.createElement("button");

    title.textContent = item.description;
    info.textContent = item.category + " • " + item.date;
    info.style.textAlign = "left";

    value.textContent =
      (item.type === "income" ? "+" : "-") + formatMoney(item.amount);

    value.className = item.type;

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

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);

  if (!description || !Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a description and a valid amount.");
    return;
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  const transaction = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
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


