/* nav.js - builds the navbar and the footer links from the logged-in role, on every page.
   A page calls renderNav() again after a borrow or return to refresh the count. */

const NAV_LINKS = {
  guest: [["Home", "index.html"]],
  user: [["Home", "index.html"], ["Catalogue", "catalogue.html"], ["My Borrowed Books", "user-borrowed.html"]],
  admin: [["Home", "index.html"], ["Book list", "admin-dashboard.html"], ["Add a book", "admin-book-form.html"]],
};

function makeLink(label, href, className) {
  const link = makeEl("a", className, label);
  link.href = href;
  return link;
}

function getRole() {
  const session = getSession();
  if (session === null) return "guest";
  return session.role;
}

function countLoans(userId) {
  return find("books", (book) => book.borrowedBy === userId).length;
}

function renderNav() {
  const nav = document.querySelector(".nav");
  const session = getSession();
  const links = NAV_LINKS[getRole()];
  let page = window.location.pathname.split("/").pop();
  if (page === "") page = "index.html";

  // the page links
  const list = makeEl("ul", "nav__links");
  for (let i = 0; i < links.length; i++) {
    const link = makeLink(links[i][0], links[i][1]);
    if (links[i][1] === page) link.setAttribute("aria-current", "page");
    if (links[i][1] === "user-borrowed.html" && countLoans(session.id) > 0) {
      link.appendChild(makeEl("span", "count-pill", countLoans(session.id)));
    }
    const item = makeEl("li");
    item.appendChild(link);
    list.appendChild(item);
  }

  // the buttons on the right
  const actions = makeEl("div", "nav__actions");
  if (session === null) {
    actions.appendChild(makeLink("Log in", "login.html", "btn btn-ghost"));
    actions.appendChild(makeLink("Sign up", "signup.html", "btn btn-primary"));
  } else {
    if (session.role === "admin") actions.appendChild(makeEl("span", "role-pill", "Administrator"));
    const chip = makeEl("span", "user-chip");
    chip.appendChild(makeEl("span", "avatar", session.username.slice(0, 2).toUpperCase()));
    chip.appendChild(document.createTextNode(session.username));
    actions.appendChild(chip);
    const logout = makeLink("Log out", "login.html", "btn btn-ghost");
    logout.addEventListener("click", clearSession); // the session ends before the browser opens login.html
    actions.appendChild(logout);
  }

  nav.textContent = "";
  nav.appendChild(list);
  nav.appendChild(actions);
}

function renderFooter() {
  const session = getSession();
  const explore = document.querySelector('[data-footer="explore"]');
  const account = document.querySelector('[data-footer="account"]');

  const links = NAV_LINKS[getRole()];
  explore.textContent = "";
  for (let i = 0; i < links.length; i++) {
    const item = makeEl("li");
    item.appendChild(makeLink(links[i][0], links[i][1]));
    explore.appendChild(item);
  }

  account.textContent = "";
  if (session === null) {
    const login = makeEl("li");
    login.appendChild(makeLink("Log in", "login.html"));
    const signup = makeEl("li");
    signup.appendChild(makeLink("Sign up", "signup.html"));
    account.appendChild(login);
    account.appendChild(signup);
  } else {
    const item = makeEl("li");
    const logout = makeLink("Log out", "login.html");
    logout.addEventListener("click", clearSession);
    item.appendChild(logout);
    account.appendChild(item);
  }
}

renderNav();
renderFooter();
if (getParam("denied")) showNotice("You do not have access to that page.", "warning");
