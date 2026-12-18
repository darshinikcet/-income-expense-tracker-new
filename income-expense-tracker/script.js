const STORAGE_KEY = "money-map-transactions";
const THEME_KEY = "money-map-theme";

let transactions = loadTransactions();
let activeFilter = "all";

const form = document.querySelector("#transaction-form");
const dateInput = document.querySelector("#date");
const transactionList = document.querySelector("#transaction-list");
const emptyState = document.querySelector("#empty-state");
const filterType = document.querySelector("#filter-type");
const formStatus = document.querySelector("#form-status");
const themeToggle = document.querySelector("#theme-toggle");

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});
const formatCurrency = (amount) => currencyFormatter.format(amount);
const formatDate = (date) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(`${date}T00:00:00`));
const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function loadTransactions() {
  try {
    const savedTransactions = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedTransactions) ? savedTransactions : [];
  } catch (error) {
    console.error("Could not load saved transactions.", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function getTotals() {
  return transactions.reduce((totals, { amount, type }) => {
    if (type === "income") totals.income += amount;
    if (type === "expense") totals.expense += amount;
    return totals;
  }, { income: 0, expense: 0 });
}

function updateSummary() {
  const { income, expense } = getTotals();
  document.querySelector("#total-income").textContent = formatCurrency(income);
  document.querySelector("#total-expenses").textContent = formatCurrency(expense);
  document.querySelector("#balance").textContent = formatCurrency(income - expense);
  document.querySelector("#transaction-count").textContent = transactions.length;
}

function getFilteredTransactions() {
  return transactions
    .filter(({ type }) => activeFilter === "all" || type === activeFilter)
    .sort((a, b) => new Date(b.date) - new Date(a.date) || b.createdAt - a.createdAt);
}

function renderTransactions() {
  const visibleTransactions = getFilteredTransactions();
  transactionList.innerHTML = visibleTransactions.map((transaction) => {
    const { id, description, amount, type, category, date } = transaction;
    const sign = type === "income" ? "+" : "−";
    const icon = type === "income" ? "↑" : "↓";
    return `
      <article class="transaction ${type}">
        <div class="transaction-icon" aria-hidden="true">${icon}</div>
        <div>
          <p class="transaction-name">${escapeHtml(description)}</p>
          <p class="transaction-meta">${escapeHtml(category)} · ${formatDate(date)}</p>
        </div>
        <p class="transaction-amount">${sign}${formatCurrency(amount)}</p>
        <button class="delete-button" type="button" data-id="${id}" aria-label="Delete ${escapeHtml(description)}">×</button>
      </article>`;
  }).join("");

  const hasVisibleTransactions = visibleTransactions.length > 0;
  transactionList.hidden = !hasVisibleTransactions;
  emptyState.hidden = hasVisibleTransactions;
  if (!hasVisibleTransactions && transactions.length > 0) {
    emptyState.querySelector("h3").textContent = "No matching transactions";
    emptyState.querySelector("p").textContent = "Try changing the filter to see other entries.";
  } else {
    emptyState.querySelector("h3").textContent = "No transactions yet";
    emptyState.querySelector("p").textContent = "Add your first income or expense to start tracking.";
  }
}

function renderCategoryChart() {
  const categoryTotals = transactions
    .filter(({ type }) => type === "expense")
    .reduce((totals, { category, amount }) => ({ ...totals, [category]: (totals[category] || 0) + amount }), {});
  const categories = Object.entries(categoryTotals).sort(([, a], [, b]) => b - a);
  const chart = document.querySelector("#category-chart");
  const chartEmpty = document.querySelector("#chart-empty");
  const maxValue = categories[0]?.[1] || 0;

  chart.innerHTML = categories.map(([category, total]) => `
    <div class="category-row">
      <span class="category-name">${escapeHtml(category)}</span>
      <div class="bar-track" role="progressbar" aria-label="${escapeHtml(category)} spending" aria-valuenow="${total}" aria-valuemin="0" aria-valuemax="${maxValue}">
        <div class="bar-fill" style="width: ${(total / maxValue) * 100}%"></div>
      </div>
      <span class="category-total">${formatCurrency(total)}</span>
    </div>`).join("");
  chart.hidden = categories.length === 0;
  chartEmpty.hidden = categories.length > 0;
}

function renderApp() {
  updateSummary();
  renderTransactions();
  renderCategoryChart();
}

function setFieldError(fieldName, message) {
  const field = document.querySelector(`#${fieldName}`);
  const error = document.querySelector(`#${fieldName}-error`);
  field.setAttribute("aria-invalid", Boolean(message));
  error.textContent = message;
}

function validateForm(formData) {
  const errors = {};
  if (!formData.description.trim()) errors.description = "Please enter a description.";
  if (!formData.amount || Number.isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) errors.amount = "Amount must be a positive number.";
  if (!formData.type) errors.type = "Please choose a type.";
  if (!formData.category) errors.category = "Please choose a category.";
  if (!formData.date) errors.date = "Please choose a date.";
  ["description", "amount", "type", "category", "date"].forEach((field) => setFieldError(field, errors[field] || ""));
  return Object.keys(errors).length === 0;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
}

function handleSubmit(event) {
  event.preventDefault();
  const formData = Object.fromEntries(new FormData(form).entries());
  if (!validateForm(formData)) {
    formStatus.textContent = "Please fix the highlighted fields.";
    return;
  }
  transactions.push({
    id: createId(),
    description: formData.description.trim(),
    amount: Number(formData.amount),
    type: formData.type,
    category: formData.category,
    date: formData.date,
    createdAt: Date.now(),
  });
  saveTransactions();
  form.reset();
  dateInput.value = getToday();
  formStatus.textContent = "Transaction added.";
  renderApp();
}

function getToday() {
  return new Date().toISOString().split("T")[0];
}

function exportCsv() {
  if (transactions.length === 0) {
    formStatus.textContent = "Add a transaction before exporting.";
    return;
  }
  const headers = ["Description", "Amount", "Type", "Category", "Date"];
  const rows = transactions.map(({ description, amount, type, category, date }) => [description, amount, type, category, date]);
  const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "money-map-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === "dark" ? "☼" : "◐";
  themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
  localStorage.setItem(THEME_KEY, theme);
}

form.addEventListener("submit", handleSubmit);
filterType.addEventListener("change", ({ target }) => { activeFilter = target.value; renderTransactions(); });
transactionList.addEventListener("click", ({ target }) => {
  if (!target.matches(".delete-button")) return;
  transactions = transactions.filter(({ id }) => id !== target.dataset.id);
  saveTransactions();
  renderApp();
});
document.querySelector("#export-button").addEventListener("click", exportCsv);
themeToggle.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

dateInput.value = getToday();
applyTheme(localStorage.getItem(THEME_KEY) || "light");
renderApp();
