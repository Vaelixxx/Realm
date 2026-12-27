/* ================================
   MANGA PAGE JS
================================ */

console.log("Manga JS loaded");

/* ================================
   BASIC HELPERS
================================ */

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function cleanText(value = "") {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
}

function wait(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function formatNumber(value) {
  if (value === null || value === undefined || value === "") return "N/A";
  return Number(value).toLocaleString("en-US");
}

function getImage(item) {
  return (
    item?.images?.jpg?.large_image_url ||
    item?.images?.webp?.large_image_url ||
    item?.images?.jpg?.image_url ||
    item?.images?.webp?.image_url ||
    item?.image ||
    ""
  );
}

function waitForElement(selector, timeout = 6000) {
  return new Promise((resolve, reject) => {
    const existingElement = document.querySelector(selector);

    if (existingElement) {
      resolve(existingElement);
      return;
    }

    const startedAt = Date.now();

    const interval = setInterval(() => {
      const element = document.querySelector(selector);

      if (element) {
        clearInterval(interval);
        resolve(element);
        return;
      }

      if (Date.now() - startedAt > timeout) {
        clearInterval(interval);
        reject(new Error(`${selector} not found`));
      }
    }, 80);
  });
}

/* ================================
   API FETCH + CACHE
================================ */

const memoryCache = new Map();

const CACHE_TIME = 1000 * 60 * 8;
const REQUEST_TIMEOUT = 9000;

function getStorageCacheKey(url) {
  return `realm-manga-cache:${url}`;
}

function getCachedResponse(url) {
  if (memoryCache.has(url)) {
    return memoryCache.get(url);
  }

  try {
    const rawCache = sessionStorage.getItem(getStorageCacheKey(url));
    if (!rawCache) return null;

    const parsedCache = JSON.parse(rawCache);

    if (!parsedCache.time || Date.now() - parsedCache.time > CACHE_TIME) {
      sessionStorage.removeItem(getStorageCacheKey(url));
      return null;
    }

    memoryCache.set(url, parsedCache.data);
    return parsedCache.data;
  } catch {
    return null;
  }
}

function setCachedResponse(url, data) {
  memoryCache.set(url, data);

  try {
    sessionStorage.setItem(
      getStorageCacheKey(url),
      JSON.stringify({
        time: Date.now(),
        data
      })
    );
  } catch {
    /* Storage may be full. Memory cache still works. */
  }
}

function fetchWithTimeout(url, timeout = REQUEST_TIMEOUT) {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, timeout);

  return fetch(url, {
    signal: controller.signal
  }).finally(() => {
    clearTimeout(timer);
  });
}

async function apiFetch(url, retries = 2) {
  const cachedData = getCachedResponse(url);

  if (cachedData) {
    return cachedData;
  }

  try {
    const response = await fetchWithTimeout(url);

    if (response.status === 429 && retries > 0) {
      await wait(900);
      return apiFetch(url, retries - 1);
    }

    if (!response.ok) {
      throw new Error("Unable to load");
    }

    const data = await response.json();
    setCachedResponse(url, data);

    return data;
  } catch (error) {
    if (retries > 0) {
      await wait(700);
      return apiFetch(url, retries - 1);
    }

    throw error;
  }
}

async function getMangaList(url) {
  const result = await apiFetch(url);
  return result.data || [];
}

/* ================================
   MANGA GENRES
================================ */

const mangaGenres = [
  { id: 1, name: "Action" },
  { id: 2, name: "Adventure" },
  { id: 46, name: "Award Winning" },
  { id: 4, name: "Comedy" },
  { id: 8, name: "Drama" },
  { id: 10, name: "Fantasy" },
  { id: 14, name: "Horror" },
  { id: 7, name: "Mystery" },
  { id: 22, name: "Romance" },
  { id: 24, name: "Sci-Fi" },
  { id: 36, name: "Slice of Life" },
  { id: 30, name: "Sports" },
  { id: 37, name: "Supernatural" },
  { id: 45, name: "Suspense" },
  { id: 13, name: "Historical" },
  { id: 17, name: "Martial Arts" },
  { id: 18, name: "Mecha" },
  { id: 38, name: "Military" },
  { id: 19, name: "Music" },
  { id: 6, name: "Mythology" },
  { id: 40, name: "Psychological" },
  { id: 21, name: "Samurai" },
  { id: 23, name: "School" },
  { id: 29, name: "Space" },
  { id: 31, name: "Super Power" },
  { id: 32, name: "Vampire" },
  { id: 48, name: "Workplace" },
  { id: 43, name: "Josei" },
  { id: 42, name: "Seinen" },
  { id: 25, name: "Shoujo" },
  { id: 27, name: "Shounen" }
];

/* ================================
   REALM BACKEND AUTH + LIBRARY STATE
================================ */

const REALM_API_BASE = window.REALM_API_BASE || "http://localhost:5000/api";
const REALM_LOGIN_URL = "../../Login/login.html";
const REALM_REGISTER_URL = "../../Register/register.html";

const MANGA_STATUS_LABELS = {
  planningToRead: "Planning to Read",
  reading: "Reading",
  read: "Read"
};

let realmMangaUser = null;
let realmMangaLoggedIn = false;
let backendMangaLibrary = createEmptyMangaLibrary();
let backendMangaReviews = {};

function createEmptyMangaLibrary() {
  return {
    planningToRead: [],
    reading: [],
    read: []
  };
}

function normalizeMangaLibrary(library = {}) {
  return {
    planningToRead: Array.isArray(library.planningToRead) ? library.planningToRead : [],
    reading: Array.isArray(library.reading) ? library.reading : [],
    read: Array.isArray(library.read) ? library.read : []
  };
}

function normalizeMangaStatus(status = "planningToRead") {
  return Object.prototype.hasOwnProperty.call(MANGA_STATUS_LABELS, status)
    ? status
    : "planningToRead";
}

function formatMangaStatusLabel(status = "") {
  return MANGA_STATUS_LABELS[status] || "In Library";
}

function flattenMangaLibrary(library = backendMangaLibrary) {
  const cleanLibrary = normalizeMangaLibrary(library);
  return [
    ...cleanLibrary.reading,
    ...cleanLibrary.planningToRead,
    ...cleanLibrary.read
  ];
}

function getMangaLibrary() {
  return normalizeMangaLibrary(backendMangaLibrary);
}

function buildMangaLibraryMap() {
  const map = new Map();

  Object.entries(normalizeMangaLibrary(backendMangaLibrary)).forEach(([status, items]) => {
    items.forEach((item) => {
      const malId = item?.mal_id || item?.malId || item?.id;
      if (!malId) return;

      map.set(String(malId), {
        ...item,
        status
      });
    });
  });

  return map;
}

function getSavedMangaStatus(malId) {
  if (!malId) return "";

  const map = buildMangaLibraryMap();
  const item = map.get(String(malId));

  return item?.status || "";
}

function getSavedMangaItem(malId) {
  if (!malId) return null;

  return buildMangaLibraryMap().get(String(malId)) || null;
}

function setBackendMangaLibrary(library) {
  backendMangaLibrary = normalizeMangaLibrary(library);
}

function setBackendMangaReviews(reviews = []) {
  backendMangaReviews = {};

  if (Array.isArray(reviews)) {
    reviews.forEach((review) => {
      const mediaType = review.mediaType || review.media_type;
      const malId = review.mal_id || review.malId;

      if (mediaType === "manga" && malId) {
        backendMangaReviews[String(malId)] = review;
      }
    });
  } else if (reviews && typeof reviews === "object") {
    Object.entries(reviews).forEach(([malId, review]) => {
      backendMangaReviews[String(malId)] = review;
    });
  }
}

function getUserReview(malId) {
  return backendMangaReviews[String(malId)] || {
    rating: "",
    review: "",
    text: ""
  };
}

