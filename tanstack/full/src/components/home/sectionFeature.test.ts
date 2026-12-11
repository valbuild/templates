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

// val:docs:start
test("a section whose buttons lead into the docs is the docs'", () => {
  assert.equal(sectionFeature({ buttons: [internal("/docs")] }), "docs");
  assert.equal(
    sectionFeature({
      buttons: [internal("/docs/getting-started"), internal("/docs")],
    }),
    "docs",
  );
  // A prefix of the path is not the path.
  assert.equal(sectionFeature({ buttons: [internal("/docsx")] }), null);
  // One button elsewhere makes it the page's, not the feature's.
  assert.equal(
    sectionFeature({ buttons: [internal("/docs"), internal("/")] }),
    null,
  );
});
// val:docs:end

// val:products:start
test("a section whose buttons lead to products is the products'", () => {
  assert.equal(
    sectionFeature({ buttons: [internal("/products/product-1")] }),
    "products",
  );
});
// val:products:end
