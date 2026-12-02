/* catalogue.js - lists every book and filters them by title, author and category together. */

const session = requireRole("user");

if (session !== null) {
  const form = document.getElementById("filters");
  const titleInput = document.getElementById("title");
  const authorInput = document.getElementById("author");
  const categorySelect = document.getElementById("category");
  const grid = document.getElementById("book-grid");
  const empty = document.getElementById("empty");
  const count = document.getElementById("count");
  const template = document.getElementById("book-card");

  BOOK_CATEGORIES.forEach((name) => categorySelect.appendChild(makeEl("option", "", name)));

  function makeCard(book) {
    const card = template.content.cloneNode(true);
    const link = "book.html?id=" + book.id;
    card.querySelector(".book-card__cover").href = link;
    card.querySelector(".cover").classList.add("cover--" + book.category.toLowerCase());
    card.querySelector(".cover__title").textContent = book.title;
    card.querySelector(".cover__author").textContent = book.author;
    card.querySelector(".tag").textContent = book.category;
    card.querySelector("h3 a").href = link;
    card.querySelector("h3 a").textContent = book.title;
    card.querySelector(".book-card__author").textContent = book.author;
    card.querySelector(".book-card__actions a").href = link;

    const badge = card.querySelector(".badge");
    badge.textContent = book.status;
    if (book.status === "Available") {
      badge.classList.add("badge-available");
    } else {
      badge.classList.add("badge-borrowed");
    }
    return card;
  }

  function render() {
    const title = cleanText(titleInput.value).toLowerCase();
    const author = cleanText(authorInput.value).toLowerCase();
    const category = categorySelect.value;
    const allBooks = getAll("books");

    // keep the books that match all three filters
    const shown = allBooks.filter((book) =>
      book.title.toLowerCase().includes(title) &&
      book.author.toLowerCase().includes(author) &&
      (category === "" || book.category === category));

    grid.textContent = "";
    shown.forEach((book) => grid.appendChild(makeCard(book)));
    count.textContent = shown.length === 1 ? "1 book found" : shown.length + " books found";

    empty.hidden = shown.length > 0;
    if (shown.length === 0 && allBooks.length === 0) {
      document.getElementById("empty-title").textContent = "The library has no books yet";
      document.getElementById("empty-text").textContent = "Please check back soon. An administrator will add books to the catalogue.";
    } else if (shown.length === 0) {
      document.getElementById("empty-title").textContent = "No books match your search";
      document.getElementById("empty-text").textContent = "Try fewer words, check the spelling, or clear the filters to see every book.";
    }
  }

  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });
  // the fields are emptied after the reset event, so draw the list again a moment later
  form.addEventListener("reset", function () {
    setTimeout(render, 0);
  });

  render();
}
