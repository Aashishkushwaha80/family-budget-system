// =====================================================
// FAMILY BUDGET SYSTEM V5
// USER-WISE DATA VERSION
// =====================================================


// ================= CURRENT USER =================

let currentUser =
    JSON.parse(
        localStorage.getItem("currentUser")
    );


// ================= USER KEY =================

function getUserKey() {

    if (!currentUser || !currentUser.email) {
        return "guest";
    }

    return currentUser.email
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "_");

}


// ================= USER DATA KEYS =================

function getTransactionKey() {
    return "familyTransactions_" + getUserKey();
}


function getMemberKey() {
    return "familyMembers_" + getUserKey();
}


function getBudgetKey() {
    return "monthlyBudget_" + getUserKey();
}


function getSavingsKey() {
    return "savingsGoal_" + getUserKey();
}


// ================= LOAD USER DATA =================

let transactions = [];

let members = [];

let monthlyBudget = 40000;

let savingsGoal = 100000;


// ================= DEFAULT MEMBERS =================

function getDefaultMembers() {

    return [

        {
            id: 1,
            name: "Father",
            relation: "Father"
        },

        {
            id: 2,
            name: "Mother",
            relation: "Mother"
        },

        {
            id: 3,
            name: "Aashish",
            relation: "Son"
        }

    ];

}


// ================= LOAD DATA =================

function loadUserData() {

    if (!currentUser) {
        return;
    }


    transactions =
        JSON.parse(
            localStorage.getItem(
                getTransactionKey()
            )
        ) || [];


    members =
        JSON.parse(
            localStorage.getItem(
                getMemberKey()
            )
        );


    if (!members) {

        members =
            getDefaultMembers();

    }


    monthlyBudget =
        Number(
            localStorage.getItem(
                getBudgetKey()
            )
        ) || 40000;


    savingsGoal =
        Number(
            localStorage.getItem(
                getSavingsKey()
            )
        ) || 100000;

}


// ================= SAVE DATA =================

function saveData() {

    if (!currentUser) {
        return;
    }


    localStorage.setItem(

        getTransactionKey(),

        JSON.stringify(
            transactions
        )

    );


    localStorage.setItem(

        getMemberKey(),

        JSON.stringify(
            members
        )

    );


    localStorage.setItem(

        getBudgetKey(),

        monthlyBudget

    );


    localStorage.setItem(

        getSavingsKey(),

        savingsGoal

    );

}


// =====================================================
// START
// =====================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const dashboard =
            document.getElementById(
                "totalIncome"
            );


        // Not dashboard page
        if (!dashboard) {
            return;
        }


        // Login check
        if (!currentUser) {

            window.location.href =
                "login.html";

            return;
        }


        // Load this user's data
        loadUserData();


        loadUser();

        setCurrentMonth();

        fillMemberDropdowns();

        renderMembers();

        updateDashboard();

        loadDarkMode();

    }
);


// =====================================================
// USER
// =====================================================

function loadUser() {

    const name =
        currentUser.name || "User";


    document.getElementById(
        "userName"
    ).innerText = name;


    document.getElementById(
        "profileName"
    ).innerText = name;


    document.getElementById(
        "avatar"
    ).innerText =
        name
            .charAt(0)
            .toUpperCase();

}


// =====================================================
// MONTH
// =====================================================

function setCurrentMonth() {

    const input =
        document.getElementById(
            "monthFilter"
        );


    if (!input) {
        return;
    }


    const date =
        new Date();


    input.value =
        date
            .toISOString()
            .slice(0, 7);

}


// =====================================================
// MONEY
// =====================================================

function money(value) {

    return "₹" +
        Number(value)
            .toLocaleString("en-IN");

}


// =====================================================
// SELECTED TRANSACTIONS
// =====================================================

function getSelectedTransactions() {

    const month =
        document.getElementById(
            "monthFilter"
        )?.value;


    if (!month) {
        return transactions;
    }


    return transactions.filter(

        t =>
            t.date &&
            t.date.startsWith(month)

    );

}


