"use strict";

const STORAGE_KEY = "todo-list-tasks";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskTemplate = document.getElementById("task-template");
const emptyState = document.getElementById("empty-state");
const taskSummary = document.getElementById("task-summary");

let tasks = loadTasks();

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (!savedTasks) return [];

    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks)) return [];

    return parsedTasks.filter((task) => (
      task
      && typeof task.id === "string"
      && typeof task.text === "string"
      && typeof task.completed === "boolean"
    ));
  } catch (error) {
    console.error("Не удалось загрузить список задач:", error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Не удалось сохранить список задач:", error);
  }
}

function createTask(text) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    text,
    completed: false,
  };
}

function renderTasks() {
  taskList.replaceChildren();

  tasks.forEach((task) => {
    const fragment = taskTemplate.content.cloneNode(true);
    const taskElement = fragment.querySelector(".task-item");
    const checkbox = fragment.querySelector(".task-item__checkbox");
    const textElement = fragment.querySelector(".task-item__text");
    const deleteButton = fragment.querySelector(".task-item__delete");

    taskElement.dataset.taskId = task.id;
    checkbox.checked = task.completed;
    textElement.textContent = task.text;
    deleteButton.setAttribute("aria-label", `Удалить задачу: ${task.text}`);

    taskList.append(fragment);
  });

  emptyState.hidden = tasks.length > 0;
  updateTaskSummary();
}

function updateTaskSummary() {
  const activeCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.length - activeCount;

  if (tasks.length === 0) {
    taskSummary.textContent = "Список поможет держать важное под рукой.";
    return;
  }

  taskSummary.textContent = `Всего задач: ${tasks.length} · активных: ${activeCount} · выполнено: ${completedCount}`;
}

function addTask(text) {
  tasks.push(createTask(text));
  saveTasks();
  renderTasks();
}

function toggleTask(taskId, completed) {
  tasks = tasks.map((task) => (
    task.id === taskId ? { ...task, completed } : task
  ));
  saveTasks();
  renderTasks();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  addTask(text);
  taskForm.reset();
  taskInput.focus();
});

taskList.addEventListener("change", (event) => {
  if (!event.target.matches(".task-item__checkbox")) return;
  const taskElement = event.target.closest(".task-item");
  toggleTask(taskElement.dataset.taskId, event.target.checked);
});

taskList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".task-item__delete");
  if (!deleteButton) return;
  const taskElement = deleteButton.closest(".task-item");
  deleteTask(taskElement.dataset.taskId);
});

renderTasks();
