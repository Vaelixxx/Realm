/* ================================
   REALM VIEW PROFILE JS
================================ */

console.log("View Profile JS loaded");

document.addEventListener("DOMContentLoaded", () => {
  /* ================================
     API BASE
  ================================ */

  const BACKEND_HOST = "localhost";

  const AUTH_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/auth`;
  const PROFILE_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/profile`;
  const MESSAGES_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/messages`;

  /* ================================
     ELEMENTS
  ================================ */

  const profileLoadingCard = document.getElementById("profileLoadingCard");
  const profileHeroCard = document.getElementById("profileHeroCard");
  const profileContentLayout = document.getElementById("profileContentLayout");

  const profileCover = document.getElementById("profileCover");
  const profileVisibilityPill = document.getElementById("profileVisibilityPill");
  const mainProfileImage = document.getElementById("mainProfileImage");
  const profileName = document.getElementById("profileName");
  const profileHandle = document.getElementById("profileHandle");
  const profileBio = document.getElementById("profileBio");

  const followProfileButton = document.getElementById("followProfileButton");
  const lockedFollowButton = document.getElementById("lockedFollowButton");
  const messageProfileButton = document.getElementById("messageProfileButton");
  const shareProfileButton = document.getElementById("shareProfileButton");

  const relationshipIcon = document.getElementById("relationshipIcon");
  const relationshipTitle = document.getElementById("relationshipTitle");
  const relationshipText = document.getElementById("relationshipText");

  const postCount = document.getElementById("postCount");
  const threadCount = document.getElementById("threadCount");
  const followersCount = document.getElementById("followersCount");
  const followingCount = document.getElementById("followingCount");
  const animeWatchedCount = document.getElementById("animeWatchedCount");
  const mangaReadCount = document.getElementById("mangaReadCount");
  const followersStatBox = document.getElementById("followersStatBox");
  const followingStatBox = document.getElementById("followingStatBox");

  const profileGender = document.getElementById("profileGender");
  const profileLocation = document.getElementById("profileLocation");
  const profileJoined = document.getElementById("profileJoined");
  const profileGenre = document.getElementById("profileGenre");

  const lockedProfileCard = document.getElementById("lockedProfileCard");
  const lockedProfileTitle = document.getElementById("lockedProfileTitle");
  const lockedProfileText = document.getElementById("lockedProfileText");
  const profileTabs = document.getElementById("profileTabs");

  const postsHolder = document.getElementById("postsHolder");
  const threadsHolder = document.getElementById("threadsHolder");
  const profileReviewsHolder = document.getElementById("profileReviewsHolder");

  const animeWatchlistSection = document.getElementById("animeWatchlistSection");
  const mangaWatchlistSection = document.getElementById("mangaWatchlistSection");
  const animeTotalCount = document.getElementById("animeTotalCount");
  const mangaTotalCount = document.getElementById("mangaTotalCount");

  const userListModal = document.getElementById("userListModal");
  const closeUserListModalButton = document.getElementById("closeUserListModalButton");
  const userListLabel = document.getElementById("userListLabel");
  const userListTitle = document.getElementById("userListTitle");
  const userListScroll = document.getElementById("userListScroll");

  const unfollowConfirmModal = document.getElementById("unfollowConfirmModal");
  const closeUnfollowModalButton = document.getElementById("closeUnfollowModalButton");
  const cancelUnfollowButton = document.getElementById("cancelUnfollowButton");
  const confirmUnfollowButton = document.getElementById("confirmUnfollowButton");
  const unfollowModalTitle = document.getElementById("unfollowModalTitle");
  const unfollowModalText = document.getElementById("unfollowModalText");

  const followRequestActions = document.getElementById("followRequestActions");
const acceptProfileRequestBtn = document.getElementById("acceptProfileRequestBtn");
const declineProfileRequestBtn = document.getElementById("declineProfileRequestBtn");

  const toast = document.getElementById("viewProfileToast");

  /* ================================
     STATE
  ================================ */

  let currentUser = null;
  let targetProfileData = null;
  let targetUsername = getTargetUsername();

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
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function formatNumber(value) {
    const number = Number(value || 0);
    return Number.isFinite(number) ? number.toLocaleString("en-US") : "0";
  }

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show-toast");

    setTimeout(() => {
      toast.classList.remove("show-toast");
    }, 1800);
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

  function getTargetUsername() {
    const params = new URLSearchParams(window.location.search);

    const fromQuery =
      params.get("username") ||
      params.get("user") ||
      params.get("handle") ||
      "";

    return normalizeUsername(fromQuery || "");
  }

  function normalizeUsername(value = "") {
    return String(value || "")
      .trim()
      .replace(/^@+/, "")
      .toLowerCase();
  }

  function getHandle(username = "") {
    const clean = normalizeUsername(username);
    return clean ? `@${clean}` : "@user";
  }

  function getDefaultAvatar() {
    return "../images/profile.jpg";
  }

  function getImageUrl(value = "") {
    const image = String(value || "").trim();

    if (!image) return "";
    if (image.startsWith("data:")) return image;
    if (image.startsWith("http://") || image.startsWith("https://")) return image;
    if (image.startsWith("/uploads/")) return `http://${BACKEND_HOST}:5000${image}`;

    return image;
  }

  function getMessagesPageUrl(params = {}) {
    const url = new URL("../Messages/messages.html", window.location.href);

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });

    return url.href;
  }

  function setFollowButtonLoading(isLoading, text = "Sending...") {
    [followProfileButton, lockedFollowButton].forEach((button) => {
      if (!button) return;

      button.disabled = isLoading;

      const label = button.querySelector("span");
      if (isLoading && label) label.textContent = text;
    });
  }

  function getLocalCurrentUser() {
    const keys = [
      "realm_current_user",
      "realm-current-user",
      "realm-auth-user",
      "realm-user",
      "currentUser",
      "loggedInUser",
      "authUser",
      "user"
    ];

    for (const key of keys) {
      const user = getJson(key, null);
      const normalized = normalizeAuthUser(user?.user || user);

      if (normalized) return normalized;
    }

    return null;
  }

  function normalizeAuthUser(user) {
    if (!user || typeof user !== "object") return null;

    const username = normalizeUsername(
      user.username ||
      String(user.handle || "").replace(/^@/, "") ||
      String(user.name || "").replace(/\s+/g, "")
    );

    if (!username && !user.id) return null;

    return {
      id: user.id || user.userId || user._id || username,
      name: user.name || user.displayName || username || "User",
      username,
      handle: user.handle || getHandle(username),
      profileImage: user.profileImage || user.profile_image || user.avatar || user.image || ""
    };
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
    const fallbackUser = getLocalCurrentUser();

    try {
      const data = await apiRequest(`${AUTH_API_BASE_URL}/me`);
      currentUser = normalizeAuthUser(data.user || data.currentUser || data);

      if (currentUser) {
        setJson("realm_current_user", currentUser);
        setJson("realm-current-user", currentUser);
        return currentUser;
      }
    } catch {
      /* Local fallback is okay for frontend prototype. */
    }

    currentUser = fallbackUser;
    return currentUser;
  }

  function getRelationshipStorage() {
    return getJson("realm-follow-relationships", {
      follows: [],
      requests: [],
      notifications: []
    });
  }

  function saveRelationshipStorage(value) {
    setJson("realm-follow-relationships", value);
  }

  function localRelationship(targetUser) {
    const store = getRelationshipStorage();
    const viewer = currentUser || getLocalCurrentUser();

    if (!viewer || !targetUser) {
      return {
        status: "none",
        isFollowing: false,
        isFollowedBy: false,
        pendingSent: null,
        pendingReceived: null
      };
    }

    const viewerId = String(viewer.id || viewer.username);
    const targetId = String(targetUser.id || targetUser.username);

    const isFollowing = store.follows.some((item) => {
      return String(item.followerId) === viewerId && String(item.followingId) === targetId;
    });

    const isFollowedBy = store.follows.some((item) => {
      return String(item.followerId) === targetId && String(item.followingId) === viewerId;
    });

    const pendingSent = store.requests.find((item) => {
      return item.status === "pending" && String(item.senderId) === viewerId && String(item.receiverId) === targetId;
    });

    const pendingReceived = store.requests.find((item) => {
      return item.status === "pending" && String(item.senderId) === targetId && String(item.receiverId) === viewerId;
    });

    let status = "none";

    if (isFollowing) status = "following";
    else if (pendingSent) status = "pending_sent";
    else if (pendingReceived) status = "pending_received";

    return {
      status,
      isFollowing,
      isFollowedBy,
      pendingSent,
      pendingReceived
    };
  }

  function buildFallbackProfile() {
    const localProfile = getJson("realm-profile-data", {});
    const settingsAccount = getJson("realm-settings-account", {});
    const privacy = getJson("realm-settings-privacy", {});
    const user = currentUser || getLocalCurrentUser();
    const localUsername = normalizeUsername(localProfile.handle || settingsAccount.handle || user?.username || "user");
    const requestedUsername = targetUsername || localUsername;
    const isOwn = user && normalizeUsername(user.username) === requestedUsername;

    const targetUser = {
      id: isOwn ? user?.id || requestedUsername : requestedUsername,
      name: isOwn
        ? localProfile.name || settingsAccount.name || user?.name || requestedUsername
        : requestedUsername ? requestedUsername.charAt(0).toUpperCase() + requestedUsername.slice(1) : "Realm User",
      username: requestedUsername,
      handle: getHandle(requestedUsername),
      profileImage: isOwn ? localProfile.profileImage || settingsAccount.profileImage || "" : ""
    };

    const relationship = isOwn
      ? { status: "self", isFollowing: true, isFollowedBy: true }
      : localRelationship(targetUser);

    const visibility = isOwn ? settingsAccount.visibility || localProfile.visibility || "public" : "private";
    const canViewContent = isOwn || visibility === "public" || relationship.isFollowing;
    const canViewFollowDetails = isOwn || relationship.isFollowing;

    return {
      success: true,
      backendAvailable: false,
      isOwnProfile: Boolean(isOwn),
      canViewContent,
      canViewFollowDetails,
      canMessage: !isOwn,
      user: targetUser,
      profile: {
        displayName: targetUser.name,
        bio: isOwn ? localProfile.bio || settingsAccount.bio || "Anime and manga explorer." : "This REALM user has not added a public bio yet.",
        gender: isOwn ? localProfile.gender || settingsAccount.gender || "Not added" : "Hidden",
        location: isOwn ? localProfile.location || "India" : "Hidden",
        favoriteGenres: isOwn ? splitGenres(localProfile.genre || "Action, Fantasy") : [],
        profileImage: targetUser.profileImage,
        bannerImage: isOwn ? localProfile.bannerImage || settingsAccount.bannerImage || "" : "",
        visibility,
        privacy: {
          showAnimeList: privacy.showAnimeList !== false,
          showMangaList: privacy.showMangaList !== false,
          showReviews: privacy.showReviews !== false,
          allowMessages: privacy.allowMessages !== false,
          showOnlineStatus: privacy.showOnlineStatus !== false
        }
      },
      stats: {
        posts: 0,
        threads: 0,
        followers: getFollowerCount(targetUser),
        following: getFollowingCount(targetUser),
        animeWatched: 0,
        mangaRead: 0
      },
      relationship,
      content: {
        posts: [],
        threads: [],
        animeLibrary: getJson("realm-anime-library", { planningToWatch: [], watching: [], completed: [] }),
        mangaLibrary: getJson("realm-manga-library", { planningToRead: [], reading: [], read: [] }),
        reviews: []
      }
    };
  }

  function splitGenres(value = "") {
    if (Array.isArray(value)) return value.filter(Boolean);
    return String(value || "").split(",").map((item) => cleanText(item)).filter(Boolean);
  }

  function getFollowerCount(user) {
    const store = getRelationshipStorage();
    const id = String(user?.id || user?.username || "");
    return store.follows.filter((item) => String(item.followingId) === id).length;
  }

  function getFollowingCount(user) {
    const store = getRelationshipStorage();
    const id = String(user?.id || user?.username || "");
    return store.follows.filter((item) => String(item.followerId) === id).length;
  }

  async function loadTargetProfile() {
    if (!targetUsername) {
      targetUsername = normalizeUsername(currentUser?.username || "");
    }

    if (!targetUsername) {
      throw new Error("No profile username found in the URL.");
    }

    try {
      const data = await apiRequest(`${PROFILE_API_BASE_URL}/public/${encodeURIComponent(targetUsername)}`);
      targetProfileData = data;
      return data;
    } catch (error) {
      console.warn("Using local fallback profile:", error);
      targetProfileData = buildFallbackProfile();
      return targetProfileData;
    }
  }

  /* ================================
     RENDER PROFILE
  ================================ */

  function renderProfile(data) {
    const user = data.user || {};
    const profile = data.profile || {};
    const stats = data.stats || {};
    const relationship = data.relationship || {};
    const privacy = profile.privacy || {};

    document.title = `${profile.displayName || user.name || user.username || "Profile"} | REALM`;

    const avatar = getImageUrl(profile.profileImage || user.profileImage) || getDefaultAvatar();
    const banner = getImageUrl(profile.bannerImage || profile.banner || "");

    if (mainProfileImage) mainProfileImage.src = avatar;
    if (profileName) profileName.textContent = profile.displayName || user.name || user.username || "User";
    if (profileHandle) profileHandle.textContent = user.handle || getHandle(user.username);
    if (profileBio) profileBio.textContent = profile.bio || "Anime and manga explorer.";

    if (profileCover) {
      if (banner) {
        profileCover.style.backgroundImage = `
          linear-gradient(135deg, rgba(110, 135, 255, 0.16), rgba(255, 255, 255, 0.06)),
          url("${banner}")
        `;
      } else {
        profileCover.style.backgroundImage = "";
      }
    }

    const visibility = profile.visibility || "public";

    if (profileVisibilityPill) {
      const visibilityLabels = {
        public: ["fa-globe", "Public"],
        followers: ["fa-user-check", "Followers only"],
        private: ["fa-lock", "Private"]
      };

      const [icon, label] = visibilityLabels[visibility] || visibilityLabels.public;
      profileVisibilityPill.innerHTML = `<i class="fa-solid ${icon}"></i><span>${label}</span>`;
    }

    if (profileGender) profileGender.textContent = profile.gender || "Not added";
    if (profileLocation) profileLocation.textContent = profile.location || "Not added";
    if (profileJoined) profileJoined.textContent = formatJoined(user.createdAt || user.created_at || profile.createdAt);
    if (profileGenre) profileGenre.textContent = Array.isArray(profile.favoriteGenres) && profile.favoriteGenres.length ? profile.favoriteGenres.join(", ") : "Not added";

    if (postCount) postCount.textContent = formatNumber(stats.posts || 0);
    if (threadCount) threadCount.textContent = formatNumber(stats.threads || 0);
    if (animeWatchedCount) animeWatchedCount.textContent = formatNumber(stats.animeWatched || 0);
    if (mangaReadCount) mangaReadCount.textContent = formatNumber(stats.mangaRead || 0);

    renderFollowCounts(data);
    renderRelationship(data);
    renderActionButtons(data);
    renderContentAccess(data, privacy);
  }

  function formatJoined(value) {
    if (!value) return "2026";

    const date = new Date(Number(value) || value);

    if (Number.isNaN(date.getTime())) return "2026";

    return String(date.getFullYear());
  }

