/* ================================
   SHARED REALM NAVBAR JS
================================ */

const currentNavbarScript =
  document.currentScript ||
  document.querySelector('script[src*="navigation-bar/navbar.js"]');

const navbarScriptUrl = currentNavbarScript
  ? new URL(currentNavbarScript.getAttribute("src"), window.location.href).href
  : "";

const navbarFolderUrl = navbarScriptUrl.replace(/navbar\.js.*$/, "");
const projectRootUrl = new URL("../../", navbarFolderUrl).href;

document.addEventListener("DOMContentLoaded", function () {
  const navbarContainer = document.getElementById("navbar-container");

  if (document.getElementById("realmNavbar")) {
    setupNavbar();
    return;
  }

  if (!navbarContainer) {
    console.warn("Navbar container not found. Add <div id='navbar-container'></div> to the page.");
    return;
  }

  loadNavbar();

  async function loadNavbar() {
    try {
      const response = await fetch(navbarFolderUrl + "navbar.html");

      if (!response.ok) {
        throw new Error("Navbar HTML could not be loaded.");
      }

      navbarContainer.innerHTML = await response.text();
      setupNavbar();
    } catch (error) {
      console.error(error);
    }
  }

  function setupNavbar() {
    ensureProfileButtonExists();

    setupNavbarRoutes();
    setupProfileImage();
    setupProfileDropdown();
    setupSearchBar();
    setupNotificationDropdown();
    setupMessageButton();
    setupLogoutButton();
    setupBadgeRefresh();

    applySavedThemeSupport();
    applySavedCustomizationVariables();
    setActiveNavLink();

    exposeLanguageAPI();
    applySavedLanguage();

    window.dispatchEvent(new CustomEvent("realmNavbarReady"));
  }

  /* ================================
     ROUTES
  ================================ */

  function createUrl(path) {
    return new URL(path, projectRootUrl).href;
  }

  function setupNavbarRoutes() {
    const routes = {
      home: "HOME-PAGE/Home/home.html",
      posts: "HOME-PAGE/posts/post.html",
      threads: "HOME-PAGE/threads/threads.html",
      anime: "HOME-PAGE/Anime/anime.html",
      manga: "HOME-PAGE/Manga/Manga.html",
      profile: "User Profile/profile.html",
      customize: "components/Customize/customize.html",
      settings: "Settings/setting.html",
      messages: "Messages/messages.html",
      notifications: "components/notifications/notifications.html"
    };

    document.querySelectorAll("[data-route]").forEach(function (link) {
      const routeName = link.dataset.route;
      const routePath = routes[routeName];

      if (routePath) {
        link.href = createUrl(routePath);
      }
    });
  }

  function setActiveNavLink() {
    const currentPath = window.location.pathname.toLowerCase();

    document.querySelectorAll("[data-route]").forEach(function (link) {
      link.classList.remove("active");

      if (!link.href || link.href === "#") return;

      const hrefPath = new URL(link.href).pathname.toLowerCase();
      const hrefFile = hrefPath.split("/").pop();

      if (currentPath === hrefPath || currentPath.endsWith(hrefFile)) {
        link.classList.add("active");
      }



      /* ================================
   FINAL BACKEND REQUEST BUTTON PATCH
   Paste above final DOMContentLoaded closing });
================================ */

const FINAL_PROFILE_API_BASE_URL = "http://localhost:5000/api/profile";

function finalEscapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function finalTimeLabel(value) {
  const date = new Date(value);
  const time = Number.isNaN(date.getTime()) ? Number(value || Date.now()) : date.getTime();
  const diff = Date.now() - time;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

async function finalProfileRequest(path, options = {}) {
  const response = await fetch(`${FINAL_PROFILE_API_BASE_URL}${path}`, {
    method: options.method || "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

function finalOtherUserFromRequest(item, mode) {
  return mode === "received" ? item.sender || {} : item.receiver || {};
}

function finalUsernameFromUser(user) {
  return String(user.username || user.handle || "")
    .replace(/^@+/, "")
    .trim();
}

function finalProfileUrl(username) {
  return createUrl(`View Profile/viewprofile.html?username=${encodeURIComponent(username)}`);
}

function finalRequestToLocal(item, mode) {
  const user = finalOtherUserFromRequest(item, mode);
  const username = finalUsernameFromUser(user);

  return {
    id: item.id,
    backendId: item.id,
    requestId: item.id,
    status: item.status || "pending",
    username,
    handle: username ? `@${username}` : "@unknown",
    name: user.name || username || "User",
    profileImage: user.profileImage || "",
    type: mode,
    createdAt: item.createdAt || Date.now(),
    read: false,
    seen: false,
    backend: true
  };
}

function finalAvatarHtml(user, username) {
  const image = user.profileImage || "";
  const letter = (username || user.name || "?").charAt(0).toUpperCase();

  if (image) {
    return `<img class="notification-avatar-img" src="${finalEscapeHtml(image)}" alt="${finalEscapeHtml(username)}" />`;
  }

  return `<span class="notification-avatar-fallback">${finalEscapeHtml(letter)}</span>`;
}

function finalRenderRequestCard(item, mode) {
  const isReceived = mode === "received";
  const user = finalOtherUserFromRequest(item, mode);
  const username = finalUsernameFromUser(user);
  const handle = username ? `@${username}` : "@unknown";
  const requestId = item.id;

  return `
    <article
      class="notification-item notification-request-item"
      data-final-request-card="true"
      data-request-id="${finalEscapeHtml(requestId)}"
      data-request-username="${finalEscapeHtml(username)}"
    >
      <button
        class="notification-avatar-btn"
        type="button"
        data-final-open-profile="${finalEscapeHtml(username)}"
        aria-label="Open ${finalEscapeHtml(handle)} profile"
      >
        ${finalAvatarHtml(user, username)}
      </button>

      <div class="notification-copy">
        <button
          class="notification-name-btn"
          type="button"
          data-final-open-profile="${finalEscapeHtml(username)}"
        >
          ${finalEscapeHtml(handle)}
        </button>

        <span>
          ${isReceived ? "Requested to follow you." : "Follow request sent to a private account."}
        </span>

        <small>${finalEscapeHtml(finalTimeLabel(item.createdAt))}</small>

        <div class="request-actions">
          ${
            isReceived
              ? `
                <button
                  class="accept-request-btn"
                  type="button"
                  data-final-request-action="accept"
                  data-request-id="${finalEscapeHtml(requestId)}"
                >
                  Accept
                </button>

                <button
                  class="decline-request-btn"
                  type="button"
                  data-final-request-action="decline"
                  data-request-id="${finalEscapeHtml(requestId)}"
                >
                  Decline
                </button>
              `
              : `
                <button
                  class="cancel-request-btn"
                  type="button"
                  data-final-request-action="cancel"
                  data-request-id="${finalEscapeHtml(requestId)}"
                >
                  Cancel
                </button>
              `
          }
        </div>
      </div>
    </article>
  `;
}

function finalUpdateMiniBadgeElement(badge, count) {
  if (!badge) return;

  if (count > 0) {
    badge.textContent = count > 9 ? "9+" : String(count);
    badge.classList.remove("hide");
  } else {
    badge.textContent = "0";
    badge.classList.add("hide");
  }
}

function finalUpdateMainBadge(count) {
  const badge = document.getElementById("notificationBadge");

  if (!badge) return;

  if (count > 0) {
    badge.textContent = count > 9 ? "9+" : String(count);
    badge.classList.remove("hide");
  } else {
    badge.textContent = "0";
    badge.classList.add("hide");
  }
}

async function finalRenderNavbarRequests() {
  const receivedList = document.getElementById("receivedRequestsList");
  const sentList = document.getElementById("sentRequestsList");

  if (!receivedList && !sentList) return;

  const [receivedData, sentData] = await Promise.all([
    finalProfileRequest("/follow-requests/received").catch(() => ({ requests: [] })),
    finalProfileRequest("/follow-requests/sent").catch(() => ({ requests: [] }))
  ]);

  const received = Array.isArray(receivedData.requests)
    ? receivedData.requests.filter((item) => item.status === "pending")
    : [];

  const sent = Array.isArray(sentData.requests)
    ? sentData.requests.filter((item) => item.status === "pending")
    : [];

  localStorage.setItem(
    "realm-follow-requests-received",
    JSON.stringify(received.map((item) => finalRequestToLocal(item, "received")))
  );

  localStorage.setItem(
    "realm-follow-requests-sent",
    JSON.stringify(sent.map((item) => finalRequestToLocal(item, "sent")))
  );

  if (receivedList) {
    receivedList.innerHTML = received.length
      ? received.map((item) => finalRenderRequestCard(item, "received")).join("")
      : `<p class="empty-notification">No received follow requests.</p>`;
  }

  if (sentList) {
    sentList.innerHTML = sent.length
      ? sent.map((item) => finalRenderRequestCard(item, "sent")).join("")
      : `<p class="empty-notification">No sent follow requests.</p>`;
  }

  finalUpdateMiniBadgeElement(document.getElementById("requestTabBadge"), received.length);
  finalUpdateMainBadge(received.length);
}

async function finalResolveRequestIdFromCard(target, mode) {
  const card = target.closest("[data-final-request-card], .notification-item");
  const directId =
    target.dataset.requestId ||
    card?.dataset.requestId ||
    "";

  if (directId) return directId;

  const username =
    card?.dataset.requestUsername ||
    card?.querySelector(".notification-name-btn")?.textContent?.replace(/^@+/, "").trim() ||
    card?.querySelector("strong")?.textContent?.replace(/^@+/, "").trim() ||
    "";

  const path = mode === "sent" ? "/follow-requests/sent" : "/follow-requests/received";
  const data = await finalProfileRequest(path);
  const list = Array.isArray(data.requests) ? data.requests : [];

  const match = list.find((item) => {
    const user = finalOtherUserFromRequest(item, mode === "sent" ? "sent" : "received");
    return finalUsernameFromUser(user).toLowerCase() === username.toLowerCase();
  });

  return match?.id || "";
}

async function finalHandleRequestAction(action, button) {
  const mode = action === "cancel" ? "sent" : "received";
  const requestId = await finalResolveRequestIdFromCard(button, mode);

  if (!requestId) {
    alert("Request id missing. Refresh and try again.");
    return;
  }

  button.disabled = true;
  const oldText = button.textContent;
  button.textContent = action === "accept" ? "Accepting..." : action === "decline" ? "Declining..." : "Cancelling...";

  try {
    await finalProfileRequest(`/follow-requests/${encodeURIComponent(requestId)}/${action}`, {
      method: "POST"
    });

    await finalRenderNavbarRequests();

    if (action === "accept") {
      window.dispatchEvent(new CustomEvent("realmFollowersUpdated"));
    }

    window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
  } catch (error) {
    console.error(`${action} follow request failed:`, error);
    alert(error.message || `Unable to ${action} request`);

    button.disabled = false;
    button.textContent = oldText;
  }
}

document.addEventListener(
  "click",
  function (event) {
    const actionButton = event.target.closest("[data-final-request-action], [data-accept-request], [data-decline-request], [data-cancel-request]");

    if (actionButton) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      let action = actionButton.dataset.finalRequestAction;

      if (!action) {
        if (actionButton.dataset.acceptRequest !== undefined) action = "accept";
        if (actionButton.dataset.declineRequest !== undefined) action = "decline";
        if (actionButton.dataset.cancelRequest !== undefined) action = "cancel";
      }

      finalHandleRequestAction(action, actionButton);
      return;
    }

    const finalOpenProfile = event.target.closest("[data-final-open-profile]");
    const oldRequestCard = event.target.closest(".notification-request-item, .notification-item");

    const clickedOldAvatarOrName =
      oldRequestCard &&
      (
        event.target.closest(".notification-icon") ||
        event.target.closest(".notification-copy strong")
      );

    if (finalOpenProfile || clickedOldAvatarOrName) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      const username =
        finalOpenProfile?.dataset.finalOpenProfile ||
        oldRequestCard?.dataset.requestUsername ||
        oldRequestCard?.querySelector(".notification-name-btn")?.textContent?.replace(/^@+/, "").trim() ||
        oldRequestCard?.querySelector("strong")?.textContent?.replace(/^@+/, "").trim() ||
        "";

      if (username) {
        window.location.href = finalProfileUrl(username);
      }
    }
  },
  true
);

document.getElementById("notificationButton")?.addEventListener("click", function () {
  setTimeout(finalRenderNavbarRequests, 120);
  setTimeout(finalRenderNavbarRequests, 500);
});

window.addEventListener("realmNotificationsUpdated", function () {
  setTimeout(finalRenderNavbarRequests, 150);
});

setTimeout(finalRenderNavbarRequests, 400);
      /* ================================
   BACKEND NOTIFICATION PATCH
   Paste above final DOMContentLoaded closing });
================================ */

const NAV_BACKEND_HOST =
  window.location.hostname === "127.0.0.1" ? "127.0.0.1" : "localhost";

const NAV_PROFILE_API_BASE_URL = `http://${NAV_BACKEND_HOST}:5000/api/profile`;

async function navProfileApiRequest(path, options = {}) {
  const response = await fetch(`${NAV_PROFILE_API_BASE_URL}${path}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    credentials: "include",
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

function mapBackendNotificationToNavbar(item) {
  const actor = item.actor || {};
  const actorName = actor.name || actor.username || "REALM";

  return {
    id: `backend-notification-${item.id}`,
    backendId: item.id,
    type: item.type || "notification",
    title: actorName,
    message: item.text || "You have a new notification.",
    createdAt: item.createdAt || Date.now(),
    read: Boolean(item.isRead || item.read),
    seen: Boolean(item.isRead || item.seen),
    requestId: item.requestId || item.entityId || null,
    actor
  };
}

function mapBackendFollowRequestToNavbar(item, mode) {
  const otherUser = mode === "received"
    ? item.sender || {}
    : item.receiver || {};

  const username = String(otherUser.username || "")
    .replace(/^@+/, "")
    .trim();

  const handle = otherUser.handle || (username ? `@${username}` : "@unknown");

  return {
    id: `backend-follow-request-${item.id}`,
    backendId: item.id,
    user: username || otherUser.name || "unknown",
    username,
    name: otherUser.name || username || "User",
    handle,
    type: mode,
    status: item.status || "pending",
    createdAt: item.createdAt || Date.now(),
    read: false,
    seen: false,
    backend: true,
    profileImage: otherUser.profileImage || ""
  };
}

async function syncBackendNotificationsToLocal() {
  try {
    const [notificationsResult, receivedResult, sentResult] = await Promise.allSettled([
      navProfileApiRequest("/notifications"),
      navProfileApiRequest("/follow-requests/received"),
      navProfileApiRequest("/follow-requests/sent")
    ]);

    if (notificationsResult.status === "fulfilled") {
      const backendNotifications = Array.isArray(notificationsResult.value.notifications)
        ? notificationsResult.value.notifications.map(mapBackendNotificationToNavbar)
        : [];

      const localNotifications = normalizeArray(getJson("realm-notifications", []))
        .filter((item) => !String(item.id || "").startsWith("backend-notification-"));

      setJson("realm-notifications", [...backendNotifications, ...localNotifications]);
    }

    if (receivedResult.status === "fulfilled") {
      const backendReceived = Array.isArray(receivedResult.value.requests)
        ? receivedResult.value.requests.map((item) => mapBackendFollowRequestToNavbar(item, "received"))
        : [];

      const localReceived = normalizeArray(getJson("realm-follow-requests-received", []))
        .filter((item) => !String(item.id || "").startsWith("backend-follow-request-"));

      setJson("realm-follow-requests-received", [...backendReceived, ...localReceived]);
    }

    if (sentResult.status === "fulfilled") {
      const backendSent = Array.isArray(sentResult.value.requests)
        ? sentResult.value.requests.map((item) => mapBackendFollowRequestToNavbar(item, "sent"))
        : [];

      const localSent = normalizeArray(getJson("realm-follow-requests-sent", []))
        .filter((item) => !String(item.id || "").startsWith("backend-follow-request-"));

      setJson("realm-follow-requests-sent", [...backendSent, ...localSent]);
    }
  } catch (error) {
    console.warn("Navbar backend notifications unavailable:", error);
  }
}

/* Replaces old renderNotificationPanel */
function renderNotificationPanel() {
  renderAllNotifications();
  renderRequests();
  refreshBadges();
}

/* Replaces old markGeneralNotificationsSeen */
async function markGeneralNotificationsSeen() {
  try {
    await navProfileApiRequest("/notifications/read-all", {
      method: "POST"
    });

    await syncBackendNotificationsToLocal();
  } catch {
    const notifications = normalizeArray(getJson("realm-notifications", [])).map(function (item) {
      if (isMessageNotification(item)) return item;

      return {
        ...item,
        read: true,
        seen: true
      };
    });

    const loginReports = normalizeArray(getJson("realm-login-reports", [])).map(function (item) {
      return {
        ...item,
        read: true,
        seen: true
      };
    });

    setJson("realm-notifications", notifications);
    setJson("realm-login-reports", loginReports);
  }

  refreshBadges();
  renderAllNotifications();

  window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
}

/* Replaces old renderRequestItem */
function renderRequestItem(item, mode) {
  const isReceived = mode === "received";

  const cleanHandle = item.handle || "@unknown";
  const cleanUser = String(item.username || cleanHandle)
    .replace(/^@+/, "")
    .trim();

  const requestId = item.backendId || item.requestId || item.id || "";
  const profileImage = item.profileImage || item.avatar || "";
  const firstLetter = cleanUser.charAt(0).toUpperCase() || "?";

  const avatarHtml = profileImage
    ? `<img class="notification-avatar-img" src="${escapeHtml(profileImage)}" alt="${escapeHtml(cleanHandle)}" />`
    : `<span class="notification-avatar-fallback">${escapeHtml(firstLetter)}</span>`;

  return `
    <article class="notification-item notification-request-item ${!item.read && !item.seen ? "unread-notification" : ""}">
      <button
        class="notification-avatar-btn"
        type="button"
        data-open-request-profile="${escapeHtml(cleanUser)}"
        aria-label="Open ${escapeHtml(cleanHandle)} profile"
      >
        ${avatarHtml}
      </button>

      <div class="notification-copy">
        <button
          class="notification-name-btn"
          type="button"
          data-open-request-profile="${escapeHtml(cleanUser)}"
        >
          ${escapeHtml(cleanHandle)}
        </button>

        <span>
          ${
            isReceived
              ? "Requested to follow you."
              : "Follow request sent to a private account."
          }
        </span>

        <small>${escapeHtml(getTimeLabel(item.createdAt))}</small>

        <div class="request-actions">
          ${
            isReceived
              ? `
                <button
                  class="accept-request-btn"
                  type="button"
                  data-accept-request="${escapeHtml(cleanHandle)}"
                  data-request-id="${escapeHtml(requestId)}"
                >
                  Accept
                </button>

                <button
                  class="decline-request-btn"
                  type="button"
                  data-decline-request="${escapeHtml(cleanHandle)}"
                  data-request-id="${escapeHtml(requestId)}"
                >
                  Decline
                </button>
              `
              : `
                <button
                  class="cancel-request-btn"
                  type="button"
                  data-cancel-request="${escapeHtml(cleanHandle)}"
                  data-request-id="${escapeHtml(requestId)}"
                >
                  Cancel
                </button>
              `
          }
        </div>
      </div>
    </article>
  `;
}

/* Replaces old setupRequestActions */
function setupRequestActions() {
  document.addEventListener("click", function (event) {
    const acceptButton = event.target.closest("[data-accept-request]");
    const declineButton = event.target.closest("[data-decline-request]");
    const cancelButton = event.target.closest("[data-cancel-request]");
    const openProfileButton = event.target.closest("[data-open-request-profile]");

    if (acceptButton) {
      event.preventDefault();
      event.stopPropagation();

      acceptFollowRequest(
        acceptButton.dataset.acceptRequest,
        acceptButton.dataset.requestId
      );

      return;
    }

    if (declineButton) {
      event.preventDefault();
      event.stopPropagation();

      declineFollowRequest(
        declineButton.dataset.declineRequest,
        declineButton.dataset.requestId
      );

      return;
    }

    if (cancelButton) {
      event.preventDefault();
      event.stopPropagation();

      cancelSentRequest(
        cancelButton.dataset.cancelRequest,
        cancelButton.dataset.requestId
      );

      return;
    }

    if (openProfileButton) {
      event.preventDefault();
      event.stopPropagation();

      const username = openProfileButton.dataset.openRequestProfile;

      if (username) {
        window.location.href = createUrl(
          `View Profile/viewprofile.html?username=${encodeURIComponent(username)}`
        );
      }
    }
  });
}

async function acceptFollowRequest(handle, requestId = "") {
  const cleanRequestId = String(requestId || "")
    .replace(/^backend-follow-request-/, "")
    .trim();

  if (!cleanRequestId) {
    console.warn("Missing follow request id");
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:5000/api/profile/follow-requests/${encodeURIComponent(cleanRequestId)}/accept`,
      {
        method: "POST",
        credentials: "include"
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Unable to accept request");
    }

    await renderRequests();
    refreshBadges();

    window.dispatchEvent(new CustomEvent("realmFollowersUpdated"));
    window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
  } catch (error) {
    console.error("Accept follow request failed:", error);
    alert(error.message || "Unable to accept follow request");
  }
}

async function declineFollowRequest(handle, requestId = "") {
  const cleanRequestId = String(requestId || "")
    .replace(/^backend-follow-request-/, "")
    .trim();

  if (!cleanRequestId) {
    console.warn("Missing follow request id");
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:5000/api/profile/follow-requests/${encodeURIComponent(cleanRequestId)}/decline`,
      {
        method: "POST",
        credentials: "include"
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Unable to decline request");
    }

    await renderRequests();
    refreshBadges();

    window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
  } catch (error) {
    console.error("Decline follow request failed:", error);
    alert(error.message || "Unable to decline follow request");
  }
}

async function cancelSentRequest(handle, requestId = "") {
  const cleanRequestId = String(requestId || "")
    .replace(/^backend-follow-request-/, "")
    .trim();

  if (!cleanRequestId) {
    console.warn("Missing follow request id");
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:5000/api/profile/follow-requests/${encodeURIComponent(cleanRequestId)}/cancel`,
      {
        method: "POST",
        credentials: "include"
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Unable to cancel request");
    }

    await renderRequests();
    refreshBadges();

    window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
  } catch (error) {
    console.error("Cancel follow request failed:", error);
    alert(error.message || "Unable to cancel follow request");
  }
}

/* Replaces old setupBadgeRefresh */
function setupBadgeRefresh() {
  syncBackendNotificationsToLocal().finally(refreshBadges);

  window.addEventListener("storage", refreshBadges);

  window.addEventListener("realmNotificationsUpdated", function () {
    renderNotificationPanel();
    refreshBadges();
  });

  window.addEventListener("realmMessagesUpdated", refreshBadges);
  window.addEventListener("realmSettingsUpdated", refreshBadges);
  window.addEventListener("realmNotificationSettingsUpdated", refreshBadges);

  setInterval(function () {
    syncBackendNotificationsToLocal().finally(refreshBadges);
  }, 5000);
}
    });
  }

  /* ================================
     FAILSAFE PROFILE BUTTON
  ================================ */

  function ensureProfileButtonExists() {
    const navActions = document.querySelector(".nav-actions");

    if (!navActions) return;

    if (document.getElementById("navProfileMenu")) return;

    const profileMenu = document.createElement("div");
    profileMenu.className = "nav-profile-menu";
    profileMenu.id = "navProfileMenu";

    profileMenu.innerHTML = `
      <button
        class="profile-link"
        id="profileDropdownButton"
        type="button"
        aria-label="Open profile menu"
        title="Profile"
        data-i18n-aria-label="nav.openProfileMenu"
      >
        <img
          class="profile-icon hide"
          id="navbarProfileImage"
          src=""
          alt="Profile"
        />

        <span class="profile-fallback show" id="navbarProfileFallback">U</span>
      </button>

      <div class="profile-dropdown" id="profileDropdown">
        <a href="#" data-route="profile">
          <span class="dropdown-icon">👤</span>
          <b data-i18n="nav.userProfile">User Profile</b>
        </a>

        <a href="#" data-route="customize">
          <span class="dropdown-icon">🎨</span>
          <b data-i18n="nav.customize">Customize</b>
        </a>

        <a href="#" data-route="settings">
          <span class="dropdown-icon">⚙</span>
          <b data-i18n="nav.settings">Settings</b>
        </a>

        <button
          class="profile-dropdown-action logout-dropdown-button"
          id="navbarLogoutButton"
          type="button"
        >
          <span class="dropdown-icon">↪</span>
          <b data-i18n="nav.logout">Logout</b>
        </button>
      </div>
    `;

    navActions.appendChild(profileMenu);
  }

/* ================================
   PROFILE IMAGE FROM BACKEND
================================ */

function setupProfileImage() {
  const profileImage = document.getElementById("navbarProfileImage");
  const fallback = document.getElementById("navbarProfileFallback");

  if (!profileImage || !fallback) return;

  const backendHost =
    window.location.hostname === "127.0.0.1" ? "127.0.0.1" : "localhost";

  const BACKEND_ORIGIN = `http://${backendHost}:5000`;
  const AUTH_API_BASE_URL = `${BACKEND_ORIGIN}/api/auth`;
  const PROFILE_API_BASE_URL = `${BACKEND_ORIGIN}/api/profile`;

  function getJsonSafe(key, fallbackValue) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallbackValue;
    } catch {
      return fallbackValue;
    }
  }

  function getCurrentStoredUser() {
    return getJsonSafe("realm_current_user", null);
  }

  function normalizeFileUrl(url) {
    if (!url) return "";

    const cleanUrl = String(url).trim();

    if (!cleanUrl) return "";

    if (
      cleanUrl.startsWith("http://") ||
      cleanUrl.startsWith("https://") ||
      cleanUrl.startsWith("data:") ||
      cleanUrl.startsWith("blob:")
    ) {
      return cleanUrl;
    }

    if (cleanUrl.startsWith("/uploads")) {
      return `${BACKEND_ORIGIN}${cleanUrl}`;
    }

    if (cleanUrl.startsWith("uploads")) {
      return `${BACKEND_ORIGIN}/${cleanUrl}`;
    }

    return cleanUrl;
  }

  function addCacheBust(url) {
    if (!url) return "";

    if (
      url.startsWith("data:") ||
      url.startsWith("blob:")
    ) {
      return url;
    }

    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}navbarProfileRefresh=${Date.now()}`;
  }

  function pickProfileImageFromObject(data) {
    if (!data || typeof data !== "object") return "";

    const possibleKeys = [
      "profile_picture_url",
      "profilePictureUrl",
      "profile_image_url",
      "profileImageUrl",
      "profileImage",
      "profile_image",
      "avatar_url",
      "avatarUrl",
      "avatar",
      "image_url",
      "imageUrl",
      "image",
      "picture",
      "pictureUrl",
      "photo",
      "photoUrl"
    ];

    for (const key of possibleKeys) {
      if (data[key]) {
        return normalizeFileUrl(data[key]);
      }
    }

    const nestedObjects = [
      data.profile,
      data.user,
      data.settings,
      data.data,
      data.profileData
    ];

    for (const item of nestedObjects) {
      const image = pickProfileImageFromObject(item);

      if (image) return image;
    }

    return "";
  }

  function pickNameFromObject(data) {
    if (!data || typeof data !== "object") return "";

    return (
      data.name ||
      data.username ||
      data.handle ||
      data.user?.name ||
      data.user?.username ||
      data.profile?.name ||
      data.profile?.username ||
      data.data?.name ||
      data.data?.username ||
      ""
    );
  }

  function showFallback(userData = null) {
    profileImage.classList.add("hide");
    fallback.classList.add("show");

    profileImage.removeAttribute("src");

    const storedUser = getCurrentStoredUser();

    const name =
      pickNameFromObject(userData) ||
      storedUser?.name ||
      storedUser?.username ||
      "U";

    fallback.textContent = String(name).charAt(0).toUpperCase();
  }

  function showImage() {
    profileImage.classList.remove("hide");
    fallback.classList.remove("show");
  }

  async function fetchJson(url) {
    const response = await fetch(url, {
      method: "GET",
      credentials: "include"
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  }

  async function getBackendProfileData() {
    /*
      Try profile endpoint first because Settings/Profile page should save image there.
      Then fallback to auth/me.
    */

    const endpoints = [
      `${PROFILE_API_BASE_URL}/me`,
      `${PROFILE_API_BASE_URL}`,
      `${AUTH_API_BASE_URL}/me`
    ];

    for (const endpoint of endpoints) {
      try {
        const data = await fetchJson(endpoint);

        if (data?.user) {
          localStorage.setItem("realm_current_user", JSON.stringify(data.user));
        }

        return data;
      } catch {
        /* Try next endpoint */
      }
    }

    return null;
  }

  function findLocalFallbackImage(userData = null) {
    const user = userData?.user || userData?.data?.user || getCurrentStoredUser();
    const userId = user?.id;

    const possibleProfiles = [
      userId ? getJsonSafe(`realm-profile-data:${userId}`, {}) : {},
      userId ? getJsonSafe(`realm_profile_${userId}`, {}) : {},
      getJsonSafe("realm_profile_current", {}),
      getJsonSafe("realm-profile-data", {}),
      getJsonSafe("realm_current_user", {})
    ];

    for (const profile of possibleProfiles) {
      const image = pickProfileImageFromObject(profile);

      if (image) return image;
    }

    return "";
  }

  async function refreshProfileImage() {
    let backendData = null;

    try {
      backendData = await getBackendProfileData();
    } catch {
      backendData = null;
    }

    const backendImage = pickProfileImageFromObject(backendData);
    const fallbackImage = findLocalFallbackImage(backendData);
    const finalImage = backendImage || fallbackImage;

    profileImage.onload = function () {
      showImage();
    };

    profileImage.onerror = function () {
      showFallback(backendData);
    };

    if (finalImage) {
      profileImage.src = addCacheBust(finalImage);
    } else {
      showFallback(backendData);
    }
  }

  refreshProfileImage();

  window.realmRefreshNavbarProfile = refreshProfileImage;

  window.addEventListener("storage", refreshProfileImage);
  window.addEventListener("realmProfileUpdated", refreshProfileImage);
  window.addEventListener("realmSettingsUpdated", refreshProfileImage);
  window.addEventListener("realmNavbarProfileRefresh", refreshProfileImage);
  window.addEventListener("realmProfilePictureUpdated", refreshProfileImage);
}

  /* ================================
     PROFILE DROPDOWN
  ================================ */

  function setupProfileDropdown() {
    const profileButton = document.getElementById("profileDropdownButton");
    const profileDropdown = document.getElementById("profileDropdown");
    const profileMenu = document.getElementById("navProfileMenu");

    if (!profileButton || !profileDropdown || !profileMenu) return;

    function closeDropdown() {
      profileDropdown.classList.remove("show-dropdown");
    }

    profileButton.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();

      closeNotificationDropdown();
      profileDropdown.classList.toggle("show-dropdown");
    });

    profileDropdown.addEventListener("click", function (event) {
      event.stopPropagation();

      const routeLink = event.target.closest("[data-route]");

      if (routeLink) {
        closeDropdown();
      }
    });

    document.addEventListener("click", function (event) {
      if (!profileMenu.contains(event.target)) {
        closeDropdown();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeDropdown();
      }
    });
  }

  /* ================================
     LOGOUT BUTTON
  ================================ */

  function setupLogoutButton() {
    const logoutButton = document.getElementById("navbarLogoutButton");

    if (!logoutButton) {
      console.warn("Logout button not found. Check navbar.html id='navbarLogoutButton'");
      return;
    }

    let logoutModal = document.getElementById("navbarLogoutModal");

    if (!logoutModal) {
      logoutModal = document.createElement("div");
      logoutModal.className = "navbar-logout-modal";
      logoutModal.id = "navbarLogoutModal";

      logoutModal.innerHTML = `
        <div class="navbar-logout-box">
          <h3>Logout?</h3>
          <p>Are you sure you want to logout from this account?</p>

          <div class="navbar-logout-actions">
            <button class="logout-cancel-btn" id="cancelNavbarLogoutButton" type="button">
              Cancel
            </button>

            <button class="logout-confirm-btn" id="confirmNavbarLogoutButton" type="button">
              Logout
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(logoutModal);
    }

    const cancelButton = document.getElementById("cancelNavbarLogoutButton");
    const confirmButton = document.getElementById("confirmNavbarLogoutButton");

    function openLogoutModal() {
      closeProfileDropdown();
      closeNotificationDropdown();

      logoutModal.classList.add("show-logout-modal");
    }

    function closeLogoutModal() {
      logoutModal.classList.remove("show-logout-modal");

      if (confirmButton) {
        confirmButton.disabled = false;
        confirmButton.textContent = "Logout";
      }
    }

    async function logoutUser() {
      if (confirmButton) {
        confirmButton.disabled = true;
        confirmButton.textContent = "Logging out...";
      }

      try {
        await fetch("http://localhost:5000/api/auth/logout", {
          method: "POST",
          credentials: "include"
        });
      } catch (error) {
        console.warn("Backend logout failed, clearing frontend anyway.", error);
      }

      localStorage.removeItem("realm_current_user");
      localStorage.removeItem("realm_remember_login");

      window.dispatchEvent(new CustomEvent("realmNavbarProfileRefresh"));

      window.location.href = createUrl("Login/login.html");
    }

    logoutButton.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();

      console.log("Logout button clicked");
      openLogoutModal();
    });

    cancelButton?.addEventListener("click", closeLogoutModal);
    confirmButton?.addEventListener("click", logoutUser);

    logoutModal.addEventListener("click", function (event) {
      if (event.target === logoutModal) {
        closeLogoutModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeLogoutModal();
      }
    });
  }

  /* ================================
     STORAGE HELPERS
  ================================ */

  function getJson(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value || fallback;
    } catch {
      return fallback;
    }
  }

  function setJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function normalizeArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatBadgeCount(count) {
    if (count <= 0) return "";
    return count > 9 ? "9+" : String(count);
  }

  function updateBadge(elementId, count) {
    const badge = document.getElementById(elementId);

    if (!badge) return;

    const label = formatBadgeCount(count);

    if (!label) {
      badge.classList.add("hide");
      badge.textContent = "0";
      return;
    }

    badge.textContent = label;
    badge.classList.remove("hide");
  }

  function getTimeLabel(value) {
    if (!value) return "Recently";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Recently";

    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  }

  /* ================================
     NOTIFICATION SETTINGS
  ================================ */

  function getNotificationSettings() {
    return {
      likes: true,
      comments: true,
      threadReplies: true,
      followers: true,
      mediaUpdates: true,
      ...getJson("realm-settings-notifications", {})
    };
  }

  function isMessageNotification(item) {
    const type = String(item.type || item.category || "").toLowerCase();

    return type.includes("message") || type.includes("dm") || type.includes("chat");
  }

  function notificationAllowedBySettings(item) {
    const settings = getNotificationSettings();
    const type = String(item.type || item.category || "").toLowerCase();

    if (type.includes("like")) return Boolean(settings.likes);
    if (type.includes("comment")) return Boolean(settings.comments);
    if (type.includes("reply")) return Boolean(settings.threadReplies);
    if (type.includes("follow") || type.includes("request")) return Boolean(settings.followers);

    if (type.includes("media") || type.includes("anime") || type.includes("manga")) {
      return Boolean(settings.mediaUpdates);
    }

    return true;
  }

  /* ================================
     GENERAL NOTIFICATIONS
  ================================ */

  function getBaseNotifications() {
    const notifications = normalizeArray(getJson("realm-notifications", []));
    const loginReports = normalizeArray(getJson("realm-login-reports", []));

    const formattedLoginReports = loginReports.map(function (report, index) {
      return {
        id: report.id || `login-${index}`,
        type: "login",
        title: report.title || "New login location",
        message:
          report.message ||
          `A login was detected from ${report.location || "a new location"}.`,
        createdAt: report.createdAt || report.time || new Date().toISOString(),
        read: Boolean(report.read || report.seen)
      };
    });

    return notifications.concat(formattedLoginReports);
  }

  function getGeneralNotifications() {
    return getBaseNotifications()
      .filter(function (item) {
        return !isMessageNotification(item);
      })
      .filter(notificationAllowedBySettings)
      .sort(function (a, b) {
        return new Date(b.createdAt || b.time || 0) - new Date(a.createdAt || a.time || 0);
      });
  }

  function getUnreadGeneralCount() {
    const generalCount = getGeneralNotifications().filter(function (item) {
      return !item.read && !item.seen;
    }).length;

    const requestCount = getUnreadRequestCount();

    return generalCount + requestCount;
  }

  function getNotificationIcon(type) {
    const cleanType = String(type || "").toLowerCase();

    if (cleanType.includes("post")) return "📝";
    if (cleanType.includes("thread") || cleanType.includes("reply")) return "💬";
    if (cleanType.includes("like")) return "❤";
    if (cleanType.includes("comment")) return "💭";
    if (cleanType.includes("login")) return "🔐";
    if (cleanType.includes("follow") || cleanType.includes("request")) return "👥";

    return "🔔";
  }

  function renderNotificationItem(item) {
    const title = item.title || item.actor || "Notification";
    const message = item.message || item.text || item.body || "You have a new update.";
    const type = item.type || item.category || "notification";
    const time = item.createdAt || item.time || item.updatedAt;
    const isUnread = !item.read && !item.seen;

    return `
      <article class="notification-item ${isUnread ? "unread-notification" : ""}">
        <span class="notification-icon">${escapeHtml(getNotificationIcon(type))}</span>

        <div class="notification-copy">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(message)}</span>
          <small>${escapeHtml(getTimeLabel(time))}</small>
        </div>
      </article>
    `;
  }

  function renderAllNotifications() {
    const list = document.getElementById("notificationAllList");

    if (!list) return;

    const notifications = getGeneralNotifications();

    if (!notifications.length) {
      list.innerHTML = `
        <p class="empty-notification">
          No notifications yet. Updates from people you follow, likes, comments,
          thread replies, and login reports will appear here.
        </p>
      `;
      return;
    }

    list.innerHTML = notifications.map(renderNotificationItem).join("");
  }

  function markGeneralNotificationsSeen() {
    const notifications = normalizeArray(getJson("realm-notifications", [])).map(function (item) {
      if (isMessageNotification(item)) return item;

      return {
        ...item,
        read: true,
        seen: true
      };
    });

    const loginReports = normalizeArray(getJson("realm-login-reports", [])).map(function (item) {
      return {
        ...item,
        read: true,
        seen: true
      };
    });

    setJson("realm-notifications", notifications);
    setJson("realm-login-reports", loginReports);

    refreshBadges();
    renderAllNotifications();

    window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
  }

  /* ================================
     REQUEST NOTIFICATIONS
  ================================ */

  function normalizeRequestItem(item, fallbackType) {
    if (typeof item === "string") {
      return {
        id: item,
        user: item,
        handle: item.startsWith("@") ? item : `@${item}`,
        type: fallbackType,
        createdAt: new Date().toISOString(),
        read: false
      };
    }

    const user = item.user || item.username || item.name || item.handle || "unknown";
    const handle = String(item.handle || user).startsWith("@")
      ? String(item.handle || user)
      : `@${user}`;

    return {
      ...item,
      id: item.id || handle,
      user,
      handle,
      type: item.type || fallbackType,
      createdAt: item.createdAt || item.time || new Date().toISOString(),
      read: Boolean(item.read || item.seen)
    };
  }

  function getReceivedRequests() {
    return normalizeArray(getJson("realm-follow-requests-received", [])).map(function (item) {
      return normalizeRequestItem(item, "received");
    });
  }

  function getSentRequests() {
    return normalizeArray(getJson("realm-follow-requests-sent", [])).map(function (item) {
      return normalizeRequestItem(item, "sent");
    });
  }

  function getUnreadRequestCount() {
    const settings = getNotificationSettings();

    if (!settings.followers) return 0;

    return getReceivedRequests().filter(function (item) {
      return !item.read && !item.seen;
    }).length;
  }

  function renderRequestItem(item, mode) {
    const isReceived = mode === "received";
    const cleanHandle = item.handle || "@unknown";
    const cleanUser = cleanHandle.replace(/^@/, "");

    return `
      <article class="notification-item ${!item.read && !item.seen ? "unread-notification" : ""}">
        <span class="notification-icon">👤</span>

        <div class="notification-copy">
          <strong>${escapeHtml(cleanHandle)}</strong>
          <span>
            ${
              isReceived
                ? "Requested to follow you."
                : "Follow request sent to a private account."
            }
          </span>
          <small>${escapeHtml(getTimeLabel(item.createdAt))}</small>

          <div class="request-actions">
            ${
              isReceived
                ? `
                  <button class="accept-request-btn" type="button" data-accept-request="${escapeHtml(cleanHandle)}">
                    Accept
                  </button>

                  <button class="decline-request-btn" type="button" data-decline-request="${escapeHtml(cleanHandle)}">
                    Decline
                  </button>
                `
                : `
                  <button class="cancel-request-btn" type="button" data-cancel-request="${escapeHtml(cleanHandle)}">
                    Cancel
                  </button>
                `
            }

            <button class="mark-read-btn" type="button" data-open-request-profile="${escapeHtml(cleanUser)}">
              Profile
            </button>
          </div>
        </div>
      </article>
    `;
  }