// =====================================================
// DASHBOARD
// =====================================================

function updateDashboard() {

    const data =
        getSelectedTransactions();


    let income = 0;

    let expense = 0;


    data.forEach(

        t => {

            if (t.type === "income") {

                income +=
                    Number(t.amount);

            } else {

                expense +=
                    Number(t.amount);

            }

        }

    );


    const balance =
        income - expense;


    document.getElementById(
        "totalIncome"
    ).innerText =
        money(income);


    document.getElementById(
        "totalExpense"
    ).innerText =
        money(expense);


    document.getElementById(
        "balance"
    ).innerText =
        money(balance);


    document.getElementById(
        "monthlyBudget"
    ).innerText =
        money(monthlyBudget);


    document.getElementById(
        "budgetLarge"
    ).innerText =
        money(monthlyBudget);


    const percentage =
        monthlyBudget
            ? Math.round(
                (expense / monthlyBudget) * 100
            )
            : 0;


    document.getElementById(
        "budgetStatus"
    ).innerText =
        percentage + "% used";


    updateBudgetAlert(
        percentage
    );


    updateSavings(
        balance
    );


    renderRecent(data);

    renderTransactions();

    renderBudget();

    renderCharts(data);

    renderReports(data);

}


// =====================================================
// ALERT
// =====================================================

function updateBudgetAlert(percentage) {

    const alertBox =
        document.getElementById(
            "budgetAlert"
        );


    const dot =
        document.getElementById(
            "notificationDot"
        );


    if (percentage >= 80) {

        alertBox.classList.remove(
            "hidden"
        );


        dot.style.display =
            "block";


        document.getElementById(
            "budgetAlertText"
        ).innerText =

            percentage >= 100

                ? "Your family has exceeded the monthly budget!"

                : "You have used " +
                  percentage +
                  "% of your monthly budget.";

    } else {

        alertBox.classList.add(
            "hidden"
        );


        dot.style.display =
            "none";

    }

}


function showBudgetAlert() {

    document
        .getElementById("budgetAlert")
        .classList.remove("hidden");

}


function hideBudgetAlert() {

    document
        .getElementById("budgetAlert")
        .classList.add("hidden");

}


// =====================================================
// SAVINGS
// =====================================================

function updateSavings(balance) {

    const percentage =
        savingsGoal

            ? Math.max(
                0,
                Math.min(
                    100,
                    Math.round(
                        (balance / savingsGoal) * 100
                    )
                )
            )

            : 0;


    document.getElementById(
        "savingTarget"
    ).innerText =
        money(savingsGoal);


    document.getElementById(
        "currentSavings"
    ).innerText =
        money(
            Math.max(balance, 0)
        );


    document.getElementById(
        "savingPercentage"
    ).innerText =
        percentage + "%";


    document.getElementById(
        "savingProgress"
    ).style.width =
        percentage + "%";

}


function setSavingsGoal() {

    const value =
        prompt(
            "Enter savings goal:",
            savingsGoal
        );


    if (value === null) {
        return;
    }


    const goal =
        Number(value);


    if (
        isNaN(goal) ||
        goal <= 0
    ) {

        alert(
            "Enter a valid amount."
        );

        return;
    }


    savingsGoal =
        goal;


    saveData();

    updateDashboard();

}


// =====================================================
// INCOME MODAL
// =====================================================

function openIncomeModal(id = null) {

    document.getElementById(
        "incomeModal"
    ).style.display =
        "flex";


    fillMemberDropdowns();


    document.getElementById(
        "incomeDate"
    ).value =
        new Date()
            .toISOString()
            .split("T")[0];


    document.getElementById(
        "incomeEditId"
    ).value = "";


    if (id !== null) {

        const t =
            transactions.find(
                x =>
                    String(x.id) ===
                    String(id)
            );


        if (!t) {
            return;
        }


        document.getElementById(
            "incomeEditId"
        ).value =
            t.id;


        document.getElementById(
            "incomeAmount"
        ).value =
            t.amount;


        document.getElementById(
            "incomeCategory"
        ).value =
            t.category;


        document.getElementById(
            "incomeMember"
        ).value =
            t.member;


        document.getElementById(
            "incomeDate"
        ).value =
            t.date;


        document.getElementById(
            "incomeDescription"
        ).value =
            t.description || "";

    }

}