function renderFollowCounts(data) {
  const stats = data.stats || {};
  const relationship = data.relationship || {};
  const isOwn = Boolean(data.isOwnProfile || relationship.status === "self");

  /*
    IMPORTANT:
    Counts should still show numbers if backend gives them.
    Only lock the click/list opening if canViewFollowDetails is false.
  */
  const followersValue = Number(stats.followers || 0);
  const followingValue = Number(stats.following || 0);

  if (followersCount) followersCount.textContent = formatNumber(followersValue);
  if (followingCount) followingCount.textContent = formatNumber(followingValue);

  const canOpenList = Boolean(data.canViewFollowDetails || isOwn);

  followersStatBox?.classList.toggle("is-locked", !canOpenList);
  followingStatBox?.classList.toggle("is-locked", !canOpenList);

  followersStatBox?.setAttribute(
    "title",
    canOpenList ? "View followers" : "Follow this user to see followers list"
  );

  followingStatBox?.setAttribute(
    "title",
    canOpenList ? "View following" : "Follow this user to see following list"
  );
}

  function renderRelationship(data) {
    const relationship = data.relationship || {};
    const visibility = data.profile?.visibility || "public";

    if (!relationshipTitle || !relationshipText || !relationshipIcon) return;

    const states = {
      self: {
        icon: "fa-user-check",
        title: "This is your profile",
        text: "Open your User Profile page to edit your profile."
      },
      following: {
        icon: "fa-user-check",
        title: "Following",
        text: "You can see this profile based on their privacy settings."
      },
      pending_sent: {
        icon: "fa-clock",
        title: "Follow request sent",
        text: "Waiting for this user to accept your request."
      },
      pending_received: {
        icon: "fa-bell",
        title: "They requested to follow you",
        text: "Open Notifications to accept or decline their request."
      },
      none: {
        icon: visibility === "public" ? "fa-globe" : "fa-lock",
        title: visibility === "public" ? "Public profile" : "Not following",
        text: visibility === "public"
          ? "This profile is public. You can view shared content."
          : "Follow this user and wait for approval to see private content."
      }
    };

    const state = states[relationship.status] || states.none;

    relationshipIcon.innerHTML = `<i class="fa-solid ${state.icon}"></i>`;
    relationshipTitle.textContent = state.title;
    relationshipText.textContent = state.text;
  }

  function renderActionButtons(data) {
    const relationship = data.relationship || {};
    const isOwn = Boolean(data.isOwnProfile || relationship.status === "self");
    const canMessage = Boolean(data.canMessage !== false && !isOwn);
    const hasIncomingRequest = relationship.status === "pending_received";

if (followRequestActions) {
  followRequestActions.hidden = !hasIncomingRequest || isOwn;
}

if (followProfileButton) {
  followProfileButton.hidden = isOwn || hasIncomingRequest;
}

    [followProfileButton, lockedFollowButton].forEach((button) => {
      if (!button) return;

      button.hidden = isOwn;
      button.disabled = false;
      button.classList.remove("is-following", "is-pending");

      const icon = button.querySelector("i");
      const label = button.querySelector("span");

      if (relationship.status === "following") {
        button.classList.add("is-following");
        if (icon) icon.className = "fa-solid fa-user-check";
        if (label) label.textContent = "Following";
      } else if (relationship.status === "pending_sent") {
        button.classList.add("is-pending");
        if (icon) icon.className = "fa-solid fa-clock";
        if (label) label.textContent = "Requested";
      } else if (relationship.status === "pending_received") {
  button.hidden = true;
} else {
        if (icon) icon.className = "fa-solid fa-user-plus";
        if (label) label.textContent = "Follow";
      }
    });

    if (messageProfileButton) {
      messageProfileButton.hidden = isOwn;
      messageProfileButton.disabled = !canMessage;
      messageProfileButton.title = canMessage ? "Send message request" : "This user does not allow message requests";
    }
  }

  function renderContentAccess(data, privacy) {
    const canViewContent = Boolean(data.canViewContent || data.isOwnProfile);
    const visibility = data.profile?.visibility || "public";

    if (lockedProfileCard) lockedProfileCard.hidden = canViewContent;
    if (profileTabs) profileTabs.hidden = !canViewContent;

    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.hidden = !canViewContent;
    });

    if (!canViewContent) {
      if (lockedProfileTitle) {
        lockedProfileTitle.textContent = visibility === "followers"
          ? "Followers-only profile"
          : "This account is private";
      }

      if (lockedProfileText) {
        lockedProfileText.textContent = "Follow this user and wait for them to accept your request to see posts, threads, watchlist, and reviews.";
      }

      return;
    }

    animeWatchlistSection?.classList.toggle("section-hidden-by-privacy", privacy.showAnimeList === false);
    mangaWatchlistSection?.classList.toggle("section-hidden-by-privacy", privacy.showMangaList === false);

    renderPosts(data.content?.posts || []);
    renderThreads(data.content?.threads || []);
    renderWatchlists(data.content?.animeLibrary, data.content?.mangaLibrary, privacy);
    renderReviews(data.content?.reviews || [], privacy);
  }

  function renderPosts(posts) {
    if (!postsHolder) return;

    if (!Array.isArray(posts) || !posts.length) {
      postsHolder.innerHTML = `<p class="empty-state">No public posts yet.</p>`;
      return;
    }

    postsHolder.innerHTML = posts.map((post) => createPostCard(post)).join("");
  }

  function renderThreads(threads) {
    if (!threadsHolder) return;

    if (!Array.isArray(threads) || !threads.length) {
      threadsHolder.innerHTML = `<p class="empty-state">No public threads yet.</p>`;
      return;
    }

    threadsHolder.innerHTML = threads.map((thread) => createPostCard(thread, "thread")).join("");
  }

  function createPostCard(item, type = "post") {
    const user = targetProfileData?.user || {};
    const profile = targetProfileData?.profile || {};
    const avatar = getImageUrl(profile.profileImage || user.profileImage) || getDefaultAvatar();

    return `
      <article class="profile-post-card">
        <div class="post-card-header">
          <img src="${escapeHtml(avatar)}" alt="Profile" />
          <div>
            <strong>${escapeHtml(profile.displayName || user.name || user.username || "User")}</strong>
            <span>${escapeHtml(user.handle || getHandle(user.username))} · ${escapeHtml(item.time || "now")}</span>
          </div>
        </div>

        <p>${escapeHtml(item.text || item.content || (type === "thread" ? "Thread" : "Post"))}</p>

        <div class="post-card-actions">
          <button type="button">♡ <span>${formatNumber(item.likes || 0)}</span></button>
          <button type="button">◌ <span>${formatNumber(item.comments || item.replies || 0)}</span></button>
          <button type="button">↗</button>
        </div>
      </article>
    `;
  }

  function renderWatchlists(animeLibrary, mangaLibrary, privacy) {
    const fallbackAnime = { planningToWatch: [], watching: [], completed: [] };
    const fallbackManga = { planningToRead: [], reading: [], read: [] };
    const anime = animeLibrary || fallbackAnime;
    const manga = mangaLibrary || fallbackManga;

    if (privacy.showAnimeList === false) {
      animeWatchlistSection.innerHTML = `<p class="empty-state">This user has hidden their anime list.</p>`;
    } else {
      renderWatchlistColumn("animePlanningToWatchList", anime.planningToWatch || [], "anime", "Planning to Watch");
      renderWatchlistColumn("animeWatchingList", anime.watching || [], "anime", "Watching");
      renderWatchlistColumn("animeCompletedList", anime.completed || [], "anime", "Completed");

      const animeTotal = (anime.planningToWatch || []).length + (anime.watching || []).length + (anime.completed || []).length;
      if (animeTotalCount) animeTotalCount.textContent = `${animeTotal} Anime`;
    }

    if (privacy.showMangaList === false) {
      mangaWatchlistSection.innerHTML = `<p class="empty-state">This user has hidden their manga list.</p>`;
    } else {
      renderWatchlistColumn("mangaPlanningToReadList", manga.planningToRead || [], "manga", "Planning to Read");
      renderWatchlistColumn("mangaReadingList", manga.reading || [], "manga", "Reading");
      renderWatchlistColumn("mangaReadList", manga.read || [], "manga", "Read");

      const mangaTotal = (manga.planningToRead || []).length + (manga.reading || []).length + (manga.read || []).length;
      if (mangaTotalCount) mangaTotalCount.textContent = `${mangaTotal} Manga`;
    }
  }

  function renderWatchlistColumn(containerId, items, mediaType, statusLabel) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!Array.isArray(items) || !items.length) {
      container.innerHTML = `<p class="empty-state">Nothing added yet.</p>`;
      return;
    }

    container.innerHTML = items.map((item) => {
      const title = item.title || (mediaType === "anime" ? "Untitled Anime" : "Untitled Manga");
      const image = item.image || item.poster || "";
      const score = item.score || "N/A";
      const type = item.type || mediaType;

      return `
        <article class="watchlist-card">
          <img
            class="watchlist-poster"
            src="${escapeHtml(image || getDefaultAvatar())}"
            alt="${escapeHtml(title)}"
            loading="lazy"
          />

          <div>
            <span>${mediaType.toUpperCase()} · ${escapeHtml(type)} · ⭐ ${escapeHtml(score)}</span>
            <strong>${escapeHtml(title)}</strong>
            <small>${escapeHtml(statusLabel)}</small>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderReviews(reviews, privacy) {
    if (!profileReviewsHolder) return;

    if (privacy.showReviews === false) {
      profileReviewsHolder.innerHTML = `<p class="empty-state">This user has hidden their reviews.</p>`;
      return;
    }

    if (!Array.isArray(reviews) || !reviews.length) {
      profileReviewsHolder.innerHTML = `<p class="empty-state">No public reviews yet.</p>`;
      return;
    }

    profileReviewsHolder.innerHTML = reviews.map((review) => {
      return `
        <article class="review-card">
          <strong>${escapeHtml(review.title || "Review")}</strong>
          <span>${escapeHtml(review.rating ? `${review.rating}/10` : "No rating")}</span>
          <p>${escapeHtml(review.review || review.text || "")}</p>
        </article>
      `;
    }).join("");
  }

  /* ================================
     ACTIONS
  ================================ */

async function handleFollowClick() {
    if (!targetProfileData?.user) {
      showToast("User profile not loaded");
      return;
    }

    const relationship = targetProfileData.relationship || {};

    if (relationship.status === "following") {
      openUnfollowModal();
      return;
    }

if (relationship.status === "pending_received") {
  showToast("Accept or decline this request here");
  return;
}

    if (relationship.status === "pending_sent") {
      showToast("Follow request already sent");
      return;
    }

    const targetUser = targetProfileData.user;
    const receiverId = Number(targetUser.id || targetUser.userId || 0);
    const username = String(targetUser.username || targetUser.handle || targetUsername || "")
      .replace(/^@+/, "")
      .trim()
      .toLowerCase();

    const payload = receiverId ? { receiverId } : { username };

    if (!payload.receiverId && !payload.username) {
      showToast("Username missing. Cannot send request.");
      return;
    }

    setFollowButtonLoading(true, "Sending...");

    try {
      const data = await apiRequest(`${PROFILE_API_BASE_URL}/follow-requests`, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      targetProfileData.relationship = data.relationship || {
        status: "pending_sent",
        isFollowing: false,
        isFollowedBy: false
      };

      renderActionButtons(targetProfileData);
      renderRelationship(targetProfileData);

      window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));

      showToast("Follow request sent");
    } catch (error) {
      console.error("REAL backend follow request failed:", error);
      showToast(error.message || "Backend follow request failed");
    } finally {
      setFollowButtonLoading(false);
      renderActionButtons(targetProfileData);
    }
  }
  function getPendingReceivedRequestId() {
  const relationship = targetProfileData?.relationship || {};
  const pending = relationship.pendingReceived || relationship.pending_received || null;

  return pending?.id || pending?.requestId || pending?.backendId || "";
}

async function reloadTargetProfileAfterRequest() {
  const freshData = await apiRequest(
    `${PROFILE_API_BASE_URL}/public/${encodeURIComponent(targetUsername)}`
  );

  targetProfileData = freshData;
  renderProfile(freshData);

  window.dispatchEvent(new CustomEvent("realmFollowersUpdated"));
  window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));
}

async function handleAcceptProfileRequest() {
  const requestId = getPendingReceivedRequestId();

  if (!requestId) {
    showToast("Request id missing. Refresh and try again.");
    return;
  }

  if (acceptProfileRequestBtn) {
    acceptProfileRequestBtn.disabled = true;
    acceptProfileRequestBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i><span>Accepting...</span>`;
  }

  try {
    await apiRequest(
      `${PROFILE_API_BASE_URL}/follow-requests/${encodeURIComponent(requestId)}/accept`,
      {
        method: "POST"
      }
    );

    await reloadTargetProfileAfterRequest();
    showToast("Follow request accepted");
  } catch (error) {
    console.error("Accept profile request failed:", error);
    showToast(error.message || "Unable to accept request");
  } finally {
    if (acceptProfileRequestBtn) {
      acceptProfileRequestBtn.disabled = false;
      acceptProfileRequestBtn.innerHTML = `<i class="fa-solid fa-check"></i><span>Accept</span>`;
    }
  }
}

