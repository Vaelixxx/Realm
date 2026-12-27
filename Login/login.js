/* ================================
   LOGIN PAGE JS
================================ */

console.log("Login JS loaded");

const BACKEND_HOST =
  window.location.hostname === "127.0.0.1" ? "127.0.0.1" : "localhost";

const API_BASE_URL = `http://${BACKEND_HOST}:5000/api/auth`;;
const DEFAULT_REDIRECT_AFTER_LOGIN = "../User%20Profile/profile.html";

const loginForm = document.getElementById("loginForm");
const identifierInput = document.getElementById("identifier");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginButton");
const messageBox = document.getElementById("messageBox");
const forgotPasswordLink = document.getElementById("forgotPasswordLink");
const rememberMeCheckbox = document.getElementById("rememberMe");

/* ================================
   SAFE REDIRECT HELPER
================================ */

function getSafeRedirectAfterLogin() {
  const params = new URLSearchParams(window.location.search);
  const nextUrl = params.get("next");

  if (!nextUrl) {
    return DEFAULT_REDIRECT_AFTER_LOGIN;
  }

  try {
    const resolvedNextUrl = new URL(nextUrl, window.location.href);

    /*
      Security check:
      Do not allow redirecting to another website.
    */
    if (resolvedNextUrl.origin !== window.location.origin) {
      return DEFAULT_REDIRECT_AFTER_LOGIN;
    }

    const path = decodeURIComponent(resolvedNextUrl.pathname).toLowerCase();

    /*
      Only private/protected pages should be used as "next".
      Public pages like Home/Anime/Manga should not be used,
      otherwise they can create redirect confusion if auth-guard was added there.
    */
    const allowedProtectedPages = [
      "/user profile/",
      "/user%20profile/",
      "/messages/",
      "/settings/"
    ];

    const isAllowedProtectedPage = allowedProtectedPages.some((allowedPath) =>
      path.includes(allowedPath)
    );

    if (!isAllowedProtectedPage) {
      return DEFAULT_REDIRECT_AFTER_LOGIN;
    }

    return resolvedNextUrl.href;
  } catch {
    return DEFAULT_REDIRECT_AFTER_LOGIN;
  }
}

const REDIRECT_AFTER_LOGIN = getSafeRedirectAfterLogin();

console.log("Redirect after login:", REDIRECT_AFTER_LOGIN);

/* ================================
   MESSAGE HELPERS
================================ */

function showMessage(message, type = "error") {
  if (!messageBox) return;

  messageBox.textContent = message;
  messageBox.className = `message-box show ${type}`;
}

function clearMessage() {
  if (!messageBox) return;

  messageBox.textContent = "";
  messageBox.className = "message-box";
}

function setLoginLoading(isLoading) {
  if (!loginButton) return;

  loginButton.disabled = isLoading;
  loginButton.textContent = isLoading ? "Logging in..." : "Login";
}

/* ================================
   API HELPER
================================ */

async function authRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    credentials: "include",
    body: options.body || undefined
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

/* ================================
   CHECK EXISTING LOGIN
================================ */

async function checkAlreadyLoggedIn() {
  try {
    const data = await authRequest("/me");

    if (data.user) {
      localStorage.setItem("realm_current_user", JSON.stringify(data.user));
      window.location.replace(REDIRECT_AFTER_LOGIN);
    }
  } catch {
    /*
      User is not logged in.
      Keep login page open.
    */
  }
}

/* ================================
   LOGIN SUBMIT
================================ */

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const identifier = identifierInput.value.trim();
    const password = passwordInput.value;

    if (!identifier || !password) {
      showMessage("Enter your email/username and password.");
      return;
    }

    setLoginLoading(true);

    try {
      const data = await authRequest("/login", {
        method: "POST",
        body: JSON.stringify({
          identifier,
          password
        })
      });

      localStorage.setItem("realm_current_user", JSON.stringify(data.user));

      if (rememberMeCheckbox?.checked) {
        localStorage.setItem("realm_remember_login", "true");
      } else {
        localStorage.removeItem("realm_remember_login");
      }

      showMessage("Logged in successfully. Redirecting...", "success");

      setTimeout(() => {
        window.location.replace(REDIRECT_AFTER_LOGIN);
      }, 500);
    } catch (error) {
      showMessage(error.message || "Unable to login.");
      setLoginLoading(false);
    }
  });
}

/* ================================
   FORGOT PASSWORD TEMP
================================ */

if (forgotPasswordLink) {
  forgotPasswordLink.addEventListener("click", (event) => {
    event.preventDefault();
    showMessage("Forgot password will be added later.", "warning");
  });
}

/* ================================
   START
================================ */

checkAlreadyLoggedIn();