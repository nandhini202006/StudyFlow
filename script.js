
// =====================================
// STUDYFLOW - STUDENT TASK PLANNER
// =====================================

// Get HTML elements
const taskList = document.getElementById("taskList");
const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

const addTaskBtn = document.getElementById("addTaskBtn");
const closeModal = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const themeBtn = document.getElementById("themeBtn");

// Dashboard elements
const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");
const overdueTasks = document.getElementById("overdueTasks");

const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");

// Application state
let tasks = [];
let editingId = null;

let currentFilter = "all";
let currentCategory = null;

// Load saved tasks safely
try {
    const savedTasks = JSON.parse(
        localStorage.getItem("studyflow-tasks") || "[]"
    );

    if (Array.isArray(savedTasks)) {
        tasks = savedTasks.filter(task =>
            task &&
            typeof task.id === "number" &&
            typeof task.title === "string" &&
            typeof task.completed === "boolean"
        );
    }
} catch (error) {
    console.error("Could not load saved tasks:", error);
}

// Get today's date in local format
function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Save tasks
function saveTasks() {
    try {
        localStorage.setItem(
            "studyflow-tasks",
            JSON.stringify(tasks)
        );
    } catch (error) {
        alert("Unable to save tasks in browser storage.");
        console.error(error);
    }
}

// Safely display user text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Open task modal
function openModal() {
    taskModal.classList.add("show");
    taskTitle.focus();
}

// Close task modal
function hideModal() {
    taskModal.classList.remove("show");
    taskForm.reset();
    editingId = null;

    document.getElementById("modalTitle").textContent =
        "Add New Task";

    document.getElementById("saveBtn").textContent =
        "Save Task";
}

// Add task button
addTaskBtn.addEventListener("click", () => {
    hideModal();
    openModal();
});

// Close buttons
closeModal.addEventListener("click", hideModal);
cancelBtn.addEventListener("click", hideModal);

// Close when clicking outside the modal
taskModal.addEventListener("click", event => {
    if (event.target === taskModal) {
        hideModal();
    }
});

// Add or update task
taskForm.addEventListener("submit", event => {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const category = taskCategory.value;
    const priority = taskPriority.value;
    const dueDate = taskDate.value;

    // Validate title
    if (!title) {
        alert("Please enter a task title.");
        taskTitle.focus();
        return;
    }

    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        alert("Please enter a valid due date.");
        return;
    }

    if (editingId !== null) {

        // Update existing task
        tasks = tasks.map(task => {
            if (task.id === editingId) {
                return {
                    ...task,
                    title,
                    description,
                    category,
                    priority,
                    dueDate
                };
            }

            return task;
        });

    } else {

        // Create new task
        const newTask = {
            id: Date.now(),
            title,
            description,
            category,
            priority,
            dueDate,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(newTask);
    }

    saveTasks();
    renderApp();
    hideModal();

});

// Edit task
function editTask(id) {

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editingId = id;

    document.getElementById("modalTitle").textContent =
        "Edit Task";

    document.getElementById("saveBtn").textContent =
        "Update Task";

    taskTitle.value = task.title;
    taskDescription.value = task.description || "";
    taskCategory.value = task.category || "Study";
    taskPriority.value = task.priority || "Medium";
    taskDate.value = task.dueDate || "";

    openModal();
}

// Delete task
function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderApp();
}

// Mark task completed or pending
function toggleTask(id) {

    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderApp();
}

// Calculate dashboard statistics
function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const overdue = tasks.filter(task =>
        !task.completed &&
        task.dueDate &&
        task.dueDate < getToday()
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;
    overdueTasks.textContent = overdue;

    progressPercent.textContent = percentage + "%";
    progressFill.style.width = percentage + "%";
}

// Format date
function formatDate(dateString) {

    if (!dateString) return "No deadline";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Filter tasks
function getFilteredTasks() {

    let filtered = [...tasks];

    const today = getToday();

    if (currentFilter === "today") {
        filtered = filtered.filter(
            task => task.dueDate === today
        );
    }

    if (currentFilter === "upcoming") {
        filtered = filtered.filter(
            task =>
                !task.completed &&
                task.dueDate &&
                task.dueDate > today
        );
    }

    if (currentFilter === "completed") {
        filtered = filtered.filter(
            task => task.completed
        );
    }

    if (currentCategory) {
        filtered = filtered.filter(
            task => task.category === currentCategory
        );
    }

    // Search
    const search = searchInput.value.trim().toLowerCase();

    if (search) {
        filtered = filtered.filter(task =>
            task.title.toLowerCase().includes(search) ||
            (task.description || "").toLowerCase().includes(search)
        );
    }

    // Priority filter
    const priority = priorityFilter.value;

    if (priority !== "all") {
        filtered = filtered.filter(
            task => task.priority === priority
        );
    }

    return filtered;
}

// Display tasks
function renderTasks() {

    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📝</div>
                <h3>No tasks found!</h3>
                <p>Add a new task or change your filters.</p>
            </div>
        `;

        return;
    }

    taskList.innerHTML = filteredTasks.map(task => {

        const overdue = !task.completed &&
            task.dueDate &&
            task.dueDate < getToday();

        return `
            <div class="task-card ${task.completed ? "is-completed" : ""}">

                <input
                    type="checkbox"
                    class="task-check"
                    aria-label="Complete ${escapeHTML(task.title)}"
                    ${task.completed ? "checked" : ""}
                    data-action="toggle"
                    data-id="${task.id}"
                >

                <div class="task-details">

                    <h3>${escapeHTML(task.title)}</h3>

                    <p>${escapeHTML(task.description || "No description added")}</p>

                    <div class="task-meta">

                        <span class="tag">
                            ${escapeHTML(task.category)}
                        </span>

                        <span class="priority ${escapeHTML(task.priority)}">
                            ${escapeHTML(task.priority)} Priority
                        </span>

                        <span class="task-date" style="${overdue ? "color:#e56a6a" : ""}">
                            ${overdue ? "Overdue: " : "Due: "}
                            ${formatDate(task.dueDate)}
                        </span>

                    </div>

                </div>

                <div class="task-actions">

                    <button
                        class="action-btn"
                        data-action="edit"
                        data-id="${task.id}"
                    >
                        Edit
                    </button>

                    <button
                        class="action-btn"
                        data-action="delete"
                        data-id="${task.id}"
                    >
                        Delete
                    </button>

                </div>

            </div>
        `;
    }).join("");

}

// Handle task actions
taskList.addEventListener("click", event => {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "edit") {
        editTask(id);
    }

    if (action === "delete") {
        deleteTask(id);
    }

    if (action === "toggle") {
        toggleTask(id);
    }

});

// Checkbox change
taskList.addEventListener("change", event => {

    if (event.target.dataset.action === "toggle") {
        toggleTask(Number(event.target.dataset.id));
    }

});

// Search
searchInput.addEventListener("input", renderTasks);

// Priority filter
priorityFilter.addEventListener("change", renderTasks);

// Sidebar navigation
document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

        currentFilter = link.dataset.filter || "all";
        currentCategory = link.dataset.category || null;

        const title = link.textContent.trim();

        document.getElementById("sectionTitle").textContent =
            title;

        renderTasks();

    });

});

// Dark / Light theme
themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark ? "☀" : "☾";

    localStorage.setItem("studyflow-theme", isDark ? "dark" : "light");

});

// Load saved theme
const savedTheme = localStorage.getItem("studyflow-theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀";
}

// Render everything
function renderApp() {
    updateDashboard();
    renderTasks();
}

// Start application
renderApp();

console.log("StudyFlow application started successfully!");
