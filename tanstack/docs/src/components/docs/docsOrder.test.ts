import { test } from "node:test";
import assert from "node:assert/strict";
import { docsNavProblems, docsOrder, UNLISTED_LABEL } from "./docsOrder.val";

test("the sidebar is the nav, and reading order is the nav top to bottom", () => {
  const order = docsOrder(
    [
      { label: "Start", pages: ["/docs/c", "/docs/a"] },
      { label: "Guides", pages: ["/docs/b"] },
    ],
    ["/docs/a", "/docs/b", "/docs/c"],
  );
  assert.deepEqual(order.groups, [
    { label: "Start", urls: ["/docs/c", "/docs/a"] },
    { label: "Guides", urls: ["/docs/b"] },
  ]);
  assert.deepEqual(order.sequence, ["/docs/c", "/docs/a", "/docs/b"]);
  assert.equal(order.groupOf.get("/docs/b"), "Guides");
});

test("Previous and Next cross from one group to the next", () => {
  const order = docsOrder(
    [
      { label: "Start", pages: ["/docs/a"] },
      { label: "Guides", pages: ["/docs/b"] },
    ],
    ["/docs/a", "/docs/b"],
  );
  assert.equal(order.next.get("/docs/a"), "/docs/b");
  assert.equal(order.previous.get("/docs/b"), "/docs/a");
  assert.equal(order.previous.get("/docs/a"), undefined);
  assert.equal(order.next.get("/docs/b"), undefined);
});

test("pages the nav does not list come last, in URL order", () => {
  const order = docsOrder(
    [{ label: "Start", pages: ["/docs/z"] }],
    ["/docs/z", "/docs/b", "/docs/a"],
  );
  assert.deepEqual(order.groups, [
    { label: "Start", urls: ["/docs/z"] },
    { label: UNLISTED_LABEL, urls: ["/docs/a", "/docs/b"] },
  ]);
  assert.equal(order.next.get("/docs/z"), "/docs/a");
});

test("with no nav at all, every page is still listed", () => {
  const order = docsOrder([], ["/docs/b", "/docs/a"]);
  assert.deepEqual(order.sequence, ["/docs/a", "/docs/b"]);
});

test("a page listed twice is listed where it first appears", () => {
  const nav = [
    { label: "Start", pages: ["/docs/a", "/docs/b"] },
    { label: "Again", pages: ["/docs/a"] },
  ];
  const order = docsOrder(nav, ["/docs/a", "/docs/b"]);
  assert.deepEqual(order.groups, [
    { label: "Start", urls: ["/docs/a", "/docs/b"] },
  ]);
  assert.equal(docsNavProblems(nav).length, 1);
  assert.match(docsNavProblems(nav)[0], /\/docs\/a is listed twice/);
});

test("a page listed twice in one group is listed once", () => {
  const nav = [{ label: "Start", pages: ["/docs/a", "/docs/a", "/docs/b"] }];
  const order = docsOrder(nav, ["/docs/a", "/docs/b"]);
  assert.deepEqual(order.sequence, ["/docs/a", "/docs/b"]);
  assert.equal(order.previous.get("/docs/a"), undefined);
  assert.equal(docsNavProblems(nav).length, 1);
});

test("a page that no longer exists is left out, and its group if empty", () => {
  const order = docsOrder(
    [
      { label: "Start", pages: ["/docs/gone", "/docs/a"] },
      { label: "Empty", pages: ["/docs/gone-too"] },
    ],
    ["/docs/a"],
  );
  assert.deepEqual(order.groups, [{ label: "Start", urls: ["/docs/a"] }]);
});

test("a nav with every page once has no problems", () => {
  assert.deepEqual(
    docsNavProblems([
      { label: "Start", pages: ["/docs/a"] },
      { label: "Guides", pages: ["/docs/b"] },
    ]),
    [],
  );
});
