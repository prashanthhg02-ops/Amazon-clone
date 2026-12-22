const searchForm = document.querySelector("#category-search");
const categorySelect = document.querySelector("#search-category");
const searchInput = document.querySelector("#search-input");
const cards = [...document.querySelectorAll(".box[data-category]")];
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const resetButton = document.querySelector("#reset-search");

function updateCategories() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categorySelect.value;
  let matches = 0;

  for (const card of cards) {
    const name = card.dataset.category;
    const visible = (category === "all" || name === category) &&
      name.toLowerCase().includes(query);
    card.hidden = !visible;
    if (visible) matches += 1;
  }

  resultCount.textContent = matches === 1 ? "1 category" : matches + " categories";
  emptyState.hidden = matches !== 0;
  resetButton.hidden = category === "all" && query === "";
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  updateCategories();
});

categorySelect.addEventListener("change", updateCategories);
searchInput.addEventListener("input", updateCategories);
resetButton.addEventListener("click", () => {
  searchForm.reset();
  updateCategories();
  searchInput.focus();
});

updateCategories();
