/* login.js - checks the username and password, then starts the session. */

redirectIfLoggedIn();

const form = document.getElementById("login-form");

if (getParam("registered")) showNotice("Your account is ready. Please log in.", "success");

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const name = cleanText(form.elements.username.value).toLowerCase();
  const hashed = await hashPassword(form.elements.password.value);

  // look for a saved user with this username and password
  const user = getAll("users").find((u) => u.username.toLowerCase() === name && u.password === hashed);

  if (!user) {
    // one message for both mistakes, so it does not reveal which usernames exist
    showNotice("Incorrect username or password.", "danger");
    return;
  }
  setSession(user);
  window.location.href = homePageFor(user.role);
});
