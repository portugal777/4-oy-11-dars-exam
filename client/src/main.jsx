import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)


// todo list storage
const STORAGE_KEY = "todo_app.tasks";
const el = {
  newTask: document.getElementById("new-task"),
  addBtn: document.getElementById("add-btn"),
  list: document.getElementById("todo-list"),
  progress: document.getElementById("progress"),
  clearCompleted: document.getElementById("clear-completed")
};

let tasks = [];

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    tasks = [];
  }
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

function render() {
  el.list.innerHTML = "";
  tasks.forEach(task => {
    const li = document.createElement("li");
    li.className = "todo-item";
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = !!task.done;
    checkbox.addEventListener("change", () => toggleDone(task.id, checkbox.checked));

    const text = document.createElement("div");
    text.className = "todo-text" + (task.done ? " completed" : "");
    text.textContent = task.text;

    const btns = document.createElement("div");
    btns.className = "btns";

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn";
    editBtn.title = "Edit";
    editBtn.innerHTML = "✎";
    editBtn.addEventListener("click", () => startEdit(task.id, text));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "icon-btn";
    deleteBtn.title = "Delete";
    deleteBtn.innerHTML = "✕";
    deleteBtn.addEventListener("click", () => removeTask(task.id));

    btns.appendChild(editBtn);
    btns.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(btns);

    el.list.appendChild(li);
  });

  updateProgress();
}

function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  el.progress.textContent = `${done} of ${total} tasks done`;
  el.clearCompleted.disabled = done === 0;
}

function addTask(text) {
  const t = text.trim();
  if (!t) return;
  tasks.unshift({ id: uid(), text: t, done: false });
  save();
  render();
  el.newTask.value = "";
  el.newTask.focus();
}

function removeTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

function toggleDone(id, done) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.done = !!done;
  save();
  render();
}

function startEdit(id, textEl) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const input = document.createElement("input");
  input.type = "text";
  input.value = task.text;
  input.className = "edit-input";
  textEl.replaceWith(input);
  input.focus();
  input.select();

  function finish(saveChange) {
    if (saveChange) {
      const newText = input.value.trim();
      if (newText) task.text = newText;
    }
    save();
    render();
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finish(true);
    if (e.key === "Escape") finish(false);
  });

  input.addEventListener("blur", () => finish(true));
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
}

// Events
el.addBtn.addEventListener("click", () => addTask(el.newTask.value));
el.newTask.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask(el.newTask.value);
});
el.clearCompleted.addEventListener("click", clearCompleted);

// init
load();
render();