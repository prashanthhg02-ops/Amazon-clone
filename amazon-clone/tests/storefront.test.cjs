const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const script = fs.readFileSync(path.join(root, "storefront.js"), "utf8");

function createStorefront() {
  const element = (value = "") => ({
    value, hidden: false, textContent: "", handlers: {},
    addEventListener(type, handler) { this.handlers[type] = handler; },
    focus() { this.focused = true; }
  });
  const names = ["Health & Personal Care", "Clothes", "Furniture", "Electronics",
    "Beauty Picks", "Pet Care", "New Arrivals in Toys", "Discover Fashion Trends"];
  const cards = names.map(name => ({ dataset: { category: name }, hidden: false }));
  const elements = {
    "#category-search": element(),
    "#search-category": element("all"),
    "#search-input": element(),
    "#result-count": element(),
    "#empty-state": element(),
    "#reset-search": element()
  };
  elements["#category-search"].reset = () => {
    elements["#search-category"].value = "all";
    elements["#search-input"].value = "";
  };
  const document = {
    querySelector: selector => elements[selector],
    querySelectorAll: () => cards
  };
  vm.runInNewContext(script, { document });
  return { cards, elements };
}

test("initial view shows every category", () => {
  const { cards, elements } = createStorefront();
  assert.equal(cards.filter(card => !card.hidden).length, 8);
  assert.equal(elements["#result-count"].textContent, "8 categories");
  assert.equal(elements["#reset-search"].hidden, true);
});

test("search is case insensitive and category selection combines with it", () => {
  const { cards, elements } = createStorefront();
  elements["#search-input"].value = " ELECTRON ";
  elements["#search-input"].handlers.input();
  assert.equal(cards.filter(card => !card.hidden)[0].dataset.category, "Electronics");
  assert.equal(elements["#result-count"].textContent, "1 category");
  elements["#search-category"].value = "Furniture";
  elements["#search-category"].handlers.change();
  assert.equal(elements["#empty-state"].hidden, false);
  assert.equal(elements["#result-count"].textContent, "0 categories");
});

test("reset restores the full catalogue and focuses search", () => {
  const { cards, elements } = createStorefront();
  elements["#search-input"].value = "unmatched";
  elements["#search-input"].handlers.input();
  elements["#reset-search"].handlers.click();
  assert.equal(cards.filter(card => !card.hidden).length, 8);
  assert.equal(elements["#empty-state"].hidden, true);
  assert.equal(elements["#search-input"].focused, true);
});

test("every category image exists", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const images = [...html.matchAll(/src="(images\/[^"]+)"/g)];
  assert.equal(images.length, 8);
  for (const [, image] of images) assert.ok(fs.existsSync(path.join(root, image)), image);
});
