/* borrowed.js - the books the logged-in user has on loan. */

const session = requireRole("user");

if (session !== null) {
  const list = document.getElementById("loan-list");
  const empty = document.getElementById("empty");
  const template = document.getElementById("loan-row");
  document.getElementById("stat-days").textContent = LOAN_DAYS;

  function dueText(days) {
    if (days < 0) {
      if (days === -1) return "Overdue by 1 day";
      return "Overdue by " + -days + " days";
    }
    if (days === 0) return "Due today";
    if (days === 1) return "Due in 1 day";
    return "Due in " + days + " days";
  }

  function makeRow(book) {
    const row = template.content.cloneNode(true);
    const days = daysUntilDue(book);
    row.querySelector(".cover").classList.add("cover--" + book.category.toLowerCase());
    row.querySelector(".cover__title").textContent = book.title;
    row.querySelector(".cover__author").textContent = book.author;
    row.querySelector("h3 a").textContent = book.title;
    row.querySelector("h3 a").href = "book.html?id=" + book.id;
    row.querySelector(".loan__author").textContent = book.author + " · " + book.category;
    row.querySelector(".borrowed-on").textContent = formatDate(new Date(book.borrowDate));
    row.querySelector(".due-on").textContent = formatDate(dueDate(book));
    row.querySelector(".loan__actions a").href = "book.html?id=" + book.id;

    const badge = row.querySelector(".badge");
    badge.textContent = dueText(days);
    if (days <= 3) {
      badge.classList.add("badge-soon");
    } else {
      badge.classList.add("badge-available");
    }

    row.querySelector("button").addEventListener("click", function () {
      const result = returnBook(book.id);
      if (result.ok) {
        showNotice(result.message, "success");
      } else {
        showNotice(result.message, "danger");
      }
      renderNav();
      show();
    });
    return row;
  }

  function show() {
    const loans = find("books", (book) => book.borrowedBy === session.id);
    loans.sort((a, b) => dueDate(a) - dueDate(b)); // soonest due date first

    list.textContent = "";
    loans.forEach((book) => list.appendChild(makeRow(book)));

    empty.hidden = loans.length > 0;
    document.getElementById("stat-total").textContent = loans.length;
    document.getElementById("stat-soon").textContent = loans.filter((book) => daysUntilDue(book) <= 3).length;
  }

  show();
}
