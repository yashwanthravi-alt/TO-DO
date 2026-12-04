
// Get HTML elements

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");

const totalCount = document.getElementById("total-count");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");

const filterButtons = document.querySelectorAll(".filter-btn");

// Load saved tasks

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";
let editingTaskId = null;


// Save tasks in Local Storage

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// Display tasks

function displayTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {

        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;

    });

    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📝</div>
                <h3>No tasks found!</h3>
                <p>Add a new task and stay productive.</p>
            </div>
        `;

    }

    filteredTasks.forEach(task => {

        const taskElement = document.createElement("div");

        taskElement.className = "task-item";

        taskElement.innerHTML = `
            <div class="task-info">

                <input
                    type="checkbox"
                    class="complete-checkbox"
                    ${task.completed ? "checked" : ""}
                    aria-label="Mark task complete"
                >

                <span class="${task.completed ? "completed-task" : ""}">
                    ${escapeHTML(task.text)}
                </span>

            </div>

            <div class="task-actions">

                <button class="edit-btn" aria-label="Edit task">
                    ✏️
                </button>

                <button class="delete-btn" aria-label="Delete task">
                    🗑️
                </button>

            </div>
        `;

        // Complete task

        taskElement.querySelector(".complete-checkbox")
            .addEventListener("change", () => {

                task.completed = !task.completed;

                saveTasks();
                displayTasks();

            });


        // Edit task

        taskElement.querySelector(".edit-btn")
            .addEventListener("click", () => {

                taskInput.value = task.text;
                editingTaskId = task.id;

                taskInput.focus();

                document.getElementById("add-task-btn").textContent =
                    "Update Task";

            });


        // Delete task

        taskElement.querySelector(".delete-btn")
            .addEventListener("click", () => {

                tasks = tasks.filter(item => item.id !== task.id);

                saveTasks();
                displayTasks();

            });

        taskList.appendChild(taskElement);

    });

    updateStatistics();

}


// Basic HTML escaping for safe task display

function escapeHTML(value) {

    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// Add or update task

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        return;
    }

    if (editingTaskId !== null) {

        const task = tasks.find(item => item.id === editingTaskId);

        if (task) {
            task.text = taskText;
        }

        editingTaskId = null;

        document.getElementById("add-task-btn").textContent =
            "+ Add Task";

    } else {

        const newTask = {
            id: Date.now().toString() + Math.random().toString(36).slice(2),
            text: taskText,
            completed: false
        };

        tasks.push(newTask);

    }

    taskInput.value = "";

    saveTasks();
    displayTasks();

});


// Filter tasks

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        filterButtons.forEach(btn => btn.classList.remove("active"));

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        displayTasks();

    });

});


// Update statistics

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    totalCount.textContent = total;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;

}


// Initial display

displayTasks();