async function realmApiRequest(path, options = {}) {
  const response = await fetch(`${REALM_API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const text = await response.text();
  let data = {};

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

function updateMangaDataFromProfile(data = {}) {
  const content = data.content || {};

  if (content.mangaLibrary || data.mangaLibrary) {
    setBackendMangaLibrary(content.mangaLibrary || data.mangaLibrary);
  }

  if (content.reviews || data.reviews) {
    setBackendMangaReviews(content.reviews || data.reviews);
  }
}

async function refreshMangaBackendContent() {
  if (!realmMangaLoggedIn) {
    setBackendMangaLibrary(createEmptyMangaLibrary());
    setBackendMangaReviews([]);
    return null;
  }

  const data = await realmApiRequest("/profile/me");
  updateMangaDataFromProfile(data);

  return data;
}

async function loadMangaAuthState() {
  try {
    const authData = await realmApiRequest("/auth/me");

    realmMangaUser = authData.user || authData.currentUser || authData;
    realmMangaLoggedIn = Boolean(authData.user || authData.success || realmMangaUser?.id);

    if (realmMangaLoggedIn) {
      await refreshMangaBackendContent();
    }
  } catch {
    realmMangaUser = null;
    realmMangaLoggedIn = false;
    setBackendMangaLibrary(createEmptyMangaLibrary());
    setBackendMangaReviews([]);
  }

  window.dispatchEvent(
    new CustomEvent("realmMangaAuthReady", {
      detail: {
        loggedIn: realmMangaLoggedIn,
        user: realmMangaUser,
        mangaLibrary: backendMangaLibrary
      }
    })
  );

  return realmMangaLoggedIn;
}

function buildMangaPayload(manga, status) {
  return {
    mal_id: manga?.mal_id || manga?.malId || manga?.id,
    title: manga?.title || manga?.title_english || "Untitled Manga",
    image: getImage(manga) || manga?.image || manga?.poster || "",
    score: manga?.score || "N/A",
    type: manga?.type || "Manga",
    status: normalizeMangaStatus(status)
  };
}

async function saveMangaToLibrary(manga, status = "planningToRead") {
  if (!realmMangaLoggedIn) {
    return { success: false, authRequired: true };
  }

  const payload = buildMangaPayload(manga, status);

  if (!payload.mal_id || !payload.title) {
    throw new Error("Manga details are missing.");
  }

  const data = await realmApiRequest("/profile/me/manga-library", {
    method: "PUT",
    body: JSON.stringify(payload)
  });

  if (data.mangaLibrary) {
    setBackendMangaLibrary(data.mangaLibrary);
  } else {
    await refreshMangaBackendContent();
  }

  window.dispatchEvent(
    new CustomEvent("realmMangaLibraryUpdated", {
      detail: {
        library: backendMangaLibrary,
        status: payload.status,
        manga: payload
      }
    })
  );

  return data;
}

async function saveUserReview(malId, reviewData) {
  if (!realmMangaLoggedIn) {
    return { success: false, authRequired: true };
  }

  const rating = String(reviewData.rating || "").trim();
  const review = String(reviewData.review || reviewData.text || "").trim();

  if (!rating && !review) {
    await realmApiRequest(`/profile/me/reviews/manga/${encodeURIComponent(malId)}`, {
      method: "DELETE"
    });
    delete backendMangaReviews[String(malId)];
    return { success: true, deleted: true };
  }

  const data = await realmApiRequest("/profile/me/reviews", {
    method: "PUT",
    body: JSON.stringify({
      mediaType: "manga",
      mal_id: malId,
      title: reviewData.title || "Manga Review",
      rating,
      review
    })
  });

  if (data.reviews) {
    setBackendMangaReviews(data.reviews);
  } else {
    await refreshMangaBackendContent();
  }

  return data;
}

/* ================================
   CREATE MANGA CARD
================================ */

function createMangaCard(manga, index = null) {
  const malId = manga.mal_id || manga.malId || manga.id || manga.entry?.mal_id || "";
  const title = escapeHtml(manga.title || manga.entry?.title || "Untitled Manga");
  const type = escapeHtml(manga.type || "Manga");
  const score = manga.score || "N/A";
  const synopsis = escapeHtml(cleanText(manga.synopsis || manga.description || "No description available."));

  const image =
    getImage(manga) ||
    manga.entry?.images?.jpg?.large_image_url ||
    manga.entry?.images?.jpg?.image_url ||
    manga.image ||
    "";

  const savedStatus = getSavedMangaStatus(malId);
  const isSaved = Boolean(savedStatus);
  const statusLabel = isSaved ? formatMangaStatusLabel(savedStatus) : "";

  return `
    <article
      class="manga-card"
      data-mal-id="${escapeHtml(malId)}"
      data-title="${title}"
      data-type="${type}"
      data-score="${escapeHtml(score)}"
      data-synopsis="${synopsis}"
      data-image="${escapeHtml(image)}"
    >
      ${
        index !== null
          ? `<div class="rank-number">${String(index + 1).padStart(2, "0")}</div>`
          : ""
      }

      <img src="${escapeHtml(image)}" alt="${title}" loading="lazy" />

      <div class="card-overlay">
        <span class="manga-type">${type}</span>
        <h3>${title}</h3>
        <p>⭐ ${escapeHtml(score)}</p>

        <button
          class="add-watchlist-btn ${isSaved ? "added" : ""}"
          type="button"
          data-library-status="${escapeHtml(savedStatus)}"
          title="${isSaved ? `In library: ${escapeHtml(statusLabel)}` : "Add to library"}"
        >
          ${isSaved ? "✓ In Library" : "+ Library"}
        </button>
      </div>
    </article>
  `;
}

/* ================================
   MAIN DOM LOGIC
================================ */

document.addEventListener("DOMContentLoaded", () => {
  const filterButton = document.getElementById("filterButton");
  const filterPanel = document.getElementById("filterPanel");
  const filterOptions = document.querySelectorAll(".filter-option");
  const scrollButtons = document.querySelectorAll(".scroll-btn");

  const featuredInfoButton = document.getElementById("featuredInfoButton");
  const watchFeaturedButton = document.getElementById("watchFeaturedButton");

  const mangaSearchResultsOverlay = document.getElementById("mangaSearchResultsOverlay");
  const mangaSearchResultsGrid = document.getElementById("mangaSearchResultsGrid");
  const mangaSearchResultsTitle = document.getElementById("mangaSearchResultsTitle");
  const mangaSearchResultsLabel = document.getElementById("mangaSearchResultsLabel");
  const mangaSearchResultsCloseButton = document.getElementById("mangaSearchResultsCloseButton");
  const mangaSearchLoadMoreButton = document.getElementById("mangaSearchLoadMoreButton");

  const mangaDetailsModal = document.getElementById("mangaDetailsModal");
  const detailsCloseButton = document.getElementById("detailsCloseButton");
  const detailsLoader = document.getElementById("detailsLoader");
  const detailsContent = document.getElementById("detailsContent");

  const calendarDays = document.getElementById("calendarDays");
  const calendarList = document.getElementById("calendarList");
  const scheduleClock = document.getElementById("scheduleClock");
  const calendarTimezoneButton = document.getElementById("calendarTimezoneButton");
  const calendarTimezoneMenu = document.getElementById("calendarTimezoneMenu");
  const calendarTimezoneLabel = document.getElementById("calendarTimezoneLabel");
  const showMoreGenreRowsContainer = document.getElementById("showMoreGenreRowsContainer");
  const showMoreGenreRowsButton = document.getElementById("showMoreGenreRowsButton");
  const showMoreGenreWrap = document.getElementById("showMoreGenreWrap");

  const myMangaLibrarySection = document.getElementById("myMangaLibrarySection");
  const myMangaLibraryRow = document.getElementById("myMangaLibraryRow");
  const myMangaLibraryTitleButton = document.getElementById("myMangaLibraryTitleButton");
  const mangaLibraryOverlay = document.getElementById("mangaLibraryOverlay");
  const mangaLibraryModalContent = document.getElementById("mangaLibraryModalContent");
  const mangaLibraryCloseButton = document.getElementById("mangaLibraryCloseButton");
  const mangaLibraryStatusMenu = document.getElementById("mangaLibraryStatusMenu");
  const mangaAuthRequiredModal = document.getElementById("mangaAuthRequiredModal");
  const mangaAuthCloseButton = document.getElementById("mangaAuthCloseButton");
  const mangaAuthCancelButton = document.getElementById("mangaAuthCancelButton");
  const mangaAuthLoginButton = document.getElementById("mangaAuthLoginButton");

  let featuredManga = null;

  let navbarSearchInput = null;
  let navbarSearchButton = null;
  let genrePopover = null;

  let currentMangaSearchQuery = "";
  let currentMangaSearchPage = 1;
  let currentMangaSearchType = "name";
  let currentGenreId = null;
  let hasMoreMangaSearchResults = true;
  let isLoadingMangaSearchResults = false;

  let currentDetailsManga = null;
  let currentDetailsMalId = null;
  let selectedLibraryManga = null;
  let featuredAutoTimer = null;
  const loadedDetailsTabs = new Map();

  const rowConfigs = {
    trendingRow: {
      url: "https://api.jikan.moe/v4/top/manga?filter=bypopularity&sfw=true&limit=14",
      ranked: true
    },
    topRatedRow: {
      url: "https://api.jikan.moe/v4/top/manga?sfw=true&page=1&limit=14",
      ranked: true
    },
    newReleaseRow: {
      url: "https://api.jikan.moe/v4/manga?order_by=start_date&sort=desc&sfw=true&limit=14",
      ranked: false
    },
    upcomingRow: {
      url: "https://api.jikan.moe/v4/manga?status=upcoming&order_by=popularity&sort=asc&sfw=true&limit=14",
      ranked: false
    },
    suggestionsRow: {
      url: "https://api.jikan.moe/v4/recommendations/manga",
      ranked: false,
      mapper: mapSuggestions
    }
  };


  const categorySearchConfigs = {
    trendingRow: {
      label: "Trending Manga",
      title: "Trending Manga",
      url: (page) => `https://api.jikan.moe/v4/top/manga?filter=bypopularity&sfw=true&page=${page}&limit=20`,
      ranked: true
    },
    topRatedRow: {
      label: "Top Rated Manga",
      title: "Top Rated Manga",
      url: (page) => `https://api.jikan.moe/v4/top/manga?sfw=true&page=${page}&limit=20`,
      ranked: true
    },
    newReleaseRow: {
      label: "New Releases",
      title: "New Release Manga",
      url: (page) => `https://api.jikan.moe/v4/manga?order_by=start_date&sort=desc&sfw=true&page=${page}&limit=20`,
      ranked: false
    },
    suggestionsRow: {
      label: "Personalized Suggestions",
      title: "Personalized Suggestions",
      url: () => "https://api.jikan.moe/v4/recommendations/manga",
      ranked: false,
      mapper: mapSuggestions,
      singlePage: true
    }
  };

  const REVIEW_EMOJIS = [
    "😀", "😄", "😂", "🤣", "😊", "🥹", "😍", "😘", "😎", "🤩",
    "😐", "😮", "😢", "😭", "😡", "😱", "😴", "🤯", "🫡", "🫠",
    "❤️", "🩷", "💔", "🔥", "✨", "⭐", "💯", "👏", "👍", "👎",
    "🙏", "👀", "💀", "🤌", "🙌", "🥶", "😤", "😈", "🌟", "🎉"
  ];

  const SHOW_MORE_GENRE_ROWS = [
    { id: 22, name: "Romance", subtitle: "Popular romance manga" },
    { id: 1, name: "Action", subtitle: "High-energy action manga" },
    { id: 45, name: "Thriller / Suspense", subtitle: "Suspense and thriller picks" },
    { id: 10, name: "Fantasy", subtitle: "Fantasy worlds and adventures" },
    { id: 4, name: "Comedy", subtitle: "Funny and light manga" },
    { id: 7, name: "Mystery", subtitle: "Mystery manga to investigate" },
    { id: 14, name: "Horror", subtitle: "Dark and scary manga" },
    { id: 36, name: "Slice of Life", subtitle: "Relaxed everyday stories" },
    { id: 30, name: "Sports", subtitle: "Sports and competition manga" },
    { id: 37, name: "Supernatural", subtitle: "Ghosts, powers, and the unknown" },
    { id: 40, name: "Psychological", subtitle: "Mind games and intense stories" },
    { id: 23, name: "School", subtitle: "School life manga" },
    { id: 2, name: "Adventure", subtitle: "Journeys and exploration" },
    { id: 24, name: "Sci-Fi", subtitle: "Science fiction manga" },
    { id: 13, name: "Historical", subtitle: "Historical settings and drama" }
  ];

  const MANGA_TIMEZONE_OPTIONS = {
    local: { label: "Local", timeZone: undefined },
    "Asia/Kolkata": { label: "IST", timeZone: "Asia/Kolkata" },
    "Asia/Tokyo": { label: "JST", timeZone: "Asia/Tokyo" },
    UTC: { label: "UTC", timeZone: "UTC" },
    "America/New_York": { label: "EST", timeZone: "America/New_York" },
    "America/Los_Angeles": { label: "PST", timeZone: "America/Los_Angeles" }
  };

  const MANGA_CALENDAR_TIMEZONE_KEY = "realm-manga-calendar-timezone";

  let shownShowMoreGenreCount = 0;
  let selectedCalendarTimezone = localStorage.getItem(MANGA_CALENDAR_TIMEZONE_KEY) || "local";


  function getMangaFromCard(card) {
    const image = card?.dataset.image || card?.querySelector("img")?.src || "";

    return {
      mal_id: card?.dataset.malId || "",
      title: card?.dataset.title || "Untitled Manga",
      type: card?.dataset.type || "Manga",
      score: card?.dataset.score || "N/A",
      synopsis: card?.dataset.synopsis || "",
      image,
      images: {
        jpg: {
          large_image_url: image,
          image_url: image
        },
        webp: {
          large_image_url: image,
          image_url: image
        }
      }
    };
  }

  function goToLoginRegister() {
    const redirect = encodeURIComponent(window.location.href);
    window.location.href = `${REALM_LOGIN_URL}?redirect=${redirect}`;
  }

  function showLoginRequiredModal() {
    closeLibraryStatusMenu();
    mangaAuthRequiredModal?.classList.add("show-auth-modal");
    mangaAuthRequiredModal?.setAttribute("aria-hidden", "false");
  }

  function closeLoginRequiredModal() {
    mangaAuthRequiredModal?.classList.remove("show-auth-modal");
    mangaAuthRequiredModal?.setAttribute("aria-hidden", "true");
  }

  mangaAuthLoginButton?.addEventListener("click", goToLoginRegister);
  mangaAuthCloseButton?.addEventListener("click", closeLoginRequiredModal);
  mangaAuthCancelButton?.addEventListener("click", closeLoginRequiredModal);
  mangaAuthRequiredModal?.addEventListener("click", (event) => {
    if (event.target === mangaAuthRequiredModal) closeLoginRequiredModal();
  });

  function openLibraryStatusMenu(anchorButton, manga) {
    if (!realmMangaLoggedIn) {
      showLoginRequiredModal();
      return;
    }

    if (!anchorButton || !mangaLibraryStatusMenu) return;

    selectedLibraryManga = manga;
    const currentStatus = getSavedMangaStatus(manga?.mal_id || manga?.malId || manga?.id);

    mangaLibraryStatusMenu.innerHTML = `
      <div class="library-status-menu-card">
        <p>Add to library</p>
        ${Object.entries(MANGA_STATUS_LABELS)
          .map(([status, label]) => {
            return `
              <button
                class="library-status-option ${currentStatus === status ? "active-status-option" : ""}"
                type="button"
                data-library-menu-status="${status}"
              >
                <span>${label}</span>
                ${currentStatus === status ? "<strong>✓</strong>" : ""}
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    const rect = anchorButton.getBoundingClientRect();
    const menuWidth = 230;
    const gap = 10;
    const left = Math.min(Math.max(12, rect.left), window.innerWidth - menuWidth - 12);
    const top = Math.min(rect.bottom + gap, window.innerHeight - 190);

    mangaLibraryStatusMenu.style.left = `${left}px`;
    mangaLibraryStatusMenu.style.top = `${top}px`;
    mangaLibraryStatusMenu.classList.add("show-library-status-menu");
    mangaLibraryStatusMenu.setAttribute("aria-hidden", "false");
  }

  function closeLibraryStatusMenu() {
    mangaLibraryStatusMenu?.classList.remove("show-library-status-menu");
    mangaLibraryStatusMenu?.setAttribute("aria-hidden", "true");
    selectedLibraryManga = null;
  }

  mangaLibraryStatusMenu?.addEventListener("click", async (event) => {
    const option = event.target.closest("[data-library-menu-status]");
    if (!option || !selectedLibraryManga) return;

    const status = normalizeMangaStatus(option.dataset.libraryMenuStatus);
    option.disabled = true;
    option.classList.add("saving-status-option");

    try {
      await saveMangaToLibrary(selectedLibraryManga, status);
      updateAllMangaLibraryButtons();
      renderMyMangaLibraryRow();
      renderMyMangaLibraryModal();
      updateDetailsStatusButtons(selectedLibraryManga?.mal_id || selectedLibraryManga?.malId || selectedLibraryManga?.id, status);
      closeLibraryStatusMenu();
    } catch (error) {
      console.error("Save manga status failed:", error);
      option.disabled = false;
      option.classList.remove("saving-status-option");
    }
  });

  document.addEventListener("click", (event) => {
    if (
      mangaLibraryStatusMenu?.classList.contains("show-library-status-menu") &&
      !mangaLibraryStatusMenu.contains(event.target) &&
      !event.target.closest(".add-watchlist-btn, #watchFeaturedButton")
    ) {
      closeLibraryStatusMenu();
    }
  });

  function updateAllMangaLibraryButtons() {
    document.querySelectorAll(".manga-card").forEach((card) => {
      const button = card.querySelector(".add-watchlist-btn");
      const malId = card.dataset.malId;
      const status = getSavedMangaStatus(malId);

      if (!button) return;

      button.classList.toggle("added", Boolean(status));
      button.dataset.libraryStatus = status;
      button.textContent = status ? "✓ In Library" : "+ Library";
      button.title = status ? `In library: ${formatMangaStatusLabel(status)}` : "Add to library";
    });

    if (featuredManga && watchFeaturedButton) {
      const status = getSavedMangaStatus(featuredManga.mal_id);
      watchFeaturedButton.classList.toggle("added", Boolean(status));
      watchFeaturedButton.textContent = status ? "✓ In Library" : "+ Library";
      watchFeaturedButton.title = status ? `In library: ${formatMangaStatusLabel(status)}` : "Add to library";
    }
  }

  function updateDetailsStatusButtons(malId, status = getSavedMangaStatus(malId)) {
    if (!currentDetailsMalId || String(currentDetailsMalId) !== String(malId)) return;

    detailsContent?.querySelectorAll("[data-manga-status]").forEach((button) => {
      button.classList.toggle("active-status", button.dataset.mangaStatus === status);
    });
  }

  function renderMyMangaLibraryRow() {
    if (!myMangaLibrarySection || !myMangaLibraryRow) return;

    const mangaItems = flattenMangaLibrary();

    if (!realmMangaLoggedIn || !mangaItems.length) {
      myMangaLibrarySection.hidden = true;
      myMangaLibraryRow.innerHTML = "";
      return;
    }

    myMangaLibrarySection.hidden = false;
    myMangaLibraryRow.innerHTML = mangaItems
      .slice(0, 20)
      .map((manga) => createMangaCard(manga))
      .join("");
  }

  function openMyMangaLibraryModal() {
    if (!realmMangaLoggedIn) {
      showLoginRequiredModal();
      return;
    }

    renderMyMangaLibraryModal();
    mangaLibraryOverlay?.classList.add("show-library-modal");
    mangaLibraryOverlay?.setAttribute("aria-hidden", "false");
  }

  function closeMyMangaLibraryModal() {
    mangaLibraryOverlay?.classList.remove("show-library-modal");
    mangaLibraryOverlay?.setAttribute("aria-hidden", "true");
  }

  function renderMyMangaLibraryModal() {
    if (!mangaLibraryModalContent) return;

    const library = normalizeMangaLibrary(backendMangaLibrary);
    const sections = [
      ["reading", "Reading"],
      ["planningToRead", "Planning to Read"],
      ["read", "Read"]
    ];

    mangaLibraryModalContent.innerHTML = sections
      .map(([status, label]) => {
        const items = library[status] || [];

        return `
          <section class="library-modal-status-section">
            <div class="library-modal-section-heading">
              <h3>${label}</h3>
              <span>${items.length} manga</span>
            </div>

            <div class="library-modal-grid">
              ${
                items.length
                  ? items.map((manga) => createMangaCard(manga)).join("")
                  : `<p class="empty-details">No manga in ${label} yet.</p>`
              }
            </div>
          </section>
        `;
      })
      .join("");
  }

  myMangaLibraryTitleButton?.addEventListener("click", openMyMangaLibraryModal);
  mangaLibraryCloseButton?.addEventListener("click", closeMyMangaLibraryModal);
  mangaLibraryOverlay?.addEventListener("click", (event) => {
    if (event.target === mangaLibraryOverlay) closeMyMangaLibraryModal();
  });

  function setupClickableRowHeadings() {
    document.querySelectorAll("[data-category-search]").forEach((button) => {
      button.addEventListener("click", () => {
        searchMangaByCategory(button.dataset.categorySearch);
      });
    });
  }

  function setupMangaNavbarAuth() {
    const navActions = document.querySelector(".nav-actions, .nav-right, .navbar-actions");
    if (!navActions) return;

    const possibleActionSelectors = [
      "#notificationButton",
      "#notificationsButton",
      ".notification-button",
      ".notifications-button",
      ".notification-btn",
      ".notifications-btn",
      "[data-route='notifications']",
      "#messageButton",
      ".message-button",
      ".messages-button",
      ".message-btn",
      "[data-route='messages']",
      "#profileButton",
      "#profileDropdownButton",
      ".profile-button",
      ".profile-btn",
      ".profile-menu",
      ".profile-dropdown",
      ".profile-avatar",
      ".profile-avatar-btn",
      ".profile-toggle",
      "[data-route='profile']"
    ];

    possibleActionSelectors.forEach((selector) => {
      navActions.querySelectorAll(selector).forEach((element) => {
        const action = element.closest("button, a, .nav-action, .profile-dropdown, .profile-menu") || element;
        action.classList.toggle("manga-auth-hidden", !realmMangaLoggedIn);
      });
    });

    navActions.querySelectorAll("button, a, .nav-action").forEach((element) => {
      const haystack = [
        element.id,
        element.className,
        element.getAttribute?.("aria-label"),
        element.getAttribute?.("title"),
        element.dataset?.route
      ].join(" ").toLowerCase();

      const isUserAction =
        haystack.includes("notification") ||
        haystack.includes("message") ||
        haystack.includes("profile") ||
        haystack.includes("avatar");

      if (isUserAction && element.id !== "mangaNavbarLoginRegisterButton") {
        element.classList.toggle("manga-auth-hidden", !realmMangaLoggedIn);
      }
    });

    let loginButton = navActions.querySelector("#mangaNavbarLoginRegisterButton");

    if (!loginButton) {
      loginButton = document.createElement("button");
      loginButton.id = "mangaNavbarLoginRegisterButton";
      loginButton.className = "manga-navbar-login-button";
      loginButton.type = "button";
      loginButton.textContent = "Login / Register";
      loginButton.addEventListener("click", goToLoginRegister);
      navActions.appendChild(loginButton);
    }

    loginButton.hidden = realmMangaLoggedIn;
  }

  /* ================================
     NAVBAR SEARCH
  ================================ */

  setupSharedNavbarMangaSearch();

  async function setupSharedNavbarMangaSearch() {
    try {
      navbarSearchInput = await waitForElement("#realmSearchInput");
      navbarSearchButton = await waitForElement("#realmSearchButton");

      const navSearch = navbarSearchInput.closest(".nav-search");

      navbarSearchInput.placeholder = "Search Manga...";
      navbarSearchInput.dataset.i18nPlaceholder = "search.manga.placeholder";
      navbarSearchButton.setAttribute("aria-label", "Search manga");
      setupMangaNavbarAuth();

      createGenrePopover(navSearch);

      navbarSearchInput.addEventListener("focus", showGenrePopover);
      navbarSearchInput.addEventListener("click", showGenrePopover);

      navbarSearchInput.addEventListener(
        "keydown",
        (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.stopImmediatePropagation();
            searchMangaByName();
          }
        },
        true
      );

      navbarSearchButton.addEventListener(
        "click",
        (event) => {
          event.preventDefault();
          event.stopImmediatePropagation();
          searchMangaByName();
        },
        true
      );

      document.addEventListener("click", (event) => {
        if (
          genrePopover &&
          !genrePopover.contains(event.target) &&
          !navSearch.contains(event.target)
        ) {
          hideGenrePopover();
        }
      });
    } catch (error) {
      console.warn("Navbar search could not be connected:", error);
    }
  }

  function createGenrePopover(navSearch) {
    if (!navSearch) return;

    genrePopover = document.createElement("div");
    genrePopover.className = "manga-genre-popover";
    genrePopover.innerHTML = `
      <div class="genre-popover-top">
        <div>
          <h3>Browse by Genre</h3>
          <p>Click a genre to search manga.</p>
        </div>

        <button class="genre-close-btn" type="button" aria-label="Close genres">
          ×
        </button>
      </div>

      <div class="genre-grid">
        ${mangaGenres
          .map((genre) => {
            return `
              <button
                class="genre-chip"
                type="button"
                data-genre-id="${genre.id}"
                data-genre-name="${escapeHtml(genre.name)}"
              >
                ${escapeHtml(genre.name)}
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    navSearch.appendChild(genrePopover);

    genrePopover.querySelector(".genre-close-btn")?.addEventListener("click", () => {
      hideGenrePopover();
    });

    genrePopover.querySelectorAll(".genre-chip").forEach((button) => {
      button.addEventListener("click", () => {
        const genreId = button.dataset.genreId;
        const genreName = button.dataset.genreName;

        searchMangaByGenre(genreId, genreName);
        hideGenrePopover();
      });
    });
  }

  function showGenrePopover() {
    genrePopover?.classList.add("show-genre-popover");
  }

  function hideGenrePopover() {
    genrePopover?.classList.remove("show-genre-popover");
  }

  /* ================================
     FILTERS
  ================================ */

  filterButton?.addEventListener("click", () => {
    filterPanel?.classList.toggle("show-filters");
  });

  filterOptions.forEach((option) => {
    option.addEventListener("click", () => {
      filterOptions.forEach((item) => {
        item.classList.remove("active-filter");
      });

      option.classList.add("active-filter");

      const genreId = option.dataset.genreId;
      const filter = option.dataset.filter;

      if (filter === "all") {
        mangaSearchResultsOverlay?.classList.remove("show-search-results");
        return;
      }

      if (genreId) {
        searchMangaByGenre(genreId, option.textContent.trim());
      }
    });
  });

  /* ================================
     SCROLL BUTTONS
  ================================ */

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".scroll-btn[data-target]");

    if (!button) return;

    const row = document.getElementById(button.dataset.target);
    if (!row) return;

    row.scrollBy({
      left: button.classList.contains("left-scroll") ? -520 : 520,
      behavior: "smooth"
    });
  });

  /* ================================
     GLOBAL CLICKS
  ================================ */

  document.addEventListener("click", (event) => {
    const libraryButton = event.target.closest(".add-watchlist-btn");

    if (libraryButton) {
      event.preventDefault();
      event.stopPropagation();

      const card = libraryButton.closest(".manga-card");

      if (card) {
        openLibraryStatusMenu(libraryButton, getMangaFromCard(card));
      }

      return;
    }

    const retryRowButton = event.target.closest("[data-retry-row]");

    if (retryRowButton) {
      loadConfiguredRow(retryRowButton.dataset.retryRow);
      return;
    }

    const retrySearchButton = event.target.closest("[data-retry-search]");

    if (retrySearchButton) {
      loadMangaSearchResults(true);
      return;
    }

    const retryDetailsButton = event.target.closest("[data-retry-details]");

    if (retryDetailsButton && currentDetailsMalId) {
      openMangaDetails(currentDetailsMalId);
      return;
    }

    const retryCalendarButton = event.target.closest("[data-retry-calendar]");

    if (retryCalendarButton) {
      setupWeeklyCalendar();
      return;
    }

    const card = event.target.closest(".manga-card");

    if (!card) return;

    const malId = card.dataset.malId;

    if (malId) {
      openMangaDetails(malId);
    }
  });

  /* ================================
     FEATURED BUTTONS
  ================================ */

  featuredInfoButton?.addEventListener("click", () => {
    if (!featuredManga?.mal_id) return;
    openMangaDetails(featuredManga.mal_id);
  });

  watchFeaturedButton?.addEventListener("click", (event) => {
    event.preventDefault();

    if (!featuredManga) return;

    openLibraryStatusMenu(watchFeaturedButton, featuredManga);
  });

  /* ================================
     SEARCH RESULTS
  ================================ */

  function closeMangaSearchResults() {
    mangaSearchResultsOverlay?.classList.remove("show-search-results");
  }

  function updateMangaLoadMoreButton() {
    if (!mangaSearchLoadMoreButton) return;

    if (!hasMoreMangaSearchResults) {
      mangaSearchLoadMoreButton.style.display = "none";
      return;
    }

    mangaSearchLoadMoreButton.style.display = "inline-flex";
    mangaSearchLoadMoreButton.disabled = isLoadingMangaSearchResults;

    mangaSearchLoadMoreButton.textContent = isLoadingMangaSearchResults
      ? "Loading..."
      : "Load More Manga";
  }

  async function loadMangaSearchResults(reset = false) {
    if (isLoadingMangaSearchResults) return;

    isLoadingMangaSearchResults = true;
    updateMangaLoadMoreButton();

    try {
      let url = "";
      let mapper = null;
      let ranked = false;
      let singlePage = false;

      if (currentMangaSearchType === "genre") {
        url = `https://api.jikan.moe/v4/manga?genres=${currentGenreId}&order_by=popularity&sort=asc&sfw=true&page=${currentMangaSearchPage}&limit=20`;
      } else if (currentMangaSearchType === "category") {
        const config = categorySearchConfigs[currentMangaSearchQuery];

        if (!config) {
          throw new Error("Unknown category");
        }

        if (currentMangaSearchQuery === "suggestionsRow") {
          const mangaList = await getPersonalizedMangaSuggestions(20);

          if (reset) {
            mangaSearchResultsGrid.innerHTML = "";
          }

          if (!mangaList.length) {
            hasMoreMangaSearchResults = false;
            mangaSearchResultsGrid.innerHTML = `<p class="loading-text">No manga found.</p>`;
            return;
          }

          mangaSearchResultsGrid.insertAdjacentHTML(
            "beforeend",
            mangaList.map((manga) => createMangaCard(manga)).join("")
          );

          hasMoreMangaSearchResults = false;
          currentMangaSearchPage += 1;
          updateAllMangaLibraryButtons();
          return;
        }

        url = config.url(currentMangaSearchPage);
        mapper = config.mapper || null;
        ranked = Boolean(config.ranked);
        singlePage = Boolean(config.singlePage);
      } else {
        url = `https://api.jikan.moe/v4/manga?q=${encodeURIComponent(currentMangaSearchQuery)}&sfw=true&page=${currentMangaSearchPage}&limit=20`;
      }

      const result = await apiFetch(url);
      let mangaList = result.data || [];

      if (mapper) {
        mangaList = mapper(mangaList);
      }

      if (reset) {
        mangaSearchResultsGrid.innerHTML = "";
      }

      if (!mangaList.length) {
        hasMoreMangaSearchResults = false;

        if (reset) {
          mangaSearchResultsGrid.innerHTML = `<p class="loading-text">No manga found.</p>`;
        }

        return;
      }

      mangaSearchResultsGrid.insertAdjacentHTML(
        "beforeend",
        mangaList.map((manga, index) => createMangaCard(manga, ranked ? (currentMangaSearchPage - 1) * 20 + index : null)).join("")
      );

      hasMoreMangaSearchResults = singlePage ? false : Boolean(result.pagination?.has_next_page);
      currentMangaSearchPage += 1;
      updateAllMangaLibraryButtons();
    } catch (error) {
      console.error("Manga search failed:", error);

      if (reset) {
        mangaSearchResultsGrid.innerHTML = `
          <div class="retry-wrap">
            <span>Unable to load search results.</span>
            <button class="retry-btn" data-retry-search="true" type="button">
              Try Again
            </button>
          </div>
        `;
      }
    } finally {
      isLoadingMangaSearchResults = false;
      updateMangaLoadMoreButton();
    }
  }

  async function searchMangaByName() {
    const value = navbarSearchInput?.value.trim();

    if (!value) {
      navbarSearchInput?.focus();
      showGenrePopover();
      return;
    }

    currentMangaSearchType = "name";
    currentMangaSearchQuery = value;
    currentGenreId = null;
    currentMangaSearchPage = 1;
    hasMoreMangaSearchResults = true;

    mangaSearchResultsLabel.textContent = "MANGA SEARCH";
    mangaSearchResultsTitle.textContent = `Results for "${value}"`;

    mangaSearchResultsGrid.innerHTML = `<p class="loading-text">Searching manga...</p>`;
    mangaSearchResultsOverlay?.classList.add("show-search-results");

    await loadMangaSearchResults(true);
  }

  async function searchMangaByGenre(genreId, genreName) {
    currentMangaSearchType = "genre";
    currentGenreId = genreId;
    currentMangaSearchQuery = genreName;
    currentMangaSearchPage = 1;
    hasMoreMangaSearchResults = true;

    if (navbarSearchInput) {
      navbarSearchInput.value = genreName;
    }

    mangaSearchResultsLabel.textContent = "GENRE SEARCH";
    mangaSearchResultsTitle.textContent = `${genreName} Manga`;

    mangaSearchResultsGrid.innerHTML = `<p class="loading-text">Loading ${escapeHtml(genreName)} manga...</p>`;
    mangaSearchResultsOverlay?.classList.add("show-search-results");

    await loadMangaSearchResults(true);
  }


  async function searchMangaByCategory(categoryKey) {
    const config = categorySearchConfigs[categoryKey];

    if (!config) return;

    currentMangaSearchType = "category";
    currentMangaSearchQuery = categoryKey;
    currentGenreId = null;
    currentMangaSearchPage = 1;
    hasMoreMangaSearchResults = true;

    if (navbarSearchInput) {
      navbarSearchInput.value = config.label;
    }

    mangaSearchResultsLabel.textContent = "MANGA CATEGORY";
    mangaSearchResultsTitle.textContent = config.title;

    mangaSearchResultsGrid.innerHTML = `<p class="loading-text">Loading ${escapeHtml(config.label)}...</p>`;
    mangaSearchResultsOverlay?.classList.add("show-search-results");

    await loadMangaSearchResults(true);
  }

  mangaSearchLoadMoreButton?.addEventListener("click", () => {
    loadMangaSearchResults();
  });

  mangaSearchResultsCloseButton?.addEventListener("click", closeMangaSearchResults);

  mangaSearchResultsOverlay?.addEventListener("click", (event) => {
    if (event.target === mangaSearchResultsOverlay) {
      closeMangaSearchResults();
    }
  });

  /* ================================
     FEATURED MANGA
  ================================ */

  async function loadFeaturedManga() {
    const title = document.getElementById("featuredTitle");
    const description = document.getElementById("featuredDescription");
    const meta = document.getElementById("featuredMeta");
    const hero = document.querySelector(".hero-section");

    const previousButton = document.getElementById("featuredPrevButton");
    const nextButton = document.getElementById("featuredNextButton");
    const counter = document.getElementById("featuredCounter");

    let featuredList = [];
    let currentFeaturedIndex = 0;

    function showFeaturedManga(index) {
      if (!featuredList.length || !title || !description || !meta) return;

      currentFeaturedIndex = (index + featuredList.length) % featuredList.length;
      featuredManga = featuredList[currentFeaturedIndex];
      updateAllMangaLibraryButtons();

      title.textContent =
        featuredManga.title_english ||
        featuredManga.title ||
        "Featured Manga";

      const cleanDescription = cleanText(
        featuredManga.synopsis || "No description available."
      );

      description.textContent =
        cleanDescription.length > 170
          ? `${cleanDescription.slice(0, 170)}...`
          : cleanDescription;

      meta.innerHTML = `
        <span>${featuredManga.published?.from?.slice(0, 4) || "Unknown"}</span>
        <span>•</span>
        <span>${featuredManga.type || "Manga"}</span>
        <span>•</span>
        <span>⭐ ${featuredManga.score || "N/A"}</span>
      `;

      const image = getImage(featuredManga);

      if (image && hero) {
        hero.style.backgroundImage = `
          linear-gradient(
            90deg,
            rgba(7, 12, 28, 0.96) 0%,
            rgba(7, 12, 28, 0.6) 50%,
            rgba(7, 12, 28, 0.2) 100%
          ),
          url("${image}")
        `;
      }

      if (counter) {
        counter.textContent = `${String(currentFeaturedIndex + 1).padStart(2, "0")} / ${String(featuredList.length).padStart(2, "0")}`;
      }
    }

    try {
      featuredList = await getMangaList(
        "https://api.jikan.moe/v4/top/manga?sfw=true&limit=10"
      );

      if (!featuredList.length) {
        throw new Error("No featured manga found");
      }

      function restartFeaturedAutoScroll() {
        if (featuredAutoTimer) {
          clearInterval(featuredAutoTimer);
        }

        featuredAutoTimer = setInterval(() => {
          showFeaturedManga(currentFeaturedIndex + 1);
        }, 5000);
      }

      showFeaturedManga(0);
      restartFeaturedAutoScroll();

      previousButton?.addEventListener("click", () => {
        showFeaturedManga(currentFeaturedIndex - 1);
        restartFeaturedAutoScroll();
      });

      nextButton?.addEventListener("click", () => {
        showFeaturedManga(currentFeaturedIndex + 1);
        restartFeaturedAutoScroll();
      });

      hero?.addEventListener("mouseenter", () => {
        if (featuredAutoTimer) clearInterval(featuredAutoTimer);
      });

      hero?.addEventListener("mouseleave", restartFeaturedAutoScroll);
    } catch (error) {
      console.error("Featured manga failed:", error);

      if (title) title.textContent = "Featured Manga";
      if (description) description.textContent = "Unable to load.";
      if (meta) {
        meta.innerHTML = `
          <button class="retry-btn" type="button" onclick="location.reload()">
            Try Again
          </button>
        `;
      }
      if (counter) counter.textContent = "00 / 00";
    }
  }

  /* ================================
     MANGA ROWS
  ================================ */

  async function loadConfiguredRow(rowId) {
    if (rowId === "suggestionsRow") {
      await loadPersonalizedSuggestionsRow();
      return;
    }

    const config = rowConfigs[rowId];

    if (!config) return;

    await loadMangaRow(rowId, config.url, config.ranked, config.mapper);
  }

  async function loadMangaRow(rowId, url, ranked = false, mapper = null) {
    const row = document.getElementById(rowId);

    if (!row) return;

    row.innerHTML = `<p class="loading-text">Loading...</p>`;

    try {
      const result = await apiFetch(url);
      let mangaList = result.data || [];

      if (mapper) {
        mangaList = mapper(mangaList);
      }

      if (!mangaList.length) {
        row.innerHTML = `<p class="loading-text">No manga found for this section.</p>`;
        return;
      }

      row.innerHTML = mangaList
        .slice(0, 20)
        .map((manga, index) => {
          return createMangaCard(manga, ranked ? index : null);
        })
        .join("");

      updateAllMangaLibraryButtons();
    } catch (error) {
      console.error(`${rowId} failed:`, error);

      row.innerHTML = `
        <div class="retry-wrap">
          <span>Unable to load.</span>
          <button class="retry-btn" data-retry-row="${rowId}" type="button">
            Try Again
          </button>
        </div>
      `;
    }
  }

  function mapSuggestions(recommendations) {
    const seen = new Set();
    const list = [];

    recommendations.forEach((item) => {
      const entries = item.entry || [];

      entries.forEach((entry) => {
        if (!entry?.mal_id || seen.has(entry.mal_id)) return;

        seen.add(entry.mal_id);

        list.push({
          mal_id: entry.mal_id,
          title: entry.title,
          images: entry.images,
          type: "Recommendation",
          score: "N/A",
          synopsis: "Community suggested manga."
        });
      });
    });

    return list;
  }


  async function getPreferredSuggestionGenres() {
    const savedManga = flattenMangaLibrary();
    const genreScore = new Map();

    if (!realmMangaLoggedIn || !savedManga.length) {
      return [];
    }

    for (const manga of savedManga.slice(0, 8)) {
      const malId = manga?.mal_id || manga?.malId || manga?.id;
      if (!malId) continue;

      try {
        const details = await apiFetch(`https://api.jikan.moe/v4/manga/${encodeURIComponent(malId)}/full`);
        const info = details.data || {};
        const tags = [
          ...(info.genres || []),
          ...(info.themes || []),
          ...(info.demographics || [])
        ];

        tags.forEach((tag) => {
          if (!tag?.mal_id) return;

          const key = String(tag.mal_id);
          const existing = genreScore.get(key) || { id: tag.mal_id, name: tag.name || "Genre", count: 0 };
          existing.count += 1;
          genreScore.set(key, existing);
        });
      } catch (error) {
        console.warn("Could not inspect saved manga genres:", malId, error);
      }
    }

    return Array.from(genreScore.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
  }

  async function getPersonalizedMangaSuggestions(limit = 14) {
    const savedManga = flattenMangaLibrary();
    const savedIds = new Set(savedManga.map((item) => String(item?.mal_id || item?.malId || item?.id || "")));
    const preferredGenres = await getPreferredSuggestionGenres();
    const seen = new Set(savedIds);
    const suggestions = [];

    for (const genre of preferredGenres) {
      if (!genre?.id) continue;

      try {
        const result = await apiFetch(
          `https://api.jikan.moe/v4/manga?genres=${encodeURIComponent(genre.id)}&order_by=popularity&sort=asc&sfw=true&limit=${limit}`
        );

        (result.data || []).forEach((manga) => {
          const malId = String(manga?.mal_id || "");
          if (!malId || seen.has(malId)) return;

          seen.add(malId);
          suggestions.push({
            ...manga,
            type: manga.type || genre.name || "Suggestion",
            synopsis: manga.synopsis || `Suggested from your ${genre.name} library taste.`
          });
        });
      } catch (error) {
        console.warn("Personalized suggestion genre failed:", genre, error);
      }

      if (suggestions.length >= limit) break;
    }

    if (suggestions.length) {
      return suggestions.slice(0, limit);
    }

    try {
      const fallback = await apiFetch("https://api.jikan.moe/v4/recommendations/manga");
      return mapSuggestions(fallback.data || []).slice(0, limit);
    } catch {
      const fallback = await apiFetch("https://api.jikan.moe/v4/top/manga?filter=bypopularity&sfw=true&limit=14");
      return fallback.data || [];
    }
  }

  async function loadPersonalizedSuggestionsRow() {
    const row = document.getElementById("suggestionsRow");
    if (!row) return;

    row.innerHTML = `<p class="loading-text">Loading personalized suggestions...</p>`;

    try {
      const mangaList = await getPersonalizedMangaSuggestions(14);

      if (!mangaList.length) {
        row.innerHTML = `<p class="loading-text">No suggestions yet. Add manga to your library first.</p>`;
        return;
      }

      row.innerHTML = mangaList.map((manga) => createMangaCard(manga)).join("");
      updateAllMangaLibraryButtons();
    } catch (error) {
      console.error("Suggestions failed:", error);
      row.innerHTML = `
        <div class="retry-wrap">
          <span>Unable to load suggestions.</span>
          <button class="retry-btn" data-retry-row="suggestionsRow" type="button">
            Try Again
          </button>
        </div>
      `;
    }
  }

  function createShowMoreGenreRow(genre, index) {
    const rowId = `showMoreGenreRow${index}`;

    return `
      <section class="manga-row-section show-more-genre-section" data-show-more-genre-id="${genre.id}">
        <div class="row-heading">
          <button class="row-title-button" type="button" data-show-more-genre-search="${genre.id}" data-show-more-genre-name="${escapeHtml(genre.name)}">
            <h2>${escapeHtml(genre.name)} Manga</h2>
            <p>${escapeHtml(genre.subtitle || `More ${genre.name} manga`)}</p>
          </button>

          <div class="row-controls">
            <button class="scroll-btn left-scroll" data-target="${rowId}" type="button">‹</button>
            <button class="scroll-btn right-scroll" data-target="${rowId}" type="button">›</button>
          </div>
        </div>

        <div class="manga-row" id="${rowId}">
          <p class="loading-text">Loading ${escapeHtml(genre.name)} manga...</p>
        </div>
      </section>
    `;
  }

  async function loadShowMoreGenreRow(genre, index) {
    const row = document.getElementById(`showMoreGenreRow${index}`);
    if (!row) return;

    try {
      const result = await apiFetch(
        `https://api.jikan.moe/v4/manga?genres=${encodeURIComponent(genre.id)}&order_by=popularity&sort=asc&sfw=true&limit=14`
      );

      const mangaList = result.data || [];

      row.innerHTML = mangaList.length
        ? mangaList.map((manga) => createMangaCard(manga)).join("")
        : `<p class="loading-text">No ${escapeHtml(genre.name)} manga found.</p>`;

      updateAllMangaLibraryButtons();
    } catch (error) {
      console.error(`${genre.name} row failed:`, error);
      row.innerHTML = `
        <div class="retry-wrap">
          <span>Unable to load ${escapeHtml(genre.name)} manga.</span>
          <button class="retry-btn" data-show-more-retry="${index}" type="button">
            Try Again
          </button>
        </div>
      `;
    }
  }

  function addNextShowMoreGenreRows() {
    if (!showMoreGenreRowsContainer || !showMoreGenreRowsButton) return;

    const nextGenres = SHOW_MORE_GENRE_ROWS.slice(shownShowMoreGenreCount, shownShowMoreGenreCount + 3);

    if (!nextGenres.length) {
      showMoreGenreRowsButton.disabled = true;
      showMoreGenreRowsButton.textContent = "All Genres Added";
      return;
    }

    nextGenres.forEach((genre, offset) => {
      const index = shownShowMoreGenreCount + offset;
      showMoreGenreRowsContainer.insertAdjacentHTML("beforeend", createShowMoreGenreRow(genre, index));
      loadShowMoreGenreRow(genre, index);
    });

    shownShowMoreGenreCount += nextGenres.length;

    if (showMoreGenreWrap && showMoreGenreRowsContainer.parentNode) {
      showMoreGenreRowsContainer.after(showMoreGenreWrap);
    }

    if (shownShowMoreGenreCount >= SHOW_MORE_GENRE_ROWS.length) {
      showMoreGenreRowsButton.disabled = true;
      showMoreGenreRowsButton.textContent = "All Genres Added";
    }
  }

  function setupShowMoreGenreRows() {
    showMoreGenreRowsButton?.addEventListener("click", addNextShowMoreGenreRows);

    document.addEventListener("click", (event) => {
      const searchButton = event.target.closest("[data-show-more-genre-search]");
      if (searchButton) {
        searchMangaByGenre(searchButton.dataset.showMoreGenreSearch, searchButton.dataset.showMoreGenreName || searchButton.textContent.trim());
        return;
      }

      const retryButton = event.target.closest("[data-show-more-retry]");
      if (retryButton) {
        const index = Number(retryButton.dataset.showMoreRetry);
        const genre = SHOW_MORE_GENRE_ROWS[index];
        if (genre) loadShowMoreGenreRow(genre, index);
      }
    });
  }

  function loadMainContent() {
    loadFeaturedManga();
    loadConfiguredRow("trendingRow");
    loadConfiguredRow("suggestionsRow");
    loadConfiguredRow("topRatedRow");
    loadConfiguredRow("newReleaseRow");
  }

  function setupLazyRows() {
    const lazySections = document.querySelectorAll(".lazy-row-section");

    if (!("IntersectionObserver" in window)) {
      lazySections.forEach((section) => {
        loadConfiguredRow(section.dataset.rowId);
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const section = entry.target;
          const rowId = section.dataset.rowId;

          if (rowId) {
            loadConfiguredRow(rowId);
          }

          activeObserver.unobserve(section);
        });
      },
      {
        rootMargin: "350px 0px"
      }
    );

    lazySections.forEach((section) => {
      observer.observe(section);
    });
  }

  /* ================================
     DETAILS MODAL
  ================================ */

  async function openMangaDetails(malId) {
    currentDetailsMalId = malId;
    currentDetailsManga = null;

    mangaDetailsModal?.classList.add("show-details-modal");

    if (detailsLoader) {
      detailsLoader.style.display = "block";
      detailsLoader.textContent = "Loading manga details...";
    }

    if (detailsContent) {
      detailsContent.innerHTML = "";
    }

    try {
      const detailsResult = await apiFetch(
        `https://api.jikan.moe/v4/manga/${malId}/full`
      );

      const manga = detailsResult.data;

      if (!manga) {
        throw new Error("No manga details found.");
      }

      currentDetailsManga = manga;
      loadedDetailsTabs.clear();

      renderMangaDetails(manga);
    } catch (error) {
      console.error("Details failed:", error);

      if (detailsLoader) {
        detailsLoader.innerHTML = `
          <div class="retry-wrap">
            <span>Unable to load.</span>
            <button class="retry-btn" data-retry-details="true" type="button">
              Try Again
            </button>
          </div>
        `;
      }
    }
  }

  function closeMangaDetails() {
    mangaDetailsModal?.classList.remove("show-details-modal");
  }

  detailsCloseButton?.addEventListener("click", closeMangaDetails);

  mangaDetailsModal?.addEventListener("click", (event) => {
    if (event.target === mangaDetailsModal) {
      closeMangaDetails();
    }
  });

  function renderMangaDetails(manga) {
    if (!detailsContent || !detailsLoader) return;

    detailsLoader.style.display = "none";

    const image = getImage(manga);
    const title = manga.title || "Manga Title";
    const englishTitle = manga.title_english || "";
    const japaneseTitle = manga.title_japanese || "";
    const synopsis = cleanText(manga.synopsis || "No synopsis available.");

    const genres = [
      ...(manga.genres || []),
      ...(manga.themes || []),
      ...(manga.demographics || [])
    ];

    const authors = manga.authors || [];
    const serializations = (manga.serializations || []).map((item) => item.name).join(", ") || "N/A";
    const published = manga.published?.string || "N/A";

    const savedStatus = getSavedMangaStatus(manga.mal_id);
    const savedReview = getUserReview(manga.mal_id);

    detailsContent.innerHTML = `
      <section
        class="details-hero"
        style="--details-bg: url('${image}')"
      >
        <img class="details-poster" src="${image}" alt="${escapeHtml(title)}" />

        <div class="details-main">
          <span class="details-kicker">MANGA DETAILS</span>

          <h2 class="details-title" id="detailsTitle">
            ${escapeHtml(title)}
          </h2>

          <p class="details-subtitle">
            ${escapeHtml(englishTitle || japaneseTitle || "No alternate title available")}
          </p>

          <div class="details-stats">
            <div class="details-stat">
              <span>Score</span>
              <strong>${manga.score || "N/A"}</strong>
            </div>

            <div class="details-stat">
              <span>Rank</span>
              <strong>#${manga.rank || "N/A"}</strong>
            </div>

            <div class="details-stat">
              <span>Popularity</span>
              <strong>#${manga.popularity || "N/A"}</strong>
            </div>

            <div class="details-stat">
              <span>Members</span>
              <strong>${formatNumber(manga.members)}</strong>
            </div>
          </div>

          <div class="details-action-row status-action-row">
            <button
              class="details-status-btn ${savedStatus === "planningToRead" ? "active-status" : ""}"
              data-manga-status="planningToRead"
              type="button"
            >
              Planning to Read
            </button>

            <button
              class="details-status-btn ${savedStatus === "reading" ? "active-status" : ""}"
              data-manga-status="reading"
              type="button"
            >
              Reading
            </button>

            <button
              class="details-status-btn ${savedStatus === "read" ? "active-status" : ""}"
              data-manga-status="read"
              type="button"
            >
              Read
            </button>

            <span class="status-save-note" id="mangaStatusSaveNote"></span>
          </div>
        </div>
      </section>

      <div class="details-tabs">
        <button class="details-tab active-details-tab" data-details-tab="overview" type="button">
          Overview
        </button>

        <button class="details-tab" data-details-tab="authors" type="button">
          Authors
        </button>

        <button class="details-tab" data-details-tab="characters" type="button">
          Characters
        </button>

        <button class="details-tab" data-details-tab="reviews" type="button">
          Reviews
        </button>

        <button class="details-tab" data-details-tab="myreview" type="button">
          My Rating
        </button>
      </div>

      <section class="details-panel active-details-panel" id="overviewDetailsPanel">
        <div class="details-grid">
          <div class="details-glass-card">
            <h3>Synopsis</h3>
            <p>${escapeHtml(synopsis)}</p>
          </div>

          <div class="details-glass-card">
            <h3>Information</h3>

            <div class="info-list">
              ${createInfoRow("Type", manga.type)}
              ${createInfoRow("Chapters", manga.chapters)}
              ${createInfoRow("Volumes", manga.volumes)}
              ${createInfoRow("Status", manga.status)}
              ${createInfoRow("Published", published)}
              ${createInfoRow("Serializations", serializations)}
              ${createInfoRow("Favorites", formatNumber(manga.favorites))}
            </div>
          </div>
        </div>

        <div class="details-glass-card" style="margin-top: 18px;">
          <h3>Genres</h3>

          <div class="tag-list">
            ${
              genres.length
                ? genres.map((genre) => {
                    return `
                      <button
                        class="tag tag-button detail-genre-chip"
                        type="button"
                        data-detail-genre-id="${escapeHtml(genre.mal_id || genre.id || "")}"
                        data-detail-genre-name="${escapeHtml(genre.name || "")}"
                      >
                        ${escapeHtml(genre.name)}
                      </button>
                    `;
                  }).join("")
                : `<span class="empty-details">No genre data available.</span>`
            }
          </div>
        </div>

        <div class="details-glass-card" style="margin-top: 18px;">
          <h3>Official Platforms</h3>

          <div class="tag-list">
            ${createOfficialLinks(manga)}
          </div>
        </div>
      </section>

      <section class="details-panel" id="authorsDetailsPanel">
        <div class="details-glass-card">
          <h3>Authors</h3>

          <div class="author-grid">
            ${createAuthorsHtml(authors)}
          </div>
        </div>
      </section>

      <section class="details-panel" id="charactersDetailsPanel">
        <div class="details-glass-card">
          <h3>Characters</h3>

          <div class="character-grid" id="charactersGrid">
            <p class="empty-details">Click this tab to load characters.</p>
          </div>
        </div>
      </section>

      <section class="details-panel" id="reviewsDetailsPanel">
        <div class="details-glass-card">
          <h3>User Reviews</h3>

          <div class="review-grid" id="reviewsGrid">
            <p class="empty-details">Click this tab to load reviews.</p>
          </div>
        </div>
      </section>

      <section class="details-panel" id="myreviewDetailsPanel">
        <div class="details-glass-card">
          <h3>Your Review</h3>

          <div class="user-action-panel review-only-action-panel">
            <div class="user-field review-save-area">
              <label for="mangaUserRating">Your Rating</label>

              <input type="hidden" id="mangaUserRating" value="${escapeHtml(savedReview.rating || "")}" />

              <div
                class="manga-star-rating"
                id="mangaStarRating"
                role="slider"
                aria-label="Your manga rating"
                aria-valuemin="0"
                aria-valuemax="10"
                aria-valuenow="${escapeHtml(savedReview.rating || "0")}"
              >
                ${Array.from({ length: 10 }, (_, index) => {
                  const rating = index + 1;
                  const isFilled = Number(savedReview.rating || 0) >= rating;
                  return `
                    <button
                      class="star-rating-button ${isFilled ? "filled-star" : ""}"
                      type="button"
                      data-star-value="${rating}"
                      aria-label="${rating}/10"
                    >
                      ★
                    </button>
                  `;
                }).join("")}
              </div>

              <span class="star-rating-value" id="mangaStarRatingValue">
                ${savedReview.rating ? `${escapeHtml(savedReview.rating)}/10` : "Drag or click stars"}
              </span>

              <button class="user-save-btn" id="saveMangaReviewButton" type="button">
                Save Review
              </button>

              <span class="user-save-note" id="mangaReviewSaveNote"></span>
            </div>

            <div class="user-field review-text-field">
              <label for="mangaUserReview">Your Review</label>

              <div class="review-textarea-shell">
                <textarea
                  class="details-textarea"
                  id="mangaUserReview"
                  placeholder="Write your thoughts..."
                >${escapeHtml(savedReview.review || savedReview.text || "")}</textarea>

                <button class="review-emoji-toggle" id="mangaReviewEmojiButton" type="button" aria-label="Add emoji">
                  ☺
                </button>
              </div>

              <div class="manga-review-emoji-panel" id="mangaReviewEmojiPanel" aria-hidden="true">
                <div class="review-emoji-panel-top">
                  <strong>Emojis</strong>
                  <span>Tap to add to review</span>
                </div>

                <div class="review-emoji-grid">
                  ${REVIEW_EMOJIS.map((emoji) => {
                    return `
                      <button class="review-emoji-item" type="button" data-review-emoji="${escapeHtml(emoji)}">
                        ${escapeHtml(emoji)}
                      </button>
                    `;
                  }).join("")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    setupDetailsTabs();
    setupDetailsButtons(manga);
  }

  function createInfoRow(label, value) {
    return `
      <div class="info-row">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value || "N/A")}</strong>
      </div>
    `;
  }

  function createOfficialLinks(manga) {
    const links = manga.external || [];
    const seen = new Set();

    const cleanLinks = links.filter((link) => {
      const key = `${link.name || ""}:${link.url || ""}`.toLowerCase();
      if (!link.url || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    if (!cleanLinks.length) {
      return `<span class="empty-details">No official platforms available.</span>`;
    }

    return cleanLinks
      .slice(0, 14)
      .map((link) => {
        return `
          <a
            class="tag official-platform-link"
            href="${escapeHtml(link.url)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${escapeHtml(link.name || "Official Link")}
          </a>
        `;
      })
      .join("");
  }

  function createWikipediaSearchUrl(query) {
    return `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(cleanText(query))}`;
  }

  function createWikipediaArticleUrl(title) {
    const cleanTitle = cleanText(title)
      .replace(/\s+/g, "_")
      .replace(/%/g, "");

    return `https://en.wikipedia.org/wiki/${encodeURIComponent(cleanTitle).replace(/%2F/g, "_")}`;
  }

  function createAuthorWikipediaArticleUrl(authorName) {
    const cleanName = cleanText(authorName);

    if (cleanName.includes(",")) {
      const parts = cleanName.split(",").map((part) => part.trim()).filter(Boolean);

      if (parts.length >= 2) {
        return createWikipediaArticleUrl(`${parts[1]} ${parts[0]}`);
      }
    }

    return createWikipediaArticleUrl(cleanName);
  }

  function createCharacterWikipediaArticleUrl(characterName, mangaTitle) {
    const cleanCharacter = cleanText(characterName);
    const cleanManga = cleanText(mangaTitle);

    if (!cleanCharacter) {
      return createWikipediaSearchUrl(cleanManga || "manga character");
    }

    if (!cleanManga) {
      return createWikipediaArticleUrl(cleanCharacter);
    }

    return createWikipediaArticleUrl(`${cleanCharacter} (${cleanManga})`);
  }

  function createFallbackInitials(name = "?") {
    return cleanText(name)
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "?";
  }

  function createAuthorsHtml(authors) {
    if (!authors.length) {
      return `<p class="empty-details">No author data available.</p>`;
    }

    return authors
      .slice(0, 10)
      .map((author) => {
        const name = author.name || "Unknown Author";
        const image = getImage(author);
        const url = createAuthorWikipediaArticleUrl(name);

        return `
          <article class="author-card clickable-person-card">
            <a class="person-card-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">
              ${
                image
                  ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" />`
                  : `<span class="person-fallback-avatar">${escapeHtml(createFallbackInitials(name))}</span>`
              }

              <div>
                <strong>${escapeHtml(name)}</strong>
                <span>${escapeHtml(author.type || "Author")}</span>
              </div>
            </a>
          </article>
        `;
      })
      .join("");
  }

  function setupDetailsTabs() {
    const tabs = detailsContent.querySelectorAll(".details-tab");
    const panels = detailsContent.querySelectorAll(".details-panel");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.detailsTab;

        tabs.forEach((item) => {
          item.classList.remove("active-details-tab");
        });

        panels.forEach((panel) => {
          panel.classList.remove("active-details-panel");
        });

        tab.classList.add("active-details-tab");

        detailsContent
          .querySelector(`#${target}DetailsPanel`)
          ?.classList.add("active-details-panel");

        loadDetailsTab(target);
      });
    });
  }

  function setupDetailsButtons(manga) {
    const statusButtons = detailsContent.querySelectorAll("[data-manga-status]");
    const statusNote = document.getElementById("mangaStatusSaveNote");
    const saveMangaReviewButton = document.getElementById("saveMangaReviewButton");

    statusButtons.forEach((button) => {
      button.addEventListener("click", async () => {
        const status = button.dataset.mangaStatus;

        if (!status) return;

        if (!realmMangaLoggedIn) {
          showLoginRequiredModal();
          return;
        }

        button.disabled = true;

        if (statusNote) {
          statusNote.textContent = "Saving...";
        }

        try {
          await saveMangaToLibrary(manga, status);

          statusButtons.forEach((item) => {
            item.classList.remove("active-status");
          });

          button.classList.add("active-status");
          updateAllMangaLibraryButtons();
          renderMyMangaLibraryRow();
          renderMyMangaLibraryModal();

          if (statusNote) {
            statusNote.textContent = "Saved to library.";
          }
        } catch (error) {
          console.error("Details manga status save failed:", error);

          if (statusNote) {
            statusNote.textContent = "Could not save.";
          }
        } finally {
          button.disabled = false;
        }
      });
    });

    setupStarRatingControl();
    setupReviewEmojiPicker();
    setupDetailGenreButtons();

    saveMangaReviewButton?.addEventListener("click", async () => {
      const rating = document.getElementById("mangaUserRating")?.value || "";
      const review = document.getElementById("mangaUserReview")?.value.trim() || "";
      const note = document.getElementById("mangaReviewSaveNote");

      if (!realmMangaLoggedIn) {
        showLoginRequiredModal();
        return;
      }

      saveMangaReviewButton.disabled = true;

      if (note) {
        note.textContent = "Saving review...";
      }

      try {
        const result = await saveUserReview(manga.mal_id, {
          title: manga.title || "Untitled Manga",
          rating,
          review
        });

        if (note) {
          note.textContent = result.deleted ? "Review removed." : "Review saved to profile.";
        }
      } catch (error) {
        console.error("Review save failed:", error);

        if (note) {
          note.textContent = "Could not save review.";
        }
      } finally {
        saveMangaReviewButton.disabled = false;
      }
    });
  }

  function setupDetailGenreButtons() {
    detailsContent.querySelectorAll(".detail-genre-chip").forEach((button) => {
      button.addEventListener("click", () => {
        const genreId = button.dataset.detailGenreId;
        const genreName = button.dataset.detailGenreName || button.textContent.trim();

        closeMangaDetails();

        if (genreId) {
          searchMangaByGenre(genreId, genreName);
        } else {
          if (navbarSearchInput) navbarSearchInput.value = genreName;
          searchMangaByName();
        }
      });
    });
  }

  function setupStarRatingControl() {
    const starWrap = document.getElementById("mangaStarRating");
    const ratingInput = document.getElementById("mangaUserRating");
    const ratingValue = document.getElementById("mangaStarRatingValue");

    if (!starWrap || !ratingInput) return;

    let isDragging = false;

    function setRating(value) {
      const cleanValue = Math.max(0, Math.min(10, Number(value) || 0));
      ratingInput.value = cleanValue ? String(cleanValue) : "";
      starWrap.setAttribute("aria-valuenow", String(cleanValue));

      starWrap.querySelectorAll(".star-rating-button").forEach((button) => {
        const starValue = Number(button.dataset.starValue || 0);
        button.classList.toggle("filled-star", starValue <= cleanValue);
      });

      if (ratingValue) {
        ratingValue.textContent = cleanValue ? `${cleanValue}/10` : "Drag or click stars";
      }
    }

    function valueFromPointer(event) {
      const rect = starWrap.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
      return Math.max(1, Math.ceil((x / rect.width) * 10));
    }

    starWrap.querySelectorAll(".star-rating-button").forEach((button) => {
      button.addEventListener("click", () => {
        setRating(button.dataset.starValue);
      });
    });

    starWrap.addEventListener("pointerdown", (event) => {
      isDragging = true;
      starWrap.setPointerCapture?.(event.pointerId);
      setRating(valueFromPointer(event));
    });

    starWrap.addEventListener("pointermove", (event) => {
      if (!isDragging) return;
      setRating(valueFromPointer(event));
    });

    starWrap.addEventListener("pointerup", (event) => {
      isDragging = false;
      starWrap.releasePointerCapture?.(event.pointerId);
    });
  }

  function setupReviewEmojiPicker() {
    const emojiButton = document.getElementById("mangaReviewEmojiButton");
    const emojiPanel = document.getElementById("mangaReviewEmojiPanel");
    const reviewInput = document.getElementById("mangaUserReview");

    if (!emojiButton || !emojiPanel || !reviewInput) return;

    function closeEmojiPanel() {
      emojiPanel.classList.remove("show-review-emoji-panel");
      emojiPanel.setAttribute("aria-hidden", "true");
    }

    function toggleEmojiPanel() {
      const isOpen = emojiPanel.classList.contains("show-review-emoji-panel");
      emojiPanel.classList.toggle("show-review-emoji-panel", !isOpen);
      emojiPanel.setAttribute("aria-hidden", isOpen ? "true" : "false");
    }

    emojiButton.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleEmojiPanel();
    });

    emojiPanel.querySelectorAll("[data-review-emoji]").forEach((button) => {
      button.addEventListener("click", () => {
        const emoji = button.dataset.reviewEmoji || "";
        const start = reviewInput.selectionStart || reviewInput.value.length;
        const end = reviewInput.selectionEnd || reviewInput.value.length;
        const before = reviewInput.value.slice(0, start);
        const after = reviewInput.value.slice(end);

        reviewInput.value = `${before}${emoji}${after}`;
        reviewInput.focus();
        reviewInput.selectionStart = reviewInput.selectionEnd = start + emoji.length;
      });
    });

    setTimeout(() => {
      document.addEventListener("click", (event) => {
        if (!emojiPanel.contains(event.target) && !emojiButton.contains(event.target)) {
          closeEmojiPanel();
        }
      });
    }, 0);
  }

  async function loadDetailsTab(tabName) {
    if (!currentDetailsMalId) return;

    const cacheKey = `${currentDetailsMalId}:${tabName}`;

    if (loadedDetailsTabs.has(cacheKey)) return;

    if (tabName === "characters") {
      await loadCharactersTab(cacheKey);
    }

    if (tabName === "reviews") {
      await loadReviewsTab(cacheKey);
    }
  }

  async function loadCharactersTab(cacheKey) {
    const charactersGrid = document.getElementById("charactersGrid");

    if (!charactersGrid) return;

    charactersGrid.innerHTML = `<p class="empty-details">Loading characters...</p>`;

    try {
      const result = await apiFetch(
        `https://api.jikan.moe/v4/manga/${currentDetailsMalId}/characters`
      );

      const characters = result.data || [];

      charactersGrid.innerHTML = createCharactersHtml(characters);
      loadedDetailsTabs.set(cacheKey, true);
    } catch {
      charactersGrid.innerHTML = `<p class="empty-details">Unable to load.</p>`;
    }
  }

  async function loadReviewsTab(cacheKey) {
    const reviewsGrid = document.getElementById("reviewsGrid");

    if (!reviewsGrid) return;

    reviewsGrid.innerHTML = `<p class="empty-details">Loading reviews...</p>`;

    try {
      const result = await apiFetch(
        `https://api.jikan.moe/v4/manga/${currentDetailsMalId}/reviews?preliminary=true`
      );

      const reviews = result.data || [];

      reviewsGrid.innerHTML = createReviewsHtml(reviews);
      setupReviewToggles();
      loadedDetailsTabs.set(cacheKey, true);
    } catch {
      reviewsGrid.innerHTML = `<p class="empty-details">Unable to load.</p>`;
    }
  }

  function createCharactersHtml(characters) {
    if (!characters.length) {
      return `<p class="empty-details">No character data available.</p>`;
    }

    const mangaTitle = currentDetailsManga?.title || currentDetailsManga?.title_english || "";

    return characters
      .slice(0, 12)
      .map((item) => {
        const characterImage = getImage(item.character);
        const characterName = item.character?.name || "Unknown Character";
        const wikipediaUrl = createCharacterWikipediaArticleUrl(characterName, mangaTitle);

        return `
          <article class="character-card clickable-person-card">
            <a class="person-card-link" href="${escapeHtml(wikipediaUrl)}" target="_blank" rel="noopener noreferrer">
              ${
                characterImage
                  ? `<img src="${escapeHtml(characterImage)}" alt="${escapeHtml(characterName)}" />`
                  : `<span class="person-fallback-avatar">${escapeHtml(createFallbackInitials(characterName))}</span>`
              }

              <div>
                <strong>${escapeHtml(characterName)}</strong>
                <span>${escapeHtml(item.role || "Character")}</span>
              </div>
            </a>
          </article>
        `;
      })
      .join("");
  }

  function createReviewsHtml(reviews) {
    if (!reviews.length) {
      return `<p class="empty-details">No reviews available.</p>`;
    }

    return reviews
      .slice(0, 6)
      .map((review) => {
        const username = review.user?.username || "User";
        const score = review.score || "N/A";
        const text = cleanText(review.review || "No review text available.");

        return `
          <article class="review-card">
            <strong>${escapeHtml(username)}</strong>
            <span>Score: ${escapeHtml(score)}</span>
            <p>${escapeHtml(text)}</p>
            <button class="review-toggle" type="button">Read more</button>
          </article>
        `;
      })
      .join("");
  }

  function setupReviewToggles() {
    detailsContent.querySelectorAll(".review-toggle").forEach((button) => {
      button.addEventListener("click", () => {
        const card = button.closest(".review-card");

        card?.classList.toggle("expanded-review");

        button.textContent = card?.classList.contains("expanded-review")
          ? "Show less"
          : "Read more";
      });
    });
  }

  /* ================================
     WEEKLY MANGA CALENDAR
  ================================ */

  const dayData = [
    { key: "monday", short: "MON", label: "Monday" },
    { key: "tuesday", short: "TUE", label: "Tuesday" },
    { key: "wednesday", short: "WED", label: "Wednesday" },
    { key: "thursday", short: "THU", label: "Thursday" },
    { key: "friday", short: "FRI", label: "Friday" },
    { key: "saturday", short: "SAT", label: "Saturday" },
    { key: "sunday", short: "SUN", label: "Sunday" }
  ];

  let weeklyMangaList = [];
  let calendarStarted = false;
  let calendarTimezoneSetupDone = false;

  function setupLazyCalendar() {
    const calendarSection = document.querySelector(".lazy-calendar-section");

    if (!calendarSection) return;

    if (!("IntersectionObserver" in window)) {
      setupWeeklyCalendar();
      return;
    }

    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || calendarStarted) return;

          calendarStarted = true;
          setupWeeklyCalendar();
          activeObserver.unobserve(entry.target);
        });
      },
      {
        rootMargin: "350px 0px"
      }
    );

    observer.observe(calendarSection);
  }

  function setupWeeklyCalendar() {
    if (!calendarDays || !calendarList) return;

    const todayIndex = new Date().getDay();
    const mondayBasedIndex = todayIndex === 0 ? 6 : todayIndex - 1;

    calendarDays.innerHTML = dayData
      .map((day, index) => {
        return `
          <button
            class="calendar-day ${index === mondayBasedIndex ? "active-calendar-day" : ""}"
            data-day-index="${index}"
            type="button"
          >
            <span>${day.label}</span>
            <strong>${day.short}</strong>
          </button>
        `;
      })
      .join("");

    calendarDays.querySelectorAll(".calendar-day").forEach((button) => {
      button.addEventListener("click", () => {
        calendarDays.querySelectorAll(".calendar-day").forEach((item) => {
          item.classList.remove("active-calendar-day");
        });

        button.classList.add("active-calendar-day");
        loadMangaScheduleDay(Number(button.dataset.dayIndex));
      });
    });

    setupCalendarTimezonePicker();
    updateScheduleClock();
    setInterval(updateScheduleClock, 1000);

    loadWeeklyMangaData(mondayBasedIndex);
  }

  function getCalendarTimezoneConfig() {
    return MANGA_TIMEZONE_OPTIONS[selectedCalendarTimezone] || MANGA_TIMEZONE_OPTIONS.local;
  }

  function setupCalendarTimezonePicker() {
    if (calendarTimezoneSetupDone) return;
    calendarTimezoneSetupDone = true;

    function updateTimezoneUI() {
      const config = getCalendarTimezoneConfig();

      if (calendarTimezoneLabel) {
        calendarTimezoneLabel.textContent = config.label;
      }

      calendarTimezoneMenu?.querySelectorAll("[data-timezone-value]").forEach((button) => {
        button.classList.toggle("active-timezone-option", button.dataset.timezoneValue === selectedCalendarTimezone);
      });
    }

    updateTimezoneUI();

    calendarTimezoneButton?.addEventListener("click", (event) => {
      event.stopPropagation();
      const isOpen = calendarTimezoneMenu?.classList.toggle("show-timezone-menu");
      calendarTimezoneMenu?.setAttribute("aria-hidden", isOpen ? "false" : "true");
      calendarTimezoneButton.classList.toggle("active-timezone-button", Boolean(isOpen));
      calendarTimezoneButton.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    calendarTimezoneMenu?.querySelectorAll("[data-timezone-value]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        selectedCalendarTimezone = button.dataset.timezoneValue || "local";
        localStorage.setItem(MANGA_CALENDAR_TIMEZONE_KEY, selectedCalendarTimezone);
        calendarTimezoneMenu.classList.remove("show-timezone-menu");
        calendarTimezoneMenu.setAttribute("aria-hidden", "true");
        calendarTimezoneButton?.classList.remove("active-timezone-button");
        calendarTimezoneButton?.setAttribute("aria-expanded", "false");
        updateTimezoneUI();
        updateScheduleClock();
      });
    });

    document.addEventListener("click", (event) => {
      if (
        calendarTimezoneMenu?.classList.contains("show-timezone-menu") &&
        !calendarTimezoneMenu.contains(event.target) &&
        !calendarTimezoneButton?.contains(event.target)
      ) {
        calendarTimezoneMenu.classList.remove("show-timezone-menu");
        calendarTimezoneMenu.setAttribute("aria-hidden", "true");
        calendarTimezoneButton?.classList.remove("active-timezone-button");
        calendarTimezoneButton?.setAttribute("aria-expanded", "false");
      }
    });
  }

  function updateScheduleClock() {
    if (!scheduleClock) return;

    const date = new Date();
    const config = getCalendarTimezoneConfig();
    const options = {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    };

    if (config.timeZone) {
      options.timeZone = config.timeZone;
    }

    scheduleClock.textContent = `Now (${config.label}): ${date.toLocaleString("en-US", options)}`;
  }

  async function loadWeeklyMangaData(activeDayIndex = 0) {
    if (!calendarList) return;

    calendarList.innerHTML = `<p class="loading-text">Loading manga board...</p>`;

    try {
      const result = await apiFetch(
        "https://api.jikan.moe/v4/manga?status=publishing&order_by=popularity&sort=asc&sfw=true&limit=25"
      );

      weeklyMangaList = result.data || [];
      loadMangaScheduleDay(activeDayIndex);
    } catch (error) {
      console.error("Manga board failed:", error);

      calendarList.innerHTML = `
        <div class="retry-wrap">
          <span>Unable to load.</span>
          <button class="retry-btn" data-retry-calendar="true" type="button">
            Try Again
          </button>
        </div>
      `;
    }
  }

  function loadMangaScheduleDay(dayIndex) {
    if (!calendarList) return;

    const day = dayData[dayIndex] || dayData[0];

    if (!weeklyMangaList.length) {
      calendarList.innerHTML = `<p class="loading-text">No manga available for ${day.label}.</p>`;
      return;
    }

    const startIndex = dayIndex * 3;
    const selectedManga = weeklyMangaList.slice(startIndex, startIndex + 5);

    if (!selectedManga.length) {
      calendarList.innerHTML = `<p class="loading-text">No manga found for ${day.label}.</p>`;
      return;
    }

    calendarList.innerHTML = selectedManga
      .map((manga) => {
        const title = manga.title || "Untitled Manga";
        const type = manga.type || "Manga";
        const score = manga.score || "N/A";
        const status = manga.status || "Publishing";

        return `
          <article class="schedule-item" data-mal-id="${manga.mal_id}">
            <div class="schedule-time">${escapeHtml(day.short)}</div>

            <div class="schedule-title">
              <strong>${escapeHtml(title)}</strong>
              <span>${escapeHtml(type)} · ⭐ ${escapeHtml(score)}</span>
            </div>

            <div class="schedule-badge">${escapeHtml(status)}</div>
          </article>
        `;
      })
      .join("");

    calendarList.querySelectorAll(".schedule-item").forEach((item) => {
      item.addEventListener("click", () => {
        const malId = item.dataset.malId;

        if (malId) {
          openMangaDetails(malId);
        }
      });
    });
  }

  /* ================================
     INIT
  ================================ */

  async function initMangaPage() {
    setupClickableRowHeadings();
    setupShowMoreGenreRows();

    await loadMangaAuthState();

    setupMangaNavbarAuth();
    loadMainContent();
    renderMyMangaLibraryRow();
    setupLazyRows();
    setupLazyCalendar();
  }

  initMangaPage();

  /* ================================
     ESC KEY
  ================================ */

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMangaSearchResults();
      closeMangaDetails();
      closeMyMangaLibraryModal();
      closeLoginRequiredModal();
      closeLibraryStatusMenu();
      hideGenrePopover();
      calendarTimezoneMenu?.classList.remove("show-timezone-menu");
      calendarTimezoneMenu?.setAttribute("aria-hidden", "true");
      calendarTimezoneButton?.classList.remove("active-timezone-button");
      calendarTimezoneButton?.setAttribute("aria-expanded", "false");
    }
  });
});