async function handleDeclineProfileRequest() {
  const requestId = getPendingReceivedRequestId();

  if (!requestId) {
    showToast("Request id missing. Refresh and try again.");
    return;
  }

  if (declineProfileRequestBtn) {
    declineProfileRequestBtn.disabled = true;
    declineProfileRequestBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i><span>Declining...</span>`;
  }

  try {
    await apiRequest(
      `${PROFILE_API_BASE_URL}/follow-requests/${encodeURIComponent(requestId)}/decline`,
      {
        method: "POST"
      }
    );

    await reloadTargetProfileAfterRequest();
    showToast("Follow request declined");
  } catch (error) {
    console.error("Decline profile request failed:", error);
    showToast(error.message || "Unable to decline request");
  } finally {
    if (declineProfileRequestBtn) {
      declineProfileRequestBtn.disabled = false;
      declineProfileRequestBtn.innerHTML = `<i class="fa-solid fa-xmark"></i><span>Decline</span>`;
    }
  }
}

  function openUnfollowModal() {
    const user = targetProfileData?.user || {};
    const profile = targetProfileData?.profile || {};
    const name = profile.displayName || user.name || user.username || "this user";

    if (unfollowModalTitle) {
      unfollowModalTitle.textContent = `Unfollow ${name}?`;
    }

    if (unfollowModalText) {
      unfollowModalText.textContent = "You will stop following this profile. If this account is private or followers-only, you may lose access to their posts, threads, watchlist, and reviews.";
    }

    unfollowConfirmModal?.classList.add("show-modal");
    unfollowConfirmModal?.setAttribute("aria-hidden", "false");
  }

  function closeUnfollowModal() {
    unfollowConfirmModal?.classList.remove("show-modal");
    unfollowConfirmModal?.setAttribute("aria-hidden", "true");

    if (confirmUnfollowButton) {
      confirmUnfollowButton.disabled = false;
      confirmUnfollowButton.textContent = "Unfollow";
    }
  }

  async function confirmUnfollowUser() {
    const user = targetProfileData?.user || {};
    const username = normalizeUsername(user.username || user.handle || targetUsername || "");

    if (!username) {
      showToast("Username missing. Cannot unfollow.");
      return;
    }

    if (confirmUnfollowButton) {
      confirmUnfollowButton.disabled = true;
      confirmUnfollowButton.textContent = "Unfollowing...";
    }

    try {
  await apiRequest(`${PROFILE_API_BASE_URL}/follow/${encodeURIComponent(username)}`, {
    method: "DELETE"
  });

  const freshData = await apiRequest(
    `${PROFILE_API_BASE_URL}/public/${encodeURIComponent(targetUsername)}`
  );

  targetProfileData = freshData;
  renderProfile(freshData);

  closeUnfollowModal();

  window.dispatchEvent(new CustomEvent("realmFollowersUpdated"));
  window.dispatchEvent(new CustomEvent("realmNotificationsUpdated"));

  showToast("Unfollowed");
} catch (error) {
      console.error("Unfollow failed:", error);
      showToast(error.message || "Unable to unfollow");

      if (confirmUnfollowButton) {
        confirmUnfollowButton.disabled = false;
        confirmUnfollowButton.textContent = "Unfollow";
      }
    }
  }


  function createLocalFollowRequest() {
    const store = getRelationshipStorage();
    const viewer = currentUser || getLocalCurrentUser();
    const target = targetProfileData.user;

    if (!viewer || !target) return;

    const viewerId = String(viewer.id || viewer.username);
    const targetId = String(target.id || target.username);

    const alreadyPending = store.requests.some((item) => {
      return item.status === "pending" && String(item.senderId) === viewerId && String(item.receiverId) === targetId;
    });

    if (!alreadyPending) {
      const request = {
        id: `follow-${Date.now()}`,
        type: "follow_request",
        senderId: viewerId,
        receiverId: targetId,
        sender: viewer,
        receiver: target,
        status: "pending",
        createdAt: Date.now()
      };

      store.requests.unshift(request);
      store.notifications.unshift({
        id: `notification-${Date.now()}`,
        type: "follow_request",
        requestId: request.id,
        receiverId: targetId,
        actor: viewer,
        text: `${viewer.name || viewer.username} requested to follow you`,
        status: "pending",
        isRead: false,
        createdAt: Date.now()
      });
    }

    saveRelationshipStorage(store);

    targetProfileData.relationship = {
      status: "pending_sent",
      isFollowing: false,
      isFollowedBy: false
    };

    renderActionButtons(targetProfileData);
    renderRelationship(targetProfileData);
  }

  async function handleMessageClick() {
    const user = targetProfileData?.user;

    if (!user) return;

    if (targetProfileData.canMessage === false) {
      showToast("This user does not allow message requests");
      return;
    }

    const username = normalizeUsername(user.username || user.handle || targetUsername || "");
    const receiverId = Number(user.id || user.userId || 0);

    if (messageProfileButton) {
      messageProfileButton.disabled = true;
      const label = messageProfileButton.querySelector("span");
      if (label) label.textContent = "Opening...";
    }

    try {
      let conversationId = "";
      let requestId = "";
      let mode = "chat";

      try {
        const searchData = await apiRequest(`${MESSAGES_API_BASE_URL}/users/search?q=${encodeURIComponent(username)}`);
        const matchedUser = Array.isArray(searchData.users)
          ? searchData.users.find((item) => normalizeUsername(item.username || item.handle) === username)
          : null;

        const chatStatus = matchedUser?.chatStatus || {};

        if (chatStatus.status === "conversation" && chatStatus.conversationId) {
          conversationId = chatStatus.conversationId;
        } else if (chatStatus.status === "request_sent" && chatStatus.requestId) {
          requestId = chatStatus.requestId;
          mode = "request_sent";
        } else if (chatStatus.status === "request_received" && chatStatus.requestId) {
          requestId = chatStatus.requestId;
          mode = "request_received";
        }
      } catch (error) {
        console.warn("Message status lookup failed:", error);
      }

      if (!conversationId && !requestId) {
        try {
          const payload = receiverId ? { receiverId } : { username };
          const data = await apiRequest(`${MESSAGES_API_BASE_URL}/requests/send`, {
            method: "POST",
            body: JSON.stringify(payload)
          });

          requestId = data.request?.id || data.requestId || "";
          mode = "request_sent";
        } catch (error) {
          const message = String(error.message || "").toLowerCase();

          if (message.includes("already have a conversation")) {
            const match = String(error.message || "").match(/conversationId\D+(\d+)/i);
            conversationId = match?.[1] || "";
          } else if (message.includes("already sent")) {
            mode = "request_sent";
          } else if (message.includes("already sent you")) {
            mode = "request_received";
          } else {
            throw error;
          }
        }
      }

      if (conversationId) {
        window.location.href = getMessagesPageUrl({ conversationId, user: username });
        return;
      }

      window.location.href = getMessagesPageUrl({ user: username, requestId, mode });
    } catch (error) {
      console.error("Open message failed:", error);
      showToast(error.message || "Unable to open messages");
    } finally {
      if (messageProfileButton) {
        messageProfileButton.disabled = false;
        const label = messageProfileButton.querySelector("span");
        if (label) label.textContent = "Message";
      }
    }
  }

  async function handleShareClick() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Profile link copied");
    } catch {
      showToast("Copy the profile link from the address bar");
    }
  }

  function openUserList(type) {
    if (!targetProfileData?.canViewFollowDetails) {
      showToast("Follow this user to see this list");
      return;
    }

    const title = type === "followers" ? "Followers" : "Following";
    const users = targetProfileData[type] || [];

    if (userListLabel) userListLabel.textContent = title.toUpperCase();
    if (userListTitle) userListTitle.textContent = title;

    if (userListScroll) {
      userListScroll.innerHTML = users.length
        ? users.map((user) => {
            const avatar = getImageUrl(user.profileImage) || getDefaultAvatar();
            return `
              <article class="user-list-card">
                <img src="${escapeHtml(avatar)}" alt="User" />
                <div>
                  <strong>${escapeHtml(user.name || user.username || "User")}</strong>
                  <span>${escapeHtml(user.handle || getHandle(user.username))}</span>
                </div>
              </article>
            `;
          }).join("")
        : `<p class="empty-state">No users found.</p>`;
    }

    userListModal?.classList.add("show-modal");
    userListModal?.setAttribute("aria-hidden", "false");
  }

  /* ================================
     EVENTS
  ================================ */

  followProfileButton?.addEventListener("click", handleFollowClick);
  lockedFollowButton?.addEventListener("click", handleFollowClick);
  messageProfileButton?.addEventListener("click", handleMessageClick);
  shareProfileButton?.addEventListener("click", handleShareClick);

  acceptProfileRequestBtn?.addEventListener("click", handleAcceptProfileRequest);
declineProfileRequestBtn?.addEventListener("click", handleDeclineProfileRequest);

  followersStatBox?.addEventListener("click", () => openUserList("followers"));
  followingStatBox?.addEventListener("click", () => openUserList("following"));

  closeUserListModalButton?.addEventListener("click", () => {
    userListModal?.classList.remove("show-modal");
    userListModal?.setAttribute("aria-hidden", "true");
  });

  userListModal?.addEventListener("click", (event) => {
    if (event.target === userListModal) {
      userListModal.classList.remove("show-modal");
      userListModal.setAttribute("aria-hidden", "true");
    }
  });

  closeUnfollowModalButton?.addEventListener("click", closeUnfollowModal);
  cancelUnfollowButton?.addEventListener("click", closeUnfollowModal);
  confirmUnfollowButton?.addEventListener("click", confirmUnfollowUser);

  unfollowConfirmModal?.addEventListener("click", (event) => {
    if (event.target === unfollowConfirmModal) {
      closeUnfollowModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeUnfollowModal();
    }
  });

  document.querySelectorAll(".profile-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetTab = tab.dataset.tab;

      document.querySelectorAll(".profile-tab").forEach((item) => {
        item.classList.remove("active-tab");
      });

      document.querySelectorAll(".tab-panel").forEach((panel) => {
        panel.classList.remove("active-panel");
      });

      tab.classList.add("active-tab");
      document.getElementById(`${targetTab}Panel`)?.classList.add("active-panel");
    });
  });

  /* ================================
     INIT
  ================================ */

  async function init() {
    try {
      await loadCurrentUser();
      const data = await loadTargetProfile();
      renderProfile(data);

      if (profileLoadingCard) profileLoadingCard.hidden = true;
      if (profileHeroCard) profileHeroCard.hidden = false;
      if (profileContentLayout) profileContentLayout.hidden = false;
    } catch (error) {
      console.error(error);

      if (profileLoadingCard) {
        profileLoadingCard.innerHTML = `
          <div class="loader-orb"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <h1>Profile not found</h1>
          <p>${escapeHtml(error.message || "Unable to load this profile.")}</p>
        `;
      }
    }
  }

  init();
});