function closeIncomeModal() {

    document.getElementById(
        "incomeModal"
    ).style.display =
        "none";


    document.getElementById(
        "incomeForm"
    ).reset();


    document.getElementById(
        "incomeEditId"
    ).value = "";

}


// =====================================================
// EXPENSE MODAL
// =====================================================

function openExpenseModal(id = null) {

    document.getElementById(
        "expenseModal"
    ).style.display =
        "flex";


    fillMemberDropdowns();


    document.getElementById(
        "expenseDate"
    ).value =
        new Date()
            .toISOString()
            .split("T")[0];


    document.getElementById(
        "expenseEditId"
    ).value = "";


    if (id !== null) {

        const t =
            transactions.find(
                x =>
                    String(x.id) ===
                    String(id)
            );


        if (!t) {
            return;
        }


        document.getElementById(
            "expenseEditId"
        ).value =
            t.id;


        document.getElementById(
            "expenseAmount"
        ).value =
            t.amount;


        document.getElementById(
            "expenseCategory"
        ).value =
            t.category;


        document.getElementById(
            "expenseMember"
        ).value =
            t.member;


        document.getElementById(
            "expenseDate"
        ).value =
            t.date;


        document.getElementById(
            "expenseDescription"
        ).value =
            t.description || "";

    }

}


function closeExpenseModal() {

    document.getElementById(
        "expenseModal"
    ).style.display =
        "none";


    document.getElementById(
        "expenseForm"
    ).reset();


    document.getElementById(
        "expenseEditId"
    ).value = "";

}


// =====================================================
// INCOME FORM
// =====================================================

document
    .getElementById("incomeForm")
    ?.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const id =
                document.getElementById(
                    "incomeEditId"
                ).value;


            const data = {

                type: "income",

                amount:
                    Number(
                        document.getElementById(
                            "incomeAmount"
                        ).value
                    ),

                category:
                    document.getElementById(
                        "incomeCategory"
                    ).value,

                member:
                    document.getElementById(
                        "incomeMember"
                    ).value,

                date:
                    document.getElementById(
                        "incomeDate"
                    ).value,

                description:
                    document.getElementById(
                        "incomeDescription"
                    ).value.trim()
                    || "Income"

            };


            if (data.amount <= 0) {

                alert(
                    "Enter valid amount."
                );

                return;
            }


            if (id) {

                const index =
                    transactions.findIndex(
                        t =>
                            String(t.id) ===
                            String(id)
                    );


                if (index !== -1) {

                    transactions[index] = {

                        ...transactions[index],

                        ...data

                    };

                }

            } else {

                transactions.unshift({

                    id: Date.now(),

                    ...data

                });

            }


            saveData();

            updateDashboard();

            closeIncomeModal();

        }
    );


// =====================================================
// EXPENSE FORM
// =====================================================

document
    .getElementById("expenseForm")
    ?.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const id =
                document.getElementById(
                    "expenseEditId"
                ).value;


            const data = {

                type: "expense",

                amount:
                    Number(
                        document.getElementById(
                            "expenseAmount"
                        ).value
                    ),

                category:
                    document.getElementById(
                        "expenseCategory"
                    ).value,

                member:
                    document.getElementById(
                        "expenseMember"
                    ).value,

                date:
                    document.getElementById(
                        "expenseDate"
                    ).value,

                description:
                    document.getElementById(
                        "expenseDescription"
                    ).value.trim()
                    || "Expense"

            };


            if (data.amount <= 0) {

                alert(
                    "Enter valid amount."
                );

                return;
            }


            if (id) {

                const index =
                    transactions.findIndex(
                        t =>
                            String(t.id) ===
                            String(id)
                    );


                if (index !== -1) {

                    transactions[index] = {

                        ...transactions[index],

                        ...data

                    };

                }

            } else {

                transactions.unshift({

                    id: Date.now(),

                    ...data

                });

            }


            saveData();

            updateDashboard();

            closeExpenseModal();

        }
    );


