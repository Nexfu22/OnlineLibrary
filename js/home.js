/* home.js - the Home page buttons change with the visitor's role. */

const session = getSession();
const buttons = document.querySelector("[data-hero-actions]");

if (session === null) {
  buttons.appendChild(makeLink("Sign up", "signup.html", "btn btn-primary btn-lg"));
  buttons.appendChild(makeLink("Log in", "login.html", "btn btn-secondary btn-lg"));
} else {
  document.querySelector("[data-welcome]").textContent = "Welcome back, " + session.username;
  document.querySelector("[data-guest-only]").remove();
  if (session.role === "admin") {
    buttons.appendChild(makeLink("Book list", "admin-dashboard.html", "btn btn-primary btn-lg"));
    buttons.appendChild(makeLink("Add a book", "admin-book-form.html", "btn btn-secondary btn-lg"));
  } else {
    buttons.appendChild(makeLink("Browse the catalogue", "catalogue.html", "btn btn-primary btn-lg"));
    buttons.appendChild(makeLink("My Borrowed Books", "user-borrowed.html", "btn btn-secondary btn-lg"));
  }
}
