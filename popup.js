const input = document.getElementById("query");

document.querySelectorAll("button[data-category]").forEach(button => {
  button.addEventListener("click", () => {
    const query = input.value.trim();

    if (!query) {
      input.focus();
      return;
    }

    const category = button.dataset.category;

    const url = chrome.runtime.getURL(
      `results.html?category=${encodeURIComponent(category)}&q=${encodeURIComponent(query)}`
    );

    chrome.tabs.create({ url });
  });
});