// =====================================================
// MEMBERS
// =====================================================

function fillMemberDropdowns() {

    const income =
        document.getElementById(
            "incomeMember"
        );


    const expense =
        document.getElementById(
            "expenseMember"
        );


    if (!income || !expense) {
        return;
    }


    income.innerHTML =
        `<option value="">Select member</option>`;


    expense.innerHTML =
        `<option value="">Select member</option>`;


    members.forEach(member => {

        income.innerHTML +=
            `<option value="${member.name}">
                ${member.name}
            </option>`;


        expense.innerHTML +=
            `<option value="${member.name}">
                ${member.name}
            </option>`;

    });

}


function renderMembers() {

    const container =
        document.getElementById(
            "membersList"
        );


    if (!container) {
        return;
    }


    container.innerHTML = "";


    members.forEach(member => {

        container.innerHTML += `

            <div class="member">

                <div class="member-avatar">

                    ${member.name
                        .charAt(0)
                        .toUpperCase()}

                </div>

                <div>

                    <strong>
                        ${member.name}
                    </strong>

                    <small>
                        ${member.relation}
                    </small>

                </div>

            </div>

        `;

    });

}


function addMember() {

    const name =
        prompt(
            "Enter family member name:"
        );


    if (!name || !name.trim()) {
        return;
    }


    const relation =
        prompt(
            "Enter relation:"
        );


    if (!relation || !relation.trim()) {
        return;
    }


    members.push({

        id: Date.now(),

        name: name.trim(),

        relation: relation.trim()

    });


    saveData();

    renderMembers();

    fillMemberDropdowns();

}


// =====================================================
// TRANSACTIONS
// =====================================================

function renderTransactions() {

    const table =
        document.getElementById(
            "transactionTable"
        );


    if (!table) {
        return;
    }


    table.innerHTML = "";


    const search =
        document
            .getElementById(
                "searchTransaction"
            )
            ?.value
            .toLowerCase()
            .trim()
            || "";


    const type =
        document
            .getElementById(
                "filterType"
            )
            ?.value
            || "all";


    const category =
        document
            .getElementById(
                "filterCategory"
            )
            ?.value
            || "all";


    const data =
        getSelectedTransactions()
            .filter(t => {

                const text =
                    `${t.date}
                     ${t.type}
                     ${t.category}
                     ${t.member}
                     ${t.description}`
                    .toLowerCase();


                return (

                    text.includes(search)

                    &&

                    (
                        type === "all" ||
                        t.type === type
                    )

                    &&

                    (
                        category === "all" ||
                        t.category === category
                    )

                );

            });


    if (!data.length) {

        table.innerHTML = `

            <tr>

                <td
                    colspan="7"
                    style="text-align:center;padding:30px">

                    No transactions found.

                </td>

            </tr>

        `;

        return;
    }


    data.forEach(t => {

        const row =
            document.createElement("tr");


        const sign =
            t.type === "income"
                ? "+"
                : "-";


        const cls =
            t.type === "income"
                ? "income-text"
                : "expense-text";


        const editFunction =
            t.type === "income"
                ? `openIncomeModal(${t.id})`
                : `openExpenseModal(${t.id})`;


        row.innerHTML = `

            <td>${t.date}</td>

            <td>${t.type}</td>

            <td>${getEmoji(t.category)} ${t.category}</td>

            <td>${t.member}</td>

            <td>${t.description}</td>

            <td class="${cls}">

                ${sign}${money(t.amount)}

            </td>

            <td>

                <button
                    class="action-btn edit-btn"
                    onclick="${editFunction}">

                    ✏️

                </button>

                <button
                    class="action-btn delete-btn"
                    onclick="deleteTransaction(${t.id})">

                    🗑️

                </button>

            </td>

        `;


        table.appendChild(row);

    });

}


