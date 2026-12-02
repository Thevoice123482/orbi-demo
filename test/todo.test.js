import { test } from "node:test";
import assert from "node:assert/strict";
import { addTodo, toggleTodo, removeTodo, clearCompleted, hasCompleted, visibleTodos } from "../src/todo.js";

test("addTodo appends a trimmed title with the next id", () => {
  const one = addTodo([], "  Buy milk ");
  assert.deepEqual(one, [{ id: 1, title: "Buy milk", done: false }]);
  assert.equal(addTodo(one, "Walk dog")[1].id, 2);
});

test("addTodo ignores an empty title", () => {
  assert.deepEqual(addTodo([], "   "), []);
});

test("toggleTodo flips only the matching todo", () => {
  const todos = addTodo(addTodo([], "a"), "b");
  const toggled = toggleTodo(todos, 2);
  assert.equal(toggled[0].done, false);
  assert.equal(toggled[1].done, true);
});

test("removeTodo drops the matching todo", () => {
  const todos = addTodo(addTodo([], "a"), "b");
  assert.deepEqual(removeTodo(todos, 1).map((t) => t.title), ["b"]);
});

test("clearCompleted drops completed todos and leaves active ones unchanged", () => {
  const todos = [
    { id: 1, title: "a", done: true },
    { id: 2, title: "b", done: false },
    { id: 3, title: "c", done: true },
    { id: 4, title: "d", done: false },
  ];
  const cleared = clearCompleted(todos);
  assert.deepEqual(cleared, [
    { id: 2, title: "b", done: false },
    { id: 4, title: "d", done: false },
  ]);
  // The remaining tasks keep their identity and order.
  assert.equal(cleared[0], todos[1]);
  assert.equal(cleared[1], todos[3]);
  assert.deepEqual(todos.map((t) => t.title), ["a", "b", "c", "d"], "input is not mutated");
  assert.deepEqual(clearCompleted([]), []);
});

test("hasCompleted reports whether any todo is done", () => {
  assert.equal(hasCompleted([]), false);
  assert.equal(hasCompleted(addTodo([], "a")), false);
  assert.equal(hasCompleted(toggleTodo(addTodo([], "a"), 1)), true);
  assert.equal(hasCompleted([{ id: 1, title: "a", done: true }, { id: 2, title: "b", done: false }]), true);
  assert.equal(hasCompleted(clearCompleted([{ id: 1, title: "a", done: true }])), false);
});

test("visibleTodos filters by active and done", () => {
  const todos = toggleTodo(addTodo(addTodo([], "a"), "b"), 1);
  assert.deepEqual(visibleTodos(todos, "active").map((t) => t.title), ["b"]);
  assert.deepEqual(visibleTodos(todos, "done").map((t) => t.title), ["a"]);
  assert.equal(visibleTodos(todos, "all").length, 2);
});
