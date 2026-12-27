/* ================================
   REALM AUTH GUARD
   Protects pages using backend login
================================ */

const AUTH_GUARD_BACKEND_HOST =
  window.location.hostname === "127.0.0.1" ? "127.0.0.1" : "localhost";

const AUTH_GUARD_API_BASE_URL = `http://${AUTH_GUARD_BACKEND_HOST}:5000/api/auth`;

const currentAuthGuardScript =
  document.currentScript ||
  document.querySelector('script[src*="auth-guard.js"]');

const authGuardScriptUrl = currentAuthGuardScript
  ? new URL(currentAuthGuardScript.getAttribute("src"), window.location.href).href
  : "";

const authGuardFolderUrl = authGuardScriptUrl.replace(/auth-guard\.js.*$/, "");
const authGuardProjectRootUrl = new URL("../../", authGuardFolderUrl).href;

function authGuardCreateUrl(path) {
  return new URL(path, authGuardProjectRootUrl).href;
}

function getCurrentPageType() {
  const path = window.location.pathname.toLowerCase();

  if (path.includes("/login/")) return "login";
  if (path.includes("/register/")) return "register";
  if (path.includes("/user%20profile/") || path.includes("/user profile/")) return "protected";
  if (path.includes("/messages/")) return "protected";
  if (path.includes("/settings/")) return "protected";

  return "normal";
}

function getSafeNextUrl() {
  const params = new URLSearchParams(window.location.search);
  const next = params.get("next");

  if (!next) return "";

  try {
    const nextUrl = new URL(next, window.location.href);

    if (nextUrl.origin !== window.location.origin) {
      return "";
    }

    return nextUrl.href;
  } catch {
    return "";
  }
}

async function getLoggedInUser() {
  const response = await fetch(`${AUTH_GUARD_API_BASE_URL}/me`, {
    method: "GET",
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success || !data.user) {
    throw new Error("Not logged in");
  }

  localStorage.setItem("realm_current_user", JSON.stringify(data.user));
  return data.user;
}

async function runAuthGuard() {
  const pageType = getCurrentPageType();

  try {
    const user = await getLoggedInUser();

    if (pageType === "login" || pageType === "register") {
      const nextUrl = getSafeNextUrl();

      window.location.href = nextUrl || authGuardCreateUrl("User Profile/profile.html");
      return;
    }

    window.dispatchEvent(
      new CustomEvent("realmAuthReady", {
        detail: {
          user
        }
      })
    );
  } catch {
    localStorage.removeItem("realm_current_user");

    if (pageType === "protected") {
      const loginUrl = authGuardCreateUrl("Login/login.html");
      const currentUrl = window.location.href;

      window.location.href = `${loginUrl}?next=${encodeURIComponent(currentUrl)}`;
    }
  }
}

runAuthGuard();