function deleteTransaction(id) {

    if (
        !confirm(
            "Delete this transaction?"
        )
    ) {
        return;
    }


    transactions =
        transactions.filter(
            t =>
                String(t.id) !==
                String(id)
        );


    saveData();

    updateDashboard();

}
// ================= MEMBERS =================

function fillMemberDropdowns() {

    const income =
        document.getElementById("incomeMember");

    const expense =
        document.getElementById("expenseMember");

    if (!income || !expense)
        return;


    income.innerHTML =
        `<option value="">
            Select member
        </option>`;

    expense.innerHTML =
        `<option value="">
            Select member
        </option>`;


    members.forEach(member => {

        income.innerHTML += `
            <option value="${member.name}">
                ${member.name}
            </option>
        `;

        expense.innerHTML += `
            <option value="${member.name}">
                ${member.name}
            </option>
        `;

    });

}



// ================= RENDER MEMBERS =================

function renderMembers() {

    const container =
        document.getElementById("membersList");

    if (!container)
        return;


    container.innerHTML = "";


    if (members.length === 0) {

        container.innerHTML = `
            <div style="
                grid-column:1/-1;
                text-align:center;
                padding:30px;
                color:var(--muted);
            ">
                <i class="fa-solid fa-users"
                   style="font-size:35px;margin-bottom:10px;">
                </i>

                <p>No family members added.</p>

            </div>
        `;

        return;
    }


    members.forEach(member => {

        const firstLetter =
            member.name
                .charAt(0)
                .toUpperCase();


        container.innerHTML += `

            <div class="member">

                <div class="member-info">

                    <div class="member-avatar">

                        ${firstLetter}

                    </div>


                    <div>

                        <strong>
                            ${member.name}
                        </strong>

                        <small>
                            ${member.relation}
                        </small>

                    </div>

                </div>


                <div class="member-actions">

                    <button
                        class="member-action-btn member-edit"
                        title="Edit Member"
                        onclick="editMember(${member.id})">

                        <i class="fa-solid fa-pen"></i>

                    </button>


                    <button
                        class="member-action-btn member-delete"
                        title="Delete Member"
                        onclick="deleteMember(${member.id})">

                        <i class="fa-solid fa-trash"></i>

                    </button>

                </div>

            </div>

        `;

    });

}



// ================= ADD MEMBER =================

function addMember() {

    const name =
        prompt(
            "Enter family member name:"
        );


    if (!name)
        return;


    const cleanName =
        name.trim();


    if (!cleanName) {

        alert(
            "Please enter a valid name."
        );

        return;

    }


    // Check duplicate name

    const alreadyExists =
        members.some(
            member =>
                member.name.toLowerCase() ===
                cleanName.toLowerCase()
        );


    if (alreadyExists) {

        alert(
            "This family member already exists."
        );

        return;

    }


    const relation =
        prompt(
            "Enter relation:"
        );


    if (!relation)
        return;


    const cleanRelation =
        relation.trim();


    if (!cleanRelation) {

        alert(
            "Please enter a valid relation."
        );

        return;

    }


    members.push({

        id:
            Date.now(),

        name:
            cleanName,

        relation:
            cleanRelation

    });


    saveData();

    renderMembers();

    fillMemberDropdowns();

}



// ================= EDIT MEMBER =================

