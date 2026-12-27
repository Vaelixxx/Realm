/* ================================
   REALM PROFILE PAGE JS - BACKEND ONLY
================================ */

console.log("Profile JS loaded - backend only");

document.addEventListener("DOMContentLoaded", () => {
  /* ================================
     API BASE
  ================================ */

  const BACKEND_HOST = "localhost";
  const AUTH_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/auth`;
  const PROFILE_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/profile`;
  const JIKAN_API_BASE_URL = "https://api.jikan.moe/v4";

  /* ================================
     ELEMENTS
  ================================ */

  const mainProfileImage = document.getElementById("mainProfileImage");
  const profileImageInput = document.getElementById("profileImageInput");
  const customUploadButton = document.getElementById("customUploadButton");

  const profileCover = document.getElementById("profileCover");
  const changeBannerButton = document.getElementById("changeBannerButton");
  const bannerImageInput = document.getElementById("bannerImageInput");

  const editProfileButton = document.getElementById("editProfileButton");
  const editProfileModal = document.getElementById("editProfileModal");
  const closeEditModalButton = document.getElementById("closeEditModalButton");
  const saveProfileButton = document.getElementById("saveProfileButton");

  const shareProfileButton = document.getElementById("shareProfileButton");

  const profileName = document.getElementById("profileName");
  const profileHandle = document.getElementById("profileHandle");
  const profileBio = document.getElementById("profileBio");
  const profileGender = document.getElementById("profileGender");
  const profileLocation = document.getElementById("profileLocation");
  const profileJoined = document.getElementById("profileJoined");
  const profileGenre = document.getElementById("profileGenre");

  const editNameInput = document.getElementById("editNameInput");
  const editHandleInput = document.getElementById("editHandleInput");
  const editBioInput = document.getElementById("editBioInput");
  const editGenderInput = document.getElementById("editGenderInput");
  const editLocationInput = document.getElementById("editLocationInput");
  const editGenreInput = document.getElementById("editGenreInput");

  const postCount = document.getElementById("postCount");
  const threadCount = document.getElementById("threadCount");
  const followersCount = document.getElementById("followersCount");
  const followingCount = document.getElementById("followingCount");
  const animeWatchedCount = document.getElementById("animeWatchedCount");
  const mangaReadCount = document.getElementById("mangaReadCount");

  const postsHolder = document.getElementById("postsHolder") || document.getElementById("postsPanel");
  const threadsHolder = document.getElementById("threadsHolder") || document.getElementById("threadsPanel");
  const profileReviewsHolder = document.getElementById("profileReviewsHolder");

  const animeTotalCount = document.getElementById("animeTotalCount");
  const mangaTotalCount = document.getElementById("mangaTotalCount");

  const profileTabs = document.querySelectorAll(".profile-tab");
  const tabPanels = document.querySelectorAll(".tab-panel");
  const statBoxes = document.querySelectorAll(".stat-box");

  const statsPopup = document.getElementById("statsPopup");
  const statsPopupTitle = document.getElementById("statsPopupTitle");
  const statsPopupText = document.getElementById("statsPopupText");
  const closeStatsPopupButton = document.getElementById("closeStatsPopupButton");

  const userListModal = document.getElementById("userListModal");
  const userListLabel = document.getElementById("userListLabel");
  const userListTitle = document.getElementById("userListTitle");
  const userListScroll = document.getElementById("userListScroll");
  const closeUserListModalButton = document.getElementById("closeUserListModalButton");

  const mediaDetailsModal = document.getElementById("profileMediaDetailsModal");
  const mediaDetailsCloseButton = document.getElementById("mediaDetailsCloseButton");
  const mediaDetailsLoader = document.getElementById("mediaDetailsLoader");
  const mediaDetailsContent = document.getElementById("mediaDetailsContent");

  const toast = document.getElementById("toast");

  /* ================================
     STATE
  ================================ */

  let profileState = null;
  let latestUsernameStatus = null;
  let currentDetailsType = "";
  let currentDetailsMalId = "";
  let currentDetailsTitle = "";
  let currentDetailsImage = "";
  let currentDetailsScore = "";
  let currentDetailsMediaKind = "";

  /* ================================
     HELPERS
  ================================ */

  function escapeHtml(value = "") {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function cleanText(value = "") {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function formatNumber(value) {
    const number = Number(value || 0);
    return Number.isFinite(number) ? number.toLocaleString("en-US") : "0";
  }

  function normalizeUsername(value = "") {
    return String(value || "").trim().replace(/^@+/, "").toLowerCase();
  }

  function getHandle(username = "") {
    const clean = normalizeUsername(username);
    return clean ? `@${clean}` : "@username";
  }

  function splitGenreText(value = "") {
    if (Array.isArray(value)) {
      return value.map((item) => cleanText(item)).filter(Boolean).slice(0, 20);
    }

    return String(value || "")
      .split(",")
      .map((item) => cleanText(item))
      .filter(Boolean)
      .slice(0, 20);
  }

  function getImageUrl(value = "") {
    const image = String(value || "").trim();

    if (!image) return "";
    if (image.startsWith("data:")) return image;
    if (image.startsWith("http://") || image.startsWith("https://")) return image;
    if (image.startsWith("/uploads/")) return `http://${BACKEND_HOST}:5000${image}`;
    return image;
  }

  function getDefaultAvatar() {
    return "../images/profile.jpg";
  }

  function getMediaImage(item = {}) {
    return (
      item?.images?.jpg?.large_image_url ||
      item?.images?.webp?.large_image_url ||
      item?.images?.jpg?.image_url ||
      item?.images?.webp?.image_url ||
      item?.image ||
      item?.poster ||
      ""
    );
  }

  function formatJoined(value) {
    if (!value) return "2026";

    const date = new Date(Number(value) || value);

    if (Number.isNaN(date.getTime())) return "2026";

    return String(date.getFullYear());
  }

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show-toast");

    setTimeout(() => {
      toast.classList.remove("show-toast");
    }, 1800);
  }

  async function backendRequest(url, options = {}) {
    const response = await fetch(url, {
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
      throw new Error(data.message || "Backend request failed");
    }

    return data;
  }

  async function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function setButtonLoading(button, loadingText) {
    if (!button) return () => {};

    const oldText = button.textContent;
    button.disabled = true;
    button.textContent = loadingText;

    return () => {
      button.disabled = false;
      button.textContent = oldText;
    };
  }

  /* ================================
     BACKEND LOAD
  ================================ */

  async function loadProfileFromBackend() {
    const data = await backendRequest(`${PROFILE_API_BASE_URL}/me`);

    profileState = data;
    latestUsernameStatus = data.usernameStatus || null;

    return data;
  }

  async function reloadAndRender() {
    const data = await loadProfileFromBackend();
    renderProfile(data);
    return data;
  }

  /* ================================
     RENDER PROFILE
  ================================ */

  function renderProfile(data) {
    const user = data.user || {};
    const profile = data.profile || {};
    const stats = data.stats || {};
    const content = data.content || {};

    const accountName = user.name || user.username || "Username";
    const displayName = accountName;
    const username = normalizeUsername(user.username || "username");
    const profileImage = getImageUrl(profile.profileImage || user.profileImage) || getDefaultAvatar();
    const bannerImage = getImageUrl(profile.bannerImage || profile.bannerImage);
    const favoriteGenres = Array.isArray(profile.favoriteGenres) ? profile.favoriteGenres : [];

    document.title = `${displayName} | REALM`;

    if (profileName) profileName.textContent = displayName;
    if (profileHandle) profileHandle.textContent = getHandle(username);
    if (profileBio) profileBio.textContent = profile.bio || "Anime and manga explorer.";
    if (profileGender) profileGender.textContent = profile.gender || "Not added";
    if (profileLocation) profileLocation.textContent = profile.location || "Not added";
    if (profileJoined) profileJoined.textContent = formatJoined(user.createdAt || user.created_at);
    if (profileGenre) profileGenre.textContent = favoriteGenres.length ? favoriteGenres.join(", ") : "Not added";

    if (mainProfileImage) {
      mainProfileImage.src = profileImage;
      mainProfileImage.onerror = () => {
        mainProfileImage.src = getDefaultAvatar();
      };
    }

    if (profileCover) {
      if (bannerImage) {
        profileCover.style.backgroundImage = `
          linear-gradient(135deg, rgba(110, 135, 255, 0.16), rgba(255, 255, 255, 0.06)),
          url("${bannerImage}")
        `;
      } else {
        profileCover.style.backgroundImage = "";
      }
    }

    updateNavbarProfile(profileImage);
    updatePostHeaderPlaceholders(displayName, username, profileImage);
    renderStats(stats);
    renderPosts(content.posts || []);
    renderThreads(content.threads || []);
    renderWatchlists(content.animeLibrary, content.mangaLibrary);
    renderReviews(content.reviews || []);
  }

  function updateNavbarProfile(profileImage) {
    const navbarProfileImage = document.getElementById("navbarProfileImage");
    const navbarFallback = document.getElementById("navbarProfileFallback");

    if (navbarProfileImage && profileImage) {
      navbarProfileImage.src = profileImage;
      navbarProfileImage.classList.remove("hide");
      navbarFallback?.classList.remove("show");
    }
  }

  function updatePostHeaderPlaceholders(name, username, image) {
    document.querySelectorAll(".post-card-header img").forEach((img) => {
      img.src = image || getDefaultAvatar();
    });

    document.querySelectorAll(".post-user-name").forEach((el) => {
      el.textContent = name || "Username";
    });

    document.querySelectorAll(".post-user-handle").forEach((el) => {
      el.textContent = `${getHandle(username)} · now`;
    });
  }

  function renderStats(stats = {}) {
    if (postCount) postCount.textContent = formatNumber(stats.posts || 0);
    if (threadCount) threadCount.textContent = formatNumber(stats.threads || 0);
    if (followersCount) followersCount.textContent = formatNumber(stats.followers || 0);
    if (followingCount) followingCount.textContent = formatNumber(stats.following || 0);
    if (animeWatchedCount) animeWatchedCount.textContent = formatNumber(stats.animeWatched || 0);
    if (mangaReadCount) mangaReadCount.textContent = formatNumber(stats.mangaRead || 0);
  }

  function renderPosts(posts) {
    if (!postsHolder) return;

    if (!Array.isArray(posts) || !posts.length) {
      postsHolder.innerHTML = `<p class="empty-state">No posts yet. Posts will load here from backend.</p>`;
      return;
    }

    postsHolder.innerHTML = posts.map((post) => createPostCard(post, "post")).join("");
  }

  function renderThreads(threads) {
    if (!threadsHolder) return;

    if (!Array.isArray(threads) || !threads.length) {
      threadsHolder.innerHTML = `<p class="empty-state">No threads yet. Threads will load here from backend.</p>`;
      return;
    }

    threadsHolder.innerHTML = threads.map((thread) => createPostCard(thread, "thread")).join("");
  }

  function createPostCard(item, type) {
    const user = profileState?.user || {};
    const profile = profileState?.profile || {};
    const avatar = getImageUrl(profile.profileImage || user.profileImage) || getDefaultAvatar();
    const displayName = profile.displayName || user.name || user.username || "User";
    const handle = getHandle(user.username);
    const text = item.text || item.content || item.contentText || "";

    return `
      <article class="profile-post-card" data-post-type="${escapeHtml(type)}" data-post-id="${escapeHtml(item.id || "")}">
        <div class="post-card-header">
          <img src="${escapeHtml(avatar)}" alt="Profile" />
          <div>
            <strong class="post-user-name">${escapeHtml(displayName)}</strong>
            <span class="post-user-handle">${escapeHtml(handle)} · ${escapeHtml(formatPostTime(item.createdAt || item.time))}</span>
          </div>
        </div>

        <p>${escapeHtml(text)}</p>

        <div class="post-card-actions">
          <button type="button">♡ <span>${formatNumber(item.likes || 0)}</span></button>
          <button type="button">◌ <span>${formatNumber(item.comments || item.replies || 0)}</span></button>
          <button type="button">↗</button>
          <button class="delete-post-btn" type="button" data-delete-${type}="${escapeHtml(item.id || "")}">Delete</button>
        </div>
      </article>
    `;
  }

  function formatPostTime(value) {
    if (!value) return "now";

    const date = new Date(Number(value) || value);
    if (Number.isNaN(date.getTime())) return "now";

    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "now";
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}d`;
  }

  function renderWatchlists(animeLibrary, mangaLibrary) {
    const anime = animeLibrary || { planningToWatch: [], watching: [], completed: [] };
    const manga = mangaLibrary || { planningToRead: [], reading: [], read: [] };

    renderWatchlistColumn("animePlanningToWatchList", anime.planningToWatch || [], "anime", "Planning to Watch");
    renderWatchlistColumn("animeWatchingList", anime.watching || [], "anime", "Watching");
    renderWatchlistColumn("animeCompletedList", anime.completed || [], "anime", "Completed");

    renderWatchlistColumn("mangaPlanningToReadList", manga.planningToRead || [], "manga", "Planning to Read");
    renderWatchlistColumn("mangaReadingList", manga.reading || [], "manga", "Reading");
    renderWatchlistColumn("mangaReadList", manga.read || [], "manga", "Read");

    const animeTotal = (anime.planningToWatch || []).length + (anime.watching || []).length + (anime.completed || []).length;
    const mangaTotal = (manga.planningToRead || []).length + (manga.reading || []).length + (manga.read || []).length;

    if (animeTotalCount) animeTotalCount.textContent = `${animeTotal} Anime`;
    if (mangaTotalCount) mangaTotalCount.textContent = `${mangaTotal} Manga`;

    updateShowMoreButtons();
  }

  function renderWatchlistColumn(containerId, items, mediaType, statusLabel) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.classList.remove("show-all");

    if (!Array.isArray(items) || !items.length) {
      container.innerHTML = `<p class="empty-state">Nothing added yet.</p>`;
      return;
    }

    container.innerHTML = items.map((item) => createWatchlistCard(item, mediaType, statusLabel)).join("");
  }

  function createWatchlistCard(item, mediaType, statusLabel) {
    const title = item.title || (mediaType === "anime" ? "Untitled Anime" : "Untitled Manga");
    const image = getImageUrl(item.image || item.poster) || getDefaultAvatar();
    const score = item.score || "N/A";
    const type = item.type || mediaType;
    const malId = item.mal_id || item.malId || item.id || "";

    return `
      <article
        class="watchlist-card watchlist-media-card"
        data-media-type="${escapeHtml(mediaType)}"
        data-mal-id="${escapeHtml(malId)}"
      >
        <img class="watchlist-poster" src="${escapeHtml(image)}" alt="${escapeHtml(title)}" loading="lazy" />
        <div>
          <span>${mediaType.toUpperCase()} · ${escapeHtml(type)} · ⭐ ${escapeHtml(score)}</span>
          <strong>${escapeHtml(title)}</strong>
          <small>${escapeHtml(statusLabel)}</small>
        </div>
      </article>
    `;
  }

  function renderReviews(reviews) {
    if (!profileReviewsHolder) return;

    if (!Array.isArray(reviews) || !reviews.length) {
      profileReviewsHolder.innerHTML = `<p class="empty-state">No reviews yet. Reviews will load here from backend.</p>`;
      return;
    }

    profileReviewsHolder.innerHTML = reviews.map((review) => {
      return `
        <article class="review-card" data-review-id="${escapeHtml(review.id || "")}">
          <strong>${escapeHtml(review.title || "Review")}</strong>
          <span>${escapeHtml(review.mediaType || "anime")} · ${escapeHtml(review.rating ? `${review.rating}/10` : "No rating")}</span>
          <p>${escapeHtml(review.review || review.text || "")}</p>
        </article>
      `;
    }).join("");
  }

  function updateShowMoreButtons() {
    document.querySelectorAll("[data-watchlist-toggle]").forEach((button) => {
      const targetId = button.dataset.watchlistToggle;
      const list = document.getElementById(targetId);

      if (!list) return;

      const cards = list.querySelectorAll(".watchlist-card");

      if (cards.length > 3) {
        button.classList.add("show-button");
        button.textContent = list.classList.contains("show-all") ? "Show Less" : "Show More";
      } else {
        button.classList.remove("show-button");
      }
    });
  }

  /* ================================
     PROFILE EDIT / IMAGE BACKEND
  ================================ */

  function openEditProfileModal() {
    const user = profileState?.user || {};
    const profile = profileState?.profile || {};

    if (editNameInput) editNameInput.value = user.name || profile.displayName || "";
    if (editHandleInput) editHandleInput.value = getHandle(user.username);
    if (editBioInput) editBioInput.value = profile.bio || "";
    if (editGenderInput) editGenderInput.value = profile.gender || "";
    if (editLocationInput) editLocationInput.value = profile.location || "";
    if (editGenreInput) editGenreInput.value = Array.isArray(profile.favoriteGenres) ? profile.favoriteGenres.join(", ") : "";

    applyUsernameCooldownToEditModal();
    editProfileModal?.classList.add("show-modal");
  }

  function closeEditProfileModal() {
    editProfileModal?.classList.remove("show-modal");
  }

  function applyUsernameCooldownToEditModal() {
    if (!editHandleInput) return;

    if (latestUsernameStatus && latestUsernameStatus.canChangeUsername === false) {
      editHandleInput.disabled = true;
      editHandleInput.title = getUsernameLockMessage();
      return;
    }

    editHandleInput.disabled = false;
    editHandleInput.title = "You can change your username once every 15 days.";
  }

  function getUsernameLockMessage() {
    const daysLeft = Number(latestUsernameStatus?.daysLeft || 0);
    return daysLeft > 0
      ? `You can change your username again in ${daysLeft} day${daysLeft === 1 ? "" : "s"}.`
      : "You cannot change your username yet.";
  }

  function isValidProfileUsername(username) {
    return /^[a-zA-Z0-9_]{3,20}$/.test(username);
  }

  async function changeUsernameIfNeeded(username) {
    const user = profileState?.user || {};
    const cleanUsername = normalizeUsername(username);
    const currentUsername = normalizeUsername(user.username);

    if (!cleanUsername || cleanUsername === currentUsername) {
      return;
    }

    const result = await backendRequest(`${PROFILE_API_BASE_URL}/me/username`, {
      method: "PUT",
      body: { username: cleanUsername }
    });

    latestUsernameStatus = result.usernameStatus || latestUsernameStatus;
  }

  async function saveProfileDetails() {
    const displayName = cleanText(editNameInput?.value || "").slice(0, 40);
    const username = normalizeUsername(editHandleInput?.value || "");
    const bio = cleanText(editBioInput?.value || "").slice(0, 300);
    const gender = cleanText(editGenderInput?.value || "").slice(0, 30);
    const location = cleanText(editLocationInput?.value || "").slice(0, 80);
    const favoriteGenres = splitGenreText(editGenreInput?.value || "");

    if (!isValidProfileUsername(username)) {
      showToast("Username must be 3-20 letters, numbers, or underscore");
      return;
    }

    const stopLoading = setButtonLoading(saveProfileButton, "Saving...");

    try {
      await changeUsernameIfNeeded(username);

      await backendRequest(`${PROFILE_API_BASE_URL}/me`, {
        method: "PUT",
        body: {
          displayName,
          bio,
          gender,
          location,
          favoriteGenres
        }
      });

      await reloadAndRender();
      closeEditProfileModal();
      showToast("Profile updated");
    } catch (error) {
      console.error("Profile update failed:", error);
      showToast(error.message || "Unable to update profile");
    } finally {
      stopLoading();
    }
  }

  async function saveProfileImage(imageUrl) {
    await backendRequest(`${PROFILE_API_BASE_URL}/me/profile-image`, {
      method: "PUT",
      body: { profileImage: imageUrl }
    });
  }

  async function saveBannerImage(imageUrl) {
    await backendRequest(`${PROFILE_API_BASE_URL}/me/banner-image`, {
      method: "PUT",
      body: { bannerImage: imageUrl }
    });
  }

/* ================================
   BASIC IMAGE EDITOR / CROP TOOL
================================ */

let imageEditorState = {
  isReady: false,
  isOpen: false,
  isDragging: false,
  isSaving: false,

  mode: "profile",
  image: null,
  callback: null,
  input: null,

  outputWidth: 600,
  outputHeight: 600,

  minScale: 1,
  zoomPercent: 100,
  offsetX: 0,
  offsetY: 0,

  lastPointerX: 0,
  lastPointerY: 0
};

function getImageEditorElements() {
  return {
    modal: document.getElementById("profileImageEditorModal"),
    frame: document.getElementById("imageEditorFrame"),
    canvas: document.getElementById("imageEditorCanvas"),
    title: document.getElementById("imageEditorTitle"),
    label: document.getElementById("imageEditorLabel"),
    help: document.getElementById("imageEditorHelp"),
    zoom: document.getElementById("imageEditorZoom"),
    close: document.getElementById("closeImageEditorButton"),
    cancel: document.getElementById("cancelImageEditorButton"),
    reset: document.getElementById("resetImageEditorButton"),
    apply: document.getElementById("applyImageEditorButton")
  };
}

function setupImageEditorOnce() {
  if (imageEditorState.isReady) return;

  const editor = getImageEditorElements();

  if (!editor.modal || !editor.canvas || !editor.zoom) {
    console.warn("Image editor modal is missing. Add the image editor HTML first.");
    return;
  }

  imageEditorState.isReady = true;

  editor.close?.addEventListener("click", closeImageEditor);
  editor.cancel?.addEventListener("click", closeImageEditor);
  editor.reset?.addEventListener("click", resetImageEditorPosition);

  editor.modal.addEventListener("click", (event) => {
    if (event.target === editor.modal) {
      closeImageEditor();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && imageEditorState.isOpen) {
      closeImageEditor();
    }
  });

  editor.zoom.addEventListener("input", () => {
    imageEditorState.zoomPercent = Number(editor.zoom.value || 100);
    drawImageEditorPreview();
  });

  editor.canvas.addEventListener("pointerdown", (event) => {
    if (!imageEditorState.image) return;

    event.preventDefault();

    imageEditorState.isDragging = true;
    imageEditorState.lastPointerX = event.clientX;
    imageEditorState.lastPointerY = event.clientY;

    editor.canvas.classList.add("dragging-editor-image");

    try {
      editor.canvas.setPointerCapture(event.pointerId);
    } catch {
      /* Some browsers may not support this perfectly. */
    }
  });

  editor.canvas.addEventListener("pointermove", (event) => {
    if (!imageEditorState.isDragging) return;

    event.preventDefault();

    const rect = editor.canvas.getBoundingClientRect();
    const scaleX = editor.canvas.width / rect.width;
    const scaleY = editor.canvas.height / rect.height;

    const dx = (event.clientX - imageEditorState.lastPointerX) * scaleX;
    const dy = (event.clientY - imageEditorState.lastPointerY) * scaleY;

    imageEditorState.offsetX += dx;
    imageEditorState.offsetY += dy;

    imageEditorState.lastPointerX = event.clientX;
    imageEditorState.lastPointerY = event.clientY;

    drawImageEditorPreview();
  });

  window.addEventListener("pointerup", () => {
    imageEditorState.isDragging = false;
    editor.canvas.classList.remove("dragging-editor-image");
  });

  editor.canvas.addEventListener(
    "wheel",
    (event) => {
      if (!imageEditorState.isOpen) return;

      event.preventDefault();

      const nextZoom = Math.max(
        100,
        Math.min(300, imageEditorState.zoomPercent + (event.deltaY > 0 ? -5 : 5))
      );

      imageEditorState.zoomPercent = nextZoom;
      editor.zoom.value = String(nextZoom);

      drawImageEditorPreview();
    },
    { passive: false }
  );

  editor.apply?.addEventListener("click", applyEditedImage);
}

async function handleImageUpload(input, callback) {
  setupImageEditorOnce();

  const file = input?.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showToast("Please choose an image file");
    input.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    showToast("Choose an image under 5MB");
    input.value = "";
    return;
  }

  const mode = input === bannerImageInput ? "banner" : "profile";

  try {
    const imageUrl = await fileToDataUrl(file);
    openImageEditor(imageUrl, mode, callback, input);
  } catch (error) {
    console.error("Image editor load failed:", error);
    showToast("Unable to open image editor");
    input.value = "";
  }
}

function openImageEditor(imageUrl, mode, callback, input) {
  const editor = getImageEditorElements();

  if (!editor.modal || !editor.canvas || !editor.frame) {
    showToast("Image editor is missing from HTML");
    input.value = "";
    return;
  }

  const image = new Image();

  image.onload = () => {
    const isBanner = mode === "banner";

    imageEditorState.mode = mode;
    imageEditorState.image = image;
    imageEditorState.callback = callback;
    imageEditorState.input = input;
    imageEditorState.isOpen = true;
    imageEditorState.isSaving = false;

    imageEditorState.outputWidth = isBanner ? 1200 : 600;
    imageEditorState.outputHeight = isBanner ? 420 : 600;
    imageEditorState.offsetX = 0;
    imageEditorState.offsetY = 0;
    imageEditorState.zoomPercent = 100;

    editor.canvas.width = imageEditorState.outputWidth;
    editor.canvas.height = imageEditorState.outputHeight;

    editor.zoom.value = "100";

    editor.frame.classList.toggle("circle-crop", !isBanner);
    editor.frame.classList.toggle("banner-crop", isBanner);

    if (editor.label) {
      editor.label.textContent = isBanner ? "EDIT BANNER" : "EDIT PROFILE PICTURE";
    }

    if (editor.title) {
      editor.title.textContent = isBanner ? "Adjust your banner" : "Adjust your profile picture";
    }

    if (editor.help) {
      editor.help.textContent = isBanner
        ? "Drag and zoom your image so the best part fits inside the wide banner area."
        : "Drag and zoom your image so your face or main part fits inside the circle.";
    }

    if (editor.apply) {
      editor.apply.disabled = false;
      editor.apply.textContent = "Apply";
    }

    calculateImageEditorMinScale();
    editor.modal.classList.add("show-modal");

    drawImageEditorPreview();
  };

  image.onerror = () => {
    showToast("Unable to read this image");
    input.value = "";
  };

  image.src = imageUrl;
}

function closeImageEditor() {
  const editor = getImageEditorElements();

  editor.modal?.classList.remove("show-modal");
  editor.canvas?.classList.remove("dragging-editor-image");

  if (imageEditorState.input) {
    imageEditorState.input.value = "";
  }

  imageEditorState.isOpen = false;
  imageEditorState.isDragging = false;
  imageEditorState.isSaving = false;
  imageEditorState.image = null;
  imageEditorState.callback = null;
  imageEditorState.input = null;
}

function resetImageEditorPosition() {
  if (!imageEditorState.image) return;

  const editor = getImageEditorElements();

  imageEditorState.offsetX = 0;
  imageEditorState.offsetY = 0;
  imageEditorState.zoomPercent = 100;

  if (editor.zoom) {
    editor.zoom.value = "100";
  }

  drawImageEditorPreview();
}

function calculateImageEditorMinScale() {
  const image = imageEditorState.image;

  if (!image) return;

  const canvasWidth = imageEditorState.outputWidth;
  const canvasHeight = imageEditorState.outputHeight;

  imageEditorState.minScale = Math.max(
    canvasWidth / image.naturalWidth,
    canvasHeight / image.naturalHeight
  );
}

function getImageEditorDrawData() {
  const image = imageEditorState.image;

  if (!image) return null;

  const canvasWidth = imageEditorState.outputWidth;
  const canvasHeight = imageEditorState.outputHeight;

  const scale = imageEditorState.minScale * (imageEditorState.zoomPercent / 100);

  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;

  const maxOffsetX = Math.max(0, (drawWidth - canvasWidth) / 2);
  const maxOffsetY = Math.max(0, (drawHeight - canvasHeight) / 2);

  imageEditorState.offsetX = Math.max(
    -maxOffsetX,
    Math.min(maxOffsetX, imageEditorState.offsetX)
  );

  imageEditorState.offsetY = Math.max(
    -maxOffsetY,
    Math.min(maxOffsetY, imageEditorState.offsetY)
  );

  const x = (canvasWidth - drawWidth) / 2 + imageEditorState.offsetX;
  const y = (canvasHeight - drawHeight) / 2 + imageEditorState.offsetY;

  return {
    image,
    x,
    y,
    drawWidth,
    drawHeight,
    canvasWidth,
    canvasHeight
  };
}

function drawBaseEditedImage(ctx) {
  const data = getImageEditorDrawData();

  if (!data) return;

  ctx.clearRect(0, 0, data.canvasWidth, data.canvasHeight);
  ctx.fillStyle = "#050816";
  ctx.fillRect(0, 0, data.canvasWidth, data.canvasHeight);

  ctx.drawImage(
    data.image,
    data.x,
    data.y,
    data.drawWidth,
    data.drawHeight
  );
}

function drawImageEditorPreview() {
  const editor = getImageEditorElements();

  if (!editor.canvas) return;

  const ctx = editor.canvas.getContext("2d");

  if (!ctx) return;

  drawBaseEditedImage(ctx);

  const width = editor.canvas.width;
  const height = editor.canvas.height;

  ctx.save();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.46)";
  ctx.lineWidth = 1;

  for (let i = 1; i <= 2; i += 1) {
    const x = (width / 3) * i;
    const y = (height / 3) * i;

    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  if (imageEditorState.mode === "profile") {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.arc(width / 2, height / 2, Math.min(width, height) / 2 - 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function exportEditedImage() {
  const outputCanvas = document.createElement("canvas");

  outputCanvas.width = imageEditorState.outputWidth;
  outputCanvas.height = imageEditorState.outputHeight;

  const ctx = outputCanvas.getContext("2d");

  if (!ctx) {
    throw new Error("Unable to create edited image");
  }

  drawBaseEditedImage(ctx);

  return outputCanvas.toDataURL("image/jpeg", 0.9);
}

async function applyEditedImage() {
  if (imageEditorState.isSaving || !imageEditorState.callback) return;

  const editor = getImageEditorElements();

  imageEditorState.isSaving = true;

  if (editor.apply) {
    editor.apply.disabled = true;
    editor.apply.textContent = "Saving...";
  }

  try {
    const editedImageUrl = exportEditedImage();

    await imageEditorState.callback(editedImageUrl);
    await reloadAndRender();

    window.dispatchEvent(new CustomEvent("realmProfileUpdated"));
    window.dispatchEvent(new CustomEvent("realmSettingsUpdated"));
    window.dispatchEvent(new CustomEvent("realmNavbarProfileRefresh"));
    window.dispatchEvent(new CustomEvent("realmProfilePictureUpdated"));

    if (window.realmRefreshNavbarProfile) {
      window.realmRefreshNavbarProfile();
    }

    showToast(imageEditorState.mode === "banner" ? "Banner updated" : "Profile picture updated");

    closeImageEditor();
  } catch (error) {
    console.error("Edited image save failed:", error);
    showToast(error.message || "Unable to save edited image");

    if (editor.apply) {
      editor.apply.disabled = false;
      editor.apply.textContent = "Apply";
    }

    imageEditorState.isSaving = false;
  }
}

  /* ================================
     BACKEND CONTENT ACTIONS
  ================================ */

  async function saveAnimeToBackend(media, status) {
    const result = await backendRequest(`${PROFILE_API_BASE_URL}/me/anime-library`, {
      method: "PUT",
      body: {
        mal_id: media.mal_id || media.malId,
        title: media.title,
        image: media.image,
        score: media.score || "N/A",
        type: media.type || "Anime",
        status
      }
    });

    if (profileState) {
      profileState.content = profileState.content || {};
      profileState.content.animeLibrary = result.animeLibrary;
      profileState.stats = result.stats || profileState.stats;
      renderStats(profileState.stats);
      renderWatchlists(profileState.content.animeLibrary, profileState.content.mangaLibrary);
    }
  }

  async function saveMangaToBackend(media, status) {
    const result = await backendRequest(`${PROFILE_API_BASE_URL}/me/manga-library`, {
      method: "PUT",
      body: {
        mal_id: media.mal_id || media.malId,
        title: media.title,
        image: media.image,
        score: media.score || "N/A",
        type: media.type || "Manga",
        status
      }
    });

    if (profileState) {
      profileState.content = profileState.content || {};
      profileState.content.mangaLibrary = result.mangaLibrary;
      profileState.stats = result.stats || profileState.stats;
      renderStats(profileState.stats);
      renderWatchlists(profileState.content.animeLibrary, profileState.content.mangaLibrary);
    }
  }

  async function saveReviewToBackend(mediaType, media, rating, review) {
    const result = await backendRequest(`${PROFILE_API_BASE_URL}/me/reviews`, {
      method: "PUT",
      body: {
        mediaType,
        mal_id: media.mal_id || media.malId,
        title: media.title,
        rating,
        review
      }
    });

    if (profileState) {
      profileState.content = profileState.content || {};
      profileState.content.reviews = result.reviews || [];
      renderReviews(profileState.content.reviews);
    }
  }

  async function deletePostOrThread(type, id) {
    if (!id) return;

    const route = type === "thread" ? "threads" : "posts";

    try {
      await backendRequest(`${PROFILE_API_BASE_URL}/me/${route}/${encodeURIComponent(id)}`, {
        method: "DELETE"
      });

      await reloadAndRender();
      showToast(`${type === "thread" ? "Thread" : "Post"} deleted`);
    } catch (error) {
      console.error("Delete content failed:", error);
      showToast(error.message || "Unable to delete");
    }
  }

  /* ================================
     DETAILS MODAL
  ================================ */

  async function openMediaDetails(mediaType, malId) {
    if (!mediaDetailsModal || !mediaDetailsContent || !mediaDetailsLoader) return;

    currentDetailsType = mediaType;
    currentDetailsMalId = malId;
    currentDetailsMediaKind = mediaType;

    mediaDetailsModal.classList.add("show-details-modal");
    mediaDetailsLoader.hidden = false;
    mediaDetailsContent.innerHTML = "";

    try {
      const response = await fetch(`${JIKAN_API_BASE_URL}/${mediaType}/${encodeURIComponent(malId)}`);
      const data = await response.json();
      const item = data.data || {};

      currentDetailsTitle = item.title || item.title_english || "Untitled";
      currentDetailsImage = getMediaImage(item);
      currentDetailsScore = item.score || "N/A";

      renderMediaDetails(item, mediaType);
    } catch (error) {
      console.error("Media details failed:", error);
      mediaDetailsContent.innerHTML = `<p class="empty-state">Unable to load details.</p>`;
    } finally {
      mediaDetailsLoader.hidden = true;
    }
  }

  function renderMediaDetails(item, mediaType) {
    const title = item.title || item.title_english || "Untitled";
    const image = getMediaImage(item) || getDefaultAvatar();
    const score = item.score || "N/A";
    const type = item.type || mediaType;
    const synopsis = item.synopsis || "No synopsis available.";
    const malId = item.mal_id || currentDetailsMalId;
    const isAnime = mediaType === "anime";

    const statusButtons = isAnime
      ? `
        <button class="details-action-btn" type="button" data-save-anime-status="planningToWatch">Planning</button>
        <button class="details-action-btn" type="button" data-save-anime-status="watching">Watching</button>
        <button class="details-action-btn" type="button" data-save-anime-status="completed">Completed</button>
      `
      : `
        <button class="details-action-btn" type="button" data-save-manga-status="planningToRead">Planning</button>
        <button class="details-action-btn" type="button" data-save-manga-status="reading">Reading</button>
        <button class="details-action-btn" type="button" data-save-manga-status="read">Read</button>
      `;

    mediaDetailsContent.innerHTML = `
      <div class="details-content-grid" data-details-mal-id="${escapeHtml(malId)}">
        <img class="details-cover-art" src="${escapeHtml(image)}" alt="${escapeHtml(title)}" />

        <div>
          <p class="modal-label">${escapeHtml(mediaType.toUpperCase())}</p>
          <h2>${escapeHtml(title)}</h2>

          <div class="details-meta-pills">
            <span>${escapeHtml(type)}</span>
            <span>⭐ ${escapeHtml(score)}</span>
            <span>${escapeHtml(item.status || "Unknown")}</span>
          </div>

          <p>${escapeHtml(synopsis)}</p>

          <div class="details-actions">
            ${statusButtons}
          </div>

          <div class="review-form">
            <input id="detailsReviewRating" type="number" min="0" max="10" step="0.5" placeholder="Rating / 10" />
            <textarea id="detailsReviewText" placeholder="Write a review..."></textarea>
            <div class="review-form-actions">
              <button class="review-save-btn" type="button" id="detailsSaveReviewButton">Save Review</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function closeMediaDetails() {
    mediaDetailsModal?.classList.remove("show-details-modal");
    currentDetailsType = "";
    currentDetailsMalId = "";
  }

  function getCurrentDetailsMediaPayload() {
    return {
      mal_id: currentDetailsMalId,
      title: currentDetailsTitle,
      image: currentDetailsImage,
      score: currentDetailsScore,
      type: currentDetailsMediaKind === "anime" ? "Anime" : "Manga"
    };
  }

  /* ================================
     POPUPS / LISTS
  ================================ */

  function openStatsPopup(type) {
    if (!statsPopup || !statsPopupTitle || !statsPopupText) return;

    const stats = profileState?.stats || {};
    const messages = {
      posts: `You have ${formatNumber(stats.posts || 0)} backend-saved posts.`,
      threads: `You have ${formatNumber(stats.threads || 0)} backend-saved threads.`,
      followers: `You have ${formatNumber(stats.followers || 0)} followers from backend.`,
      following: `You follow ${formatNumber(stats.following || 0)} users from backend.`,
      animeWatched: `You have completed ${formatNumber(stats.animeWatched || 0)} anime in backend.`,
      mangaRead: `You have read ${formatNumber(stats.mangaRead || 0)} manga in backend.`
    };

    statsPopupTitle.textContent = type || "Stats";
    statsPopupText.textContent = messages[type] || "Stats are loaded from backend.";
    statsPopup.classList.add("show-popup");
  }

  function closeStatsPopup() {
    statsPopup?.classList.remove("show-popup");
  }

  function openUserList(type) {
    if (!userListModal || !userListScroll) return;

    const title = type === "followers" ? "Followers" : "Following";
    const users = profileState?.[type] || [];

    if (userListLabel) userListLabel.textContent = title.toUpperCase();
    if (userListTitle) userListTitle.textContent = title;

    userListScroll.innerHTML = users.length
      ? users.map((user) => {
          const avatar = getImageUrl(user.profileImage) || getDefaultAvatar();
          return `
            <article class="user-list-card" data-open-public-profile="${escapeHtml(user.username || "")}">
              <img class="user-list-avatar" src="${escapeHtml(avatar)}" alt="${escapeHtml(user.name || user.username || "User")}" loading="lazy" />
              <div>
                <strong>${escapeHtml(user.name || user.username || "User")}</strong>
                <span>${escapeHtml(user.handle || getHandle(user.username))}</span>
              </div>
            </article>
          `;
        }).join("")
      : `<p class="empty-state">No users found.</p>`;

    userListModal.classList.add("show-modal");
  }

  function closeUserList() {
    userListModal?.classList.remove("show-modal");
  }

  /* ================================
     EVENTS
  ================================ */

  customUploadButton?.addEventListener("click", () => profileImageInput?.click());
  changeBannerButton?.addEventListener("click", () => bannerImageInput?.click());

  profileImageInput?.addEventListener("change", () => {
    handleImageUpload(profileImageInput, async (imageUrl) => {
      if (mainProfileImage) mainProfileImage.src = imageUrl;
      await saveProfileImage(imageUrl);
    });
  });

  bannerImageInput?.addEventListener("change", () => {
    handleImageUpload(bannerImageInput, async (imageUrl) => {
      if (profileCover) {
        profileCover.style.backgroundImage = `linear-gradient(135deg, rgba(110, 135, 255, 0.16), rgba(255, 255, 255, 0.06)), url("${imageUrl}")`;
      }
      await saveBannerImage(imageUrl);
    });
  });

  editProfileButton?.addEventListener("click", openEditProfileModal);
  closeEditModalButton?.addEventListener("click", closeEditProfileModal);
  saveProfileButton?.addEventListener("click", saveProfileDetails);

  editProfileModal?.addEventListener("click", (event) => {
    if (event.target === editProfileModal) closeEditProfileModal();
  });

  shareProfileButton?.addEventListener("click", async () => {
    const username = normalizeUsername(profileState?.user?.username || "");
    const url = username
      ? `${window.location.origin}/View%20Profile/viewprofile.html?username=${encodeURIComponent(username)}`
      : window.location.href;

    try {
      await navigator.clipboard.writeText(url);
      showToast("Profile link copied");
    } catch {
      alert(url);
    }
  });

  profileTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetTab = tab.dataset.tab;

      profileTabs.forEach((item) => item.classList.remove("active-tab"));
      tabPanels.forEach((panel) => panel.classList.remove("active-panel"));

      tab.classList.add("active-tab");
      document.getElementById(`${targetTab}Panel`)?.classList.add("active-panel");
    });
  });

  statBoxes.forEach((box) => {
    box.addEventListener("click", () => {
      const type = box.dataset.stat;

      if (type === "followers" || type === "following") {
        openUserList(type);
        return;
      }

      openStatsPopup(type);
    });
  });

  closeStatsPopupButton?.addEventListener("click", closeStatsPopup);
  statsPopup?.addEventListener("click", (event) => {
    if (event.target === statsPopup) closeStatsPopup();
  });

  closeUserListModalButton?.addEventListener("click", closeUserList);
  userListModal?.addEventListener("click", (event) => {
    if (event.target === userListModal) closeUserList();

    const profileCard = event.target.closest("[data-open-public-profile]");
    if (profileCard) {
      const username = profileCard.dataset.openPublicProfile;
      if (username) {
        window.location.href = `../View%20Profile/viewprofile.html?username=${encodeURIComponent(username)}`;
      }
    }
  });

  mediaDetailsCloseButton?.addEventListener("click", closeMediaDetails);
  mediaDetailsModal?.addEventListener("click", (event) => {
    if (event.target === mediaDetailsModal) closeMediaDetails();
  });

  document.addEventListener("click", async (event) => {
    const toggleButton = event.target.closest("[data-watchlist-toggle]");
    if (toggleButton) {
      const targetId = toggleButton.dataset.watchlistToggle;
      const list = document.getElementById(targetId);
      if (!list) return;

      list.classList.toggle("show-all");
      updateShowMoreButtons();
      return;
    }

    const mediaCard = event.target.closest(".watchlist-media-card");
    if (mediaCard) {
      openMediaDetails(mediaCard.dataset.mediaType, mediaCard.dataset.malId);
      return;
    }

    const deletePostButton = event.target.closest("[data-delete-post]");
    if (deletePostButton) {
      deletePostOrThread("post", deletePostButton.dataset.deletePost);
      return;
    }

    const deleteThreadButton = event.target.closest("[data-delete-thread]");
    if (deleteThreadButton) {
      deletePostOrThread("thread", deleteThreadButton.dataset.deleteThread);
      return;
    }

    const saveAnimeButton = event.target.closest("[data-save-anime-status]");
    if (saveAnimeButton) {
      try {
        await saveAnimeToBackend(getCurrentDetailsMediaPayload(), saveAnimeButton.dataset.saveAnimeStatus);
        showToast("Anime saved to backend");
      } catch (error) {
        console.error("Save anime failed:", error);
        showToast(error.message || "Unable to save anime");
      }
      return;
    }

    const saveMangaButton = event.target.closest("[data-save-manga-status]");
    if (saveMangaButton) {
      try {
        await saveMangaToBackend(getCurrentDetailsMediaPayload(), saveMangaButton.dataset.saveMangaStatus);
        showToast("Manga saved to backend");
      } catch (error) {
        console.error("Save manga failed:", error);
        showToast(error.message || "Unable to save manga");
      }
      return;
    }

    const reviewButton = event.target.closest("#detailsSaveReviewButton");
    if (reviewButton) {
      const rating = document.getElementById("detailsReviewRating")?.value || "";
      const review = document.getElementById("detailsReviewText")?.value || "";

      try {
        await saveReviewToBackend(currentDetailsType, getCurrentDetailsMediaPayload(), rating, review);
        showToast("Review saved to backend");
      } catch (error) {
        console.error("Save review failed:", error);
        showToast(error.message || "Unable to save review");
      }
    }
  });

  /* ================================
     INIT
  ================================ */

  async function init() {
    try {
      await reloadAndRender();
    } catch (error) {
      console.error("Profile backend load failed:", error);
      showToast(error.message || "Unable to load profile from backend");
    }
  }

  init();
});
window.dispatchEvent(new CustomEvent("realmProfileUpdated"));
window.dispatchEvent(new CustomEvent("realmSettingsUpdated"));
window.dispatchEvent(new CustomEvent("realmNavbarProfileRefresh"));

if (window.realmRefreshNavbarProfile) {
  window.realmRefreshNavbarProfile();
}