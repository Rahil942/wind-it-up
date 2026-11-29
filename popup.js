const input = document.getElementById("query");
const form = document.getElementById("search-form");
const modeButtons = [...document.querySelectorAll(".mode")];
let selectedMode = "web";

function setMode(mode) {
  selectedMode = mode;
  modeButtons.forEach(button => {
    const active = button.dataset.mode === mode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

modeButtons.forEach(button => button.addEventListener("click", () => setMode(button.dataset.mode)));

document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    input.value = chip.dataset.query;
    setMode(chip.dataset.mode || "web");
    input.focus();
  });
});

function searchUrl(query, mode) {
  const q = encodeURIComponent(query.trim());
  if (mode === "maps") return `https://www.google.com/maps/search/?api=1&query=${q}`;
  const params = new URLSearchParams({q: query.trim()});
  if (mode === "images") { params.set("ia", "images"); params.set("iax", "images"); }
  if (mode === "news") { params.set("ia", "news"); params.set("iar", "news"); }
  if (mode === "videos") { params.set("ia", "videos"); params.set("iax", "videos"); }
  return `https://duckduckgo.com/?${params.toString()}`;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) { input.focus(); return; }
  chrome.tabs.create({url: searchUrl(query, selectedMode)});
});

document.addEventListener("keydown", event => {
  if (event.key === "/" && document.activeElement !== input) {
    event.preventDefault();
    input.focus();
  }
});
