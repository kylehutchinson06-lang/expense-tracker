// Creates the empty array to store the expense data
const allExpenses = [];

let total = 0; // Keeps track of the total amount spent
let editingExpense = null; // Keeps track of the expense being edited
let editingLi = null; // Keeps track of the list item being edited

const nameinput = document.getElementById("name");
const amountinput = document.getElementById("amount");
const categoryinput = document.getElementById("category");
const dateinput = document.getElementById("date");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const categorySummary = document.getElementById("categorySummary");
const categoryFilter = document.getElementById("categoryFilter");
const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");
const clearFilters = document.getElementById("clearFilters");

const myExpense = document.getElementById("myExpense");

const totalSpent = document.getElementById("totalSpent");
const expenseList = document.getElementById("expenseList");

myExpense.addEventListener("submit", (e) => {
    e.preventDefault();

    // Validate expense information
    if (
        nameinput.value.trim() === "" ||
        amountinput.value === "" ||
        Number(amountinput.value) <= 0 ||
        !Number.isFinite(Number(amountinput.value)) ||
        categoryinput.value === "" ||
        dateinput.value === ""
    ) {
        alert("Please enter valid information for all fields.");
        return;
    }

    const expenseData = {
        name: nameinput.value,
        amount: amountinput.value,
        category: categoryinput.value,
        date: dateinput.value
    };

    // Check whether we are editing or adding an expense
    if (editingExpense !== null) {

        // Subtract the old amount from the total
        total -= Number(editingExpense.amount);

        editingExpense.name = expenseData.name;
        editingExpense.amount = expenseData.amount;
        editingExpense.category = expenseData.category;
        editingExpense.date = expenseData.date;

        // Add the new amount to the total
        total += Number(expenseData.amount);

    } else {

        // Add a new expense to the array
        allExpenses.push(expenseData);

        // Add the new amount to the total
        total += Number(expenseData.amount);
    }

    totalSpent.textContent = total.toFixed(2);

    // Update the existing expense or create a new one
    if (editingLi !== null) {

        // Update the existing list item
        editingLi.querySelector(".expense-name").textContent =
            editingExpense.name;

        editingLi.querySelector(".expense-amount").textContent =
            `$${Number(editingExpense.amount).toFixed(2)}`;

        editingLi.querySelector(".expense-category").textContent =
            editingExpense.category;

        editingLi.querySelector(".expense-date").textContent =
            editingExpense.date;
        // Reset editing mode
        editingExpense = null;
        editingLi = null;

        submitButton.textContent = "Add Expense";
        cancelEditButton.hidden = true;

    } else {
        displayExpense(expenseData);
    }

    // Update the category summary and save expenses
    updateCategorySummary();
    saveExpenses();
    filterExpenses(); // Reapply the filter to show the correct expenses
    // Reset the expense form after submission
    myExpense.reset();
});

// Cancel editing functionality
cancelEditButton.addEventListener("click", () => {

    editingExpense = null;
    editingLi = null;

    myExpense.reset();

    submitButton.textContent = "Add Expense";
    cancelEditButton.hidden = true;
});

// Calculate and display spending by category
function updateCategorySummary() {

    const categoryTotals = {
        food: 0,
        transportation: 0,
        entertainment: 0,
        utilities: 0,
        other: 0
    };

    allExpenses.forEach(expense => {
        categoryTotals[expense.category] += Number(expense.amount);
    });

    // Clear the existing category summary
    categorySummary.innerHTML = "";

    // Update the category summary
    for (const [category, total] of Object.entries(categoryTotals)) {

        const li = document.createElement("li");

        li.textContent =
            `${category.charAt(0).toUpperCase() + category.slice(1)}: $${total.toFixed(2)}`;

        categorySummary.appendChild(li);
    }
}

