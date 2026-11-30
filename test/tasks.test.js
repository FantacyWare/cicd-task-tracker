import test from 'node:test';
import assert from 'node:assert/strict';
import { addTask, toggleTask, deleteTask, summarizeTasks, restoreTasks, validateTitle } from '../src/tasks.js';

test('new tasks trim spaces, start active, and leave the old list unchanged', () => {
  const original = [];
  assert.deepEqual(addTask(original, '  Deploy my app  ', 'one'), [
    { id: 'one', title: 'Deploy my app', completed: false },
  ]);
  assert.deepEqual(original, []);
});

test('blank and non-string tasks are rejected', () => {
  for (const title of ['', '   ', '\n', null, 42]) {
    assert.throws(() => validateTitle(title), /Enter a task/);
  }
});

test('task titles have a 120 character limit', () => {
  assert.equal(validateTitle('a'.repeat(120)).length, 120);
  assert.throws(() => validateTitle('a'.repeat(121)), /120 characters/);
});

test('toggling completes and reopens a task without changing another task', () => {
  const tasks = addTask(addTask([], 'Build', 'one'), 'Deploy', 'two');
  const toggled = toggleTask(tasks, 'one');
  assert.equal(toggled[0].completed, true);
  assert.equal(toggled[1].completed, false);
  assert.equal(tasks[0].completed, false);
  assert.equal(toggleTask(toggled, 'one')[0].completed, false);
});

test('deleting a task preserves the other tasks and the original list', () => {
  const tasks = addTask(addTask([], 'Build', 'one'), 'Deploy', 'two');
  assert.deepEqual(deleteTask(tasks, 'one'), [tasks[1]]);
  assert.equal(tasks.length, 2);
  assert.deepEqual(deleteTask(tasks, 'missing'), tasks);
});

test('progress counts completed and active tasks, including an empty list', () => {
  const tasks = toggleTask(addTask(addTask([], 'Build', 'one'), 'Deploy', 'two'), 'one');
  assert.deepEqual(summarizeTasks(tasks), { total: 2, completed: 1, active: 1 });
  assert.deepEqual(summarizeTasks([]), { total: 0, completed: 0, active: 0 });
});

test('saved tasks survive a JSON round trip', () => {
  const tasks = toggleTask(addTask([], 'Deploy', 'one'), 'one');
  assert.deepEqual(restoreTasks(JSON.stringify(tasks)), tasks);
});

test('missing or corrupt storage uses defaults, but an intentionally empty list stays empty', () => {
  const fallback = addTask([], 'Build', 'one');
  for (const saved of [null, '{broken', '{}', 'null', '123']) {
    assert.deepEqual(restoreTasks(saved, fallback), fallback);
  }
  assert.deepEqual(restoreTasks('[]', fallback), []);
});

test('invalid and duplicate saved tasks are discarded', () => {
  const valid = { id: 'one', title: 'Build', completed: false };
  const saved = [valid, valid, null, {}, { id: 'bad', title: '', completed: false },
    { id: 'bad2', title: 'Deploy', completed: 'yes' },
    { id: 'bad3', title: 'a'.repeat(121), completed: false }];
  assert.deepEqual(restoreTasks(JSON.stringify(saved)), [valid]);
});
