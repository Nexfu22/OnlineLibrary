/* signup.js - creates a new user. The HTML attributes do the basic validation.
   JS adds what HTML cannot do: unique username and email, and matching passwords. */

redirectIfLoggedIn();

const form = document.getElementById("signup-form");
const username = document.getElementById("username");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirm-password");

// true if a saved user already has this value in this field (upper/lower case ignored)
function isTaken(field, value) {
  const wanted = cleanText(value).toLowerCase();
  return getAll("users").some((user) => user[field].toLowerCase() === wanted);
}

function checkFields() {
  if (isTaken("username", username.value)) {
    username.setCustomValidity("That username is already taken.");
  } else {
    username.setCustomValidity("");
  }

  if (isTaken("email", email.value)) {
    email.setCustomValidity("An account with this email already exists.");
  } else {
    email.setCustomValidity("");
  }

  if (confirmPassword.value !== password.value) {
    confirmPassword.setCustomValidity("The passwords do not match.");
  } else {
    confirmPassword.setCustomValidity("");
  }
}

[username, email, password, confirmPassword].forEach((field) => {
  field.addEventListener("input", checkFields);
  field.addEventListener("change", checkFields);
});

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  checkFields();
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  const hashed = await hashPassword(password.value);
  insert("users", {
    username: cleanText(username.value),
    email: cleanText(email.value),
    password: hashed,
    role: form.elements.role.value,
  });
  window.location.href = "login.html?registered=1";
});
