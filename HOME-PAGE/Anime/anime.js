/* ================================
   ANIME PAGE JS
================================ */

console.log("Anime JS loaded");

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
    item?.images?.webp?.large_image_url ||
    item?.images?.jpg?.large_image_url ||
    item?.images?.webp?.image_url ||
    item?.images?.jpg?.image_url ||
    item?.image ||
    ""
  );
}

function getHeroImage(item) {
  return (
    item?.images?.webp?.large_image_url ||
    item?.images?.jpg?.large_image_url ||
    item?.images?.webp?.image_url ||
    item?.images?.jpg?.image_url ||
    getImage(item)
  );
}

function getPersonImage(person) {
  return (
    person?.images?.jpg?.image_url ||
    person?.images?.webp?.image_url ||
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
  return `realm-anime-cache:${url}`;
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

async function getAnimeList(url) {
  const result = await apiFetch(url);
  return result.data || [];
}

/* ================================
   ANIME GENRES
================================ */

const animeGenres = [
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
  { id: 41, name: "Suspense" },
  { id: 39, name: "Detective" },
  { id: 13, name: "Historical" },
  { id: 62, name: "Isekai" },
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
  { id: 76, name: "Survival" },
  { id: 77, name: "Team Sports" },
  { id: 78, name: "Time Travel" },
  { id: 32, name: "Vampire" },
  { id: 79, name: "Video Game" },
  { id: 48, name: "Workplace" },
  { id: 15, name: "Kids" },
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

const ANIME_STATUS_LABELS = {
  planningToWatch: "Planning to Watch",
  watching: "Watching",
  completed: "Completed"
};

let realmAnimeUser = null;
let realmAnimeLoggedIn = false;
let backendAnimeLibrary = createEmptyAnimeLibrary();
let backendAnimeReviews = {};

function createEmptyAnimeLibrary() {
  return {
    planningToWatch: [],
    watching: [],
    completed: []
  };
}

function normalizeAnimeLibrary(library = {}) {
  return {
    planningToWatch: Array.isArray(library.planningToWatch) ? library.planningToWatch : [],
    watching: Array.isArray(library.watching) ? library.watching : [],
    completed: Array.isArray(library.completed) ? library.completed : []
  };
}

function normalizeAnimeStatus(status = "planningToWatch") {
  return Object.prototype.hasOwnProperty.call(ANIME_STATUS_LABELS, status)
    ? status
    : "planningToWatch";
}

function formatAnimeStatusLabel(status = "") {
  return ANIME_STATUS_LABELS[status] || "In Library";
}

function flattenAnimeLibrary(library = backendAnimeLibrary) {
  const cleanLibrary = normalizeAnimeLibrary(library);
  return [
    ...cleanLibrary.watching,
    ...cleanLibrary.planningToWatch,
    ...cleanLibrary.completed
  ];
}

function getAnimeLibrary() {
  return normalizeAnimeLibrary(backendAnimeLibrary);
}

function buildAnimeLibraryMap() {
  const map = new Map();

  Object.entries(normalizeAnimeLibrary(backendAnimeLibrary)).forEach(([status, items]) => {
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

function getSavedAnimeStatus(malId) {
  if (!malId) return "";

  const map = buildAnimeLibraryMap();
  const item = map.get(String(malId));

  return item?.status || "";
}

function getSavedAnimeItem(malId) {
  if (!malId) return null;

  return buildAnimeLibraryMap().get(String(malId)) || null;
}

function setBackendAnimeLibrary(library) {
  backendAnimeLibrary = normalizeAnimeLibrary(library);
}

function setBackendAnimeReviews(reviews = []) {
  backendAnimeReviews = {};

  if (Array.isArray(reviews)) {
    reviews.forEach((review) => {
      const mediaType = review.mediaType || review.media_type;
      const malId = review.mal_id || review.malId;

      if (mediaType === "anime" && malId) {
        backendAnimeReviews[String(malId)] = review;
      }
    });
  } else if (reviews && typeof reviews === "object") {
    Object.entries(reviews).forEach(([malId, review]) => {
      backendAnimeReviews[String(malId)] = review;
    });
  }
}

function getUserReview(malId) {
  return backendAnimeReviews[String(malId)] || {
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

function updateAnimeDataFromProfile(data = {}) {
  const content = data.content || {};

  if (content.animeLibrary || data.animeLibrary) {
    setBackendAnimeLibrary(content.animeLibrary || data.animeLibrary);
  }

  if (content.reviews || data.reviews) {
    setBackendAnimeReviews(content.reviews || data.reviews);
  }
}

async function refreshAnimeBackendContent() {
  if (!realmAnimeLoggedIn) {
    setBackendAnimeLibrary(createEmptyAnimeLibrary());
    setBackendAnimeReviews([]);
    return null;
  }

  const data = await realmApiRequest("/profile/me");
  updateAnimeDataFromProfile(data);

  return data;
}

async function loadAnimeAuthState() {
  try {
    const authData = await realmApiRequest("/auth/me");

    realmAnimeUser = authData.user || authData.currentUser || authData;
    realmAnimeLoggedIn = Boolean(authData.user || authData.success || realmAnimeUser?.id);

    if (realmAnimeLoggedIn) {
      await refreshAnimeBackendContent();
    }
  } catch {
    realmAnimeUser = null;
    realmAnimeLoggedIn = false;
    setBackendAnimeLibrary(createEmptyAnimeLibrary());
    setBackendAnimeReviews([]);
  }

  window.dispatchEvent(
    new CustomEvent("realmAnimeAuthReady", {
      detail: {
        loggedIn: realmAnimeLoggedIn,
        user: realmAnimeUser,
        animeLibrary: backendAnimeLibrary
      }
    })
  );

  return realmAnimeLoggedIn;
}

function buildAnimePayload(anime, status) {
  return {
    mal_id: anime?.mal_id || anime?.malId || anime?.id,
    title: anime?.title || anime?.title_english || "Untitled Anime",
    image: getImage(anime) || anime?.image || anime?.poster || "",
    score: anime?.score || "N/A",
    type: anime?.type || "Anime",
    status: normalizeAnimeStatus(status)
  };
}

async function saveAnimeToLibrary(anime, status = "planningToWatch") {
  if (!realmAnimeLoggedIn) {
    return { success: false, authRequired: true };
  }

  const payload = buildAnimePayload(anime, status);

  if (!payload.mal_id || !payload.title) {
    throw new Error("Anime details are missing.");
  }

  const data = await realmApiRequest("/profile/me/anime-library", {
    method: "PUT",
    body: JSON.stringify(payload)
  });

  if (data.animeLibrary) {
    setBackendAnimeLibrary(data.animeLibrary);
  } else {
    await refreshAnimeBackendContent();
  }

  window.dispatchEvent(
    new CustomEvent("realmAnimeLibraryUpdated", {
      detail: {
        library: backendAnimeLibrary,
        status: payload.status,
        anime: payload
      }
    })
  );

  return data;
}

async function saveUserReview(malId, reviewData) {
  if (!realmAnimeLoggedIn) {
    return { success: false, authRequired: true };
  }

  const rating = String(reviewData.rating || "").trim();
  const review = String(reviewData.review || reviewData.text || "").trim();

  if (!rating && !review) {
    await realmApiRequest(`/profile/me/reviews/anime/${encodeURIComponent(malId)}`, {
      method: "DELETE"
    });
    delete backendAnimeReviews[String(malId)];
    return { success: true, deleted: true };
  }

  const data = await realmApiRequest("/profile/me/reviews", {
    method: "PUT",
    body: JSON.stringify({
      mediaType: "anime",
      mal_id: malId,
      title: reviewData.title || "Anime Review",
      rating,
      review
    })
  });

  if (data.reviews) {
    setBackendAnimeReviews(data.reviews);
  } else {
    await refreshAnimeBackendContent();
  }

  return data;
}

/* ================================
   CREATE ANIME CARD
================================ */

function createAnimeCard(anime, index = null) {
  const malId = anime.mal_id || anime.malId || anime.id || anime.entry?.mal_id || "";
  const title = escapeHtml(anime.title || anime.entry?.title || "Untitled Anime");
  const type = escapeHtml(anime.type || "Anime");
  const score = anime.score || "N/A";
  const synopsis = escapeHtml(cleanText(anime.synopsis || anime.description || "No description available."));

  const image =
    getImage(anime) ||
    anime.entry?.images?.jpg?.large_image_url ||
    anime.entry?.images?.jpg?.image_url ||
    anime.image ||
    "";

  const savedStatus = getSavedAnimeStatus(malId);
  const isSaved = Boolean(savedStatus);
  const statusLabel = isSaved ? formatAnimeStatusLabel(savedStatus) : "";

  return `
    <article
      class="anime-card"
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
        <span class="anime-type">${type}</span>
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

  const animeSearchResultsOverlay = document.getElementById("animeSearchResultsOverlay");
  const animeSearchResultsGrid = document.getElementById("animeSearchResultsGrid");
  const animeSearchResultsTitle = document.getElementById("animeSearchResultsTitle");
  const animeSearchResultsLabel = document.getElementById("animeSearchResultsLabel");
  const animeSearchResultsCloseButton = document.getElementById("animeSearchResultsCloseButton");
  const animeSearchLoadMoreButton = document.getElementById("animeSearchLoadMoreButton");

  const animeDetailsModal = document.getElementById("animeDetailsModal");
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

  const myAnimeLibrarySection = document.getElementById("myAnimeLibrarySection");
  const myAnimeLibraryRow = document.getElementById("myAnimeLibraryRow");
  const myAnimeLibraryTitleButton = document.getElementById("myAnimeLibraryTitleButton");
  const animeLibraryOverlay = document.getElementById("animeLibraryOverlay");
  const animeLibraryModalContent = document.getElementById("animeLibraryModalContent");
  const animeLibraryCloseButton = document.getElementById("animeLibraryCloseButton");
  const animeLibraryStatusMenu = document.getElementById("animeLibraryStatusMenu");
  const animeAuthRequiredModal = document.getElementById("animeAuthRequiredModal");
  const animeAuthCloseButton = document.getElementById("animeAuthCloseButton");
  const animeAuthCancelButton = document.getElementById("animeAuthCancelButton");
  const animeAuthLoginButton = document.getElementById("animeAuthLoginButton");

  let featuredAnime = null;

  let navbarSearchInput = null;
  let navbarSearchButton = null;
  let genrePopover = null;

  let currentAnimeSearchQuery = "";
  let currentAnimeSearchPage = 1;
  let currentAnimeSearchType = "name";
  let currentGenreId = null;
  let hasMoreAnimeSearchResults = true;
  let isLoadingAnimeSearchResults = false;

  let currentDetailsAnime = null;
  let currentDetailsMalId = null;
  let selectedLibraryAnime = null;
  let featuredAutoTimer = null;
  const loadedDetailsTabs = new Map();

  const rowConfigs = {
    trendingRow: {
      url: "https://api.jikan.moe/v4/top/anime?filter=bypopularity&sfw=true&limit=14",
      ranked: true
    },
    topRatedRow: {
      url: "https://api.jikan.moe/v4/top/anime?sfw=true&page=1&limit=14",
      ranked: true
    },
    newReleaseRow: {
      url: "https://api.jikan.moe/v4/seasons/now?sfw=true&limit=14",
      ranked: false
    },
    upcomingRow: {
      url: "https://api.jikan.moe/v4/anime?status=upcoming&order_by=popularity&sort=asc&sfw=true&limit=14",
      ranked: false
    },
    suggestionsRow: {
      url: "https://api.jikan.moe/v4/recommendations/anime",
      ranked: false,
      mapper: mapSuggestions
    }
  };


  const categorySearchConfigs = {
    trendingRow: {
      label: "Trending Anime",
      title: "Trending Anime",
      url: (page) => `https://api.jikan.moe/v4/top/anime?filter=bypopularity&sfw=true&page=${page}&limit=20`,
      ranked: true
    },
    topRatedRow: {
      label: "Top Rated Anime",
      title: "Top Rated Anime",
      url: (page) => `https://api.jikan.moe/v4/top/anime?sfw=true&page=${page}&limit=20`,
      ranked: true
    },
    newReleaseRow: {
      label: "New Releases",
      title: "New Release Anime",
      url: (page) => `https://api.jikan.moe/v4/seasons/now?sfw=true&page=${page}&limit=20`,
      ranked: false
    },
    suggestionsRow: {
      label: "Personalized Suggestions",
      title: "Personalized Suggestions",
      url: () => "https://api.jikan.moe/v4/recommendations/anime",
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
    { id: 22, name: "Romance", subtitle: "Popular romance anime" },
    { id: 1, name: "Action", subtitle: "High-energy action anime" },
    { id: 41, name: "Thriller / Suspense", subtitle: "Suspense and thriller picks" },
    { id: 10, name: "Fantasy", subtitle: "Fantasy worlds and adventures" },
    { id: 4, name: "Comedy", subtitle: "Funny and light anime" },
    { id: 7, name: "Mystery", subtitle: "Mystery anime to investigate" },
    { id: 14, name: "Horror", subtitle: "Dark and scary anime" },
    { id: 36, name: "Slice of Life", subtitle: "Relaxed everyday stories" },
    { id: 30, name: "Sports", subtitle: "Sports and competition anime" },
    { id: 37, name: "Supernatural", subtitle: "Ghosts, powers, and the unknown" },
    { id: 40, name: "Psychological", subtitle: "Mind games and intense stories" },
    { id: 23, name: "School", subtitle: "School life anime" },
    { id: 2, name: "Adventure", subtitle: "Journeys and exploration" },
    { id: 24, name: "Sci-Fi", subtitle: "Science fiction anime" },
    { id: 13, name: "Historical", subtitle: "Historical settings and drama" }
  ];

  const ANIME_TIMEZONE_OPTIONS = {
    local: { label: "Local", timeZone: undefined },
    "Asia/Kolkata": { label: "IST", timeZone: "Asia/Kolkata" },
    "Asia/Tokyo": { label: "JST", timeZone: "Asia/Tokyo" },
    UTC: { label: "UTC", timeZone: "UTC" },
    "America/New_York": { label: "EST", timeZone: "America/New_York" },
    "America/Los_Angeles": { label: "PST", timeZone: "America/Los_Angeles" }
  };

  const ANIME_CALENDAR_TIMEZONE_KEY = "realm-anime-calendar-timezone";

  let shownShowMoreGenreCount = 0;
  let selectedCalendarTimezone = localStorage.getItem(ANIME_CALENDAR_TIMEZONE_KEY) || "local";
  let activeCalendarDayIndex = null;
  const expandedCalendarDays = new Set();


  function getAnimeFromCard(card) {
    const image = card?.dataset.image || card?.querySelector("img")?.src || "";

    return {
      mal_id: card?.dataset.malId || "",
      title: card?.dataset.title || "Untitled Anime",
      type: card?.dataset.type || "Anime",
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
    animeAuthRequiredModal?.classList.add("show-auth-modal");
    animeAuthRequiredModal?.setAttribute("aria-hidden", "false");
  }

  function closeLoginRequiredModal() {
    animeAuthRequiredModal?.classList.remove("show-auth-modal");
    animeAuthRequiredModal?.setAttribute("aria-hidden", "true");
  }

  animeAuthLoginButton?.addEventListener("click", goToLoginRegister);
  animeAuthCloseButton?.addEventListener("click", closeLoginRequiredModal);
  animeAuthCancelButton?.addEventListener("click", closeLoginRequiredModal);
  animeAuthRequiredModal?.addEventListener("click", (event) => {
    if (event.target === animeAuthRequiredModal) closeLoginRequiredModal();
  });

  function openLibraryStatusMenu(anchorButton, anime) {
    if (!realmAnimeLoggedIn) {
      showLoginRequiredModal();
      return;
    }

    if (!anchorButton || !animeLibraryStatusMenu) return;

    selectedLibraryAnime = anime;
    const currentStatus = getSavedAnimeStatus(anime?.mal_id || anime?.malId || anime?.id);

    animeLibraryStatusMenu.innerHTML = `
      <div class="library-status-menu-card">
        <p>Add to library</p>
        ${Object.entries(ANIME_STATUS_LABELS)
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

    animeLibraryStatusMenu.style.left = `${left}px`;
    animeLibraryStatusMenu.style.top = `${top}px`;
    animeLibraryStatusMenu.classList.add("show-library-status-menu");
    animeLibraryStatusMenu.setAttribute("aria-hidden", "false");
  }

  function closeLibraryStatusMenu() {
    animeLibraryStatusMenu?.classList.remove("show-library-status-menu");
    animeLibraryStatusMenu?.setAttribute("aria-hidden", "true");
    selectedLibraryAnime = null;
  }

  animeLibraryStatusMenu?.addEventListener("click", async (event) => {
    const option = event.target.closest("[data-library-menu-status]");
    if (!option || !selectedLibraryAnime) return;

    const status = normalizeAnimeStatus(option.dataset.libraryMenuStatus);
    option.disabled = true;
    option.classList.add("saving-status-option");

    try {
      await saveAnimeToLibrary(selectedLibraryAnime, status);
      updateAllAnimeLibraryButtons();
      renderMyAnimeLibraryRow();
      renderMyAnimeLibraryModal();
      updateDetailsStatusButtons(selectedLibraryAnime?.mal_id || selectedLibraryAnime?.malId || selectedLibraryAnime?.id, status);
      closeLibraryStatusMenu();
    } catch (error) {
      console.error("Save anime status failed:", error);
      option.disabled = false;
      option.classList.remove("saving-status-option");
    }
  });

  document.addEventListener("click", (event) => {
    if (
      animeLibraryStatusMenu?.classList.contains("show-library-status-menu") &&
      !animeLibraryStatusMenu.contains(event.target) &&
      !event.target.closest(".add-watchlist-btn, #watchFeaturedButton")
    ) {
      closeLibraryStatusMenu();
    }
  });

  function updateAllAnimeLibraryButtons() {
    document.querySelectorAll(".anime-card").forEach((card) => {
      const button = card.querySelector(".add-watchlist-btn");
      const malId = card.dataset.malId;
      const status = getSavedAnimeStatus(malId);

      if (!button) return;

      button.classList.toggle("added", Boolean(status));
      button.dataset.libraryStatus = status;
      button.textContent = status ? "✓ In Library" : "+ Library";
      button.title = status ? `In library: ${formatAnimeStatusLabel(status)}` : "Add to library";
    });

    if (featuredAnime && watchFeaturedButton) {
      const status = getSavedAnimeStatus(featuredAnime.mal_id);
      watchFeaturedButton.classList.toggle("added", Boolean(status));
      watchFeaturedButton.textContent = status ? "✓ In Library" : "+ Library";
      watchFeaturedButton.title = status ? `In library: ${formatAnimeStatusLabel(status)}` : "Add to library";
    }
  }

  function updateDetailsStatusButtons(malId, status = getSavedAnimeStatus(malId)) {
    if (!currentDetailsMalId || String(currentDetailsMalId) !== String(malId)) return;

    detailsContent?.querySelectorAll("[data-anime-status]").forEach((button) => {
      button.classList.toggle("active-status", button.dataset.animeStatus === status);
    });
  }

  function renderMyAnimeLibraryRow() {
    if (!myAnimeLibrarySection || !myAnimeLibraryRow) return;

    const animeItems = flattenAnimeLibrary();

    if (!realmAnimeLoggedIn || !animeItems.length) {
      myAnimeLibrarySection.hidden = true;
      myAnimeLibraryRow.innerHTML = "";
      return;
    }

    myAnimeLibrarySection.hidden = false;
    myAnimeLibraryRow.innerHTML = animeItems
      .slice(0, 20)
      .map((anime) => createAnimeCard(anime))
      .join("");
  }

  function openMyAnimeLibraryModal() {
    if (!realmAnimeLoggedIn) {
      showLoginRequiredModal();
      return;
    }

    renderMyAnimeLibraryModal();
    animeLibraryOverlay?.classList.add("show-library-modal");
    animeLibraryOverlay?.setAttribute("aria-hidden", "false");
  }

  function closeMyAnimeLibraryModal() {
    animeLibraryOverlay?.classList.remove("show-library-modal");
    animeLibraryOverlay?.setAttribute("aria-hidden", "true");
  }

  function renderMyAnimeLibraryModal() {
    if (!animeLibraryModalContent) return;

    const library = normalizeAnimeLibrary(backendAnimeLibrary);
    const sections = [
      ["watching", "Watching"],
      ["planningToWatch", "Planning to Watch"],
      ["completed", "Completed"]
    ];

    animeLibraryModalContent.innerHTML = sections
      .map(([status, label]) => {
        const items = library[status] || [];

        return `
          <section class="library-modal-status-section">
            <div class="library-modal-section-heading">
              <h3>${label}</h3>
              <span>${items.length} anime</span>
            </div>

            <div class="library-modal-grid">
              ${
                items.length
                  ? items.map((anime) => createAnimeCard(anime)).join("")
                  : `<p class="empty-details">No anime in ${label} yet.</p>`
              }
            </div>
          </section>
        `;
      })
      .join("");
  }

  myAnimeLibraryTitleButton?.addEventListener("click", openMyAnimeLibraryModal);
  animeLibraryCloseButton?.addEventListener("click", closeMyAnimeLibraryModal);
  animeLibraryOverlay?.addEventListener("click", (event) => {
    if (event.target === animeLibraryOverlay) closeMyAnimeLibraryModal();
  });

  function setupClickableRowHeadings() {
    document.querySelectorAll("[data-category-search]").forEach((button) => {
      button.addEventListener("click", () => {
        searchAnimeByCategory(button.dataset.categorySearch);
      });
    });
  }

  function setupAnimeNavbarAuth() {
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
        action.classList.toggle("anime-auth-hidden", !realmAnimeLoggedIn);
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

      if (isUserAction && element.id !== "animeNavbarLoginRegisterButton") {
        element.classList.toggle("anime-auth-hidden", !realmAnimeLoggedIn);
      }
    });

    let loginButton = navActions.querySelector("#animeNavbarLoginRegisterButton");

    if (!loginButton) {
      loginButton = document.createElement("button");
      loginButton.id = "animeNavbarLoginRegisterButton";
      loginButton.className = "anime-navbar-login-button";
      loginButton.type = "button";
      loginButton.textContent = "Login / Register";
      loginButton.addEventListener("click", goToLoginRegister);
      navActions.appendChild(loginButton);
    }

    loginButton.hidden = realmAnimeLoggedIn;
  }

  /* ================================
     NAVBAR SEARCH
  ================================ */

  setupSharedNavbarAnimeSearch();

  async function setupSharedNavbarAnimeSearch() {
    try {
      navbarSearchInput = await waitForElement("#realmSearchInput");
      navbarSearchButton = await waitForElement("#realmSearchButton");

      const navSearch = navbarSearchInput.closest(".nav-search");

      navbarSearchInput.placeholder = "Search Anime...";
      navbarSearchInput.dataset.i18nPlaceholder = "search.anime.placeholder";
      navbarSearchButton.setAttribute("aria-label", "Search anime");
      setupAnimeNavbarAuth();

      createGenrePopover(navSearch);

      navbarSearchInput.addEventListener("focus", showGenrePopover);
      navbarSearchInput.addEventListener("click", showGenrePopover);

      navbarSearchInput.addEventListener(
        "keydown",
        (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.stopImmediatePropagation();
            searchAnimeByName();
          }
        },
        true
      );

      navbarSearchButton.addEventListener(
        "click",
        (event) => {
          event.preventDefault();
          event.stopImmediatePropagation();
          searchAnimeByName();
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
    genrePopover.className = "anime-genre-popover";
    genrePopover.innerHTML = `
      <div class="genre-popover-top">
        <div>
          <h3>Browse by Genre</h3>
          <p>Click a genre to search anime.</p>
        </div>

        <button class="genre-close-btn" type="button" aria-label="Close genres">
          ×
        </button>
      </div>

      <div class="genre-grid">
        ${animeGenres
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

        searchAnimeByGenre(genreId, genreName);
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
        animeSearchResultsOverlay?.classList.remove("show-search-results");
        return;
      }

      if (genreId) {
        searchAnimeByGenre(genreId, option.textContent.trim());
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

      const card = libraryButton.closest(".anime-card");

      if (card) {
        openLibraryStatusMenu(libraryButton, getAnimeFromCard(card));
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
      loadAnimeSearchResults(true);
      return;
    }

    const retryDetailsButton = event.target.closest("[data-retry-details]");

    if (retryDetailsButton && currentDetailsMalId) {
      openAnimeDetails(currentDetailsMalId);
      return;
    }

    const retryCalendarButton = event.target.closest("[data-retry-calendar]");

    if (retryCalendarButton) {
      setupWeeklyCalendar();
      return;
    }

    const calendarShowMoreButton = event.target.closest("[data-calendar-show-more]");

    if (calendarShowMoreButton) {
      const dayIndex = Number(calendarShowMoreButton.dataset.calendarShowMore);
      if (!Number.isNaN(dayIndex)) {
        expandedCalendarDays.add(dayIndex);
        loadAnimeScheduleDay(dayIndex);
      }
      return;
    }

    const card = event.target.closest(".anime-card");

    if (!card) return;

    const malId = card.dataset.malId;

    if (malId) {
      openAnimeDetails(malId);
    }
  });

  /* ================================
     FEATURED BUTTONS
  ================================ */

  featuredInfoButton?.addEventListener("click", () => {
    if (!featuredAnime?.mal_id) return;
    openAnimeDetails(featuredAnime.mal_id);
  });

  watchFeaturedButton?.addEventListener("click", (event) => {
    event.preventDefault();

    if (!featuredAnime) return;

    openLibraryStatusMenu(watchFeaturedButton, featuredAnime);
  });

  /* ================================
     SEARCH RESULTS
  ================================ */

  function closeAnimeSearchResults() {
    animeSearchResultsOverlay?.classList.remove("show-search-results");
  }

  function updateAnimeLoadMoreButton() {
    if (!animeSearchLoadMoreButton) return;

    if (!hasMoreAnimeSearchResults) {
      animeSearchLoadMoreButton.style.display = "none";
      return;
    }

    animeSearchLoadMoreButton.style.display = "inline-flex";
    animeSearchLoadMoreButton.disabled = isLoadingAnimeSearchResults;

    animeSearchLoadMoreButton.textContent = isLoadingAnimeSearchResults
      ? "Loading..."
      : "Load More Anime";
  }

  async function loadAnimeSearchResults(reset = false) {
    if (isLoadingAnimeSearchResults) return;

    isLoadingAnimeSearchResults = true;
    updateAnimeLoadMoreButton();

    try {
      let url = "";
      let mapper = null;
      let ranked = false;
      let singlePage = false;

      if (currentAnimeSearchType === "genre") {
        url = `https://api.jikan.moe/v4/anime?genres=${currentGenreId}&order_by=popularity&sort=asc&sfw=true&page=${currentAnimeSearchPage}&limit=20`;
      } else if (currentAnimeSearchType === "category") {
        const config = categorySearchConfigs[currentAnimeSearchQuery];

        if (!config) {
          throw new Error("Unknown category");
        }

        if (currentAnimeSearchQuery === "suggestionsRow") {
          const animeList = await getPersonalizedAnimeSuggestions(20);

          if (reset) {
            animeSearchResultsGrid.innerHTML = "";
          }

          if (!animeList.length) {
            hasMoreAnimeSearchResults = false;
            animeSearchResultsGrid.innerHTML = `<p class="loading-text">No anime found.</p>`;
            return;
          }

          animeSearchResultsGrid.insertAdjacentHTML(
            "beforeend",
            animeList.map((anime) => createAnimeCard(anime)).join("")
          );

          hasMoreAnimeSearchResults = false;
          currentAnimeSearchPage += 1;
          updateAllAnimeLibraryButtons();
          return;
        }

        url = config.url(currentAnimeSearchPage);
        mapper = config.mapper || null;
        ranked = Boolean(config.ranked);
        singlePage = Boolean(config.singlePage);
      } else {
        url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(currentAnimeSearchQuery)}&sfw=true&page=${currentAnimeSearchPage}&limit=20`;
      }

      const result = await apiFetch(url);
      let animeList = result.data || [];

      if (mapper) {
        animeList = mapper(animeList);
      }

      if (reset) {
        animeSearchResultsGrid.innerHTML = "";
      }

      if (!animeList.length) {
        hasMoreAnimeSearchResults = false;

        if (reset) {
          animeSearchResultsGrid.innerHTML = `<p class="loading-text">No anime found.</p>`;
        }

        return;
      }

      animeSearchResultsGrid.insertAdjacentHTML(
        "beforeend",
        animeList.map((anime, index) => createAnimeCard(anime, ranked ? (currentAnimeSearchPage - 1) * 20 + index : null)).join("")
      );

      hasMoreAnimeSearchResults = singlePage ? false : Boolean(result.pagination?.has_next_page);
      currentAnimeSearchPage += 1;
      updateAllAnimeLibraryButtons();
    } catch (error) {
      console.error("Anime search failed:", error);

      if (reset) {
        animeSearchResultsGrid.innerHTML = `
          <div class="retry-wrap">
            <span>Unable to load search results.</span>
            <button class="retry-btn" data-retry-search="true" type="button">
              Try Again
            </button>
          </div>
        `;
      }
    } finally {
      isLoadingAnimeSearchResults = false;
      updateAnimeLoadMoreButton();
    }
  }

  async function searchAnimeByName() {
    const value = navbarSearchInput?.value.trim();

    if (!value) {
      navbarSearchInput?.focus();
      showGenrePopover();
      return;
    }

    currentAnimeSearchType = "name";
    currentAnimeSearchQuery = value;
    currentGenreId = null;
    currentAnimeSearchPage = 1;
    hasMoreAnimeSearchResults = true;

    animeSearchResultsLabel.textContent = "ANIME SEARCH";
    animeSearchResultsTitle.textContent = `Results for "${value}"`;

    animeSearchResultsGrid.innerHTML = `<p class="loading-text">Searching anime...</p>`;
    animeSearchResultsOverlay?.classList.add("show-search-results");

    await loadAnimeSearchResults(true);
  }

  async function searchAnimeByGenre(genreId, genreName) {
    currentAnimeSearchType = "genre";
    currentGenreId = genreId;
    currentAnimeSearchQuery = genreName;
    currentAnimeSearchPage = 1;
    hasMoreAnimeSearchResults = true;

    if (navbarSearchInput) {
      navbarSearchInput.value = genreName;
    }

    animeSearchResultsLabel.textContent = "GENRE SEARCH";
    animeSearchResultsTitle.textContent = `${genreName} Anime`;

    animeSearchResultsGrid.innerHTML = `<p class="loading-text">Loading ${escapeHtml(genreName)} anime...</p>`;
    animeSearchResultsOverlay?.classList.add("show-search-results");

    await loadAnimeSearchResults(true);
  }


  async function searchAnimeByCategory(categoryKey) {
    const config = categorySearchConfigs[categoryKey];

    if (!config) return;

    currentAnimeSearchType = "category";
    currentAnimeSearchQuery = categoryKey;
    currentGenreId = null;
    currentAnimeSearchPage = 1;
    hasMoreAnimeSearchResults = true;

    if (navbarSearchInput) {
      navbarSearchInput.value = config.label;
    }

    animeSearchResultsLabel.textContent = "ANIME CATEGORY";
    animeSearchResultsTitle.textContent = config.title;

    animeSearchResultsGrid.innerHTML = `<p class="loading-text">Loading ${escapeHtml(config.label)}...</p>`;
    animeSearchResultsOverlay?.classList.add("show-search-results");

    await loadAnimeSearchResults(true);
  }

  animeSearchLoadMoreButton?.addEventListener("click", () => {
    loadAnimeSearchResults();
  });

  animeSearchResultsCloseButton?.addEventListener("click", closeAnimeSearchResults);

  animeSearchResultsOverlay?.addEventListener("click", (event) => {
    if (event.target === animeSearchResultsOverlay) {
      closeAnimeSearchResults();
    }
  });

  /* ================================
     FEATURED ANIME
  ================================ */

  async function loadFeaturedAnime() {
    const title = document.getElementById("featuredTitle");
    const description = document.getElementById("featuredDescription");
    const meta = document.getElementById("featuredMeta");
    const hero = document.querySelector(".hero-section");

    const previousButton = document.getElementById("featuredPrevButton");
    const nextButton = document.getElementById("featuredNextButton");
    const counter = document.getElementById("featuredCounter");

    let featuredList = [];
    let currentFeaturedIndex = 0;

    function runFeaturedTransition(direction = 1) {
      if (!hero) return;

      hero.classList.remove("hero-feature-transition", "hero-feature-reverse");
      void hero.offsetWidth;

      if (direction < 0) {
        hero.classList.add("hero-feature-reverse");
      }

      hero.classList.add("hero-feature-transition");

      window.clearTimeout(hero.dataset.heroTransitionTimer);
      hero.dataset.heroTransitionTimer = window.setTimeout(() => {
        hero.classList.remove("hero-feature-transition", "hero-feature-reverse");
      }, 520);
    }

    function setHeroBackground(image) {
      if (!image || !hero) return;

      const preload = new Image();
      preload.onload = () => {
        hero.style.backgroundImage = `
          linear-gradient(
            90deg,
            rgba(7, 12, 28, 0.94) 0%,
            rgba(7, 12, 28, 0.58) 48%,
            rgba(7, 12, 28, 0.18) 100%
          ),
          url("${image}")
        `;
        hero.style.backgroundSize = "cover";
        hero.style.backgroundPosition = "center 32%";
      };
      preload.src = image;
    }

    function showFeaturedAnime(index) {
      if (!featuredList.length || !title || !description || !meta) return;

      const previousIndex = currentFeaturedIndex;
      const nextIndex = (index + featuredList.length) % featuredList.length;
      const direction = nextIndex >= previousIndex ? 1 : -1;

      currentFeaturedIndex = nextIndex;
      featuredAnime = featuredList[currentFeaturedIndex];
      updateAllAnimeLibraryButtons();

      title.textContent =
        featuredAnime.title_english ||
        featuredAnime.title ||
        "Featured Anime";

      const cleanDescription = cleanText(
        featuredAnime.synopsis || "No description available."
      );

      description.textContent =
        cleanDescription.length > 170
          ? `${cleanDescription.slice(0, 170)}...`
          : cleanDescription;

      meta.innerHTML = `
        <span>${featuredAnime.year || featuredAnime.aired?.from?.slice(0, 4) || "Unknown"}</span>
        <span>•</span>
        <span>${featuredAnime.type || "Anime"}</span>
        <span>•</span>
        <span>⭐ ${featuredAnime.score || "N/A"}</span>
      `;

      setHeroBackground(getHeroImage(featuredAnime));
      runFeaturedTransition(direction);

      if (counter) {
        counter.textContent = `${String(currentFeaturedIndex + 1).padStart(2, "0")} / ${String(featuredList.length).padStart(2, "0")}`;
      }
    }

    try {
      featuredList = await getAnimeList(
        "https://api.jikan.moe/v4/top/anime?sfw=true&limit=10"
      );

      if (!featuredList.length) {
        throw new Error("No featured anime found");
      }

      function restartFeaturedAutoScroll() {
        if (featuredAutoTimer) {
          clearInterval(featuredAutoTimer);
        }

        featuredAutoTimer = setInterval(() => {
          showFeaturedAnime(currentFeaturedIndex + 1);
        }, 5000);
      }

      showFeaturedAnime(0);
      restartFeaturedAutoScroll();

      previousButton?.addEventListener("click", () => {
        showFeaturedAnime(currentFeaturedIndex - 1);
        restartFeaturedAutoScroll();
      });

      nextButton?.addEventListener("click", () => {
        showFeaturedAnime(currentFeaturedIndex + 1);
        restartFeaturedAutoScroll();
      });

      hero?.addEventListener("mouseenter", () => {
        if (featuredAutoTimer) clearInterval(featuredAutoTimer);
      });

      hero?.addEventListener("mouseleave", restartFeaturedAutoScroll);
    } catch (error) {
      console.error("Featured anime failed:", error);

      if (title) title.textContent = "Featured Anime";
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
     ANIME ROWS
  ================================ */

  async function loadConfiguredRow(rowId) {
    if (rowId === "suggestionsRow") {
      await loadPersonalizedSuggestionsRow();
      return;
    }

    const config = rowConfigs[rowId];

    if (!config) return;

    await loadAnimeRow(rowId, config.url, config.ranked, config.mapper);
  }

  async function loadAnimeRow(rowId, url, ranked = false, mapper = null) {
    const row = document.getElementById(rowId);

    if (!row) return;

    row.innerHTML = `<p class="loading-text">Loading...</p>`;

    try {
      const result = await apiFetch(url);
      let animeList = result.data || [];

      if (mapper) {
        animeList = mapper(animeList);
      }

      if (!animeList.length) {
        row.innerHTML = `<p class="loading-text">No anime found for this section.</p>`;
        return;
      }

      row.innerHTML = animeList
        .slice(0, 20)
        .map((anime, index) => {
          return createAnimeCard(anime, ranked ? index : null);
        })
        .join("");

      updateAllAnimeLibraryButtons();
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
          synopsis: "Community suggested anime."
        });
      });
    });

    return list;
  }


  async function getPreferredSuggestionGenres() {
    const savedAnime = flattenAnimeLibrary();
    const genreScore = new Map();

    if (!realmAnimeLoggedIn || !savedAnime.length) {
      return [];
    }

    for (const anime of savedAnime.slice(0, 8)) {
      const malId = anime?.mal_id || anime?.malId || anime?.id;
      if (!malId) continue;

      try {
        const details = await apiFetch(`https://api.jikan.moe/v4/anime/${encodeURIComponent(malId)}/full`);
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
        console.warn("Could not inspect saved anime genres:", malId, error);
      }
    }

    return Array.from(genreScore.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
  }

  async function getPersonalizedAnimeSuggestions(limit = 14) {
    const savedAnime = flattenAnimeLibrary();
    const savedIds = new Set(savedAnime.map((item) => String(item?.mal_id || item?.malId || item?.id || "")));
    const preferredGenres = await getPreferredSuggestionGenres();
    const seen = new Set(savedIds);
    const suggestions = [];

    for (const genre of preferredGenres) {
      if (!genre?.id) continue;

      try {
        const result = await apiFetch(
          `https://api.jikan.moe/v4/anime?genres=${encodeURIComponent(genre.id)}&order_by=popularity&sort=asc&sfw=true&limit=${limit}`
        );

        (result.data || []).forEach((anime) => {
          const malId = String(anime?.mal_id || "");
          if (!malId || seen.has(malId)) return;

          seen.add(malId);
          suggestions.push({
            ...anime,
            type: anime.type || genre.name || "Suggestion",
            synopsis: anime.synopsis || `Suggested from your ${genre.name} library taste.`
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
      const fallback = await apiFetch("https://api.jikan.moe/v4/recommendations/anime");
      return mapSuggestions(fallback.data || []).slice(0, limit);
    } catch {
      const fallback = await apiFetch("https://api.jikan.moe/v4/top/anime?filter=bypopularity&sfw=true&limit=14");
      return fallback.data || [];
    }
  }

  async function loadPersonalizedSuggestionsRow() {
    const row = document.getElementById("suggestionsRow");
    if (!row) return;

    row.innerHTML = `<p class="loading-text">Loading personalized suggestions...</p>`;

    try {
      const animeList = await getPersonalizedAnimeSuggestions(14);

      if (!animeList.length) {
        row.innerHTML = `<p class="loading-text">No suggestions yet. Add anime to your library first.</p>`;
        return;
      }

      row.innerHTML = animeList.map((anime) => createAnimeCard(anime)).join("");
      updateAllAnimeLibraryButtons();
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
      <section class="anime-row-section show-more-genre-section" data-show-more-genre-id="${genre.id}">
        <div class="row-heading">
          <button class="row-title-button show-more-row-title-button" type="button" data-show-more-genre-search="${genre.id}" data-show-more-genre-name="${escapeHtml(genre.name)}">
            <h2>${escapeHtml(genre.name)}</h2>
          </button>

          <div class="row-controls">
            <button class="scroll-btn left-scroll" data-target="${rowId}" type="button" aria-label="Scroll ${escapeHtml(genre.name)} left">‹</button>
            <button class="scroll-btn right-scroll" data-target="${rowId}" type="button" aria-label="Scroll ${escapeHtml(genre.name)} right">›</button>
          </div>
        </div>

        <div class="anime-row" id="${rowId}">
          <p class="loading-text">Loading ${escapeHtml(genre.name)} anime...</p>
        </div>
      </section>
    `;
  }

  async function loadShowMoreGenreRow(genre, index) {
    const row = document.getElementById(`showMoreGenreRow${index}`);
    if (!row) return;

    try {
      const result = await apiFetch(
        `https://api.jikan.moe/v4/anime?genres=${encodeURIComponent(genre.id)}&order_by=popularity&sort=asc&sfw=true&limit=14`
      );

      const animeList = result.data || [];

      row.innerHTML = animeList.length
        ? animeList.map((anime) => createAnimeCard(anime)).join("")
        : `<p class="loading-text">No ${escapeHtml(genre.name)} anime found.</p>`;

      updateAllAnimeLibraryButtons();
    } catch (error) {
      console.error(`${genre.name} row failed:`, error);
      row.innerHTML = `
        <div class="retry-wrap">
          <span>Unable to load ${escapeHtml(genre.name)} anime.</span>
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
      if (showMoreGenreWrap) showMoreGenreWrap.hidden = true;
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

    if (shownShowMoreGenreCount >= SHOW_MORE_GENRE_ROWS.length && showMoreGenreWrap) {
      showMoreGenreWrap.hidden = true;
    }
  }

  function setupShowMoreGenreRows() {
    showMoreGenreRowsButton?.addEventListener("click", addNextShowMoreGenreRows);

    document.addEventListener("click", (event) => {
      const searchButton = event.target.closest("[data-show-more-genre-search]");
      if (searchButton) {
        searchAnimeByGenre(searchButton.dataset.showMoreGenreSearch, searchButton.dataset.showMoreGenreName || searchButton.textContent.trim());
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
    loadFeaturedAnime();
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

  async function openAnimeDetails(malId) {
    currentDetailsMalId = malId;
    currentDetailsAnime = null;

    animeDetailsModal?.classList.add("show-details-modal");

    if (detailsLoader) {
      detailsLoader.style.display = "block";
      detailsLoader.textContent = "Loading anime details...";
    }

    if (detailsContent) {
      detailsContent.innerHTML = "";
    }

    try {
      const detailsResult = await apiFetch(
        `https://api.jikan.moe/v4/anime/${malId}/full`
      );

      const anime = detailsResult.data;

      if (!anime) {
        throw new Error("No anime details found.");
      }

      currentDetailsAnime = anime;
      loadedDetailsTabs.clear();

      renderAnimeDetails(anime);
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

  function closeAnimeDetails() {
    animeDetailsModal?.classList.remove("show-details-modal");
  }

  detailsCloseButton?.addEventListener("click", closeAnimeDetails);

  animeDetailsModal?.addEventListener("click", (event) => {
    if (event.target === animeDetailsModal) {
      closeAnimeDetails();
    }
  });

  function renderAnimeDetails(anime) {
    if (!detailsContent || !detailsLoader) return;

    detailsLoader.style.display = "none";

    const image = getImage(anime);
    const title = anime.title || "Anime Title";
    const englishTitle = anime.title_english || "";
    const japaneseTitle = anime.title_japanese || "";
    const synopsis = cleanText(anime.synopsis || "No synopsis available.");

    const genres = [
      ...(anime.genres || []),
      ...(anime.themes || []),
      ...(anime.demographics || [])
    ];

    const studios = (anime.studios || []).map((studio) => studio.name).join(", ") || "N/A";
    const aired = anime.aired?.string || "N/A";
    const season =
      anime.season && anime.year
        ? `${anime.season} ${anime.year}`
        : anime.year || "N/A";

    const savedStatus = getSavedAnimeStatus(anime.mal_id);
    const savedReview = getUserReview(anime.mal_id);

    detailsContent.innerHTML = `
      <section
        class="details-hero"
        style="--details-bg: url('${image}')"
      >
        <img class="details-poster" src="${escapeHtml(image)}" alt="${escapeHtml(title)}" />

        <div class="details-main">
          <span class="details-kicker">ANIME DETAILS</span>

          <h2 class="details-title" id="detailsTitle">
            ${escapeHtml(title)}
          </h2>

          <p class="details-subtitle">
            ${escapeHtml(englishTitle || japaneseTitle || "No alternate title available")}
          </p>

          <div class="details-stats">
            <div class="details-stat">
              <span>Score</span>
              <strong>${anime.score || "N/A"}</strong>
            </div>

            <div class="details-stat">
              <span>Rank</span>
              <strong>#${anime.rank || "N/A"}</strong>
            </div>

            <div class="details-stat">
              <span>Popularity</span>
              <strong>#${anime.popularity || "N/A"}</strong>
            </div>

            <div class="details-stat">
              <span>Members</span>
              <strong>${formatNumber(anime.members)}</strong>
            </div>
          </div>

          <div class="details-action-row status-action-row">
            <button
              class="details-status-btn ${savedStatus === "planningToWatch" ? "active-status" : ""}"
              data-anime-status="planningToWatch"
              type="button"
            >
              Planning to Watch
            </button>

            <button
              class="details-status-btn ${savedStatus === "watching" ? "active-status" : ""}"
              data-anime-status="watching"
              type="button"
            >
              Watching
            </button>

            <button
              class="details-status-btn ${savedStatus === "completed" ? "active-status" : ""}"
              data-anime-status="completed"
              type="button"
            >
              Completed
            </button>

            <span class="status-save-note" id="animeStatusSaveNote"></span>
          </div>
        </div>
      </section>

      <div class="details-tabs">
        <button class="details-tab active-details-tab" data-details-tab="overview" type="button">
          Overview
        </button>

        <button class="details-tab" data-details-tab="characters" type="button">
          Characters
        </button>

        <button class="details-tab" data-details-tab="staff" type="button">
          Staff & Themes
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
              ${createInfoRow("Type", anime.type)}
              ${createInfoRow("Episodes", anime.episodes)}
              ${createInfoRow("Status", anime.status)}
              ${createInfoRow("Aired", aired)}
              ${createInfoRow("Season", season)}
              ${createInfoRow("Studios", studios)}
              ${createInfoRow("Duration", anime.duration)}
              ${createInfoRow("Rating", anime.rating)}
              ${createInfoRow("Favorites", formatNumber(anime.favorites))}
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
            ${createOfficialLinks(anime)}
          </div>
        </div>
      </section>

      <section class="details-panel" id="charactersDetailsPanel">
        <div class="details-glass-card">
          <h3>Characters & Voice Actors</h3>

          <div class="character-grid" id="charactersGrid">
            <p class="empty-details">Click this tab to load characters.</p>
          </div>
        </div>
      </section>

      <section class="details-panel" id="staffDetailsPanel">
        <div class="details-grid">
          <div class="details-glass-card">
            <h3>Staff</h3>

            <div class="staff-grid" id="staffGrid">
              <p class="empty-details">Click this tab to load staff.</p>
            </div>
          </div>

          <div class="details-glass-card">
            <h3>Opening Theme</h3>

            <div class="theme-list" id="openingsList">
              <p class="empty-details">Click this tab to load themes.</p>
            </div>

            <h3 style="margin-top: 22px;">Ending Theme</h3>

            <div class="theme-list" id="endingsList">
              <p class="empty-details">Click this tab to load themes.</p>
            </div>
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
              <label for="animeUserRating">Your Rating</label>

              <input type="hidden" id="animeUserRating" value="${escapeHtml(savedReview.rating || "")}" />

              <div
                class="anime-star-rating"
                id="animeStarRating"
                role="slider"
                aria-label="Your anime rating"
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

              <span class="star-rating-value" id="animeStarRatingValue">
                ${savedReview.rating ? `${escapeHtml(savedReview.rating)}/10` : "Drag or click stars"}
              </span>

              <button class="user-save-btn" id="saveAnimeReviewButton" type="button">
                Save Review
              </button>

              <span class="user-save-note" id="animeReviewSaveNote"></span>
            </div>

            <div class="user-field review-text-field">
              <label for="animeUserReview">Your Review</label>

              <div class="review-textarea-shell">
                <textarea
                  class="details-textarea"
                  id="animeUserReview"
                  placeholder="Write your thoughts..."
                >${escapeHtml(savedReview.review || savedReview.text || "")}</textarea>

                <button class="review-emoji-toggle" id="animeReviewEmojiButton" type="button" aria-label="Add emoji">
                  ☺
                </button>
              </div>

              <div class="anime-review-emoji-panel" id="animeReviewEmojiPanel" aria-hidden="true">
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
    setupDetailsButtons(anime);
  }

  function createInfoRow(label, value) {
    return `
      <div class="info-row">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value || "N/A")}</strong>
      </div>
    `;
  }

  function createOfficialLinks(anime) {
    const streamingLinks = Array.isArray(anime.streaming) ? anime.streaming : [];
    const externalLinks = Array.isArray(anime.external) ? anime.external : [];
    const seen = new Set();

    const cleanLinks = [...streamingLinks, ...externalLinks].filter((link) => {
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

  function createCharacterWikipediaArticleUrl(characterName, animeTitle) {
    const cleanCharacter = cleanText(characterName);
    const cleanAnime = cleanText(animeTitle);

    if (!cleanCharacter) {
      return createWikipediaSearchUrl(cleanAnime || "anime character");
    }

    if (!cleanAnime) {
      return createWikipediaArticleUrl(cleanCharacter);
    }

    return createWikipediaArticleUrl(`${cleanCharacter} (${cleanAnime})`);
  }

  function createFallbackInitials(name = "?") {
    return cleanText(name)
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "?";
  }

  function createStaffHtml(staff) {
    if (!staff.length) {
      return `<p class="empty-details">No staff data available.</p>`;
    }

    return staff
      .slice(0, 12)
      .map((item) => {
        const image = getPersonImage(item.person);
        const name = item.person?.name || "Unknown Staff";
        const url = createAuthorWikipediaArticleUrl(name);

        return `
          <article class="staff-card clickable-person-card">
            <a class="person-card-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">
              ${
                image
                  ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" />`
                  : `<span class="person-fallback-avatar">${escapeHtml(createFallbackInitials(name))}</span>`
              }

              <div>
                <strong>${escapeHtml(name)}</strong>
                <span>${escapeHtml((item.positions || []).join(", ") || "Staff")}</span>
              </div>
            </a>
          </article>
        `;
      })
      .join("");
  }

  function createThemesHtml(themeList = []) {
    if (!themeList.length) {
      return `<p class="empty-details">No theme data available.</p>`;
    }

    return themeList
      .slice(0, 8)
      .map((theme) => {
        return `<div class="theme-item">${escapeHtml(theme)}</div>`;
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

  function setupDetailsButtons(anime) {
    const statusButtons = detailsContent.querySelectorAll("[data-anime-status]");
    const statusNote = document.getElementById("animeStatusSaveNote");
    const saveAnimeReviewButton = document.getElementById("saveAnimeReviewButton");

    statusButtons.forEach((button) => {
      button.addEventListener("click", async () => {
        const status = button.dataset.animeStatus;

        if (!status) return;

        if (!realmAnimeLoggedIn) {
          showLoginRequiredModal();
          return;
        }

        button.disabled = true;

        if (statusNote) {
          statusNote.textContent = "Saving...";
        }

        try {
          await saveAnimeToLibrary(anime, status);

          statusButtons.forEach((item) => {
            item.classList.remove("active-status");
          });

          button.classList.add("active-status");
          updateAllAnimeLibraryButtons();
          renderMyAnimeLibraryRow();
          renderMyAnimeLibraryModal();

          if (statusNote) {
            statusNote.textContent = "Saved to library.";
          }
        } catch (error) {
          console.error("Details anime status save failed:", error);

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

    saveAnimeReviewButton?.addEventListener("click", async () => {
      const rating = document.getElementById("animeUserRating")?.value || "";
      const review = document.getElementById("animeUserReview")?.value.trim() || "";
      const note = document.getElementById("animeReviewSaveNote");

      if (!realmAnimeLoggedIn) {
        showLoginRequiredModal();
        return;
      }

      saveAnimeReviewButton.disabled = true;

      if (note) {
        note.textContent = "Saving review...";
      }

      try {
        const result = await saveUserReview(anime.mal_id, {
          title: anime.title || "Untitled Anime",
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
        saveAnimeReviewButton.disabled = false;
      }
    });
  }

  function setupDetailGenreButtons() {
    detailsContent.querySelectorAll(".detail-genre-chip").forEach((button) => {
      button.addEventListener("click", () => {
        const genreId = button.dataset.detailGenreId;
        const genreName = button.dataset.detailGenreName || button.textContent.trim();

        closeAnimeDetails();

        if (genreId) {
          searchAnimeByGenre(genreId, genreName);
        } else {
          if (navbarSearchInput) navbarSearchInput.value = genreName;
          searchAnimeByName();
        }
      });
    });
  }

  function setupStarRatingControl() {
    const starWrap = document.getElementById("animeStarRating");
    const ratingInput = document.getElementById("animeUserRating");
    const ratingValue = document.getElementById("animeStarRatingValue");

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
    const emojiButton = document.getElementById("animeReviewEmojiButton");
    const emojiPanel = document.getElementById("animeReviewEmojiPanel");
    const reviewInput = document.getElementById("animeUserReview");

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

    if (loadedDetailsTabs.has(cacheKey)) {
      return;
    }

    if (tabName === "characters") {
      await loadCharactersTab(cacheKey);
      return;
    }

    if (tabName === "staff") {
      await loadStaffTab(cacheKey);
      return;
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
        `https://api.jikan.moe/v4/anime/${currentDetailsMalId}/characters`
      );

      const characters = result.data || [];

      charactersGrid.innerHTML = createCharactersHtml(characters);
      loadedDetailsTabs.set(cacheKey, true);
    } catch {
      charactersGrid.innerHTML = `<p class="empty-details">Unable to load.</p>`;
    }
  }

  async function loadStaffTab(cacheKey) {
    const staffGrid = document.getElementById("staffGrid");
    const openingsList = document.getElementById("openingsList");
    const endingsList = document.getElementById("endingsList");

    if (staffGrid) staffGrid.innerHTML = `<p class="empty-details">Loading staff...</p>`;
    if (openingsList) openingsList.innerHTML = `<p class="empty-details">Loading opening themes...</p>`;
    if (endingsList) endingsList.innerHTML = `<p class="empty-details">Loading ending themes...</p>`;

    try {
      const [staffResult, themesResult] = await Promise.all([
        apiFetch(`https://api.jikan.moe/v4/anime/${currentDetailsMalId}/staff`),
        apiFetch(`https://api.jikan.moe/v4/anime/${currentDetailsMalId}/themes`)
      ]);

      if (staffGrid) staffGrid.innerHTML = createStaffHtml(staffResult.data || []);
      if (openingsList) openingsList.innerHTML = createThemesHtml(themesResult.data?.openings || []);
      if (endingsList) endingsList.innerHTML = createThemesHtml(themesResult.data?.endings || []);
      loadedDetailsTabs.set(cacheKey, true);
    } catch {
      if (staffGrid) staffGrid.innerHTML = `<p class="empty-details">Unable to load.</p>`;
      if (openingsList) openingsList.innerHTML = `<p class="empty-details">Unable to load.</p>`;
      if (endingsList) endingsList.innerHTML = `<p class="empty-details">Unable to load.</p>`;
    }
  }

  async function loadReviewsTab(cacheKey) {
    const reviewsGrid = document.getElementById("reviewsGrid");

    if (!reviewsGrid) return;

    reviewsGrid.innerHTML = `<p class="empty-details">Loading reviews...</p>`;

    try {
      const result = await apiFetch(
        `https://api.jikan.moe/v4/anime/${currentDetailsMalId}/reviews?preliminary=true`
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

    const animeTitle = currentDetailsAnime?.title || currentDetailsAnime?.title_english || "";

    return characters
      .slice(0, 12)
      .map((item) => {
        const characterImage = getImage(item.character);
        const characterName = item.character?.name || "Unknown Character";
        const characterUrl = createCharacterWikipediaArticleUrl(characterName, animeTitle);
        const voiceActor =
          (item.voice_actors || []).find((actor) => actor.language === "Japanese") || item.voice_actors?.[0];
        const voiceActorImage = getPersonImage(voiceActor?.person);
        const voiceActorName = voiceActor?.person?.name || "N/A";
        const voiceActorUrl = voiceActor?.person?.name ? createAuthorWikipediaArticleUrl(voiceActor.person.name) : "";

        return `
          <article class="character-card clickable-person-card">
            <a class="person-card-link" href="${escapeHtml(characterUrl)}" target="_blank" rel="noopener noreferrer">
              ${
                characterImage
                  ? `<img src="${escapeHtml(characterImage)}" alt="${escapeHtml(characterName)}" />`
                  : `<span class="person-fallback-avatar">${escapeHtml(createFallbackInitials(characterName))}</span>`
              }

              <div>
                <strong>${escapeHtml(characterName)}</strong>
                <span>${escapeHtml(item.role || "Character")}</span>
                <span>VA: ${escapeHtml(voiceActorName)}</span>
              </div>
            </a>

            ${
              voiceActorImage && voiceActorUrl
                ? `<a class="voice-actor-mini" href="${escapeHtml(voiceActorUrl)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(voiceActorImage)}" alt="${escapeHtml(voiceActorName)}" /></a>`
                : ""
            }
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
     WEEKLY ANIME CALENDAR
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

  const scheduleCache = new Map();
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
        loadAnimeScheduleDay(Number(button.dataset.dayIndex));
      });
    });

    setupCalendarTimezonePicker();
    updateScheduleClock();
    setInterval(updateScheduleClock, 1000);

    loadAnimeScheduleDay(mondayBasedIndex);
  }

  function getCalendarTimezoneConfig() {
    return ANIME_TIMEZONE_OPTIONS[selectedCalendarTimezone] || ANIME_TIMEZONE_OPTIONS.local;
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
        localStorage.setItem(ANIME_CALENDAR_TIMEZONE_KEY, selectedCalendarTimezone);
        calendarTimezoneMenu.classList.remove("show-timezone-menu");
        calendarTimezoneMenu.setAttribute("aria-hidden", "true");
        calendarTimezoneButton?.classList.remove("active-timezone-button");
        calendarTimezoneButton?.setAttribute("aria-expanded", "false");
        updateTimezoneUI();
        updateScheduleClock();

        if (activeCalendarDayIndex !== null) {
          loadAnimeScheduleDay(activeCalendarDayIndex);
        }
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

  function getTimezoneDateParts(date, timeZone) {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });

    const parts = formatter.formatToParts(date).reduce((acc, part) => {
      if (part.type !== "literal") acc[part.type] = part.value;
      return acc;
    }, {});

    return {
      year: Number(parts.year),
      month: Number(parts.month),
      day: Number(parts.day),
      hour: Number(parts.hour),
      minute: Number(parts.minute),
      second: Number(parts.second)
    };
  }

  function getTimezoneOffsetMinutes(timeZone, date) {
    const parts = getTimezoneDateParts(date, timeZone);
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    return (asUtc - date.getTime()) / 60000;
  }

  function zonedDateTimeToUtc(year, month, day, hour, minute, timeZone) {
    const firstGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
    const firstOffset = getTimezoneOffsetMinutes(timeZone, firstGuess);
    const secondGuess = new Date(firstGuess.getTime() - firstOffset * 60000);
    const secondOffset = getTimezoneOffsetMinutes(timeZone, secondGuess);
    return new Date(firstGuess.getTime() - secondOffset * 60000);
  }

  function getReferenceDateForScheduleDay(dayIndex) {
    const today = new Date();
    const currentMondayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;
    const reference = new Date(today);
    reference.setHours(0, 0, 0, 0);
    reference.setDate(reference.getDate() + (dayIndex - currentMondayIndex));

    return {
      year: reference.getFullYear(),
      month: reference.getMonth() + 1,
      day: reference.getDate()
    };
  }

  function normalizeBroadcastTimezone(value = "") {
    const clean = String(value || "").trim();
    if (!clean || clean.toLowerCase() === "jst") return "Asia/Tokyo";
    if (clean.toLowerCase() === "utc") return "UTC";
    if (clean.includes("/")) return clean;
    return "Asia/Tokyo";
  }

  function convertScheduleTime(timeValue, sourceTimezone, dayIndex) {
    const cleanTime = String(timeValue || "").trim();

    if (!/^\d{1,2}:\d{2}$/.test(cleanTime)) {
      return "TBA";
    }

    const [hour, minute] = cleanTime.split(":").map(Number);
    const reference = getReferenceDateForScheduleDay(dayIndex);
    const sourceTz = normalizeBroadcastTimezone(sourceTimezone);
    const targetTz = getCalendarTimezoneConfig().timeZone;
    const utcDate = zonedDateTimeToUtc(reference.year, reference.month, reference.day, hour, minute, sourceTz);

    return new Intl.DateTimeFormat("en-US", {
      timeZone: targetTz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(utcDate);
  }

  function renderScheduleItem(anime, dayIndex) {
    const sourceTime = anime.broadcast?.time || "";
    const sourceTimezone = anime.broadcast?.timezone || "Asia/Tokyo";
    const time = convertScheduleTime(sourceTime, sourceTimezone, dayIndex);
    const timezoneLabel = getCalendarTimezoneConfig().label;
    const title = anime.title || "Untitled Anime";
    const type = anime.type || "Anime";
    const episodes = anime.episodes ? `${anime.episodes} episodes` : "Episode TBA";

    return `
      <article class="schedule-item" data-mal-id="${anime.mal_id}">
        <div class="schedule-time">${escapeHtml(time)}</div>

        <div class="schedule-title">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(type)} · ${escapeHtml(timezoneLabel)}</span>
        </div>

        <div class="schedule-badge">${escapeHtml(episodes)}</div>
      </article>
    `;
  }

  async function loadAnimeScheduleDay(dayIndex) {
    if (!calendarList) return;

    activeCalendarDayIndex = dayIndex;
    const day = dayData[dayIndex] || dayData[0];
    const isExpanded = expandedCalendarDays.has(dayIndex);
    calendarList.classList.toggle("expanded-calendar-list", isExpanded);
    calendarList.innerHTML = `<p class="loading-text">Loading ${day.label} schedule...</p>`;

    try {
      let animeList = scheduleCache.get(day.key);

      if (!animeList) {
        const result = await apiFetch(
          `https://api.jikan.moe/v4/schedules?filter=${day.key}&sfw=true&limit=25`
        );

        animeList = result.data || [];
        scheduleCache.set(day.key, animeList);
      }

      if (!animeList.length) {
        calendarList.innerHTML = `
          <p class="loading-text">
            No scheduled anime found for ${day.label}.
          </p>
        `;
        return;
      }

      animeList.sort((a, b) => {
        const timeA = a.broadcast?.time || "99:99";
        const timeB = b.broadcast?.time || "99:99";
        return timeA.localeCompare(timeB);
      });

      const visibleList = isExpanded ? animeList : animeList.slice(0, 5);
      const showMoreHtml = !isExpanded && animeList.length > 5
        ? `
          <div class="calendar-show-more-wrap">
            <button class="calendar-show-more-btn" type="button" data-calendar-show-more="${dayIndex}">
              Show More
            </button>
          </div>
        `
        : "";

      calendarList.innerHTML = visibleList.map((anime) => renderScheduleItem(anime, dayIndex)).join("") + showMoreHtml;

      calendarList.querySelectorAll(".schedule-item").forEach((item) => {
        item.addEventListener("click", () => {
          const malId = item.dataset.malId;

          if (malId) {
            openAnimeDetails(malId);
          }
        });
      });
    } catch (error) {
      console.error("Schedule failed:", error);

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

  /* ================================
     INIT
  ================================ */

  async function initAnimePage() {
    setupClickableRowHeadings();
    setupShowMoreGenreRows();

    await loadAnimeAuthState();

    setupAnimeNavbarAuth();
    loadMainContent();
    renderMyAnimeLibraryRow();
    setupLazyRows();
    setupLazyCalendar();
  }

  initAnimePage();

  /* ================================
     ESC KEY
  ================================ */

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAnimeSearchResults();
      closeAnimeDetails();
      closeMyAnimeLibraryModal();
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