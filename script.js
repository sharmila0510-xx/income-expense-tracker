
// Get HTML Elements
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expensesElement = document.getElementById("expenses");
const transactionList = document.getElementById("transactionList");

// Get Filter Element
const filterType = document.getElementById("filterType");

// Track the transaction being edited
let editingTransactionId = null;

// Load saved transactions
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Add or Update Transaction
transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Get input values
    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Get error elements
    const descriptionError = document.getElementById("descriptionError");
    const amountError = document.getElementById("amountError");
    const categoryError = document.getElementById("categoryError");
    const dateError = document.getElementById("dateError");

    // Clear previous error messages
    descriptionError.textContent = "";
    amountError.textContent = "";
    categoryError.textContent = "";
    dateError.textContent = "";

    let isValid = true;

    // Validate description
    if (description === "") {
        descriptionError.textContent = "Please enter a description.";
        isValid = false;
    }

    // Validate amount
    if (!Number.isFinite(amount) || amount <= 0 || amountInput.value.trim() === "") {
        amountError.textContent = "Please enter an amount greater than zero.";
        isValid = false;
    }

    // Validate category
    if (category === "") {
        categoryError.textContent = "Please select a category.";
        isValid = false;
    }

    // Validate date
    if (date === "") {
        dateError.textContent = "Please select a date.";
        isValid = false;
    }

    // Stop if any field is invalid
    if (!isValid) {
        return;
    }

    if (editingTransactionId !== null) {
        // Update existing transaction
        transactions = transactions.map(transaction => {
            if (transaction.id === editingTransactionId) {
                return {
                    id: transaction.id,
                    description: description,
                    amount: amount,
                    type: type,
                    category: category,
                    date: date
                };
            }
            return transaction;
        });

        editingTransactionId = null;
    } else {
        // Create new transaction
        const transaction = {
            id: Date.now(),
            description: description,
            amount: amount,
            type: type,
            category: category,
            date: date
        };

        transactions.push(transaction);
    }

    saveTransactions();
    displayTransactions();
    updateSummary();

    transactionForm.reset();

    // Reset form button text
    const submitButton = transactionForm.querySelector('button[type="submit"]');
    submitButton.textContent = "Add Transaction";
});

// Save Transactions
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Display Transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    // Filter transactions
    const filteredTransactions = transactions.filter(function (transaction) {
        return filterType.value === "All" ||
            transaction.type === filterType.value;
    });

    // Show empty message
    if (filteredTransactions.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";

        emptyMessage.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found for this filter.";

        transactionList.appendChild(emptyMessage);
        return;
    }

    // Display filtered transactions
    filteredTransactions.slice().reverse().forEach(transaction => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");
        details.className = "transaction-details";

        const name = document.createElement("h3");
        name.textContent = transaction.description;

        const info = document.createElement("p");
        info.textContent = `${transaction.category} • ${transaction.date}`;

        details.append(name, info);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const amount = document.createElement("span");
        amount.className = transaction.type.toLowerCase();
        amount.textContent =
            `${transaction.type === "Income" ? "+" : "-"}₹${transaction.amount.toFixed(2)}`;

        // Edit Button
        const editButton = document.createElement("button");
        editButton.className = "delete-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editTransaction(transaction.id);
        });

        // Delete Button
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        actions.append(amount, editButton, deleteButton);
        item.append(details, actions);

        transactionList.appendChild(item);
    });
}

// Filter Transactions
filterType.addEventListener("change", function () {
    displayTransactions();
});

// Edit Transaction
function editTransaction(id) {
    const transaction = transactions.find(item => item.id === id);

    if (!transaction) {
        return;
    }

    // Fill form with existing transaction details
    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;

    editingTransactionId = id;

    // Change submit button text
    const submitButton = transactionForm.querySelector('button[type="submit"]');
    submitButton.textContent = "Update Transaction";

    // Scroll to form
    transactionForm.scrollIntoView({ behavior: "smooth" });
}

// Update Summary
function updateSummary() {
    const totalIncome = transactions
        .filter(transaction => transaction.type === "Income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const totalExpenses = transactions
        .filter(transaction => transaction.type === "Expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const balance = totalIncome - totalExpenses;

    balanceElement.textContent = `₹${balance.toFixed(2)}`;
    incomeElement.textContent = `₹${totalIncome.toFixed(2)}`;
    expensesElement.textContent = `₹${totalExpenses.toFixed(2)}`;
}

// Delete Transaction
function deleteTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);

    // Cancel editing if the edited transaction is deleted
    if (editingTransactionId === id) {
        editingTransactionId = null;
        transactionForm.reset();

        const submitButton = transactionForm.querySelector('button[type="submit"]');
        submitButton.textContent = "Add Transaction";
    }

    saveTransactions();
    displayTransactions();
    updateSummary();
}

// Initial Display
displayTransactions();
updateSummary();
// Dark / Light Mode
const themeToggle = document.getElementById("themeToggle");

// Load saved theme
let currentTheme = localStorage.getItem("theme") || "light";

// Apply saved theme
document.body.classList.toggle("dark-mode", currentTheme === "dark");

// Update button text
themeToggle.textContent = currentTheme === "dark" ? "Light Mode" : "Dark Mode";

// Toggle theme when button is clicked
themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");

    currentTheme = document.body.classList.contains("dark-mode")
        ? "dark"
        : "light";

    localStorage.setItem("theme", currentTheme);

    themeToggle.textContent = currentTheme === "dark"
        ? "Light Mode"
        : "Dark Mode";
});