/* ui.js - small helpers used by every page. */

// Creates an element. The text is set with textContent, so stored text can never run as code.
function makeEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

// Shows a message box at the top of the page. type: success, info, warning or danger.
function showNotice(message, type) {
  const main = document.querySelector("main");
  const old = main.querySelector("[data-notice]");
  if (old) old.remove();

  const box = makeEl("div", "alert alert-" + type);
  box.setAttribute("role", "status");
  box.appendChild(makeEl("p", "", message));

  const wrapper = makeEl("div", "container");
  wrapper.setAttribute("data-notice", "");
  wrapper.appendChild(box);
  main.prepend(wrapper);
}

// Text from a form with the spaces at both ends removed.
function cleanText(value) {
  return String(value).trim();
}

// Reads one value from the address, e.g. getParam("id") for book.html?id=3
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
