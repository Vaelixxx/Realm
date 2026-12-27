/* ================================
   REALM HOME PAGE JS
================================ */

console.log("Home JS loaded");

document.addEventListener("DOMContentLoaded", () => {
  /* ================================
     STORAGE KEYS
  ================================ */

  const ANIME_LIBRARY_KEY = "realm-anime-library";
  const MANGA_LIBRARY_KEY = "realm-manga-library";

  const ANIME_REVIEWS_KEY = "realm-anime-user-reviews";
  const MANGA_REVIEWS_KEY = "realm-manga-user-reviews";

  const PROFILE_DATA_KEY = "realm-profile-data";
  const FOLLOWING_KEY = "realm-following";
  const FOLLOWERS_KEY = "realm-followers";

  const HOME_LIKES_KEY = "realm-home-likes";
  const HOME_COMMENTS_KEY = "realm-home-comments";

  const POSSIBLE_POST_KEYS = [
    "realm-posts",
    "realm-user-posts",
    "realm-post-list",
    "realm-post-data"
  ];

  const POSSIBLE_THREAD_KEYS = [
    "realm-threads",
    "realm-user-threads",
    "realm-thread-list",
    "realm-thread-data"
  ];

  const CACHE_TIME = 1000 * 60 * 8;
  const REQUEST_TIMEOUT = 9000;

  const memoryCache = new Map();

  /* ================================
     ELEMENTS
  ================================ */

  const sidebarProfileImage = document.getElementById("sidebarProfileImage");
  const sidebarProfileName = document.getElementById("sidebarProfileName");
  const sidebarProfileHandle = document.getElementById("sidebarProfileHandle");
  const followersCount = document.getElementById("followersCount");
  const followingCount = document.getElementById("followingCount");
  const openFollowersBtn = document.getElementById("openFollowersBtn");
  const openFollowingBtn = document.getElementById("openFollowingBtn");

  const homeSearchInput = document.getElementById("homeSearchInput");
  const homeSearchClearButton = document.getElementById("homeSearchClearButton");

  const sidebarLinks = document.querySelectorAll(".sidebar-link");
  const mobileFilters = document.querySelectorAll(".mobile-filter");
  const sectionSeeButtons = document.querySelectorAll(".section-see-btn");

  const homeViewTitle = document.getElementById("homeViewTitle");
  const homeViewSubtitle = document.getElementById("homeViewSubtitle");
  const refreshHomeButton = document.getElementById("refreshHomeButton");

  const featuredHero = document.getElementById("featuredHero");
  const featuredHeroTitle = document.getElementById("featuredHeroTitle");
  const featuredHeroDesc = document.getElementById("featuredHeroDesc");
  const heroOpenBtn = document.getElementById("heroOpenBtn");

  const searchResultsSection = document.getElementById("searchResultsSection");
  const searchResultsTitle = document.getElementById("searchResultsTitle");
  const searchResultsCount = document.getElementById("searchResultsCount");
  const searchResultsGrid = document.getElementById("searchResultsGrid");

  const homeFeedGrid = document.getElementById("homeFeedGrid");

  const filterViewSection = document.getElementById("filterViewSection");
  const filterViewLabel = document.getElementById("filterViewLabel");
  const filterViewTitle = document.getElementById("filterViewTitle");
  const filterViewCount = document.getElementById("filterViewCount");
  const filterViewGrid = document.getElementById("filterViewGrid");

  const trendingAnimeRow = document.getElementById("trendingAnimeRow");
  const popularMangaList = document.getElementById("popularMangaList");
  const latestPostsList = document.getElementById("latestPostsList");
  const threadsList = document.getElementById("threadsList");
  const reviewsList = document.getElementById("reviewsList");
  const suggestedUsersList = document.getElementById("suggestedUsersList");
  const watchlistList = document.getElementById("watchlistList");
  const controversialList = document.getElementById("controversialList");
  const activityFeedList = document.getElementById("activityFeedList");
  const rankingList = document.getElementById("rankingList");

  const mediaDetailsModal = document.getElementById("mediaDetailsModal");
  const mediaModalBanner = document.getElementById("mediaModalBanner");
  const mediaModalPoster = document.getElementById("mediaModalPoster");
  const mediaModalType = document.getElementById("mediaModalType");
  const mediaModalTitle = document.getElementById("mediaModalTitle");
  const mediaModalMeta = document.getElementById("mediaModalMeta");
  const mediaModalDesc = document.getElementById("mediaModalDesc");
  const mediaModalGenres = document.getElementById("mediaModalGenres");
  const mediaStatusActions = document.getElementById("mediaStatusActions");
  const mediaUserRating = document.getElementById("mediaUserRating");
  const mediaUserReview = document.getElementById("mediaUserReview");
  const saveMediaReviewBtn = document.getElementById("saveMediaReviewBtn");

  const commentsModal = document.getElementById("commentsModal");
  const commentsModalTitle = document.getElementById("commentsModalTitle");
  const commentPreview = document.getElementById("commentPreview");
  const commentsList = document.getElementById("commentsList");
  const commentInput = document.getElementById("commentInput");
  const sendCommentBtn = document.getElementById("sendCommentBtn");

  const peopleModal = document.getElementById("peopleModal");
  const peopleModalLabel = document.getElementById("peopleModalLabel");
  const peopleModalTitle = document.getElementById("peopleModalTitle");
  const peopleModalList = document.getElementById("peopleModalList");

  const homeToast = document.getElementById("homeToast");

  let currentFilter = "all";
  let searchTimer = null;
  let lastSearchId = 0;
  let featuredItem = null;
  let activeMediaItem = null;
  let activeCommentItemId = null;
  let lastTap = {
    id: "",
    time: 0
  };

  const appState = {
    anime: [],
    manga: [],
    posts: [],
    threads: [],
    reviews: [],
    users: [],
    watchlist: []
  };

  /* ================================
     HELPERS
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

  function truncateText(value = "", max = 160) {
    const text = cleanText(value);
    if (text.length <= max) return text;
    return `${text.slice(0, max).trim()}...`;
  }

  function formatNumber(value) {
    const number = Number(value) || 0;
    if (number >= 1000000) return `${(number / 1000000).toFixed(1)}M`;
    if (number >= 1000) return `${(number / 1000).toFixed(1)}K`;
    return String(number);
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function showToast(message) {
    if (!homeToast) return;

    homeToast.textContent = message;
    homeToast.classList.add("show-toast");

    setTimeout(() => {
      homeToast.classList.remove("show-toast");
    }, 1700);
  }

  function getStoredJson(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value || fallback;
    } catch {
      return fallback;
    }
  }

  function setStoredJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      console.warn("Unable to save to localStorage.");
    }
  }

  function getFirstStoredArray(keys) {
    for (const key of keys) {
      const value = getStoredJson(key, null);

      if (Array.isArray(value)) return value;

      if (value && Array.isArray(value.items)) return value.items;
      if (value && Array.isArray(value.posts)) return value.posts;
      if (value && Array.isArray(value.threads)) return value.threads;
    }

    return [];
  }

  function getProfileData() {
    return getStoredJson(PROFILE_DATA_KEY, {});
  }

  function getAnimeLibrary() {
    return getStoredJson(ANIME_LIBRARY_KEY, {
      planningToWatch: [],
      watching: [],
      completed: []
    });
  }

  function getMangaLibrary() {
    return getStoredJson(MANGA_LIBRARY_KEY, {
      planningToRead: [],
      reading: [],
      read: []
    });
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

  function normalizeSearchText(value = "") {
    return String(value || "").toLowerCase();
  }

  function matchesQuery(text, query) {
    return normalizeSearchText(text).includes(normalizeSearchText(query));
  }

  function getItemId(item) {
    return item.id || `${item.type || item.kind || "item"}-${item.mal_id || item.malId || item.title}`;
  }

  /* ================================
     API FETCH
  ================================ */

  function getStorageCacheKey(url) {
    return `realm-home-cache:${url}`;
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
      /* ignore storage errors */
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
    const cached = getCachedResponse(url);

    if (cached) return cached;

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

  /* ================================
     USERS / FOLLOWERS
  ================================ */

  function getSampleUsers() {
    const profile = getProfileData();

    const currentUser = {
      name: profile.name || "You",
      handle: profile.handle || "@username",
      avatar: profile.profileImage || "../../images/profile.jpg",
      bio: profile.bio || "Anime and manga explorer.",
      followers: 0,
      following: 0,
      type: "user"
    };

    return [
      currentUser,
      {
        name: "Aki Realm",
        handle: "@akiwatcher",
        avatar: "../../images/profile.jpg",
        bio: "Posts anime reviews and weekly watchlists.",
        followers: 214,
        following: 82,
        type: "user"
      },
      {
        name: "Manga Void",
        handle: "@mangavoid",
        avatar: "../../images/profile.jpg",
        bio: "Manga recommendations, panels, and debates.",
        followers: 361,
        following: 64,
        type: "user"
      },
      {
        name: "Neko Threader",
        handle: "@nekothreads",
        avatar: "../../images/profile.jpg",
        bio: "Starts chaotic anime threads.",
        followers: 142,
        following: 90,
        type: "user"
      },
      {
        name: "Risu List",
        handle: "@risulist",
        avatar: "../../images/profile.jpg",
        bio: "Organized lists and ratings.",
        followers: 98,
        following: 33,
        type: "user"
      }
    ];
  }

  function getFollowingUsers() {
    return getStoredJson(FOLLOWING_KEY, []);
  }

  function getFollowerUsers() {
    const saved = getStoredJson(FOLLOWERS_KEY, []);

    if (Array.isArray(saved) && saved.length) {
      return saved;
    }

    return getSampleUsers().slice(1, 4);
  }

  function updateSidebarProfile() {
    const profile = getProfileData();
    const following = getFollowingUsers();
    const followers = getFollowerUsers();

    if (sidebarProfileImage) {
      sidebarProfileImage.src = profile.profileImage || "../../images/profile.jpg";
    }

    if (sidebarProfileName) {
      sidebarProfileName.textContent = profile.name || "Realm User";
    }

    if (sidebarProfileHandle) {
      sidebarProfileHandle.textContent = profile.handle || "@username";
    }

    if (followersCount) {
      followersCount.textContent = formatNumber(followers.length);
    }

    if (followingCount) {
      followingCount.textContent = formatNumber(following.length);
    }
  }

  function toggleFollowUser(handle) {
    if (!handle) return;

    const user = appState.users.find((item) => item.handle === handle);
    if (!user) return;

    const following = getFollowingUsers();
    const exists = following.some((item) => item.handle === handle);

    let updated = [];

    if (exists) {
      updated = following.filter((item) => item.handle !== handle);
      showToast("Unfollowed");
    } else {
      updated = [user, ...following];
      showToast("Following");
    }

    setStoredJson(FOLLOWING_KEY, updated);
    updateSidebarProfile();
    renderUsers();
  }

  function openPeopleModal(type) {
    const list = type === "followers" ? getFollowerUsers() : getFollowingUsers();

    if (peopleModalLabel) {
      peopleModalLabel.textContent = type === "followers" ? "FOLLOWERS" : "FOLLOWING";
    }

    if (peopleModalTitle) {
      peopleModalTitle.textContent = type === "followers" ? "Followers" : "Following";
    }

    if (peopleModalList) {
      if (!list.length) {
        peopleModalList.innerHTML = `<p class="empty-state">No users here yet.</p>`;
      } else {
        peopleModalList.innerHTML = list.map(createUserCard).join("");
      }
    }

    peopleModal?.classList.add("show-modal");
    peopleModal?.setAttribute("aria-hidden", "false");
  }

  /* ================================
     LOCAL DATA
  ================================ */

  function getSamplePosts() {
    const profile = getProfileData();

    return [
      {
        id: "sample-post-1",
        type: "post",
        author: profile.name || "Username",
        handle: profile.handle || "@username",
        avatar: profile.profileImage || "../../images/profile.jpg",
        title: "My updated watchlist",
        text: "I just added a few anime and manga to my list. Need recommendations for something with strong story and clean animation.",
        tags: ["watchlist", "recommendations"],
        likes: 24,
        comments: 8,
        time: "now",
        score: 82
      },
      {
        id: "sample-post-2",
        type: "post",
        author: "Aki Realm",
        handle: "@akiwatcher",
        avatar: "../../images/profile.jpg",
        title: "Best first episode?",
        text: "Which anime has the strongest first episode ever? I feel like a great first episode can carry the entire hype of a show.",
        tags: ["anime", "discussion"],
        likes: 88,
        comments: 31,
        time: "2h",
        score: 94
      },
      {
        id: "sample-post-3",
        type: "post",
        author: "Manga Void",
        handle: "@mangavoid",
        avatar: "../../images/profile.jpg",
        title: "Manga panel appreciation",
        text: "Some manga panels hit harder than entire episodes. Drop the most beautiful panel you remember.",
        tags: ["manga", "art"],
        likes: 57,
        comments: 19,
        time: "5h",
        score: 76
      }
    ];
  }

  function getSampleThreads() {
    return [
      {
        id: "sample-thread-1",
        type: "thread",
        author: "Neko Threader",
        handle: "@nekothreads",
        avatar: "../../images/profile.jpg",
        title: "Is hype ruining anime ratings?",
        text: "Some shows get rated too high while airing and then slowly drop. Is hype making ratings unreliable?",
        tags: ["controversial", "ratings"],
        likes: 44,
        comments: 62,
        time: "1h",
        score: 93,
        controversial: true
      },
      {
        id: "sample-thread-2",
        type: "thread",
        author: "Risu List",
        handle: "@risulist",
        avatar: "../../images/profile.jpg",
        title: "Manual anime lists are annoying",
        text: "Adding every anime manually takes too long. A better anime platform should make tracking easier.",
        tags: ["REALM", "watchlist"],
        likes: 73,
        comments: 26,
        time: "3h",
        score: 89
      },
      {
        id: "sample-thread-3",
        type: "thread",
        author: "Aki Realm",
        handle: "@akiwatcher",
        avatar: "../../images/profile.jpg",
        title: "Sub or dub?",
        text: "The endless debate. Does dub make anime easier to enjoy or does sub keep the original feel better?",
        tags: ["controversial", "anime"],
        likes: 52,
        comments: 80,
        time: "8h",
        score: 91,
        controversial: true
      }
    ];
  }

  function loadLocalPosts() {
    const saved = getFirstStoredArray(POSSIBLE_POST_KEYS);

    if (!saved.length) return getSamplePosts();

    return saved.map((post, index) => ({
      id: post.id || `post-${index}`,
      type: "post",
      author: post.author || post.name || "User",
      handle: post.handle || "@user",
      avatar: post.avatar || post.image || "../../images/profile.jpg",
      title: post.title || "Post",
      text: post.text || post.content || post.body || "",
      tags: post.tags || [],
      likes: post.likes || 0,
      comments: post.comments || 0,
      time: post.time || "recent",
      score: post.score || 50
    }));
  }

  function loadLocalThreads() {
    const saved = getFirstStoredArray(POSSIBLE_THREAD_KEYS);

    if (!saved.length) return getSampleThreads();

    return saved.map((thread, index) => ({
      id: thread.id || `thread-${index}`,
      type: "thread",
      author: thread.author || thread.name || "User",
      handle: thread.handle || "@user",
      avatar: thread.avatar || thread.image || "../../images/profile.jpg",
      title: thread.title || "Thread",
      text: thread.text || thread.content || thread.body || "",
      tags: thread.tags || [],
      likes: thread.likes || 0,
      comments: thread.comments || 0,
      time: thread.time || "recent",
      score: thread.score || 50,
      controversial: thread.controversial || false
    }));
  }

  function loadLocalReviews() {
    const animeReviews = getStoredJson(ANIME_REVIEWS_KEY, {});
    const mangaReviews = getStoredJson(MANGA_REVIEWS_KEY, {});

    const reviews = [
      ...Object.entries(animeReviews).map(([malId, review]) => ({
        id: `anime-review-${malId}`,
        malId,
        type: "review",
        mediaType: "Anime",
        title: review.title || "Anime Review",
        text: review.review || "No review text.",
        rating: review.rating || "N/A",
        author: "You",
        handle: "@you",
        avatar: getProfileData().profileImage || "../../images/profile.jpg",
        time: review.savedAt || "recent",
        likes: review.likes || 0,
        comments: review.comments || 0,
        score: Number(review.rating) || 0
      })),
      ...Object.entries(mangaReviews).map(([malId, review]) => ({
        id: `manga-review-${malId}`,
        malId,
        type: "review",
        mediaType: "Manga",
        title: review.title || "Manga Review",
        text: review.review || "No review text.",
        rating: review.rating || "N/A",
        author: "You",
        handle: "@you",
        avatar: getProfileData().profileImage || "../../images/profile.jpg",
        time: review.savedAt || "recent",
        likes: review.likes || 0,
        comments: review.comments || 0,
        score: Number(review.rating) || 0
      }))
    ];

    if (reviews.length) return reviews;

    return [
      {
        id: "sample-review-1",
        type: "review",
        mediaType: "Anime",
        title: "Solo Leveling",
        text: "Great action and pacing. The fights are clean and the power progression is fun to follow.",
        rating: 8,
        author: "Aki Realm",
        handle: "@akiwatcher",
        avatar: "../../images/profile.jpg",
        time: "4h",
        likes: 42,
        comments: 7,
        score: 8
      },
      {
        id: "sample-review-2",
        type: "review",
        mediaType: "Manga",
        title: "Berserk",
        text: "Dark fantasy with incredible art and emotional storytelling. Not casual, but unforgettable.",
        rating: 10,
        author: "Manga Void",
        handle: "@mangavoid",
        avatar: "../../images/profile.jpg",
        time: "1d",
        likes: 93,
        comments: 18,
        score: 10
      }
    ];
  }

  function flattenLibrary(libraryObject, type) {
    const items = [];

    Object.entries(libraryObject || {}).forEach(([status, list]) => {
      if (!Array.isArray(list)) return;

      list.forEach((item) => {
        items.push({
          ...item,
          status,
          sourceType: type
        });
      });
    });

    return items;
  }

  function loadWatchlist() {
    const anime = flattenLibrary(getAnimeLibrary(), "anime");
    const manga = flattenLibrary(getMangaLibrary(), "manga");

    return [...anime, ...manga];
  }

  function renderHomeLocalData() {
    appState.posts = loadLocalPosts();
    appState.threads = loadLocalThreads();
    appState.reviews = loadLocalReviews();
    appState.users = getSampleUsers();
    appState.watchlist = loadWatchlist();

    updateSidebarProfile();

    renderPosts();
    renderThreads();
    renderReviews();
    renderUsers();
    renderWatchlist();
    renderControversial();
    renderActivityFeed();
    renderRankingList();
  }

  /* ================================
     API CONTENT
  ================================ */

  async function loadTrendingAnime() {
    try {
      const result = await apiFetch("https://api.jikan.moe/v4/top/anime?filter=airing&limit=12");
      appState.anime = result.data || [];
    } catch {
      appState.anime = [];
    }

    renderTrendingAnime();
    renderFeaturedHero();
    renderActivityFeed();
    renderRankingList();
  }

  async function loadPopularManga() {
    try {
      const result = await apiFetch("https://api.jikan.moe/v4/top/manga?limit=10");
      appState.manga = result.data || [];
    } catch {
      appState.manga = [];
    }

    renderPopularManga();
    renderActivityFeed();
    renderRankingList();
  }

  async function searchAnimeAndManga(query) {
    if (!query.trim()) return [];

    const encodedQuery = encodeURIComponent(query.trim());

    try {
      const [animeResult, mangaResult] = await Promise.allSettled([
        apiFetch(`https://api.jikan.moe/v4/anime?q=${encodedQuery}&limit=8`),
        apiFetch(`https://api.jikan.moe/v4/manga?q=${encodedQuery}&limit=8`)
      ]);

      const anime = (animeResult.value?.data || []).map((item) => ({
        type: "anime",
        title: item.title || "Untitled Anime",
        subtitle: `${item.type || "Anime"} · ⭐ ${item.score || "N/A"}`,
        image: getImage(item),
        malId: item.mal_id,
        text: item.synopsis || "",
        raw: item
      }));

      const manga = (mangaResult.value?.data || []).map((item) => ({
        type: "manga",
        title: item.title || "Untitled Manga",
        subtitle: `${item.type || "Manga"} · ⭐ ${item.score || "N/A"}`,
        image: getImage(item),
        malId: item.mal_id,
        text: item.synopsis || "",
        raw: item
      }));

      return [...anime, ...manga];
    } catch {
      return [];
    }
  }

  /* ================================
     LIKES / COMMENTS
  ================================ */

  function getLikesMap() {
    return getStoredJson(HOME_LIKES_KEY, {});
  }

  function saveLikesMap(likesMap) {
    setStoredJson(HOME_LIKES_KEY, likesMap);
  }

  function isLiked(itemId) {
    const likesMap = getLikesMap();
    return Boolean(likesMap[itemId]);
  }

  function getBaseLikeCount(item) {
    return Number(item.likes || 0);
  }

  function getLikeCount(item) {
    const itemId = getItemId(item);
    return getBaseLikeCount(item) + (isLiked(itemId) ? 1 : 0);
  }

  function setLiked(itemId, shouldLike = true) {
    const likesMap = getLikesMap();

    if (shouldLike) {
      likesMap[itemId] = true;
    } else {
      delete likesMap[itemId];
    }

    saveLikesMap(likesMap);
  }

  function toggleLike(itemId) {
    const shouldLike = !isLiked(itemId);
    setLiked(itemId, shouldLike);

    renderHomeLocalData();

    if (currentFilter !== "all") {
      showFilterView(currentFilter);
    }

    const query = homeSearchInput?.value.trim();

    if (query) {
      runSearch(query);
    }
  }

  function likeWithHeart(itemId, card) {
    setLiked(itemId, true);
    showDoubleHeart(card);
    renderHomeLocalData();

    if (currentFilter !== "all") {
      showFilterView(currentFilter);
    }

    const query = homeSearchInput?.value.trim();

    if (query) {
      runSearch(query);
    }
  }

  function showDoubleHeart(card) {
    if (!card) return;

    const oldHeart = card.querySelector(".double-heart-pop");
    oldHeart?.remove();

    const heart = document.createElement("i");
    heart.className = "fa-solid fa-heart double-heart-pop";

    card.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 850);
  }

  function getCommentsMap() {
    return getStoredJson(HOME_COMMENTS_KEY, {});
  }

  function saveCommentsMap(commentsMap) {
    setStoredJson(HOME_COMMENTS_KEY, commentsMap);
  }

  function getComments(itemId) {
    const commentsMap = getCommentsMap();
    return Array.isArray(commentsMap[itemId]) ? commentsMap[itemId] : [];
  }

  function addComment(itemId, text) {
    const cleanComment = cleanText(text);

    if (!cleanComment) return;

    const profile = getProfileData();
    const commentsMap = getCommentsMap();
    const oldComments = getComments(itemId);

    commentsMap[itemId] = [
      {
        id: `comment-${Date.now()}`,
        author: profile.name || "You",
        handle: profile.handle || "@you",
        avatar: profile.profileImage || "../../images/profile.jpg",
        text: cleanComment,
        time: "now"
      },
      ...oldComments
    ];

    saveCommentsMap(commentsMap);
  }

  function getCommentCount(item) {
    const itemId = getItemId(item);
    return Number(item.comments || 0) + getComments(itemId).length;
  }

  function findSocialItem(itemId) {
    return [...appState.posts, ...appState.threads, ...appState.reviews]
      .find((item) => getItemId(item) === itemId);
  }

  function openComments(itemId) {
    activeCommentItemId = itemId;

    const item = findSocialItem(itemId);

    if (!item) return;

    if (commentsModalTitle) {
      commentsModalTitle.textContent = item.title || "Comments";
    }

    if (commentPreview) {
      commentPreview.innerHTML = `
        <strong>${escapeHtml(item.author || "User")}</strong>
        <p>${escapeHtml(truncateText(item.text || "", 220))}</p>
      `;
    }

    renderComments();

    commentsModal?.classList.add("show-modal");
    commentsModal?.setAttribute("aria-hidden", "false");
  }

  function renderComments() {
    if (!commentsList || !activeCommentItemId) return;

    const comments = getComments(activeCommentItemId);

    if (!comments.length) {
      commentsList.innerHTML = `<p class="empty-state">No comments yet. Be first.</p>`;
      return;
    }

    commentsList.innerHTML = comments
      .map((comment) => {
        return `
          <article class="comment-card">
            <strong>${escapeHtml(comment.author)} <span>${escapeHtml(comment.handle)}</span></strong>
            <p>${escapeHtml(comment.text)}</p>
          </article>
        `;
      })
      .join("");
  }

  /* ================================
     CARD TEMPLATES
  ================================ */

  function createMediaCard(item, type) {
    const image = getImage(item);
    const title = item.title || "Untitled";
    const score = item.score || "N/A";
    const meta = type === "anime"
      ? `${item.type || "Anime"} · ${item.episodes || "?"} eps`
      : `${item.type || "Manga"} · ${item.chapters || "?"} chapters`;

    return `
      <article class="media-card" data-open-type="${type}" data-mal-id="${escapeHtml(item.mal_id)}">
        <div class="media-poster-wrap">
          <img src="${escapeHtml(image)}" alt="${escapeHtml(title)}" loading="lazy" />
          <span class="media-badge">⭐ ${escapeHtml(score)}</span>
        </div>

        <div class="media-body">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(meta)}</span>
        </div>
      </article>
    `;
  }

  function createSmallMediaCard(item, type) {
    const image = getImage(item);
    const title = item.title || "Untitled";
    const score = item.score || "N/A";

    return `
      <article class="small-media-card" data-open-type="${type}" data-mal-id="${escapeHtml(item.mal_id)}">
        <img src="${escapeHtml(image)}" alt="${escapeHtml(title)}" loading="lazy" />

        <div>
          <strong>${escapeHtml(title)}</strong>
          <span>${type.toUpperCase()} · ⭐ ${escapeHtml(score)}</span>
        </div>
      </article>
    `;
  }

  function createSavedMediaCard(item) {
    const type = item.sourceType || item.type || "anime";
    const title = item.title || "Untitled";
    const image = item.image || getImage(item);
    const status = item.status || "saved";
    const malId = item.mal_id || item.malId || "";

    return `
      <article class="small-media-card" data-open-type="${escapeHtml(type)}" data-mal-id="${escapeHtml(malId)}">
        <img src="${escapeHtml(image)}" alt="${escapeHtml(title)}" loading="lazy" />

        <div>
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(type.toUpperCase())} · ${escapeHtml(formatStatus(status))}</span>
        </div>
      </article>
    `;
  }

  function createSocialCard(item) {
    const itemId = getItemId(item);
    const typeLabel = item.type === "thread" ? "Thread" : "Post";
    const liked = isLiked(itemId);
    const likeCount = getLikeCount(item);
    const commentCount = getCommentCount(item);

    return `
      <article class="social-card likeable-card" data-like-id="${escapeHtml(itemId)}">
        <div class="social-top">
          <img class="social-avatar" src="${escapeHtml(item.avatar)}" alt="${escapeHtml(item.author)}" />

          <div>
            <strong>${escapeHtml(item.author)}</strong>
            <span>${escapeHtml(item.handle)} · ${escapeHtml(item.time)} · ${typeLabel}</span>
          </div>
        </div>

        <p>
          <strong>${escapeHtml(item.title || typeLabel)}</strong><br />
          ${escapeHtml(truncateText(item.text, 180))}
        </p>

        <div class="social-actions">
          <button class="${liked ? "liked" : ""}" type="button" data-toggle-like="${escapeHtml(itemId)}">
            <i class="${liked ? "fa-solid" : "fa-regular"} fa-heart"></i>
            <span>${formatNumber(likeCount)}</span> Likes
          </button>

          <button type="button" data-open-comments="${escapeHtml(itemId)}">
            <i class="fa-regular fa-comment"></i>
            <span>${formatNumber(commentCount)}</span> Comments
          </button>

          <button type="button">
            <i class="fa-solid fa-share"></i>
            Share
          </button>
        </div>
      </article>
    `;
  }

  function createReviewCard(item) {
    const itemId = getItemId(item);
    const liked = isLiked(itemId);
    const likeCount = getLikeCount(item);
    const commentCount = getCommentCount(item);

    return `
      <article class="review-card likeable-card" data-like-id="${escapeHtml(itemId)}">
        <div class="review-top">
          <img class="social-avatar" src="${escapeHtml(item.avatar)}" alt="${escapeHtml(item.author)}" />

          <div>
            <strong>${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.mediaType || "Review")} · ⭐ ${escapeHtml(item.rating)} / 10 · ${escapeHtml(item.author)}</span>
          </div>
        </div>

        <p>${escapeHtml(truncateText(item.text, 190))}</p>

        <div class="social-actions">
          <button class="${liked ? "liked" : ""}" type="button" data-toggle-like="${escapeHtml(itemId)}">
            <i class="${liked ? "fa-solid" : "fa-regular"} fa-heart"></i>
            <span>${formatNumber(likeCount)}</span> Likes
          </button>

          <button type="button" data-open-comments="${escapeHtml(itemId)}">
            <i class="fa-regular fa-comment"></i>
            <span>${formatNumber(commentCount)}</span> Comments
          </button>
        </div>
      </article>
    `;
  }

  function createUserCard(user) {
    const following = getFollowingUsers();
    const isFollowing = following.some((item) => item.handle === user.handle);

    return `
      <article class="user-card" data-user-handle="${escapeHtml(user.handle)}">
        <img class="user-avatar" src="${escapeHtml(user.avatar)}" alt="${escapeHtml(user.name)}" />

        <div>
          <strong>${escapeHtml(user.name)}</strong>
          <span>${escapeHtml(user.handle)} · ${formatNumber(user.followers || 0)} followers</span>
        </div>

        <button class="follow-mini-btn" type="button" data-follow-user="${escapeHtml(user.handle)}">
          ${isFollowing ? "Following" : "Follow"}
        </button>
      </article>
    `;
  }

  function createResultCard(result) {
    if (result.type === "anime" || result.type === "manga") {
      return `
        <article class="result-card" data-open-type="${result.type}" data-mal-id="${escapeHtml(result.malId)}">
          <div class="result-type">${escapeHtml(result.type)}</div>

          <div class="result-media">
            <img src="${escapeHtml(result.image)}" alt="${escapeHtml(result.title)}" loading="lazy" />

            <div>
              <strong>${escapeHtml(result.title)}</strong>
              <span>${escapeHtml(result.subtitle)}</span>
            </div>
          </div>
        </article>
      `;
    }

    if (result.type === "user") {
      return `
        <article class="result-card">
          <div class="result-type">User</div>

          <div class="result-top">
            <img class="result-avatar" src="${escapeHtml(result.avatar)}" alt="${escapeHtml(result.name)}" />

            <div>
              <strong>${escapeHtml(result.name)}</strong>
              <span>${escapeHtml(result.handle)}</span>
            </div>
          </div>

          <p>${escapeHtml(result.bio || "REALM user")}</p>
        </article>
      `;
    }

    if (result.type === "review") {
      return createReviewCard(result);
    }

    if (result.type === "post" || result.type === "thread") {
      return createSocialCard(result);
    }

    return `
      <article class="result-card">
        <div class="result-type">${escapeHtml(result.type || "Result")}</div>
        <strong>${escapeHtml(result.title || "Result")}</strong>
        <p>${escapeHtml(truncateText(result.text || "", 150))}</p>
      </article>
    `;
  }

  function createRankingCard(item, index) {
    const type = item.kind || item.type || "item";
    const title = item.title || "Untitled";
    const score = item.rankScore || item.score || item.rating || 0;

    return `
      <article class="ranking-card">
        <div class="rank-number">${index + 1}</div>

        <div>
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(type.toUpperCase())}</span>
        </div>

        <div class="rank-score">${formatNumber(Math.round(score))}</div>
      </article>
    `;
  }

  function formatStatus(status) {
    const labels = {
      planningToWatch: "Planning",
      watching: "Watching",
      completed: "Completed",
      planningToRead: "Planning",
      reading: "Reading",
      read: "Read"
    };

    return labels[status] || status;
  }

  /* ================================
     RENDER SECTIONS
  ================================ */

  function renderFeaturedHero() {
    if (!appState.anime.length) return;

    featuredItem = appState.anime[0];

    const title = featuredItem.title || "Featured Anime";
    const image = getImage(featuredItem);
    const desc = featuredItem.synopsis || "Open the details popup to learn more and add it to your list.";

    if (featuredHero) {
      featuredHero.style.backgroundImage = `url("${image}")`;
    }

    if (featuredHeroTitle) {
      featuredHeroTitle.textContent = title;
    }

    if (featuredHeroDesc) {
      featuredHeroDesc.textContent = truncateText(desc, 180);
    }
  }

  function renderTrendingAnime() {
    if (!trendingAnimeRow) return;

    if (!appState.anime.length) {
      trendingAnimeRow.innerHTML = `<p class="empty-state">Unable to load trending anime.</p>`;
      return;
    }

    trendingAnimeRow.innerHTML = appState.anime
      .slice(0, 8)
      .map((anime) => createMediaCard(anime, "anime"))
      .join("");
  }

  function renderPopularManga() {
    if (!popularMangaList) return;

    if (!appState.manga.length) {
      popularMangaList.innerHTML = `<p class="empty-state">Unable to load manga.</p>`;
      return;
    }

    popularMangaList.innerHTML = appState.manga
      .slice(0, 6)
      .map((manga) => createSmallMediaCard(manga, "manga"))
      .join("");
  }

  function renderPosts() {
    if (!latestPostsList) return;

    latestPostsList.innerHTML = appState.posts
      .slice(0, 4)
      .map(createSocialCard)
      .join("");
  }

  function renderThreads() {
    if (!threadsList) return;

    threadsList.innerHTML = appState.threads
      .slice(0, 4)
      .map(createSocialCard)
      .join("");
  }

  function renderReviews() {
    if (!reviewsList) return;

    reviewsList.innerHTML = appState.reviews
      .slice(0, 4)
      .map(createReviewCard)
      .join("");
  }

  function renderUsers() {
    if (!suggestedUsersList) return;

    suggestedUsersList.innerHTML = appState.users
      .slice(0, 5)
      .map(createUserCard)
      .join("");
  }

  function renderWatchlist() {
    if (!watchlistList) return;

    if (!appState.watchlist.length) {
      watchlistList.innerHTML = `
        <p class="empty-state">
          Nothing in your watchlist yet. Add anime or manga from their pages.
        </p>
      `;
      return;
    }

    watchlistList.innerHTML = appState.watchlist
      .slice(0, 6)
      .map(createSavedMediaCard)
      .join("");
  }

  function renderControversial() {
    if (!controversialList) return;

    const controversial = getControversialItems();

    if (!controversial.length) {
      controversialList.innerHTML = `<p class="empty-state">No controversial threads yet.</p>`;
      return;
    }

    controversialList.innerHTML = controversial
      .slice(0, 4)
      .map(createSocialCard)
      .join("");
  }

  function renderActivityFeed() {
    if (!activityFeedList) return;

    const activity = [
      ...appState.posts.slice(0, 2),
      ...appState.threads.slice(0, 2),
      ...appState.reviews.slice(0, 2)
    ]
      .sort((a, b) => Number(b.score || 0) - Number(a.score || 0));

    if (!activity.length) {
      activityFeedList.innerHTML = `<p class="empty-state">No activity yet.</p>`;
      return;
    }

    activityFeedList.innerHTML = activity
      .map((item) => item.type === "review" ? createReviewCard(item) : createSocialCard(item))
      .join("");
  }

  function renderRankingList() {
    if (!rankingList) return;

    const items = getItemsForFilter("top-rated").slice(0, 5);

    if (!items.length) {
      rankingList.innerHTML = `<p class="empty-state">No rankings yet.</p>`;
      return;
    }

    rankingList.innerHTML = items.map(createRankingCard).join("");
  }

  /* ================================
     FILTERS
  ================================ */

  const filterInfo = {
    all: {
      title: "For You",
      subtitle: "A mixed feed from across REALM.",
      label: "HOME"
    },
    trending: {
      title: "Trending",
      subtitle: "Trending anime, manga, posts, threads, and reviews.",
      label: "TRENDING"
    },
    controversial: {
      title: "Controversial",
      subtitle: "Debates and active discussion topics.",
      label: "DEBATE"
    },
    "top-rated": {
      title: "Top Rated",
      subtitle: "Top anime, manga, reviews, posts, and threads.",
      label: "RATINGS"
    },
    anime: {
      title: "Anime",
      subtitle: "Trending and searched anime.",
      label: "ANIME"
    },
    manga: {
      title: "Manga",
      subtitle: "Popular manga and saved manga.",
      label: "MANGA"
    },
    posts: {
      title: "Posts",
      subtitle: "Latest user posts.",
      label: "POSTS"
    },
    threads: {
      title: "Threads",
      subtitle: "Active discussion threads.",
      label: "THREADS"
    },
    reviews: {
      title: "Reviews",
      subtitle: "Anime and manga reviews.",
      label: "REVIEWS"
    },
    users: {
      title: "Suggested Users",
      subtitle: "Profiles you may want to follow.",
      label: "USERS"
    },
    watchlist: {
      title: "Watchlist",
      subtitle: "Anime and manga you saved.",
      label: "YOUR LIST"
    },
    following: {
      title: "Following",
      subtitle: "People you follow.",
      label: "FOLLOWING"
    }
  };

  function getItemsForFilter(filter) {
    if (filter === "trending") {
      const anime = appState.anime.map((item) => ({
        ...item,
        kind: "anime",
        raw: item,
        rankScore: Number(item.score) || 0
      }));

      const manga = appState.manga.map((item) => ({
        ...item,
        kind: "manga",
        raw: item,
        rankScore: Number(item.score) || 0
      }));

      const posts = appState.posts.map((item) => ({
        ...item,
        type: "post",
        rankScore:
          Number(item.score || 0) +
          Number(item.likes || 0) * 1.1 +
          Number(item.comments || 0) * 1.2
      }));

      const threads = appState.threads.map((item) => ({
        ...item,
        type: "thread",
        rankScore:
          Number(item.score || 0) +
          Number(item.likes || 0) +
          Number(item.comments || 0) * 1.5
      }));

      const reviews = appState.reviews.map((item) => ({
        ...item,
        type: "review",
        rankScore:
          Number(item.rating || 0) * 10 +
          Number(item.likes || 0) +
          Number(item.comments || 0)
      }));

      return [...anime, ...manga, ...posts, ...threads, ...reviews]
        .sort((a, b) => Number(b.rankScore || 0) - Number(a.rankScore || 0))
        .slice(0, 50);
    }

    if (filter === "anime") {
      return appState.anime.map((item) => ({
        ...item,
        kind: "anime",
        raw: item
      }));
    }

    if (filter === "manga") {
      return appState.manga.map((item) => ({
        ...item,
        kind: "manga",
        raw: item
      }));
    }

    if (filter === "posts") return appState.posts;
    if (filter === "threads") return appState.threads;
    if (filter === "reviews") return appState.reviews;
    if (filter === "users") return appState.users;
    if (filter === "watchlist") return appState.watchlist;

    if (filter === "following") {
      return getFollowingUsers().map((user) => ({
        ...user,
        type: "user"
      }));
    }

    if (filter === "controversial") {
      return getControversialItems();
    }

    if (filter === "top-rated") {
      const anime = appState.anime.map((item) => ({
        ...item,
        kind: "anime",
        raw: item,
        rankScore: Number(item.score) || 0
      }));

      const manga = appState.manga.map((item) => ({
        ...item,
        kind: "manga",
        raw: item,
        rankScore: Number(item.score) || 0
      }));

      const posts = appState.posts.map((item) => ({
        ...item,
        type: "post",
        rankScore:
          Number(item.score || 0) +
          Number(item.likes || 0) * 1.2 +
          Number(item.comments || 0) * 0.8
      }));

      const threads = appState.threads.map((item) => ({
        ...item,
        type: "thread",
        rankScore:
          Number(item.score || 0) +
          Number(item.likes || 0) +
          Number(item.comments || 0) * 1.4
      }));

      const reviews = appState.reviews.map((item) => ({
        ...item,
        type: "review",
        rankScore:
          Number(item.rating || 0) * 10 +
          Number(item.likes || 0) +
          Number(item.comments || 0)
      }));

      return [...anime, ...manga, ...posts, ...threads, ...reviews]
        .sort((a, b) => Number(b.rankScore || 0) - Number(a.rankScore || 0))
        .slice(0, 50);
    }

    return [];
  }

  function getControversialItems() {
    return [...appState.posts, ...appState.threads]
      .filter((item) => {
        const text = `${item.title} ${item.text} ${(item.tags || []).join(" ")}`.toLowerCase();

        return (
          item.controversial ||
          text.includes("controversial") ||
          text.includes("debate") ||
          text.includes("overrated") ||
          text.includes("underrated") ||
          Number(item.comments) > Number(item.likes)
        );
      })
      .sort((a, b) => Number(b.comments || 0) - Number(a.comments || 0));
  }

  function setFilter(filter) {
    currentFilter = filter || "all";

    const info = filterInfo[currentFilter] || filterInfo.all;

    if (homeViewTitle) homeViewTitle.textContent = info.title;
    if (homeViewSubtitle) homeViewSubtitle.textContent = info.subtitle;

    sidebarLinks.forEach((button) => {
      button.classList.toggle("active-sidebar-link", button.dataset.homeFilter === currentFilter);
    });

    mobileFilters.forEach((button) => {
      button.classList.toggle("active-mobile-filter", button.dataset.homeFilter === currentFilter);
    });

    const hasSearch = homeSearchInput?.value.trim();

    if (hasSearch) {
      runSearch(hasSearch);
      return;
    }

    if (currentFilter === "all") {
      showMainFeed();
      return;
    }

    showFilterView(currentFilter);
  }

  function showMainFeed() {
    searchResultsSection?.classList.remove("show-section");
    filterViewSection?.classList.remove("show-section");

    if (homeFeedGrid) {
      homeFeedGrid.style.display = "grid";
    }
  }

  function showFilterView(filter) {
    const items = getItemsForFilter(filter);
    const info = filterInfo[filter] || filterInfo.all;

    searchResultsSection?.classList.remove("show-section");

    if (homeFeedGrid) {
      homeFeedGrid.style.display = "none";
    }

    filterViewSection?.classList.add("show-section");

    if (filterViewLabel) filterViewLabel.textContent = info.label;
    if (filterViewTitle) filterViewTitle.textContent = info.title;
    if (filterViewCount) filterViewCount.textContent = `${items.length} items`;

    if (!filterViewGrid) return;

    filterViewGrid.classList.toggle(
      "list-mode",
      ["posts", "threads", "reviews", "users", "controversial", "following"].includes(filter)
    );

    if (!items.length) {
      filterViewGrid.innerHTML = `<p class="empty-state">Nothing to show here yet.</p>`;
      return;
    }

    filterViewGrid.innerHTML = items
      .map((item) => {
        if (item.kind === "anime" || item.kind === "manga") {
          return createMediaCard(item.raw || item, item.kind);
        }

        if (item.sourceType || item.mal_id) {
          return createSavedMediaCard(item);
        }

        if (item.type === "post" || item.type === "thread") {
          return createSocialCard(item);
        }

        if (item.type === "review") {
          return createReviewCard(item);
        }

        if (item.type === "user") {
          return createUserCard(item);
        }

        return createResultCard(item);
      })
      .join("");
  }

  /* ================================
     SEARCH
  ================================ */

  function getLocalSearchResults(query) {
    const results = [];

    appState.posts.forEach((item) => {
      const text = `${item.title} ${item.text} ${item.author} ${item.handle} ${(item.tags || []).join(" ")}`;

      if (matchesQuery(text, query)) {
        results.push(item);
      }
    });

    appState.threads.forEach((item) => {
      const text = `${item.title} ${item.text} ${item.author} ${item.handle} ${(item.tags || []).join(" ")}`;

      if (matchesQuery(text, query)) {
        results.push(item);
      }
    });

    appState.reviews.forEach((item) => {
      const text = `${item.title} ${item.text} ${item.author} ${item.handle} ${item.mediaType}`;

      if (matchesQuery(text, query)) {
        results.push(item);
      }
    });

    appState.users.forEach((user) => {
      const text = `${user.name} ${user.handle} ${user.bio}`;

      if (matchesQuery(text, query)) {
        results.push(user);
      }
    });

    appState.watchlist.forEach((item) => {
      const text = `${item.title} ${item.sourceType} ${item.status}`;

      if (matchesQuery(text, query)) {
        results.push({
          type: item.sourceType || "anime",
          title: item.title || "Saved Item",
          subtitle: `${item.sourceType || "Media"} · ${formatStatus(item.status || "saved")}`,
          image: item.image || getImage(item),
          malId: item.mal_id || item.malId,
          text: "",
          raw: item
        });
      }
    });

    return results;
  }

  async function runSearch(query) {
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      searchResultsSection?.classList.remove("show-section");

      if (currentFilter === "all") {
        showMainFeed();
      } else {
        showFilterView(currentFilter);
      }

      return;
    }

    const searchId = ++lastSearchId;

    if (homeFeedGrid) {
      homeFeedGrid.style.display = "none";
    }

    filterViewSection?.classList.remove("show-section");
    searchResultsSection?.classList.add("show-section");

    if (searchResultsTitle) {
      searchResultsTitle.textContent = `Results for “${cleanQuery}”`;
    }

    if (searchResultsGrid) {
      searchResultsGrid.innerHTML = `<div class="loading-card">Searching everything...</div>`;
    }

    const localResults = getLocalSearchResults(cleanQuery);
    const apiResults = await searchAnimeAndManga(cleanQuery);

    if (searchId !== lastSearchId) return;

    const allResults = [...apiResults, ...localResults];

    if (searchResultsCount) {
      searchResultsCount.textContent = `${allResults.length} found`;
    }

    if (!searchResultsGrid) return;

    if (!allResults.length) {
      searchResultsGrid.innerHTML = `
        <p class="empty-state">
          No results found. Try searching anime, manga, posts, threads, reviews, or usernames.
        </p>
      `;
      return;
    }

    searchResultsGrid.innerHTML = allResults
      .map(createResultCard)
      .join("");
  }

  function handleSearchInput(value) {
    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {
      runSearch(value);
    }, 320);
  }

  function setupNavbarSearch() {
    function hookNavbarSearch() {
      const searchInput = document.getElementById("realmSearchInput");
      const searchButton = document.getElementById("realmSearchButton");
      const clearButton = document.getElementById("realmSearchClearButton");

      if (!searchInput) return false;
      if (searchInput.dataset.homeSearchHooked === "true") return true;

      searchInput.dataset.homeSearchHooked = "true";
      searchInput.placeholder = "Search REALM...";
      searchInput.dataset.i18nPlaceholder = "search.home.placeholder";

      searchInput.addEventListener("input", () => {
        if (homeSearchInput && homeSearchInput.value !== searchInput.value) {
          homeSearchInput.value = searchInput.value;
        }

        handleSearchInput(searchInput.value);
      });

      searchButton?.addEventListener("click", (event) => {
        event.preventDefault();

        if (homeSearchInput) {
          homeSearchInput.value = searchInput.value;
        }

        runSearch(searchInput.value);
      });

      clearButton?.addEventListener("click", () => {
        searchInput.value = "";

        if (homeSearchInput) {
          homeSearchInput.value = "";
        }

        runSearch("");
      });

      return true;
    }

    window.addEventListener("realmPageSearch", (event) => {
      if (event.detail?.page !== "home") return;

      const query = event.detail.query || "";

      if (homeSearchInput) {
        homeSearchInput.value = query;
      }

      runSearch(query);
    });

    if (!hookNavbarSearch()) {
      window.addEventListener("realmNavbarReady", hookNavbarSearch);
      setTimeout(hookNavbarSearch, 800);
    }
  }

  /* ================================
     MEDIA DETAILS MODAL
  ================================ */

  async function openMediaDetails(type, malId) {
    if (!type || !malId) return;

    activeMediaItem = {
      type,
      malId
    };

    mediaDetailsModal?.classList.add("show-modal");
    mediaDetailsModal?.setAttribute("aria-hidden", "false");

    if (mediaModalTitle) mediaModalTitle.textContent = "Loading...";
    if (mediaModalDesc) mediaModalDesc.textContent = "Unable to load? Wait a moment and try again.";

    try {
      const result = await apiFetch(`https://api.jikan.moe/v4/${type}/${malId}/full`);
      const item = result.data;

      activeMediaItem = {
        type,
        malId,
        item
      };

      renderMediaModal(type, item);
    } catch {
      const fallback = findMediaFromState(type, malId);

      if (fallback) {
        activeMediaItem = {
          type,
          malId,
          item: fallback
        };

        renderMediaModal(type, fallback);
      } else {
        if (mediaModalTitle) mediaModalTitle.textContent = "Unable to load";
        if (mediaModalDesc) mediaModalDesc.textContent = "Please try again later.";
      }
    }
  }

  function findMediaFromState(type, malId) {
    const list = type === "anime" ? appState.anime : appState.manga;
    return list.find((item) => String(item.mal_id) === String(malId));
  }

  function renderMediaModal(type, item) {
    const image = getImage(item);
    const title = item.title || "Untitled";
    const synopsis = item.synopsis || "No description available.";

    if (mediaModalBanner) {
      mediaModalBanner.style.backgroundImage = `url("${image}")`;
    }

    if (mediaModalPoster) {
      mediaModalPoster.src = image;
      mediaModalPoster.alt = title;
    }

    if (mediaModalType) {
      mediaModalType.textContent = type.toUpperCase();
    }

    if (mediaModalTitle) {
      mediaModalTitle.textContent = title;
    }

    if (mediaModalDesc) {
      mediaModalDesc.textContent = synopsis;
    }

    if (mediaModalMeta) {
      const meta = [
        `⭐ ${item.score || "N/A"}`,
        item.type || type,
        item.status || "",
        type === "anime" ? `${item.episodes || "?"} eps` : `${item.chapters || "?"} chapters`
      ].filter(Boolean);

      mediaModalMeta.innerHTML = meta
        .map((value) => `<span>${escapeHtml(value)}</span>`)
        .join("");
    }

    if (mediaModalGenres) {
      mediaModalGenres.innerHTML = (item.genres || [])
        .slice(0, 8)
        .map((genre) => `<span>${escapeHtml(genre.name)}</span>`)
        .join("");
    }

    renderMediaStatusButtons(type, item);
    loadUserReview(type, item.mal_id, item.title);
  }

  function renderMediaStatusButtons(type, item) {
    if (!mediaStatusActions) return;

    const buttons = type === "anime"
      ? [
          { value: "planningToWatch", label: "Plan to Watch" },
          { value: "watching", label: "Watching" },
          { value: "completed", label: "Completed" }
        ]
      : [
          { value: "planningToRead", label: "Plan to Read" },
          { value: "reading", label: "Reading" },
          { value: "read", label: "Read" }
        ];

    const activeStatus = getMediaStatus(type, item.mal_id);

    mediaStatusActions.innerHTML = buttons
      .map((button) => {
        return `
          <button
            class="status-btn ${activeStatus === button.value ? "active-status" : ""}"
            type="button"
            data-save-media-status="${button.value}"
          >
            ${button.label}
          </button>
        `;
      })
      .join("");
  }

  function getMediaStatus(type, malId) {
    const library = type === "anime" ? getAnimeLibrary() : getMangaLibrary();

    for (const [status, list] of Object.entries(library)) {
      if (!Array.isArray(list)) continue;

      if (list.some((item) => String(item.mal_id || item.malId) === String(malId))) {
        return status;
      }
    }

    return "";
  }

  function saveMediaToLibrary(type, item, status) {
    const key = type === "anime" ? ANIME_LIBRARY_KEY : MANGA_LIBRARY_KEY;
    const library = type === "anime" ? getAnimeLibrary() : getMangaLibrary();

    Object.keys(library).forEach((listKey) => {
      library[listKey] = Array.isArray(library[listKey])
        ? library[listKey].filter((oldItem) => String(oldItem.mal_id || oldItem.malId) !== String(item.mal_id))
        : [];
    });

    if (!Array.isArray(library[status])) {
      library[status] = [];
    }

    library[status].unshift({
      mal_id: item.mal_id,
      title: item.title,
      image: getImage(item),
      score: item.score,
      type,
      savedAt: new Date().toISOString()
    });

    setStoredJson(key, library);

    appState.watchlist = loadWatchlist();
    renderWatchlist();
    renderMediaStatusButtons(type, item);

    showToast("Saved to your list");
  }

  function getReviewKey(type) {
    return type === "anime" ? ANIME_REVIEWS_KEY : MANGA_REVIEWS_KEY;
  }

  function loadUserReview(type, malId) {
    const reviews = getStoredJson(getReviewKey(type), {});
    const review = reviews[malId];

    if (mediaUserRating) {
      mediaUserRating.value = review?.rating || "";
    }

    if (mediaUserReview) {
      mediaUserReview.value = review?.review || "";
    }
  }

  function saveUserReview() {
    if (!activeMediaItem?.item) return;

    const type = activeMediaItem.type;
    const item = activeMediaItem.item;
    const key = getReviewKey(type);
    const reviews = getStoredJson(key, {});

    reviews[item.mal_id] = {
      title: item.title,
      rating: mediaUserRating?.value || "",
      review: mediaUserReview?.value || "",
      savedAt: new Date().toISOString()
    };

    setStoredJson(key, reviews);

    appState.reviews = loadLocalReviews();
    renderReviews();
    renderActivityFeed();

    showToast("Review saved");
  }

  /* ================================
     EVENTS
  ================================ */

  function setupEvents() {
    homeSearchInput?.addEventListener("input", () => {
      const value = homeSearchInput.value;
      const navbarSearchInput = document.getElementById("realmSearchInput");

      if (navbarSearchInput && navbarSearchInput.value !== value) {
        navbarSearchInput.value = value;
      }

      handleSearchInput(value);
    });

    homeSearchClearButton?.addEventListener("click", () => {
      if (homeSearchInput) {
        homeSearchInput.value = "";
      }

      const navbarSearchInput = document.getElementById("realmSearchInput");

      if (navbarSearchInput) {
        navbarSearchInput.value = "";
      }

      runSearch("");
    });

    document.querySelectorAll("[data-quick-search]").forEach((button) => {
      button.addEventListener("click", () => {
        const query = button.dataset.quickSearch || "";

        if (homeSearchInput) {
          homeSearchInput.value = query;
        }

        const navbarSearchInput = document.getElementById("realmSearchInput");

        if (navbarSearchInput) {
          navbarSearchInput.value = query;
        }

        runSearch(query);
      });
    });

    [...sidebarLinks, ...mobileFilters, ...sectionSeeButtons].forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.homeFilter;

        if (!filter) return;

        if (homeSearchInput) {
          homeSearchInput.value = "";
        }

        const navbarSearchInput = document.getElementById("realmSearchInput");

        if (navbarSearchInput) {
          navbarSearchInput.value = "";
        }

        setFilter(filter);
      });
    });

    refreshHomeButton?.addEventListener("click", async () => {
      showToast("Refreshing home...");

      renderHomeLocalData();

      await Promise.allSettled([
        loadTrendingAnime(),
        loadPopularManga()
      ]);

      setFilter(currentFilter);
      showToast("Home refreshed");
    });

    heroOpenBtn?.addEventListener("click", () => {
      if (featuredItem?.mal_id) {
        openMediaDetails("anime", featuredItem.mal_id);
      }
    });

    openFollowersBtn?.addEventListener("click", () => {
      openPeopleModal("followers");
    });

    openFollowingBtn?.addEventListener("click", () => {
      openPeopleModal("following");
    });

    saveMediaReviewBtn?.addEventListener("click", saveUserReview);

    sendCommentBtn?.addEventListener("click", () => {
      if (!activeCommentItemId) return;

      addComment(activeCommentItemId, commentInput?.value || "");

      if (commentInput) {
        commentInput.value = "";
      }

      renderComments();
      renderHomeLocalData();

      if (currentFilter !== "all") {
        showFilterView(currentFilter);
      }

      showToast("Comment added");
    });

    document.addEventListener("click", (event) => {
      const closeTarget = event.target.closest("[data-close-modal]");

      if (closeTarget) {
        const modal = closeTarget.dataset.closeModal;

        if (modal === "media") closeModal(mediaDetailsModal);
        if (modal === "comments") closeModal(commentsModal);
        if (modal === "people") closeModal(peopleModal);
        return;
      }

      const statusButton = event.target.closest("[data-save-media-status]");

      if (statusButton && activeMediaItem?.item) {
        saveMediaToLibrary(
          activeMediaItem.type,
          activeMediaItem.item,
          statusButton.dataset.saveMediaStatus
        );
        return;
      }

      const likeButton = event.target.closest("[data-toggle-like]");

      if (likeButton) {
        toggleLike(likeButton.dataset.toggleLike);
        return;
      }

      const commentButton = event.target.closest("[data-open-comments]");

      if (commentButton) {
        openComments(commentButton.dataset.openComments);
        return;
      }

      const followButton = event.target.closest("[data-follow-user]");

      if (followButton) {
        toggleFollowUser(followButton.dataset.followUser);
        return;
      }

      const mediaCard = event.target.closest("[data-open-type][data-mal-id]");

      if (mediaCard) {
        const type = mediaCard.dataset.openType;
        const malId = mediaCard.dataset.malId;

        openMediaDetails(type, malId);
      }
    });

    document.addEventListener("click", (event) => {
      const card = event.target.closest(".likeable-card");

      if (!card) return;

      if (event.target.closest("button, a, input, textarea, select")) {
        return;
      }

      const itemId = card.dataset.likeId;

      if (!itemId) return;

      const now = Date.now();

      if (lastTap.id === itemId && now - lastTap.time < 360) {
        likeWithHeart(itemId, card);
        lastTap = { id: "", time: 0 };
        return;
      }

      lastTap = {
        id: itemId,
        time: now
      };
    });

    window.addEventListener("storage", () => {
      renderHomeLocalData();
      setFilter(currentFilter);
    });
  }

  function closeModal(modalElement) {
    modalElement?.classList.remove("show-modal");
    modalElement?.setAttribute("aria-hidden", "true");
  }

  /* ================================
     INIT
  ================================ */

  async function initHome() {
    renderHomeLocalData();
    setupEvents();
    setupNavbarSearch();

    showMainFeed();

    await Promise.allSettled([
      loadTrendingAnime(),
      loadPopularManga()
    ]);

    setFilter("all");
  }

  initHome();
});