async function renderRequests() {
  const receivedList = document.getElementById("receivedRequestsList");
  const sentList = document.getElementById("sentRequestsList");

  async function fetchBackendRequests(path) {
    try {
      const response = await fetch(`http://localhost:5000/api/profile${path}`, {
        credentials: "include"
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Request failed");
      }

      return Array.isArray(data.requests) ? data.requests : [];
    } catch (error) {
      console.warn(`Navbar request load failed: ${path}`, error);
      return [];
    }
  }

  function mapBackendRequest(item, mode) {
    const otherUser = mode === "received"
      ? item.sender || {}
      : item.receiver || {};

    const username = String(otherUser.username || "")
      .replace(/^@+/, "")
      .trim();

    return {
      id: item.id,
      backendId: item.id,
      requestId: item.id,
      status: item.status || "pending",
      user: username || otherUser.name || "unknown",
      username,
      name: otherUser.name || username || "User",
      handle: username ? `@${username}` : "@unknown",
      profileImage: otherUser.profileImage || "",
      type: mode,
      createdAt: item.createdAt || Date.now(),
      read: false,
      seen: false,
      backend: true
    };
  }

  const [backendReceived, backendSent] = await Promise.all([
    fetchBackendRequests("/follow-requests/received"),
    fetchBackendRequests("/follow-requests/sent")
  ]);

  const received = backendReceived
    .filter((item) => item.status === "pending")
    .map((item) => mapBackendRequest(item, "received"));

  const sent = backendSent
    .filter((item) => item.status === "pending")
    .map((item) => mapBackendRequest(item, "sent"));

  setJson("realm-follow-requests-received", received);
  setJson("realm-follow-requests-sent", sent);

  if (receivedList) {
    receivedList.innerHTML = received.length
      ? received.map((item) => renderRequestItem(item, "received")).join("")
      : `<p class="empty-notification">No received follow requests.</p>`;
  }

  if (sentList) {
    sentList.innerHTML = sent.length
      ? sent.map((item) => renderRequestItem(item, "sent")).join("")
      : `<p class="empty-notification">No sent follow requests.</p>`;
  }

  const requestTabBadge = document.getElementById("requestTabBadge");
  updateMiniBadge(requestTabBadge, received.length);

  updateBadge(
    "notificationBadge",
    received.length +
      getGeneralNotifications().filter((item) => !item.read && !item.seen).length
  );
}

  function updateMiniBadge(badge, count) {
    if (!badge) return;

    const label = formatBadgeCount(count);

    if (!label) {
      badge.classList.add("hide");
      badge.textContent = "0";
      return;
    }

    badge.textContent = label;
    badge.classList.remove("hide");
  }

  function markRequestsSeen() {
    const received = getReceivedRequests().map(function (item) {
      return {
        ...item,
        read: true,
        seen: true
      };
    });

    setJson("realm-follow-requests-received", received);

    refreshBadges();
    renderRequests();

    window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
  }

  function setupRequestActions() {
    document.addEventListener("click", function (event) {
      const acceptButton = event.target.closest("[data-accept-request]");
      const declineButton = event.target.closest("[data-decline-request]");
      const cancelButton = event.target.closest("[data-cancel-request]");
      const openProfileButton = event.target.closest("[data-open-request-profile]");

      if (acceptButton) {
        acceptFollowRequest(acceptButton.dataset.acceptRequest);
        return;
      }

      if (declineButton) {
        declineFollowRequest(declineButton.dataset.declineRequest);
        return;
      }

      if (cancelButton) {
        cancelSentRequest(cancelButton.dataset.cancelRequest);
        return;
      }

      if (openProfileButton) {
        const username = openProfileButton.dataset.openRequestProfile;
        window.location.href = createUrl(`View Profile/viewprofile.html?username=${encodeURIComponent(username)}`);
      }
    });
  }

  function acceptFollowRequest(handle) {
    const cleanHandle = normalizeHandle(handle);

    const received = getReceivedRequests().filter(function (item) {
      return normalizeHandle(item.handle) !== cleanHandle;
    });

    const followers = normalizeArray(getJson("realm-followers", []));

    if (!followers.includes(cleanHandle)) {
      followers.unshift(cleanHandle);
    }

    setJson("realm-follow-requests-received", received);
    setJson("realm-followers", followers);

    renderRequests();
    refreshBadges();

    window.dispatchEvent(new CustomEvent("realmFollowersUpdated"));
    window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
  }

  function declineFollowRequest(handle) {
    const cleanHandle = normalizeHandle(handle);

    const received = getReceivedRequests().filter(function (item) {
      return normalizeHandle(item.handle) !== cleanHandle;
    });

    setJson("realm-follow-requests-received", received);

    renderRequests();
    refreshBadges();

    window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
  }

  function cancelSentRequest(handle) {
    const cleanHandle = normalizeHandle(handle);

    const sent = getSentRequests().filter(function (item) {
      return normalizeHandle(item.handle) !== cleanHandle;
    });

    setJson("realm-follow-requests-sent", sent);

    renderRequests();
    refreshBadges();

    window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
  }

  function normalizeHandle(value) {
    const clean = String(value || "")
      .trim()
      .replace(/\s+/g, "")
      .replace(/^@+/, "");

    if (!clean) return "@unknown";

    return `@${clean}`;
  }

  /* ================================
     MESSAGE BADGE
  ================================ */

  function getMessageNotifications() {
    const messageNotifications = normalizeArray(getJson("realm-message-notifications", []));
    const allNotifications = normalizeArray(getJson("realm-notifications", [])).filter(isMessageNotification);

    return messageNotifications.concat(allNotifications);
  }

  function getUnreadMessageNotificationCount() {
    return getMessageNotifications().filter(function (item) {
      return !item.read && !item.seen;
    }).length;
  }

  function getUnreadMessageRequestsCount() {
    const requests = normalizeArray(getJson("realm-messages-requests", []));

    return requests.filter(function (request) {
      return !request.read && !request.seen && request.status !== "declined";
    }).length;
  }

  function getUnreadChatsCount() {
    const chats = getJson("realm-messages-chats", []);
    let count = 0;

    if (Array.isArray(chats)) {
      chats.forEach(function (chat) {
        if (Number(chat.unreadCount) > 0) {
          count += Number(chat.unreadCount);
          return;
        }

        if (chat.unread === true || chat.read === false || chat.seen === false) {
          count += 1;
        }

        if (Array.isArray(chat.messages)) {
          chat.messages.forEach(function (message) {
            const isMine =
              message.isMine ||
              message.fromMe ||
              message.sender === "me" ||
              message.senderId === "me";

            if (!isMine && !message.read && !message.seen) {
              count += 1;
            }
          });
        }
      });
    }

    if (chats && typeof chats === "object" && !Array.isArray(chats)) {
      Object.values(chats).forEach(function (chat) {
        if (Number(chat.unreadCount) > 0) {
          count += Number(chat.unreadCount);
        }
      });
    }

    return count;
  }

  function getUnreadMessageCount() {
    return (
      getUnreadMessageNotificationCount() +
      getUnreadMessageRequestsCount() +
      getUnreadChatsCount()
    );
  }

  function markMessageNotificationsSeen() {
    const messageNotifications = normalizeArray(getJson("realm-message-notifications", [])).map(function (item) {
      return {
        ...item,
        read: true,
        seen: true
      };
    });

    const allNotifications = normalizeArray(getJson("realm-notifications", [])).map(function (item) {
      if (!isMessageNotification(item)) return item;

      return {
        ...item,
        read: true,
        seen: true
      };
    });

    const messageRequests = normalizeArray(getJson("realm-messages-requests", [])).map(function (request) {
      return {
        ...request,
        read: true,
        seen: true
      };
    });

    const chats = getJson("realm-messages-chats", []);

    if (Array.isArray(chats)) {
      chats.forEach(function (chat) {
        chat.unreadCount = 0;
        chat.read = true;
        chat.seen = true;

        if (Array.isArray(chat.messages)) {
          chat.messages.forEach(function (message) {
            message.read = true;
            message.seen = true;
          });
        }
      });

      setJson("realm-messages-chats", chats);
    }

    if (chats && typeof chats === "object" && !Array.isArray(chats)) {
      Object.values(chats).forEach(function (chat) {
        chat.unreadCount = 0;
        chat.read = true;
        chat.seen = true;
      });

      setJson("realm-messages-chats", chats);
    }

    setJson("realm-message-notifications", messageNotifications);
    setJson("realm-notifications", allNotifications);
    setJson("realm-messages-requests", messageRequests);

    refreshBadges();

    window.dispatchEvent(new CustomEvent("realmMessagesUpdated"));
  }

  function setupMessageButton() {
    const messageButton = document.getElementById("messageButton");

    if (!messageButton) return;

    messageButton.addEventListener("click", function () {
      markMessageNotificationsSeen();
    });

    if (getCurrentPageKey() === "messages") {
      setTimeout(markMessageNotificationsSeen, 400);
    }
  }

  /* ================================
     NOTIFICATION DROPDOWN EVENTS
  ================================ */

  function setupNotificationDropdown() {
    const button = document.getElementById("notificationButton");
    const dropdown = document.getElementById("notificationDropdown");
    const menu = document.getElementById("notificationMenu");
    const markReadButton = document.getElementById("markNotificationsReadBtn");

    if (!button || !dropdown || !menu) return;

    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();

      closeProfileDropdown();

      const willOpen = !dropdown.classList.contains("show-dropdown");

      dropdown.classList.toggle("show-dropdown");

      if (willOpen) {
        renderNotificationPanel();

        setTimeout(function () {
          markGeneralNotificationsSeen();
        }, 600);
      }
    });

    dropdown.addEventListener("click", function (event) {
      event.stopPropagation();
    });

    markReadButton?.addEventListener("click", function () {
      markGeneralNotificationsSeen();
      markRequestsSeen();
    });

    document.querySelectorAll("[data-notification-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        const tabName = tab.dataset.notificationTab;

        switchNotificationTab(tabName);

        if (tabName === "requests") {
          markRequestsSeen();
        }
      });
    });

    document.addEventListener("click", function (event) {
      if (!menu.contains(event.target)) {
        closeNotificationDropdown();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeNotificationDropdown();
      }
    });

    setupRequestActions();
    renderNotificationPanel();
  }

  function renderNotificationPanel() {
    renderAllNotifications();
    renderRequests();
    refreshBadges();
  }

  function switchNotificationTab(tabName) {
    document.querySelectorAll("[data-notification-tab]").forEach(function (tab) {
      tab.classList.toggle("active-notification-tab", tab.dataset.notificationTab === tabName);
    });

    const allPanel = document.getElementById("notificationAllPanel");
    const requestsPanel = document.getElementById("notificationRequestsPanel");

    if (allPanel) {
      allPanel.classList.toggle("active-notification-panel", tabName === "all");
    }

    if (requestsPanel) {
      requestsPanel.classList.toggle("active-notification-panel", tabName === "requests");
    }
  }

  function closeNotificationDropdown() {
    const dropdown = document.getElementById("notificationDropdown");

    if (dropdown) {
      dropdown.classList.remove("show-dropdown");
    }
  }

  function closeProfileDropdown() {
    const profileDropdown = document.getElementById("profileDropdown");

    if (profileDropdown) {
      profileDropdown.classList.remove("show-dropdown");
    }
  }

  /* ================================
     BADGE REFRESH
  ================================ */

  function refreshBadges() {
    updateBadge("notificationBadge", getUnreadGeneralCount());
    updateBadge("messageBadge", getUnreadMessageCount());

    const requestTabBadge = document.getElementById("requestTabBadge");
    updateMiniBadge(requestTabBadge, getUnreadRequestCount());
  }

  function setupBadgeRefresh() {
    refreshBadges();

    window.addEventListener("storage", refreshBadges);

    window.addEventListener("realmNotificationsUpdated", function () {
      renderNotificationPanel();
      refreshBadges();
    });

    window.addEventListener("realmMessagesUpdated", refreshBadges);
    window.addEventListener("realmSettingsUpdated", refreshBadges);
    window.addEventListener("realmNotificationSettingsUpdated", refreshBadges);

    setInterval(refreshBadges, 5000);
  }

  /* ================================
     PAGE SEARCH
  ================================ */

  function getCurrentPageKey() {
    const bodyPage = document.body.dataset.page;

    if (bodyPage) return bodyPage.toLowerCase();

    const path = window.location.pathname.toLowerCase();

    if (path.indexOf("/home/") !== -1) return "home";
    if (path.indexOf("/anime/") !== -1) return "anime";
    if (path.indexOf("/manga/") !== -1) return "manga";
    if (path.indexOf("/threads/") !== -1) return "threads";
    if (path.indexOf("/posts/") !== -1) return "posts";
    if (path.indexOf("/customize/") !== -1) return "customize";
    if (path.indexOf("/settings/") !== -1) return "settings";
    if (path.indexOf("/messages/") !== -1) return "messages";
    if (path.indexOf("/notifications/") !== -1) return "notifications";
    if (path.indexOf("/profile") !== -1) return "profile";

    return "realm";
  }

  function getSearchPlaceholderKey(pageKey) {
    const keys = {
      home: "search.home.placeholder",
      anime: "search.anime.placeholder",
      manga: "search.manga.placeholder",
      posts: "search.posts.placeholder",
      threads: "search.threads.placeholder",
      customize: "search.customize.placeholder",
      settings: "search.settings.placeholder",
      messages: "search.messages.placeholder",
      notifications: "search.notifications.placeholder",
      profile: "search.profile.placeholder",
      realm: "search.realm.placeholder"
    };

    return keys[pageKey] || keys.realm;
  }

  function getSearchTargets(pageKey) {
    const selectors = {
      home:
        ".home-card, .feed-card, .anime-card, .manga-card, .post-card, .thread-card, .review-card, [data-home-card], [data-search-item]",
      anime:
        ".anime-card, .anime-item, .anime-box, [data-anime-card], [data-search-item]",
      manga:
        ".manga-card, .manga-item, .manga-box, [data-manga-card], [data-search-item]",
      posts:
        ".post-card, .post-item, [data-post-card], [data-search-item]",
      threads:
        ".thread-card, .thread-item, [data-thread-card], [data-search-item]",
      customize:
        "[data-feature], [data-search-item]",
      settings:
        "[data-settings-feature], [data-search-item]",
      messages:
        ".chat-card, .new-chat-user, [data-message-search], [data-search-item]",
      notifications:
        ".notification-page-card, .notification-item, [data-notification-search], [data-search-item]",
      profile:
        ".profile-section, .profile-card, [data-search-item]",
      realm:
        "[data-search-item]"
    };

    return document.querySelectorAll(selectors[pageKey] || selectors.realm);
  }

  function getElementSearchText(element) {
    return (
      element.dataset.search ||
      element.dataset.searchText ||
      element.textContent ||
      ""
    ).toLowerCase();
  }

  function filterCurrentPage(query) {
    const pageKey = getCurrentPageKey();
    const cleanQuery = query.trim().toLowerCase();
    const targets = getSearchTargets(pageKey);

    let visibleCount = 0;

    targets.forEach(function (target) {
      const searchText = getElementSearchText(target);
      const isVisible = !cleanQuery || searchText.indexOf(cleanQuery) !== -1;

      target.classList.toggle("realm-hidden-by-search", !isVisible);

      if (isVisible) {
        visibleCount++;
      }
    });

    window.dispatchEvent(
      new CustomEvent("realmPageSearch", {
        detail: {
          page: pageKey,
          query: cleanQuery,
          visibleCount: visibleCount
        }
      })
    );
  }

  function setupSearchBar() {
    const searchInput = document.getElementById("realmSearchInput");
    const searchButton = document.getElementById("realmSearchButton");
    const clearButton = document.getElementById("realmSearchClearButton");

    if (!searchInput) return;

    const pageKey = getCurrentPageKey();
    searchInput.dataset.i18nPlaceholder = getSearchPlaceholderKey(pageKey);

    function updateClearButton() {
      if (!clearButton) return;

      if (searchInput.value.trim().length > 0) {
        clearButton.classList.add("show-clear");
      } else {
        clearButton.classList.remove("show-clear");
      }
    }

    function handleSearch() {
      filterCurrentPage(searchInput.value);
      searchInput.focus();
    }

    searchInput.addEventListener("input", function () {
      updateClearButton();
      filterCurrentPage(searchInput.value);
    });

    searchInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        handleSearch();
      }
    });

    if (searchButton) {
      searchButton.addEventListener("click", handleSearch);
    }

    if (clearButton) {
      clearButton.addEventListener("click", function () {
        searchInput.value = "";
        updateClearButton();
        filterCurrentPage("");
        searchInput.focus();
      });
    }

    updateClearButton();
  }

  /* ================================
     THEME SUPPORT
  ================================ */

  function applySavedThemeSupport() {
    const savedTheme = localStorage.getItem("realm-theme") || "dark";
    document.documentElement.dataset.theme = savedTheme;
  }

  /* ================================
     CUSTOMIZE ACCENT
  ================================ */

  function hexToRgb(hex) {
    const cleanHex = String(hex || "").replace("#", "");

    if (cleanHex.length !== 6) {
      return { r: 155, g: 92, b: 255 };
    }

    const number = parseInt(cleanHex, 16);

    return {
      r: (number >> 16) & 255,
      g: (number >> 8) & 255,
      b: number & 255
    };
  }

  function applyAccentVariables(hex) {
    const rgb = hexToRgb(hex);

    document.documentElement.style.setProperty("--realm-accent", hex);

    document.documentElement.style.setProperty(
      "--realm-accent-soft",
      "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", 0.24)"
    );

    document.documentElement.style.setProperty(
      "--realm-accent-mid",
      "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", 0.42)"
    );

    document.documentElement.style.setProperty(
      "--realm-accent-strong",
      "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", 0.72)"
    );
  }

  function applySavedCustomizationVariables() {
    const savedAccent =
      localStorage.getItem("realm-custom-accent") ||
      localStorage.getItem("realm_accent_color") ||
      "#9b5cff";

    applyAccentVariables(savedAccent);
  }

  /* ================================
     LANGUAGE SUPPORT
  ================================ */

  const translations = {
    en: {
      "nav.posts": "Posts",
      "nav.threads": "Threads",
      "nav.anime": "Anime",
      "nav.manga": "Manga",
      "nav.userProfile": "User Profile",
      "nav.customize": "Customize",
      "nav.settings": "Settings",
      "nav.logout": "Logout",
      "nav.notifications": "Notifications",
      "nav.messages": "Messages",
      "nav.openProfileMenu": "Open profile menu",

      "search.clear": "Clear",
      "search.button": "Search",
      "search.realm.placeholder": "Search REALM...",
      "search.home.placeholder": "Search Home...",
      "search.anime.placeholder": "Search anime only...",
      "search.manga.placeholder": "Search manga only...",
      "search.posts.placeholder": "Search posts only...",
      "search.threads.placeholder": "Search threads only...",
      "search.customize.placeholder": "Search customize features...",
      "search.settings.placeholder": "Search settings...",
      "search.messages.placeholder": "Search messages...",
      "search.notifications.placeholder": "Search notifications...",
      "search.profile.placeholder": "Search profile..."
    },

    ja: {
      "nav.posts": "投稿",
      "nav.threads": "スレッド",
      "nav.anime": "アニメ",
      "nav.manga": "マンガ",
      "nav.userProfile": "プロフィール",
      "nav.customize": "カスタマイズ",
      "nav.settings": "設定",
      "nav.logout": "ログアウト",
      "nav.notifications": "通知",
      "nav.messages": "メッセージ",
      "nav.openProfileMenu": "プロフィールメニューを開く",

      "search.clear": "クリア",
      "search.button": "検索",
      "search.realm.placeholder": "REALMを検索...",
      "search.home.placeholder": "ホームを検索...",
      "search.anime.placeholder": "アニメだけを検索...",
      "search.manga.placeholder": "マンガだけを検索...",
      "search.posts.placeholder": "投稿だけを検索...",
      "search.threads.placeholder": "スレッドだけを検索...",
      "search.customize.placeholder": "カスタマイズ機能を検索...",
      "search.settings.placeholder": "設定を検索...",
      "search.messages.placeholder": "メッセージを検索...",
      "search.notifications.placeholder": "通知を検索...",
      "search.profile.placeholder": "プロフィールを検索..."
    }
  };

  function applySavedLanguage() {
    const savedLanguage = localStorage.getItem("realm-language") || "en";
    applyLanguage(savedLanguage);
  }

  function getCurrentLanguage() {
    return localStorage.getItem("realm-language") || "en";
  }

  function getTranslation(key) {
    const language = getCurrentLanguage();

    if (translations[language] && translations[language][key]) {
      return translations[language][key];
    }

    if (translations.en[key]) {
      return translations.en[key];
    }

    return key;
  }

  function mergeTranslations(extraTranslations) {
    Object.keys(extraTranslations).forEach(function (language) {
      translations[language] = Object.assign(
        {},
        translations[language] || {},
        extraTranslations[language]
      );
    });
  }

  function applyLanguage(language) {
    document.documentElement.lang = language === "ja" ? "ja" : "en";

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      const key = element.dataset.i18n;

      const translatedText =
        translations[language] && translations[language][key]
          ? translations[language][key]
          : translations.en[key];

      if (translatedText) {
        element.textContent = translatedText;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
      const key = element.dataset.i18nPlaceholder;

      const translatedText =
        translations[language] && translations[language][key]
          ? translations[language][key]
          : translations.en[key];

      if (translatedText) {
        element.placeholder = translatedText;
      }
    });

    document.querySelectorAll("[data-i18n-title]").forEach(function (element) {
      const key = element.dataset.i18nTitle;

      const translatedText =
        translations[language] && translations[language][key]
          ? translations[language][key]
          : translations.en[key];

      if (translatedText) {
        element.title = translatedText;
      }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach(function (element) {
      const key = element.dataset.i18nAriaLabel;

      const translatedText =
        translations[language] && translations[language][key]
          ? translations[language][key]
          : translations.en[key];

      if (translatedText) {
        element.setAttribute("aria-label", translatedText);
      }
    });

    window.dispatchEvent(
      new CustomEvent("realmLanguageChanged", {
        detail: {
          language: language
        }
      })
    );
  }

  function exposeLanguageAPI() {
    window.RealmLanguage = {
      applyLanguage: applyLanguage,
      getCurrentLanguage: getCurrentLanguage,
      getTranslation: getTranslation,

      registerPageTranslations: function (extraTranslations) {
        mergeTranslations(extraTranslations);
        applyLanguage(getCurrentLanguage());
      }
    };
  }
});