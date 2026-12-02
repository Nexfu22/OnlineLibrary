/* auth.js - the login session (sessionStorage) and the page guards.
   The session holds id, username and role only. The password never goes in it. */

const SESSION_KEY = KEY_PREFIX + "session";

function setSession(user) {
  const session = { id: user.id, username: user.username, role: user.role };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function getSession() {
  const text = sessionStorage.getItem(SESSION_KEY);
  if (text === null) return null;
  try {
    const session = JSON.parse(text);
    if (session && session.id && session.username && session.role) return session;
  } catch (error) {
    // damaged session text counts as logged out
  }
  return null;
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

// The page each role starts on after logging in.
function homePageFor(role) {
  if (role === "admin") return "admin-dashboard.html";
  return "catalogue.html";
}

// Guard for pages that need a login. A guest is sent to the login page.
function requireLogin() {
  const session = getSession();
  if (session === null) {
    window.location.replace("login.html");
    return null;
  }
  document.body.classList.remove("guarding");
  return session;
}

// Guard for role pages. Someone with the wrong role is sent to their own home page.
function requireRole(role) {
  const session = requireLogin();
  if (session !== null && session.role !== role) {
    document.body.classList.add("guarding");
    window.location.replace(homePageFor(session.role) + "?denied=1");
    return null;
  }
  return session;
}

// For Login and Sign-up: someone already logged in goes to their home page.
function redirectIfLoggedIn() {
  const session = getSession();
  if (session !== null) window.location.replace(homePageFor(session.role));
  return session;
}

// SHA-256 hash as hex text, so the password is not saved as plain text.
async function hashPassword(password) {
  if (!crypto.subtle) return password; // browsers without crypto.subtle: see the README
  const bytes = new TextEncoder().encode(password);
  const buffer = await crypto.subtle.digest("SHA-256", bytes);
  const numbers = new Uint8Array(buffer);
  let hex = "";
  for (let i = 0; i < numbers.length; i++) {
    hex += numbers[i].toString(16).padStart(2, "0");
  }
  return hex;
}
