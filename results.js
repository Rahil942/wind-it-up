const params = new URLSearchParams(location.search);
const category = params.get("category") || "images";

const heading = document.getElementById("category");
const queryInput = document.getElementById("query");
const results = document.getElementById("results");
const status = document.getElementById("status");

heading.textContent = category.toUpperCase();

const form = document.getElementById("searchForm");

form.addEventListener("submit", event => {
  event.preventDefault();
  search(queryInput.value.trim());
});

async function search(q) {
  if (!q) return;

  results.replaceChildren();
  status.textContent = "Searching WIND IT UP...";

  try {
    if (category === "images") await searchImages(q);
    else if (category === "books") await searchBooks(q);
    else if (category === "maps") await searchMaps(q);
    else status.textContent = "Unknown search category.";
  } catch (error) {
    status.textContent = "Search failed. Please try again.";
  }
}

function addCard(title, description, link, imageUrl) {
  const card = document.createElement("article");
  card.className = "result-card";

  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = title;
    img.loading = "lazy";
    card.append(img);
  }

  const h3 = document.createElement("h3");
  h3.textContent = title;

  const p = document.createElement("p");
  p.textContent = description || "";

  const a = document.createElement("a");
  a.href = link;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = "Explore →";

  card.append(h3, p, a);
  results.append(card);
}

async function searchImages(q) {
  const url = "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: q,
      gsrnamespace: "6",
      gsrlimit: "15",
      prop: "imageinfo",
      iiprop: "url",
      iiurlwidth: "400",
      format: "json",
      origin: "*"
    });

  const data = await (await fetch(url)).json();
  const pages = Object.values(data.query?.pages || {});

  pages.forEach(item => {
    const info = item.imageinfo?.[0];
    if (info) {
      addCard(
        item.title,
        "Image from Wikimedia Commons",
        "https://commons.wikimedia.org/wiki/" +
          encodeURIComponent(item.title.replaceAll(" ", "_")),
        info.thumburl || info.url
      );
    }
  });

  status.textContent = pages.length
    ? `${pages.length} image results found.`
    : "No images found.";
}

async function searchBooks(q) {
  const url = "https://openlibrary.org/search.json?" +
    new URLSearchParams({ q, limit: "15" });

  const data = await (await fetch(url)).json();

  data.docs.forEach(book => {
    const cover = book.cover_i
      ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
      : null;

    addCard(
      book.title || "Untitled",
      `Author: ${(book.author_name || ["Unknown"]).join(", ")} · First published: ${book.first_publish_year || "Unknown"}`,
      "https://openlibrary.org" + book.key,
      cover
    );
  });

  status.textContent = data.docs.length
    ? `${data.docs.length} books found.`
    : "No books found.";
}

async function searchMaps(q) {
  const url = "https://nominatim.openstreetmap.org/search?" +
    new URLSearchParams({
      q,
      format: "jsonv2",
      limit: "15"
    });

  const data = await (await fetch(url)).json();

  data.forEach(place => {
    addCard(
      place.display_name.split(",")[0],
      place.display_name,
      `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=15/${place.lat}/${place.lon}`
    );
  });

  status.textContent = data.length
    ? `${data.length} places found.`
    : "No places found.";
}

const initialQuery = params.get("q");
if (initialQuery) {
  queryInput.value = initialQuery;
  search(initialQuery);
}