// Todo App with owner (username) and permissioned delete/edit
const TASKS_KEY = "todo_app.tasks";
const USER_KEY = "todo_app.user";

const el = {
  username: document.getElementById("username"),
  setUser: document.getElementById("set-user"),
  clearUser: document.getElementById("clear-user"),
  currentUserLabel: document.getElementById("current-user"),
  newTask: document.getElementById("new-task"),
  addBtn: document.getElementById("add-btn"),
  list: document.getElementById("todo-list"),
  progress: document.getElementById("progress"),
  clearCompleted: document.getElementById("clear-completed")
};

let tasks = [];
let currentUser = null;

function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    tasks = [];
  }
}

function saveUser() {
  if (currentUser) localStorage.setItem(USER_KEY, currentUser);
  else localStorage.removeItem(USER_KEY);
  updateUserUI();
}

function loadUser() {
  const u = localStorage.getItem(USER_KEY);
  currentUser = u ? u : null;
  updateUserUI();
}

function updateUserUI() {
  el.currentUserLabel.textContent = currentUser ? `Signed in: ${currentUser}` : "Not signed-in";
  el.username.value = currentUser || "";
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

    const textWrap = document.createElement("div");
    textWrap.className = "todo-text" + (task.done ? " completed" : "");
    const mainText = document.createElement("div");
    mainText.textContent = task.text;

    const ownerSpan = document.createElement("div");
    ownerSpan.className = "owner";
    ownerSpan.textContent = `by: ${task.owner || "unknown"}`;

    textWrap.appendChild(mainText);
    textWrap.appendChild(ownerSpan);

    const btns = document.createElement("div");
    btns.className = "btns";

    // Edit only by owner
    if (currentUser && task.owner === currentUser) {
      const editBtn = document.createElement("button");
      editBtn.className = "icon-btn";
      editBtn.title = "Edit";
      editBtn.innerHTML = "✎";
      editBtn.addEventListener("click", () => startEdit(task.id, mainText));
      btns.appendChild(editBtn);
    }

    // Delete only by owner
    if (currentUser && task.owner === currentUser) {
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "icon-btn";
      deleteBtn.title = "Delete";
      deleteBtn.innerHTML = "✕";
      deleteBtn.addEventListener("click", () => removeTask(task.id));
      btns.appendChild(deleteBtn);
    }

    li.appendChild(checkbox);
    li.appendChild(textWrap);
    li.appendChild(btns);

    el.list.appendChild(li);
  });

  updateProgress();
}

function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  el.progress.textContent = `${done} of ${total} tasks done`;
  // clear completed only acts on current user's completed tasks
  const userDone = currentUser ? tasks.filter(t => t.done && t.owner === currentUser).length : 0;
  el.clearCompleted.disabled = userDone === 0;
}

function addTask(text) {
  if (!currentUser) {
    alert("Please set your name before adding tasks.");
    el.username.focus();
    return;
  }
  const t = text.trim();
  if (!t) return;
  tasks.unshift({ id: uid(), text: t, done: false, owner: currentUser });
  saveTasks();
  render();
  el.newTask.value = "";
  el.newTask.focus();
}

function removeTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  if (task.owner !== currentUser) {
    alert("You can only delete tasks you created.");
    return;
  }
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function toggleDone(id, done) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.done = !!done;
  saveTasks();
  render();
}

function startEdit(id, textEl) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  if (task.owner !== currentUser) {
    alert("You can only edit tasks you created.");
    return;
  }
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
    saveTasks();
    render();
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finish(true);
    if (e.key === "Escape") finish(false);
  });

  input.addEventListener("blur", () => finish(true));
}

function clearCompleted() {
  if (!currentUser) {
    alert("Please sign in to remove your completed tasks.");
    return;
  }
  // Remove only completed tasks that belong to current user
  tasks = tasks.filter(t => !(t.done && t.owner === currentUser));
  saveTasks();
  render();
}

// Events
el.addBtn.addEventListener("click", () => addTask(el.newTask.value));
el.newTask.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask(el.newTask.value);
});
el.clearCompleted.addEventListener("click", clearCompleted);

el.setUser.addEventListener("click", () => {
  const name = el.username.value.trim();
  if (!name) {
    alert("Enter a name to sign in.");
    el.username.focus();
    return;
  }
  currentUser = name;
  saveUser();
  render();
});

el.username.addEventListener("keydown", (e) => {
  if (e.key === "Enter") el.setUser.click();
});

el.clearUser.addEventListener("click", () => {
  if (confirm("Sign out? You will still see tasks, but cannot edit/delete until you sign in.")) {
    currentUser = null;
    saveUser();
    render();
  }
});

// init
loadUser();
loadTasks();
render();