function editMember(id) {

    const member =
        members.find(
            m =>
                m.id === id
        );


    if (!member) {

        alert(
            "Member not found."
        );

        return;

    }


    const oldName =
        member.name;


    const newName =
        prompt(
            "Edit member name:",
            member.name
        );


    if (newName === null)
        return;


    const cleanName =
        newName.trim();


    if (!cleanName) {

        alert(
            "Member name cannot be empty."
        );

        return;

    }


    // Check duplicate name

    const duplicate =
        members.some(
            m =>
                m.id !== id &&
                m.name.toLowerCase() ===
                cleanName.toLowerCase()
        );


    if (duplicate) {

        alert(
            "Another member with this name already exists."
        );

        return;

    }


    const newRelation =
        prompt(
            "Edit relation:",
            member.relation
        );


    if (newRelation === null)
        return;


    const cleanRelation =
        newRelation.trim();


    if (!cleanRelation) {

        alert(
            "Relation cannot be empty."
        );

        return;

    }


    // Update member

    member.name =
        cleanName;

    member.relation =
        cleanRelation;


    // Update old name in existing transactions

    transactions.forEach(
        transaction => {

            if (
                transaction.member ===
                oldName
            ) {

                transaction.member =
                    cleanName;

            }

        }
    );


    saveData();

    renderMembers();

    fillMemberDropdowns();

    updateDashboard();


    alert(
        "Member updated successfully!"
    );

}



// ================= DELETE MEMBER =================

function deleteMember(id) {

    const member =
        members.find(
            m =>
                m.id === id
        );


    if (!member) {

        alert(
            "Member not found."
        );

        return;

    }


    const hasTransactions =
        transactions.some(
            transaction =>
                transaction.member ===
                member.name
        );


    let message =
        `Are you sure you want to delete "${member.name}"?`;


    if (hasTransactions) {

        message +=
            `\n\nThis member has existing transactions.`;

        message +=
            `\nThose transactions will NOT be deleted.`;

    }


    if (!confirm(message))
        return;


    // Remove member

    members =
        members.filter(
            m =>
                m.id !== id
        );


    saveData();

    renderMembers();

    fillMemberDropdowns();

    updateDashboard();


    alert(
        "Member deleted successfully!"
    );

}

// =====================================================
// RECENT TRANSACTIONS
// =====================================================

function renderRecent(data) {

    const container =
        document.getElementById(
            "recentTransactions"
        );


    if (!container) {
        return;
    }


    container.innerHTML = "";


    data
        .slice(0, 6)
        .forEach(t => {

            const sign =
                t.type === "income"
                    ? "+"
                    : "-";


            const cls =
                t.type === "income"
                    ? "income-text"
                    : "expense-text";


            container.innerHTML += `

                <div class="transaction-row">

                    <div class="transaction-icon">

                        ${getEmoji(t.category)}

                    </div>


                    <div class="transaction-info">

                        <strong>
                            ${t.description}
                        </strong>

                        <small>
                            ${t.member} • ${t.date}
                        </small>

                    </div>


                    <div class="amount ${cls}">

                        ${sign}${money(t.amount)}

                    </div>

                </div>

            `;

        });


    if (!data.length) {

        container.innerHTML =

            `<p style="color:var(--muted)">
                No transactions for this month.
            </p>`;

    }

}


// =====================================================
// CHARTS
// =====================================================

