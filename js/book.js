/* book.js - one book's details, with the Borrow or Return button for the logged-in user. */

const session = requireRole("user");

if (session !== null) {
  const bookId = getParam("id");
  const details = document.getElementById("details");
  const button = document.getElementById("action-button");

  function show() {
    const book = getById("books", bookId);
    document.getElementById("not-found").hidden = book !== null;
    details.hidden = book === null;
    if (book === null) {
      document.getElementById("crumb").textContent = "Not found";
      return;
    }

    document.title = book.title + " · Bookayo Online Library";
    document.getElementById("crumb").textContent = book.title;
    document.getElementById("cover").className = "cover cover--lg cover--" + book.category.toLowerCase();
    document.querySelector("#cover .cover__title").textContent = book.title;
    document.querySelector("#cover .cover__author").textContent = book.author;
    document.getElementById("category").textContent = book.category;
    document.getElementById("fact-category").textContent = book.category;
    document.getElementById("title").textContent = book.title;
    document.getElementById("author").textContent = "by " + book.author;
    document.getElementById("description").textContent = book.description;

    const status = document.getElementById("status");
    status.textContent = book.status;
    if (book.status === "Available") {
      status.className = "badge badge-available";
    } else {
      status.className = "badge badge-borrowed";
    }

    // what this user can do with this book
    const panelTitle = document.getElementById("action-title");
    const panelText = document.getElementById("action-text");
    if (book.status === "Available") {
      panelTitle.textContent = "Borrow this book";
      panelText.textContent = "This copy is available now. The standard loan period is " + LOAN_DAYS + " days.";
      button.textContent = "Borrow this book";
      button.hidden = false;
    } else if (book.borrowedBy === session.id) {
      panelTitle.textContent = "You have this book";
      panelText.textContent = "Please return it by " + formatDate(dueDate(book)) + ".";
      button.textContent = "Return this book";
      button.hidden = false;
    } else {
      panelTitle.textContent = "Currently on loan";
      panelText.textContent = "Someone else has this book at the moment. Please check back later.";
      button.hidden = true;
    }
  }

  button.addEventListener("click", function () {
    const book = getById("books", bookId);
    let result;
    if (book !== null && book.borrowedBy === session.id) {
      result = returnBook(bookId);
    } else {
      result = borrowBook(bookId);
    }
    if (result.ok) {
      showNotice(result.message, "success");
    } else {
      showNotice(result.message, "danger");
    }
    renderNav();
    show();
  });

  show();
}
