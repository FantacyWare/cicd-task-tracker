import { addTask, toggleTask, deleteTask, summarizeTasks, restoreTasks } from './tasks.js';

const STORAGE_KEY = 'shiplist.tasks.v1';
const starterTasks = [
  'Run the project locally',
  'Push the code to GitHub',
  'Watch the automated tests pass',
  'Connect the repository to Netlify',
  'Ship a change with a Git push',
].map((title, index) => ({ id: `starter-${index}`, title, completed: false }));

const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const message = document.querySelector('#form-message');
const list = document.querySelector('#task-list');
const emptyMessage = document.querySelector('#empty-message');
const storageMessage = document.querySelector('#storage-message');
const announcement = document.querySelector('#announcement');
let tasks = starterTasks;
let filter = 'all';

try {
  tasks = restoreTasks(localStorage.getItem(STORAGE_KEY), starterTasks);
} catch {
  storageMessage.textContent = 'Browser storage is unavailable. Changes will last for this visit.';
}

function saveAndRender(text) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    storageMessage.textContent = 'Could not save in this browser. Changes will last for this visit.';
  }
  render();
  announcement.textContent = text;
}

function render() {
  const summary = summarizeTasks(tasks);
  document.querySelector('#progress-label').textContent = `${summary.completed} of ${summary.total} done`;
  document.querySelector('#remaining').textContent = `${summary.active} left`;
  const progress = document.querySelector('#progress');
  progress.max = summary.total || 1;
  progress.value = summary.completed;
  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  });

  const visible = tasks.filter((task) => filter === 'all'
    || (filter === 'completed' ? task.completed : !task.completed));
  list.replaceChildren();
  visible.forEach((task, index) => {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' is-complete' : ''}`;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `task-${index}`;
    checkbox.checked = task.completed;
    checkbox.dataset.taskId = task.id;
    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    // Treat task titles as text, so user input cannot become HTML.
    label.textContent = task.title;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    remove.addEventListener('click', () => {
      tasks = deleteTask(tasks, task.id);
      saveAndRender('Task deleted.');
      input.focus();
    });
    checkbox.addEventListener('change', () => {
      tasks = toggleTask(tasks, task.id);
      saveAndRender(checkbox.checked ? 'Task completed.' : 'Task marked active.');
      const next = [...list.querySelectorAll('input')].find((control) => control.dataset.taskId === task.id);
      (next || document.querySelector(`[data-filter="${filter}"]`)).focus();
    });
    item.append(checkbox, label, remove);
    list.append(item);
  });
  emptyMessage.hidden = visible.length > 0;
  emptyMessage.textContent = filter === 'completed' ? 'Your completed tasks will appear here.'
    : filter === 'active' && tasks.length ? 'All caught up. Nice work!'
    : 'A fresh start. Add your next step above.';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    tasks = addTask(tasks, input.value);
    filter = 'all';
    input.value = '';
    input.removeAttribute('aria-invalid');
    message.textContent = '';
    saveAndRender('Task added.');
    input.focus();
  } catch (error) {
    message.textContent = error.message;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  }
});

input.addEventListener('input', () => {
  message.textContent = '';
  input.removeAttribute('aria-invalid');
});

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    render();
  });
});

render();
