
const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transaction-list");
const filterCategory = document.getElementById("filter-category");
const emptyMessage = document.getElementById("empty-message");
const submitButton = document.getElementById("submit-btn");

const totalIncome = document.getElementById("total-income");
const totalExpenses = document.getElementById("total-expenses");
const currentBalance = document.getElementById("current-balance");

let transactions = JSON.parse(
    localStorage.getItem("expenseTransactions")
) || [];

let editingId = null;

// Set today's date automatically
dateInput.value = new Date().toISOString().split("T")[0];

// Save transactions in Local Storage
function saveTransactions() {
    localStorage.setItem(
        "expenseTransactions",
        JSON.stringify(transactions)
    );
}

// Format amounts as Kenyan Shillings
function formatCurrency(amount) {
    return "KSh " + amount.toLocaleString("en-KE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Update income, expenses and balance
function updateSummary() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expenses;

    totalIncome.textContent = formatCurrency(income);
    totalExpenses.textContent = formatCurrency(expenses);
    currentBalance.textContent = formatCurrency(balance);
}

// Display transactions
function renderTransactions() {
    transactionList.innerHTML = "";

    const selectedCategory = filterCategory.value;

    const filteredTransactions = transactions.filter(item => {
        return selectedCategory === "all" ||
            item.category === selectedCategory;
    });

    filteredTransactions.forEach(item => {
        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = item.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = item.category;

        const dateCell = document.createElement("td");
        dateCell.textContent = item.date;

        const typeCell = document.createElement("td");
        typeCell.textContent =
            item.type.charAt(0).toUpperCase() + item.type.slice(1);

        typeCell.className =
            item.type === "income" ? "income-text" : "expense-text";

        const amountCell = document.createElement("td");
        amountCell.textContent = formatCurrency(item.amount);
        amountCell.className =
            item.type === "income" ? "income-text" : "expense-text";

        const actionsCell = document.createElement("td");
        const actionButtons = document.createElement("div");
        actionButtons.className = "action-buttons";

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => {
            descriptionInput.value = item.description;
            amountInput.value = item.amount;
            typeInput.value = item.type;
            categoryInput.value = item.category;
            dateInput.value = item.date;

            editingId = item.id;
            submitButton.textContent = "Update Transaction";

            transactionForm.scrollIntoView({
                behavior: "smooth"
            });
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            const confirmed = confirm(
                "Are you sure you want to delete this transaction?"
            );

            if (confirmed) {
                transactions = transactions.filter(
                    transaction => transaction.id !== item.id
                );

                if (editingId === item.id) {
                    resetForm();
                }

                saveTransactions();
                renderTransactions();
            }
        });

        actionButtons.appendChild(editButton);
        actionButtons.appendChild(deleteButton);
        actionsCell.appendChild(actionButtons);

        row.appendChild(descriptionCell);
        row.appendChild(categoryCell);
        row.appendChild(dateCell);
        row.appendChild(typeCell);
        row.appendChild(amountCell);
        row.appendChild(actionsCell);

        transactionList.appendChild(row);
    });

    emptyMessage.style.display =
        filteredTransactions.length === 0 ? "block" : "none";

    if (transactions.length === 0) {
        emptyMessage.textContent =
            "No transactions yet. Add your first transaction!";
    } else if (filteredTransactions.length === 0) {
        emptyMessage.textContent =
            "No transactions in this category.";
    }

    updateSummary();
}

// Reset the form
function resetForm() {
    transactionForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];

    editingId = null;
    submitButton.textContent = "Add Transaction";
}

// Add or update a transaction
transactionForm.addEventListener("submit", event => {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !date || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid description, amount and date.");
        return;
    }

    if (editingId !== null) {
        const transaction = transactions.find(
            item => item.id === editingId
        );

        if (transaction) {
            transaction.description = description;
            transaction.amount = amount;
            transaction.type = type;
            transaction.category = category;
            transaction.date = date;
        }
    } else {
        const newTransaction = {
            id: Date.now().toString(),
            description: description,
            amount: amount,
            type: type,
            category: category,
            date: date
        };

        transactions.push(newTransaction);
    }

    saveTransactions();
    resetForm();
    renderTransactions();
});

// Filter transactions by category
filterCategory.addEventListener("change", renderTransactions);

// Show saved transactions when the page opens
renderTransactions();