function renderCharts(data) {

    const categories = {};


    data.forEach(t => {

        if (t.type === "expense") {

            categories[t.category] =
                (
                    categories[t.category] || 0
                )
                +
                Number(t.amount);

        }

    });


    const labels =
        Object.keys(categories);


    const values =
        Object.values(categories);


    const income =
        data
            .filter(
                t =>
                    t.type === "income"
            )
            .reduce(
                (sum, t) =>
                    sum + Number(t.amount),
                0
            );


    const expense =
        data
            .filter(
                t =>
                    t.type === "expense"
            )
            .reduce(
                (sum, t) =>
                    sum + Number(t.amount),
                0
            );


    if (expenseChart) {
        expenseChart.destroy();
    }


    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }


    const pie =
        document.getElementById(
            "expenseChart"
        );


    const bar =
        document.getElementById(
            "incomeExpenseChart"
        );


    if (!pie || !bar) {
        return;
    }


    expenseChart =
        new Chart(
            pie,
            {

                type: "doughnut",

                data: {

                    labels:
                        labels.length
                            ? labels
                            : ["No Expenses"],

                    datasets: [

                        {

                            data:
                                values.length
                                    ? values
                                    : [1]

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {

                            position: "bottom"

                        }

                    }

                }

            }
        );


    incomeExpenseChart =
        new Chart(
            bar,
            {

                type: "bar",

                data: {

                    labels: [
                        "Selected Month"
                    ],

                    datasets: [

                        {

                            label: "Income",

                            data: [income]

                        },

                        {

                            label: "Expense",

                            data: [expense]

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    scales: {

                        y: {

                            beginAtZero: true

                        }

                    }

                }

            }
        );

}


// =====================================================
// BUDGET
// =====================================================

function setBudget() {

    const value =
        prompt(
            "Enter monthly budget:",
            monthlyBudget
        );


    if (value === null) {
        return;
    }


    const budget =
        Number(value);


    if (
        isNaN(budget) ||
        budget <= 0
    ) {

        alert(
            "Enter valid budget."
        );

        return;
    }


    monthlyBudget =
        budget;


    saveData();

    updateDashboard();

}


// =====================================================
// BUDGET DETAILS
// =====================================================

function renderBudget() {

    const container =
        document.getElementById(
            "fullBudgetList"
        );


    if (!container) {
        return;
    }


    const limits = {

        Food: 6000,

        Bills: 5000,

        Education: 5000,

        Transport: 3000,

        Medical: 5000,

        Shopping: 5000,

        Entertainment: 3000

    };


    container.innerHTML = "";


    Object.entries(limits)
        .forEach(
            ([category, limit]) => {

                const spent =
                    getSelectedTransactions()

                        .filter(
                            t =>
                                t.type === "expense"
                                &&
                                t.category === category
                        )

                        .reduce(
                            (sum, t) =>
                                sum +
                                Number(t.amount),
                            0
                        );


                const percentage =
                    Math.min(
                        100,
                        Math.round(
                            (spent / limit) * 100
                        )
                    );


                container.innerHTML += `

                    <div class="budget-item">

                        <div class="budget-title">

                            <span>

                                ${getEmoji(category)}
                                ${category}

                            </span>

                            <strong>

                                ${money(spent)}
                                /
                                ${money(limit)}

                            </strong>

                        </div>


                        <div class="progress">

                            <div
                                style="width:${percentage}%">
                            </div>

                        </div>


                        <small>
                            ${percentage}% used
                        </small>

                    </div>

                `;

            }
        );

}


// =====================================================
// REPORT
// =====================================================

function renderReports(data) {

    const container =
        document.getElementById(
            "reportSummary"
        );


    if (!container) {
        return;
    }


    const income =
        data
            .filter(
                t =>
                    t.type === "income"
            )
            .reduce(
                (sum, t) =>
                    sum + Number(t.amount),
                0
            );


    const expense =
        data
            .filter(
                t =>
                    t.type === "expense"
            )
            .reduce(
                (sum, t) =>
                    sum + Number(t.amount),
                0
            );


    const savings =
        income - expense;


    const rate =
        income
            ? Math.round(
                (savings / income) * 100
            )
            : 0;


    const budgetUsed =
        monthlyBudget
            ? Math.round(
                (expense / monthlyBudget) * 100
            )
            : 0;


    container.innerHTML = `

        <div class="report-line">

            <span>
                Total Income
            </span>

            <strong class="income-text">

                ${money(income)}

            </strong>

        </div>


        <div class="report-line">

            <span>
                Total Expenses
            </span>

            <strong class="expense-text">

                ${money(expense)}

            </strong>

        </div>


        <div class="report-line">

            <span>
                Net Savings
            </span>

            <strong>

                ${money(savings)}

            </strong>

        </div>


        <div class="report-line">

            <span>
                Savings Rate
            </span>

            <strong>
                ${rate}%
            </strong>

        </div>


        <div class="report-line">

            <span>
                Budget Used
            </span>

            <strong>
                ${budgetUsed}%
            </strong>

        </div>

    `;

}


// =====================================================
// EMOJI
// =====================================================

function getEmoji(category) {

    const icons = {

        Food: "🍔",

        Bills: "💡",

        Education: "🎓",

        Transport: "🚗",

        Medical: "🏥",

        Shopping: "🛍️",

        Entertainment: "🎬",

        Salary: "💰",

        Business: "💼",

        Freelancing: "💻",

        Investment: "📈",

        Other: "📦"

    };


    return icons[category] || "📦";

}


// =====================================================
// NAVIGATION
// =====================================================

function changeSection(
    id,
    element = null
) {

    document
        .querySelectorAll(".page-section")
        .forEach(section => {

            section.classList.add(
                "hidden-section"
            );

        });


    const section =
        document.getElementById(id);


    if (section) {

        section.classList.remove(
            "hidden-section"
        );

    }


    document
        .querySelectorAll("nav a")
        .forEach(a => {

            a.classList.remove("active");

        });


    if (element) {

        element.classList.add("active");

    }


    if (id === "reports") {

        renderReports(
            getSelectedTransactions()
        );

    }

}


// =====================================================
// DARK MODE
// =====================================================

function toggleDarkMode() {

    document.body.classList.toggle(
        "dark"
    );


    localStorage.setItem(

        "darkMode",

        document.body.classList.contains(
            "dark"
        )

    );

}


function loadDarkMode() {

    if (
        localStorage.getItem(
            "darkMode"
        ) === "true"
    ) {

        document.body.classList.add(
            "dark"
        );

    }

}


// =====================================================
// PRINT
// =====================================================

function printReport() {

    window.print();

}


// =====================================================
// MODAL CLOSE
// =====================================================

window.addEventListener(
    "click",
    function (event) {

        const income =
            document.getElementById(
                "incomeModal"
            );


        const expense =
            document.getElementById(
                "expenseModal"
            );


        if (
            event.target === income
        ) {

            closeIncomeModal();

        }


        if (
            event.target === expense
        ) {

            closeExpenseModal();

        }

    }
);
// ================= LOGOUT =================

function logout() {

    const confirmLogout = confirm(
        "Are you sure you want to logout?"
    );

    if (!confirmLogout) {
        return;
    }

    // Remove only login session
    localStorage.removeItem("currentUser");

    // Redirect to login page
    window.location.replace("login.html");
}
// ================= LOGOUT =================

function logout() {

    if (!confirm("Are you sure you want to logout?")) {
        return;
    }

    // Remove current login session
    localStorage.removeItem("currentUser");

    // Go to login page
    window.location.href = "./login.html";
}
// ================= PROFILE PHOTO =================

document.addEventListener("DOMContentLoaded", function () {

    const profilePhoto =
        document.getElementById("profilePhoto");

    const profilePhotoInput =
        document.getElementById("profilePhotoInput");

    // Load saved profile photo
    const savedPhoto =
        localStorage.getItem("profilePhoto");

    if (savedPhoto && profilePhoto) {
        profilePhoto.src = savedPhoto;
    }

    // Select new photo
    if (profilePhotoInput) {

        profilePhotoInput.addEventListener(
            "change",
            function (event) {

                const file =
                    event.target.files[0];

                if (!file) {
                    return;
                }

                // Check image
                if (!file.type.startsWith("image/")) {

                    alert("Please select an image.");

                    return;
                }

                const reader =
                    new FileReader();

                reader.onload = function () {

                    const imageData =
                        reader.result;

                    // Show image
                    profilePhoto.src =
                        imageData;

                    // Save image
                    localStorage.setItem(
                        "profilePhoto",
                        imageData
                    );

                };

                reader.readAsDataURL(file);

            }
        );

    }

});