// Save expense data to local storage
function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(allExpenses));
}
// Load expense data from local storage
function loadExpenses() {
    const savedExpenses = localStorage.getItem("expenses");

    if (savedExpenses) {
        allExpenses.push(...JSON.parse(savedExpenses));
        allExpenses.forEach(expense => {
            displayExpense(expense);
            total += Number(expense.amount);
        });
        totalSpent.textContent = total.toFixed(2);
    }
}
// Display the expense data on the webpage
function displayExpense(expenseData) {
    // Create a new list item
        const newLi = document.createElement("li");

        // Expense name
        const expenseName = document.createElement("span");
        expenseName.textContent = expenseData.name;
        expenseName.classList.add("expense-name");

        // Expense amount
        const expenseAmount = document.createElement("span");
        expenseAmount.textContent = `$${Number(expenseData.amount).toFixed(2)}`;
        expenseAmount.classList.add("expense-amount");

        // Expense category
        const expenseCategory = document.createElement("span");
        expenseCategory.textContent = expenseData.category;
        expenseCategory.classList.add("expense-category");

        // Expense date
        const expenseDate = document.createElement("span");
        expenseDate.textContent = expenseData.date;
        expenseDate.classList.add("expense-date");

        // Add information to the list item
        newLi.appendChild(expenseName);
        newLi.appendChild(expenseAmount);
        newLi.appendChild(expenseCategory);
        newLi.appendChild(expenseDate);
        // Create the delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-btn"); // Add a class for styling

        // Create the edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.classList.add("edit-btn"); // Add a class for styling

        // Delete button functionality
        deleteButton.addEventListener("click", () => {

            const index = allExpenses.indexOf(expenseData);
            allExpenses.splice(index, 1);

            total -= Number(expenseData.amount);

            // Reset total when all expenses are removed
            if (allExpenses.length === 0) {
                total = 0;
            }

            totalSpent.textContent = total.toFixed(2);

            newLi.remove();

            updateCategorySummary();
            saveExpenses();

            // Cancel editing if the deleted expense was being edited
            if (editingExpense === expenseData) {

                editingExpense = null;
                editingLi = null;

                myExpense.reset();

                submitButton.textContent = "Add Expense";
                cancelEditButton.hidden = true;
            }
        });

        // Edit button functionality
        editButton.addEventListener("click", () => {

            editingExpense = expenseData;
            editingLi = newLi;

            nameinput.value = expenseData.name;
            amountinput.value = expenseData.amount;
            categoryinput.value = expenseData.category;
            dateinput.value = expenseData.date;

            submitButton.textContent = "Save Changes";
            cancelEditButton.hidden = false;
        });

        // Add buttons to the list item
        newLi.appendChild(deleteButton);
        newLi.appendChild(editButton);

        // Add list item to the webpage
        expenseList.appendChild(newLi);
}
// Filter expenses by category and date
function filterExpenses() {
    const selectedCategory = categoryFilter.value;
    const selectedStart = startDate.value;
    const selectedEnd = endDate.value;

    const filteredExpenses = allExpenses.filter(expense => {

        const matchesCategory =
            selectedCategory === "all" ||
            expense.category === selectedCategory;

        const matchesStart =
            selectedStart === "" ||
            expense.date >= selectedStart;

        const matchesEnd =
            selectedEnd === "" ||
            expense.date <= selectedEnd;

        return matchesCategory && matchesStart && matchesEnd;
    });

    // Clear the currently displayed expenses
    expenseList.innerHTML = "";

    // Display matching expenses
    filteredExpenses.forEach(expense => {
        displayExpense(expense);
    });
}
categoryFilter.addEventListener("change", () => {
    cancelEditButton.click();
    filterExpenses();
});

startDate.addEventListener("change", () => {
    cancelEditButton.click();
    filterExpenses();
});

endDate.addEventListener("change", () => {
    cancelEditButton.click();
    filterExpenses();
});
// Reset all expense filters
clearFilters.addEventListener("click", () => {
    categoryFilter.value = "all";
    startDate.value = "";
    endDate.value = "";

    cancelEditButton.click();
    filterExpenses();
});
// Display the category summary when the page loads
loadExpenses();
updateCategorySummary();

