
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const transactionList = document.getElementById("transaction-list");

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

function updateTracker() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const expenses = transactions
    .filter(item => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  document.getElementById("total-income").textContent = formatMoney(income);
  document.getElementById("total-expenses").textContent = formatMoney(expenses);
  document.getElementById("balance").textContent = formatMoney(income - expenses);

  transactionList.innerHTML = "";

  if (transactions.length === 0) {
    transactionList.innerHTML = "<p>No transactions yet. Add your first one above.</p>";
    return;
  }

  transactions.forEach(item => {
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

    value.textContent = (item.type === "income" ? "+" : "-") + formatMoney(item.amount);
    value.className = item.type;

    deleteButton.textContent = "Delete";
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      transactions = transactions.filter(transaction => transaction.id !== item.id);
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

  const transaction = {
    id: Date.now().toString() + Math.random().toString(16).slice(2),
    description,
    amount,
    type: typeInput.value,
    category: categoryInput.value,
    date: new Date().toLocaleDateString("en-NG")
  };

  transactions.unshift(transaction);
  saveTransactions();
  updateTracker();

  form.reset();
});

updateTracker();

