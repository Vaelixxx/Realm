/* ================================
   REALM NOTIFICATIONS JS
================================ */

console.log("Notifications JS loaded");

document.addEventListener("DOMContentLoaded", () => {
  const BACKEND_HOST =
    window.location.hostname === "127.0.0.1" ? "127.0.0.1" : "localhost";

  const AUTH_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/auth`;
  const PROFILE_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/profile`;

  const notificationsList = document.getElementById("notificationsList");
  const notificationTabs = document.querySelectorAll(".notification-tab");
  const notificationsLabel = document.getElementById("notificationsLabel");
  const notificationsTitle = document.getElementById("notificationsTitle");
  const markAllReadBtn = document.getElementById("markAllReadBtn");
  const toast = document.getElementById("notificationsToast");

  let currentUser = null;
  let currentTab = "all";
  let notifications = [];

  function escapeHtml(value = "") {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show-toast");

    setTimeout(() => {
      toast.classList.remove("show-toast");
    }, 1700);
  }

  function getJson(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
      return fallback;
    }
  }

  function setJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function normalizeUser(user) {
    if (!user || typeof user !== "object") return null;

    const raw = user.user && typeof user.user === "object" ? user.user : user;
    const username = String(raw.username || raw.handle || raw.name || "user").replace(/^@/, "").toLowerCase();

    return {
      id: raw.id || raw.userId || raw._id || username,
      name: raw.name || raw.displayName || username || "User",
      username,
      handle: raw.handle || `@${username}`,
      profileImage: raw.profileImage || raw.profile_image || raw.avatar || raw.image || ""
    };
  }

  function getDefaultAvatar() {
    return "../../images/profile.jpg";
  }

  function getImageUrl(value = "") {
    const image = String(value || "").trim();

    if (!image) return "";
    if (image.startsWith("data:")) return image;
    if (image.startsWith("http://") || image.startsWith("https://")) return image;
    if (image.startsWith("/uploads/")) return `http://${BACKEND_HOST}:5000${image}`;

    return image;
  }

  async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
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
      throw new Error(data.message || "Request failed");
    }

    return data;
  }

  async function loadCurrentUser() {
    try {
      const data = await apiRequest(`${AUTH_API_BASE_URL}/me`);
      currentUser = normalizeUser(data.user || data.currentUser || data);
      return currentUser;
    } catch {
      const keys = ["realm_current_user", "realm-current-user", "realm-auth-user", "user"];

      for (const key of keys) {
        const user = normalizeUser(getJson(key, null));
        if (user) {
          currentUser = user;
          return user;
        }
      }
    }

    return null;
  }

  function getLocalStore() {
    return getJson("realm-follow-relationships", {
      follows: [],
      requests: [],
      notifications: []
    });
  }

  function saveLocalStore(store) {
    setJson("realm-follow-relationships", store);
  }

  async function loadNotifications() {
    try {
      const data = await apiRequest(`${PROFILE_API_BASE_URL}/notifications`);
      notifications = Array.isArray(data.notifications) ? data.notifications : [];
      renderNotifications();
    } catch {
      const store = getLocalStore();
      const currentId = String(currentUser?.id || currentUser?.username || "");

      notifications = store.notifications.filter((item) => {
        return !currentId || String(item.receiverId) === currentId;
      });

      renderNotifications();
    }
  }

  function formatTime(value) {
    if (!value) return "now";

    const date = new Date(Number(value) || value);
    if (Number.isNaN(date.getTime())) return "now";

    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString();
  }

  function getFilteredNotifications() {
    if (currentTab === "followRequests") {
      return notifications.filter((item) => item.type === "follow_request" && item.status === "pending");
    }

    if (currentTab === "unread") {
      return notifications.filter((item) => !item.isRead && !item.is_read);
    }

    return notifications;
  }

  function renderNotifications() {
    const filtered = getFilteredNotifications();

    if (notificationsLabel) {
      notificationsLabel.textContent = currentTab === "followRequests"
        ? "FOLLOW REQUESTS"
        : currentTab === "unread"
          ? "UNREAD"
          : "ALL ACTIVITY";
    }

    if (notificationsTitle) {
      notificationsTitle.textContent = currentTab === "followRequests"
        ? "People who want to follow you"
        : currentTab === "unread"
          ? "Unread notifications"
          : "Recent notifications";
    }

    if (!notificationsList) return;

    if (!filtered.length) {
      notificationsList.innerHTML = `<p class="empty-state">No notifications here yet.</p>`;
      return;
    }

    notificationsList.innerHTML = filtered.map((item) => createNotificationCard(item)).join("");
  }

  function createNotificationCard(item) {
    const actor = item.actor || item.sender || item.user || {};
    const avatar = getImageUrl(actor.profileImage || actor.profile_image || actor.avatar || "") || getDefaultAvatar();
    const name = actor.name || actor.displayName || actor.username || "Realm User";
    const handle = actor.handle || (actor.username ? `@${actor.username}` : "@user");
    const isUnread = !(item.isRead || item.is_read);

    const text = item.text || getNotificationText(item, name);
    const status = item.status || "";

    return `
      <article class="notification-card ${isUnread ? "unread-notification" : ""}" data-notification-id="${escapeHtml(item.id)}">
        <img class="notification-avatar" src="${escapeHtml(avatar)}" alt="${escapeHtml(name)}" />

        <div class="notification-copy">
          <strong>${escapeHtml(name)}</strong>
          <span>${escapeHtml(handle)} · ${escapeHtml(formatTime(item.createdAt || item.created_at))}</span>
          <p>${escapeHtml(text)}</p>
        </div>

        <div class="notification-actions">
          ${createNotificationActions(item, status)}
        </div>
      </article>
    `;
  }

  function getNotificationText(item, name) {
    if (item.type === "follow_request") return `${name} requested to follow you.`;
    if (item.type === "follow_accept") return `${name} accepted your follow request.`;
    return "New activity on REALM.";
  }

  function createNotificationActions(item, status) {
    if (item.type === "follow_request" && status === "pending") {
      const requestId = item.requestId || item.request_id || item.entityId || item.entity_id || item.followRequestId;

      return `
        <button class="primary-btn" type="button" data-accept-follow="${escapeHtml(requestId)}">
          <i class="fa-solid fa-check"></i>
          <span>Accept</span>
        </button>

        <button class="danger-btn" type="button" data-decline-follow="${escapeHtml(requestId)}">
          <i class="fa-solid fa-xmark"></i>
          <span>Decline</span>
        </button>
      `;
    }

    if (status === "accepted") {
      return `<span class="notification-status-pill">Accepted</span>`;
    }

    if (status === "declined") {
      return `<span class="notification-status-pill">Declined</span>`;
    }

    return `<span class="notification-status-pill">${escapeHtml(status || "Seen")}</span>`;
  }

  async function acceptFollowRequest(requestId) {
    if (!requestId) return;

    try {
      await apiRequest(`${PROFILE_API_BASE_URL}/follow-requests/${encodeURIComponent(requestId)}/accept`, {
        method: "POST"
      });

      showToast("Follow request accepted");
      await loadNotifications();
    } catch {
      acceptLocalFollowRequest(requestId);
      showToast("Follow request accepted locally");
    }
  }

  function acceptLocalFollowRequest(requestId) {
    const store = getLocalStore();
    const request = store.requests.find((item) => String(item.id) === String(requestId));

    if (!request) return;

    request.status = "accepted";
    request.respondedAt = Date.now();

    const alreadyFollowing = store.follows.some((item) => {
      return String(item.followerId) === String(request.senderId) && String(item.followingId) === String(request.receiverId);
    });

    if (!alreadyFollowing) {
      store.follows.unshift({
        followerId: request.senderId,
        followingId: request.receiverId,
        follower: request.sender,
        following: request.receiver,
        createdAt: Date.now()
      });
    }

    store.notifications.forEach((item) => {
      if (String(item.requestId) === String(requestId)) {
        item.status = "accepted";
        item.isRead = true;
      }
    });

    saveLocalStore(store);
    notifications = store.notifications.filter((item) => {
      return String(item.receiverId) === String(currentUser?.id || currentUser?.username || "");
    });

    renderNotifications();
  }

  async function declineFollowRequest(requestId) {
    if (!requestId) return;

    try {
      await apiRequest(`${PROFILE_API_BASE_URL}/follow-requests/${encodeURIComponent(requestId)}/decline`, {
        method: "POST"
      });

      showToast("Follow request declined");
      await loadNotifications();
    } catch {
      declineLocalFollowRequest(requestId);
      showToast("Follow request declined locally");
    }
  }

  function declineLocalFollowRequest(requestId) {
    const store = getLocalStore();
    const request = store.requests.find((item) => String(item.id) === String(requestId));

    if (request) {
      request.status = "declined";
      request.respondedAt = Date.now();
    }

    store.notifications.forEach((item) => {
      if (String(item.requestId) === String(requestId)) {
        item.status = "declined";
        item.isRead = true;
      }
    });

    saveLocalStore(store);
    notifications = store.notifications.filter((item) => {
      return String(item.receiverId) === String(currentUser?.id || currentUser?.username || "");
    });

    renderNotifications();
  }

  async function markAllRead() {
    try {
      await apiRequest(`${PROFILE_API_BASE_URL}/notifications/read-all`, {
        method: "POST"
      });
    } catch {
      const store = getLocalStore();
      const currentId = String(currentUser?.id || currentUser?.username || "");

      store.notifications.forEach((item) => {
        if (!currentId || String(item.receiverId) === currentId) {
          item.isRead = true;
        }
      });

      saveLocalStore(store);
    }

    notifications.forEach((item) => {
      item.isRead = true;
      item.is_read = true;
    });

    renderNotifications();
    showToast("Marked as read");
  }

  notificationTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      currentTab = tab.dataset.notificationTab || "all";

      notificationTabs.forEach((item) => item.classList.remove("active-notification-tab"));
      tab.classList.add("active-notification-tab");

      renderNotifications();
    });
  });

  notificationsList?.addEventListener("click", (event) => {
    const acceptButton = event.target.closest("[data-accept-follow]");
    const declineButton = event.target.closest("[data-decline-follow]");

    if (acceptButton) {
      acceptFollowRequest(acceptButton.dataset.acceptFollow);
      return;
    }

    if (declineButton) {
      declineFollowRequest(declineButton.dataset.declineFollow);
    }
  });

  markAllReadBtn?.addEventListener("click", markAllRead);

  async function init() {
    await loadCurrentUser();
    await loadNotifications();
  }

  init();
});
