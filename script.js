"use strict";

// global tasks array

let tasks = [];

// global filter: "completed" / "pending" / "all"

let filter = "all";

document.getElementById("allBtn").addEventListener("click", () => {
  filter = "all";
  renderTasks();
});
document.getElementById("completedBtn").addEventListener("click", () => {
  filter = "completed";
  renderTasks();
});
document.getElementById("pendingBtn").addEventListener("click", () => {
  filter = "active";
  renderTasks();
});
document.getElementById("sortBtn").addEventListener("click", () => {
  sortTask(tasks);
  let saveData = localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
});

document.getElementById("tasksList").addEventListener("click", (e) => {
  const btn = e.target.closest(".delete-btn, .complete-btn");
  if (!btn) return;

  const raw = btn.getAttribute("data-id");
  const id = parseInt(raw, 10);

  
  if (btn.classList.contains("delete-btn")) {
    if (confirm("Are you sure you want to delete this task?")) {
      tasks = tasks.filter((t) => t.id !== id);
      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderTasks();
    }
    return;
  }

  
  if (btn.classList.contains("complete-btn")) {
    if (confirm("Mark this task as complete / incomplete?")) {
      const t = tasks.find((t) => t.id === id);
      if (t) t.completed = !t.completed;
      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderTasks();
    }
  }
});
function getTasks() {
  const LSTasks = localStorage.getItem("tasks");

  if (LSTasks) {
    return JSON.parse(LSTasks);
  } else {
    return [];
  }
}

function saveTasks(tasks) {
  const jsonString = JSON.stringify(tasks);

  localStorage.setItem("tasks", jsonString);
}

function renderTasks() {
  const ul = document.getElementById("tasksList");
  ul.innerHTML = "";

  const visible = filterTask(tasks, filter);

  visible.forEach((task) => {
    ul.innerHTML += `
      <li class="${task.completed ? "done" : ""}">
        <span class="task-title">${task.text}</span> 
        <span class="task-date">${task.dueDate}</span>
        <span class="icon-btn complete-btn" data-id="${task.id}">
          <i class="fa-solid fa-circle-check"></i>
        </span>
        <span class="icon-btn delete-btn" data-id="${task.id}">
          <i class="fa-solid fa-trash-can"></i>
        </span>
      </li>`;
  });
}

function addTask(event) {
  event.preventDefault();
  let description = document.getElementById("taskDescription").value;
  let dateValue = document.getElementById("taskDueDate").value;
  let today = new Date();
  if (!description || !dateValue) {
    alert("Somthing wrong in the Description or the Date ");
    return;
  }
  let date = new Date(dateValue);
  if (date < today) {
    alert("Date must be in the Future");
    return;
  }

  let newTask = {
    id: Date.now(),
    text: description,
    dueDate: dateValue,
    completed: false,
  };

  tasks.push(newTask);
  saveTasks(tasks);
  renderTasks();
  document.getElementById("taskDescription").value = "";
  dateValue = document.getElementById("taskDueDate").value = "";
}

function filterTask(tasks, filter) {
  switch (filter) {
    case "all":
      return tasks;
      break;

    case "completed":
      return tasks.filter((task) => task.completed === true);
      break;

    case "active":
      return tasks.filter((task) => task.completed === false);
      break;

    default:
      return tasks;
      break;
  }
}
function sortTask(tasks) {
  tasks.sort((a, b) => {
    return new Date(a.dueDate) - new Date(b.dueDate);
  });
}

async function fetchInitialTasks() {
  try {
    const response = await fetch(
      "https://jsonplaceholder.typicode.com/todos?_limit=5",
      { method: "GET" }
    );
    if (!response.ok) {
      alert(new Error("Data extraction error"));
    }
    const data = await response.json();
    for (const task of data) {
      console.log("API task:", task);
      tasks.push({
        id: task.id ?? Date.now(),
        text: task.title,
        dueDate: new Date().toISOString().slice(0, 10),
        completed: task.completed,
      });
    }
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks();
  } catch (error) {
    alert(error);
  }
}

window.onload = function () {
  tasks = getTasks()
    .filter(t => typeof t?.id === 'number' && !Number.isNaN(t.id));

  if (tasks.length === 0) {
    fetchInitialTasks();
  } else {
    renderTasks();
  }
};
