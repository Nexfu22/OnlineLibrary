/* library.js - the borrowing rules and the admin save/delete rules.
   Every check is made here, not only in the page buttons. */

const LOAN_DAYS = 14;

// The date a borrowed book is due back (borrow date + 14 days), or null if it is not borrowed.
function dueDate(book) {
  if (!book.borrowDate) return null;
  const due = new Date(book.borrowDate);
  due.setDate(due.getDate() + LOAN_DAYS);
  return due;
}

function formatDate(date) {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Whole days from today until the due date. Negative means overdue.
function daysUntilDue(book) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = dueDate(book);
  due.setHours(0, 0, 0, 0);
  return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

// Book ID as shown to the admin, e.g. 1 becomes B-001
function bookCode(book) {
  return "B-" + String(book.id).padStart(3, "0");
}

// borrowBook and returnBook return { ok: true or false, message: "..." } for the page to show.
function borrowBook(bookId) {
  const session = getSession();
  if (session === null || session.role !== "user") {
    return { ok: false, message: "Only users can borrow books." };
  }
  const book = getById("books", bookId); // read again now, in case another tab changed it
  if (book === null) {
    return { ok: false, message: "This book no longer exists." };
  }
  if (book.status !== "Available") {
    return { ok: false, message: "Sorry, this book has just been borrowed by someone else." };
  }
  const saved = update("books", book.id, {
    status: "Borrowed",
    borrowedBy: session.id,
    borrowDate: new Date().toISOString(),
  });
  return { ok: true, message: "You borrowed \"" + saved.title + "\". It is due back on " + formatDate(dueDate(saved)) + "." };
}

function returnBook(bookId) {
  const session = getSession();
  if (session === null || session.role !== "user") {
    return { ok: false, message: "Only users can return books." };
  }
  const book = getById("books", bookId);
  if (book === null) {
    return { ok: false, message: "This book no longer exists." };
  }
  if (book.status !== "Borrowed" || book.borrowedBy !== session.id) {
    return { ok: false, message: "You can only return books that you borrowed." };
  }
  update("books", book.id, { status: "Available", borrowedBy: null, borrowDate: null });
  return { ok: true, message: "You returned \"" + book.title + "\". Thank you!" };
}

// Admin only. id is null to add a new book, or the book's id to edit it.
function saveBook(fields, id) {
  const session = getSession();
  if (session === null || session.role !== "admin") {
    return { ok: false, message: "Only administrators can change books." };
  }
  const title = cleanText(fields.title);
  const author = cleanText(fields.author);
  const description = cleanText(fields.description);

  if (id === null) {
    insert("books", {
      title: title,
      author: author,
      category: fields.category,
      description: description,
      status: "Available",
      borrowedBy: null,
      borrowDate: null,
    });
    return { ok: true, done: "added" };
  }

  // editing changes the text fields only, never the status or the borrower
  const saved = update("books", id, { title: title, author: author, category: fields.category, description: description });
  if (saved === null) {
    return { ok: false, message: "This book no longer exists." };
  }
  return { ok: true, done: "updated" };
}

// Admin only. A borrowed book cannot be deleted.
function deleteBook(id) {
  const session = getSession();
  if (session === null || session.role !== "admin") {
    return { ok: false, message: "Only administrators can delete books." };
  }
  const book = getById("books", id);
  if (book === null) {
    return { ok: false, message: "This book no longer exists." };
  }
  if (book.status === "Borrowed") {
    return { ok: false, message: "\"" + book.title + "\" is on loan and cannot be deleted until it is returned." };
  }
  remove("books", book.id);
  return { ok: true, done: "deleted" };
}
