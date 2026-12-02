/* admin.js - the admin Book list: every book, with Edit and Delete. */

const session = requireRole("admin");

if (session !== null) {
  const rows = document.getElementById("book-rows");
  const template = document.getElementById("book-row");
  const dialog = document.getElementById("delete-dialog");
  let bookToDelete = null;   // the book waiting for the admin to confirm
  let deleteButton = null;   // the Delete button that opened the dialog

  function borrowerName(book) {
    if (book.borrowedBy === null) return "—";
    const user = getById("users", book.borrowedBy);
    if (user === null) return "Unknown user";
    return user.username;
  }

  function makeRow(book) {
    const row = template.content.cloneNode(true);
    row.querySelector(".book-id").textContent = bookCode(book);
    row.querySelector(".t-title").textContent = book.title;
    row.querySelector(".book-author").textContent = book.author;
    row.querySelector(".book-category").textContent = book.category;
    row.querySelector(".book-borrower").textContent = borrowerName(book);

    const badge = row.querySelector(".badge");
    badge.textContent = book.status;
    if (book.status === "Available") {
      badge.classList.add("badge-available");
    } else {
      badge.classList.add("badge-borrowed");
    }

    const editLink = row.querySelector(".actions a");
    editLink.href = "admin-book-form.html?id=" + book.id;
    editLink.querySelector("span").textContent = " " + book.title;

    const button = row.querySelector(".actions button");
    button.querySelector("span").textContent = " " + book.title;
    button.addEventListener("click", function () {
      askToDelete(book.id, button);
    });
    return row;
  }

  function show() {
    const books = getAll("books");
    const borrowed = books.filter((book) => book.status === "Borrowed").length;
    const categories = new Set(books.map((book) => book.category));

    rows.textContent = "";
    books.forEach((book) => rows.appendChild(makeRow(book)));

    document.getElementById("table-wrap").hidden = books.length === 0;
    document.getElementById("empty").hidden = books.length > 0;
    document.getElementById("caption").textContent = "All books (" + books.length + ")";
    document.getElementById("stat-total").textContent = books.length;
    document.getElementById("stat-available").textContent = books.length - borrowed;
    document.getElementById("stat-borrowed").textContent = borrowed;
    document.getElementById("stat-categories").textContent = categories.size;
  }

  function closeDialog() {
    dialog.classList.remove("is-open");
    bookToDelete = null;
    if (deleteButton !== null) deleteButton.focus();
  }

  // A borrowed book only gets a message. An available book gets the confirm dialog.
  function askToDelete(id, button) {
    const book = getById("books", id);
    if (book === null) {
      show();
      return;
    }
    if (book.status === "Borrowed") {
      showNotice("\"" + book.title + "\" is on loan and cannot be deleted until it is returned.", "warning");
      return;
    }
    bookToDelete = book;
    deleteButton = button;
    document.getElementById("delete-title").textContent = "Delete \"" + book.title + "\"?";
    document.getElementById("delete-text").textContent = "This will permanently remove the book by " + book.author + " from the catalogue. This cannot be undone.";
    dialog.classList.add("is-open");
    document.getElementById("delete-cancel").focus();
  }

  document.getElementById("delete-confirm").addEventListener("click", function () {
    const title = bookToDelete.title;
    const result = deleteBook(bookToDelete.id);
    closeDialog();
    if (result.ok) {
      showNotice("\"" + title + "\" was deleted.", "success");
    } else {
      showNotice(result.message, "danger");
    }
    show();
  });

  document.getElementById("delete-cancel").addEventListener("click", closeDialog);

  // clicking the dark area around the box also closes it
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeDialog();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && bookToDelete !== null) closeDialog();
  });

  show();

  // message sent by the Add/Edit page
  const done = getParam("done");
  if (done === "added") showNotice("The book was added to the catalogue.", "success");
  if (done === "updated") showNotice("Your changes were saved.", "success");
  if (done !== null) history.replaceState(null, "", "admin-dashboard.html"); // a refresh will not show it again
}
