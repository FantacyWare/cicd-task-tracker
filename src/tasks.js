export const MAX_TITLE_LENGTH = 120;

export function validateTitle(value) {
  const title = typeof value === 'string' ? value.trim() : '';
  if (!title) throw new Error('Enter a task first.');
  if (title.length > MAX_TITLE_LENGTH) {
    throw new Error(`Keep your task to ${MAX_TITLE_LENGTH} characters or fewer.`);
  }
  return title;
}

export function addTask(tasks, title, id = crypto.randomUUID()) {
  return [...tasks, { id, title: validateTitle(title), completed: false }];
}

export function toggleTask(tasks, id) {
  return tasks.map((task) => task.id === id
    ? { ...task, completed: !task.completed }
    : task);
}

export function deleteTask(tasks, id) {
  return tasks.filter((task) => task.id !== id);
}

export function summarizeTasks(tasks) {
  const completed = tasks.filter((task) => task.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed };
}

export function restoreTasks(saved, fallback = []) {
  if (saved === null) return fallback;
  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return fallback;
    const seen = new Set();
    return parsed.filter((task) => {
      if (!task || typeof task.id !== 'string' || !task.id || seen.has(task.id)
        || typeof task.title !== 'string' || !task.title.trim()
        || task.title.length > MAX_TITLE_LENGTH || typeof task.completed !== 'boolean') {
        return false;
      }
      seen.add(task.id);
      return true;
    }).map(({ id, title, completed }) => ({ id, title: title.trim(), completed }));
  } catch {
    return fallback;
  }
}
