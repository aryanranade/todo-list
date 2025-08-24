// State
let todos = [];
let filter = 'all'; // 'all' | 'active' | 'completed'

// DOM refs
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const listEl = document.getElementById('todo-list');
const itemsLeftEl = document.getElementById('items-left');
const filtersEl = document.querySelector('.filters');
const clearCompletedBtn = document.getElementById('clear-completed');
const toggleAllBtn = document.getElementById('toggle-all');

// Persistence
const STORAGE_KEY = 'todos-v1';

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  todos = raw ? JSON.parse(raw) : [];
}

// Utilities
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Rendering
function render() {
  listEl.innerHTML = '';

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  for (const t of filtered) {
    listEl.appendChild(renderItem(t));
  }

  const remaining = todos.filter(t => !t.completed).length;
  itemsLeftEl.textContent = `${remaining} item${remaining !== 1 ? 's' : ''} left`;

  document.querySelectorAll('.filter').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
}

function renderItem(t) {
  const li = document.createElement('li');
  li.className = 'todo-item' + (t.completed ? ' completed' : '');
  li.dataset.id = t.id;

  li.innerHTML = `
    <label class="checkbox">
      <input type="checkbox" ${t.completed ? 'checked' : ''} />
      <span class="tick"></span>
    </label>
    <div class="title" contenteditable="true" spellcheck="false"></div>
    <div class="actions">
      <button class="btn save" title="Save edit">Save</button>
      <button class="btn danger delete" title="Delete">Delete</button>
    </div>
  `;

  li.querySelector('.title').textContent = t.title;

  // Toggle complete
  li.querySelector('input[type="checkbox"]').addEventListener('change', e => {
    updateTodo(t.id, { completed: e.target.checked });
  });

  // Save edit (click)
  li.querySelector('.save').addEventListener('click', () => {
    const newTitle = li.querySelector('.title').textContent.replace(/\s+/g, ' ').trim();
    if (newTitle.length === 0) {
      // if empty after edit, delete
      removeTodo(t.id);
    } else {
      updateTodo(t.id, { title: newTitle });
    }
  });

  // Save edit (Enter)
  li.querySelector('.title').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      li.querySelector('.save').click();
    }
  });

  // Delete
  li.querySelector('.delete').addEventListener('click', () => {
    removeTodo(t.id);
  });

  return li;
}

// CRUD
function addTodo(title) {
  const trimmed = title.trim();
  if (!trimmed) return;
  todos.unshift({
    id: uid(),
    title: trimmed,
    completed: false,
    createdAt: Date.now()
  });
  save();
  render();
}

function updateTodo(id, patch) {
  const i = todos.findIndex(t => t.id === id);
  if (i === -1) return;
  todos[i] = { ...todos[i], ...patch };
  save();
  render();
}

function removeTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  save();
  render();
}

// Events
form.addEventListener('submit', e => {
  e.preventDefault();
  addTodo(input.value);
  input.value = '';
  input.focus();
});

filtersEl.addEventListener('click', e => {
  const btn = e.target.closest('.filter');
  if (!btn) return;
  filter = btn.dataset.filter;
  render();
});

clearCompletedBtn.addEventListener('click', clearCompleted);

toggleAllBtn.addEventListener('click', () => {
  const allCompleted = todos.length > 0 && todos.every(t => t.completed);
  todos = todos.map(t => ({ ...t, completed: !allCompleted }));
  save();
  render();
});

// Optional: Ctrl/Cmd + Enter to add from input
input.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    addTodo(input.value);
    input.value = '';
  }
});

// Init
load();
render();
