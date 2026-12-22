// Smart Student Academic Planner
// Tasks are saved in the browser using Local Storage.

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskType = document.getElementById("taskType");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");

let tasks = JSON.parse(localStorage.getItem("studentTasks")) || [];
let currentFilter = "all";

document.getElementById("todayLabel").textContent =
  new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });

// Add a task when the form is submitted.
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const newTask = {
    id: Date.now(),
    title: taskTitle.value.trim(),
    type: taskType.value,
    date: taskDate.value,
    completed: false
  };

  if (!newTask.title || !newTask.date) return;

  tasks.push(newTask);
  saveTasks();
  taskForm.reset();
  renderTasks();
});

// Save the current task list in the browser.
function saveTasks() {
  localStorage.setItem("studentTasks", JSON.stringify(tasks));
}

// Display tasks and update the dashboard numbers.
function renderTasks() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("completedCount").textContent = completed;

  let visibleTasks = tasks;
  if (currentFilter === "pending") {
    visibleTasks = tasks.filter(task => !task.completed);
  } else if (currentFilter === "completed") {
    visibleTasks = tasks.filter(task => task.completed);
  }

  // Show the nearest due date first.
  visibleTasks = [...visibleTasks].sort((a, b) => a.date.localeCompare(b.date));

  if (visibleTasks.length === 0) {
    taskList.innerHTML = '<p class="empty">No tasks in this view.</p>';
    return;
  }

  taskList.innerHTML = "";

  visibleTasks.forEach(task => {
    const item = document.createElement("div");
    item.className = `task-item ${task.completed ? "done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.title} complete`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("p");
    meta.className = "task-meta";
    meta.textContent = `Due: ${formatDate(task.date)}`;

    info.append(title, meta);

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = task.type;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(checkbox, info, tag, deleteButton);
    taskList.appendChild(item);
  });
}

// Change a task between pending and completed.
function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

// Remove a task from the list.
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

// Format the date in a readable way.
function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

// Change the task list filter.
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter").forEach(filterButton => {
      filterButton.classList.remove("active");
    });
    button.classList.add("active");
    renderTasks();
  });
});

renderTasks();
