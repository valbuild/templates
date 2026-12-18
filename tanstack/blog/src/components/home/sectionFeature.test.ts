import assert from "node:assert/strict";
import { test } from "node:test";
import { sectionFeature } from "./sectionFeature";

const internal = (href: string) => ({ type: "internal", href });

test("a section with no internal buttons is nobody's", () => {
  assert.equal(sectionFeature({ buttons: [] }), null);
  assert.equal(sectionFeature({ buttons: null }), null);
  assert.equal(
    sectionFeature({ buttons: [{ type: "external", href: "/val" }] }),
    null,
  );
  assert.equal(sectionFeature({ buttons: [internal("/")] }), null);
});
