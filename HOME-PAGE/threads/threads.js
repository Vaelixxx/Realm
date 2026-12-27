/* ================================
   THREADS PAGE JS
================================ */

document.addEventListener("DOMContentLoaded", () => {
  console.log("Threads page loaded");

  /* ================================
     STORAGE KEYS
  ================================ */

  const STORAGE = {
    profile: "realm-profile-data",
    createdThreads: "realm-threads-created",
    likes: "realm-threads-likes",
    reposts: "realm-threads-reposts",
    saved: "realm-threads-saved",
    replies: "realm-threads-replies",
    following: "realm-following",
    followers: "realm-followers"
  };

  const MAX_IMAGE_MB = 2;

  /* ================================
     ELEMENT SELECTORS
  ================================ */

  const threadsSidebarAvatar = document.getElementById("threadsSidebarAvatar");
  const threadsSidebarName = document.getElementById("threadsSidebarName");
  const threadsSidebarHandle = document.getElementById("threadsSidebarHandle");
  const threadComposerAvatar = document.getElementById("threadComposerAvatar");

  const newThreadButton = document.getElementById("newThreadButton");
  const threadComposer = document.getElementById("threadComposer");
  const threadTextarea = document.getElementById("threadTextarea");
  const publishThreadButton = document.getElementById("publishThreadButton");
  const characterCount = document.getElementById("characterCount");

  const threadImageInput = document.getElementById("threadImageInput");
  const threadImagePreview = document.getElementById("threadImagePreview");
  const threadPreviewImage = document.getElementById("threadPreviewImage");
  const removeThreadImageBtn = document.getElementById("removeThreadImageBtn");

  const threadEmojiToggleButton = document.getElementById("threadEmojiToggleButton");
  const threadEmojiPicker = document.getElementById("threadEmojiPicker");

  const createdThreadsList = document.getElementById("createdThreadsList");
  const threadsNoResults = document.getElementById("threadsNoResults");

  const threadFilterButtons = document.querySelectorAll(".thread-filter-btn");
  const followButtons = document.querySelectorAll(".follow-btn");

  const repliesModal = document.getElementById("repliesModal");
  const repliesBackdrop = document.getElementById("repliesBackdrop");
  const repliesCloseBtn = document.getElementById("repliesCloseBtn");
  const repliesList = document.getElementById("repliesList");
  const replyInput = document.getElementById("replyInput");
  const sendReplyBtn = document.getElementById("sendReplyBtn");

  const threadsToast = document.getElementById("threadsToast");

  let threadImageData = "";
  let activeReplyThreadId = "";
  let currentThreadFilter = "for-you";

  /* ================================
     HELPERS
  ================================ */

  function showToast(message) {
    if (!threadsToast) return;

    threadsToast.textContent = message;
    threadsToast.classList.add("show-toast");

    setTimeout(() => {
      threadsToast.classList.remove("show-toast");
    }, 1700);
  }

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
      showToast("Storage is full. Try removing old images.");
      return false;
    }
  }

  function escapeHtml(value = "") {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function cleanText(value = "") {
    return String(value || "").trim();
  }

  function parseCount(value) {
    const text = String(value).trim().toUpperCase();

    if (text.includes("K")) {
      return Math.round(parseFloat(text.replace("K", "")) * 1000);
    }

    return Number(text) || 0;
  }

  function formatCount(number) {
    if (number >= 1000) {
      return `${(number / 1000).toFixed(1).replace(".0", "")}K`;
    }

    return String(number);
  }

  function readImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error("No image selected."));
        return;
      }

      if (!file.type.startsWith("image/")) {
        reject(new Error("Upload an image file only."));
        return;
      }

      if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
        reject(new Error(`Use an image under ${MAX_IMAGE_MB}MB.`));
        return;
      }

      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Unable to read image."));

      reader.readAsDataURL(file);
    });
  }

  /* ================================
     PROFILE
  ================================ */

  function getProfileData() {
    return getJson(STORAGE.profile, {
      name: "Realm User",
      handle: "@username",
      profileImage: "../../images/profile.jpg"
    });
  }

  function renderProfileData() {
    const profile = getProfileData();

    const name = profile.name || "Realm User";
    const handle = profile.handle || "@username";
    const image = profile.profileImage || "../../images/profile.jpg";

    if (threadsSidebarAvatar) threadsSidebarAvatar.src = image;
    if (threadComposerAvatar) threadComposerAvatar.src = image;

    if (threadsSidebarName) threadsSidebarName.textContent = name;
    if (threadsSidebarHandle) threadsSidebarHandle.textContent = handle;
  }

  /* ================================
     CREATED THREADS
  ================================ */

  function getCreatedThreads() {
    const threads = getJson(STORAGE.createdThreads, []);
    return Array.isArray(threads) ? threads : [];
  }

  function saveCreatedThreads(threads) {
    setJson(STORAGE.createdThreads, threads);
  }

  function createThreadObject(text, image = "") {
    const profile = getProfileData();

    return {
      id: `created-thread-${Date.now()}`,
      authorName: profile.name || "Realm User",
      authorHandle: profile.handle || "@username",
      authorAvatar: profile.profileImage || "../../images/profile.jpg",
      text,
      image,
      time: "now",
      likes: 0,
      replies: 0,
      reposts: 0,
      threadType: "for-you",
      createdAt: new Date().toISOString()
    };
  }

  function createThreadHtml(thread) {
    const searchText = `
      ${thread.authorName}
      ${thread.authorHandle}
      ${thread.text}
    `;

    const imageHtml = thread.image
      ? `
        <div class="thread-image uploaded-thread-image">
          <img src="${escapeHtml(thread.image)}" alt="Uploaded thread image" />
        </div>
      `
      : "";

    return `
      <article
        class="thread-card"
        data-search-item
        data-thread-id="${escapeHtml(thread.id)}"
        data-search="${escapeHtml(searchText)}"
        data-thread-type="${escapeHtml(thread.threadType || "for-you")}"
      >
        <div class="thread-line">
          <img
            src="${escapeHtml(thread.authorAvatar || "../../images/profile.jpg")}"
            alt="Your profile"
            class="thread-avatar"
          />
          <span></span>
        </div>

        <div class="thread-content">
          <div class="thread-header">
            <div>
              <strong>${escapeHtml(thread.authorName || "Realm User")}</strong>
              <small>${escapeHtml(thread.authorHandle || "@username")} · ${escapeHtml(thread.time || "now")}</small>
            </div>

            <button class="thread-more-btn" type="button">•••</button>
          </div>

          <p>${escapeHtml(thread.text || "")}</p>

          ${imageHtml}

          <div class="thread-actions">
            <button class="like-btn" type="button" data-thread-action="like">
              ♡ <span>${formatCount(thread.likes || 0)}</span>
            </button>

            <button class="reply-btn" type="button" data-thread-action="reply">
              ◌ <span>${formatCount(thread.replies || 0)}</span>
            </button>

            <button class="repost-btn" type="button" data-thread-action="repost">
              ↻ <span>${formatCount(thread.reposts || 0)}</span>
            </button>

            <button class="share-btn" type="button" data-thread-action="share">
              ↗
            </button>

            <button class="save-btn" type="button" data-thread-action="save">
              ▱
            </button>
          </div>

          <div class="thread-replies">
            <button class="view-replies-btn" type="button">
              Reply to this thread
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderCreatedThreads() {
    if (!createdThreadsList) return;

    const threads = getCreatedThreads();

    createdThreadsList.innerHTML = threads
      .map((thread) => createThreadHtml(thread))
      .join("");

    setupThreadCards();
    applySavedThreadStates();
  }

  function publishThread() {
    if (!threadTextarea) return;

    const text = cleanText(threadTextarea.value);

    if (!text && !threadImageData) {
      threadTextarea.focus();
      return;
    }

    const finalText = text || "Shared an image.";
    const newThread = createThreadObject(finalText, threadImageData);

    const threads = getCreatedThreads();
    saveCreatedThreads([newThread, ...threads]);

    threadTextarea.value = "";
    clearThreadImage();
    updateCharacterCount();

    renderCreatedThreads();

    const newThreadCard = document.querySelector(`[data-thread-id="${newThread.id}"]`);

    newThreadCard?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    showToast("Thread posted");
  }

  /* ================================
     COMPOSER
  ================================ */

  function updateCharacterCount() {
    if (!threadTextarea || !characterCount) return;

    characterCount.textContent = `${threadTextarea.value.length} / 500`;
  }

  function clearThreadImage() {
    threadImageData = "";

    if (threadPreviewImage) threadPreviewImage.src = "";
    threadImagePreview?.classList.remove("show-preview");

    if (threadImageInput) threadImageInput.value = "";
  }

  function setupComposer() {
    newThreadButton?.addEventListener("click", () => {
      threadTextarea?.focus();

      threadComposer?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    });

    threadTextarea?.addEventListener("input", updateCharacterCount);

    publishThreadButton?.addEventListener("click", publishThread);

    threadImageInput?.addEventListener("change", async () => {
      const file = threadImageInput.files?.[0];

      try {
        threadImageData = await readImageFile(file);

        if (threadPreviewImage) {
          threadPreviewImage.src = threadImageData;
        }

        threadImagePreview?.classList.add("show-preview");
      } catch (error) {
        alert(error.message);
        threadImageInput.value = "";
      }
    });

    removeThreadImageBtn?.addEventListener("click", clearThreadImage);

    threadEmojiToggleButton?.addEventListener("click", () => {
      threadEmojiPicker?.classList.toggle("show-emoji-picker");
    });

    threadEmojiPicker?.addEventListener("click", (event) => {
      const emojiButton = event.target.closest("[data-emoji]");

      if (!emojiButton || !threadTextarea) return;

      threadTextarea.value += emojiButton.dataset.emoji;
      threadTextarea.focus();

      updateCharacterCount();
    });
  }

  /* ================================
     THREAD ACTION STATES
  ================================ */

  function getLikedThreads() {
    const likes = getJson(STORAGE.likes, []);
    return Array.isArray(likes) ? likes : [];
  }

  function saveLikedThreads(likes) {
    setJson(STORAGE.likes, likes);
  }

  function getRepostedThreads() {
    const reposts = getJson(STORAGE.reposts, []);
    return Array.isArray(reposts) ? reposts : [];
  }

  function saveRepostedThreads(reposts) {
    setJson(STORAGE.reposts, reposts);
  }

  function getSavedThreads() {
    const saved = getJson(STORAGE.saved, []);
    return Array.isArray(saved) ? saved : [];
  }

  function saveSavedThreads(saved) {
    setJson(STORAGE.saved, saved);
  }

  function applySavedThreadStates() {
    const likedThreads = getLikedThreads();
    const repostedThreads = getRepostedThreads();
    const savedThreads = getSavedThreads();

    document.querySelectorAll(".thread-card").forEach((threadCard) => {
      const threadId = threadCard.dataset.threadId;

      const likeButton = threadCard.querySelector('[data-thread-action="like"]');
      const repostButton = threadCard.querySelector('[data-thread-action="repost"]');
      const saveButton = threadCard.querySelector('[data-thread-action="save"]');

      if (likedThreads.includes(threadId)) {
        likeButton?.classList.add("liked", "active-action");
      }

      if (repostedThreads.includes(threadId)) {
        repostButton?.classList.add("active-action");
      }

      if (savedThreads.includes(threadId)) {
        saveButton?.classList.add("active-action");
      }
    });
  }

  function toggleLike(threadCard) {
    const threadId = threadCard.dataset.threadId;
    const likeButton = threadCard.querySelector('[data-thread-action="like"]');
    const count = likeButton?.querySelector("span");

    if (!threadId || !likeButton || !count) return;

    let likedThreads = getLikedThreads();
    let number = parseCount(count.textContent);

    const alreadyLiked = likedThreads.includes(threadId);

    if (alreadyLiked) {
      likedThreads = likedThreads.filter((id) => id !== threadId);
      number = Math.max(0, number - 1);
      likeButton.classList.remove("liked", "active-action");
    } else {
      likedThreads.push(threadId);
      number += 1;
      likeButton.classList.add("liked", "active-action");
    }

    count.textContent = formatCount(number);
    saveLikedThreads([...new Set(likedThreads)]);
  }

  function forceLike(threadCard) {
    const threadId = threadCard.dataset.threadId;
    const likeButton = threadCard.querySelector('[data-thread-action="like"]');
    const count = likeButton?.querySelector("span");

    if (!threadId || !likeButton || !count) return;

    let likedThreads = getLikedThreads();

    if (likedThreads.includes(threadId)) return;

    likedThreads.push(threadId);
    likeButton.classList.add("liked", "active-action");
    count.textContent = formatCount(parseCount(count.textContent) + 1);

    saveLikedThreads([...new Set(likedThreads)]);
  }

  function toggleRepost(threadCard) {
    const threadId = threadCard.dataset.threadId;
    const repostButton = threadCard.querySelector('[data-thread-action="repost"]');
    const count = repostButton?.querySelector("span");

    if (!threadId || !repostButton || !count) return;

    let repostedThreads = getRepostedThreads();
    let number = parseCount(count.textContent);

    const alreadyReposted = repostedThreads.includes(threadId);

    if (alreadyReposted) {
      repostedThreads = repostedThreads.filter((id) => id !== threadId);
      number = Math.max(0, number - 1);
      repostButton.classList.remove("active-action");
      showToast("Repost removed");
    } else {
      repostedThreads.push(threadId);
      number += 1;
      repostButton.classList.add("active-action");
      showToast("Reposted");
    }

    count.textContent = formatCount(number);
    saveRepostedThreads([...new Set(repostedThreads)]);
  }

  function toggleSave(threadCard) {
    const threadId = threadCard.dataset.threadId;
    const saveButton = threadCard.querySelector('[data-thread-action="save"]');

    if (!threadId || !saveButton) return;

    let savedThreads = getSavedThreads();
    const alreadySaved = savedThreads.includes(threadId);

    if (alreadySaved) {
      savedThreads = savedThreads.filter((id) => id !== threadId);
      saveButton.classList.remove("active-action");
      showToast("Removed from saved");
    } else {
      savedThreads.push(threadId);
      saveButton.classList.add("active-action");
      showToast("Saved thread");
    }

    saveSavedThreads([...new Set(savedThreads)]);
  }

  function showHeartAnimation(threadCard) {
    const heart = document.createElement("div");
    heart.className = "double-tap-heart";
    heart.textContent = "❤";

    threadCard.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 800);
  }

  async function shareThread(threadCard) {
    const threadId = threadCard.dataset.threadId || "thread";

    try {
      await navigator.clipboard.writeText(`${window.location.href}#${threadId}`);
      showToast("Thread link copied");
    } catch {
      showToast("Copy the page link from your browser");
    }
  }

  function setupThreadCards() {
    document.querySelectorAll(".thread-card").forEach((threadCard) => {
      if (threadCard.dataset.threadReady === "true") return;

      threadCard.dataset.threadReady = "true";

      threadCard.addEventListener("dblclick", () => {
        forceLike(threadCard);
        showHeartAnimation(threadCard);
      });

      threadCard.querySelectorAll("[data-thread-action]").forEach((button) => {
        button.addEventListener("click", () => {
          const action = button.dataset.threadAction;

          if (action === "like") {
            toggleLike(threadCard);
          }

          if (action === "reply") {
            openReplies(threadCard.dataset.threadId);
          }

          if (action === "repost") {
            toggleRepost(threadCard);
          }

          if (action === "share") {
            shareThread(threadCard);
          }

          if (action === "save") {
            toggleSave(threadCard);
          }
        });
      });

      const viewRepliesButton = threadCard.querySelector(".view-replies-btn");

      viewRepliesButton?.addEventListener("click", () => {
        openReplies(threadCard.dataset.threadId);
      });
    });
  }

  /* ================================
     REPLIES
  ================================ */

  function getReplies() {
    return getJson(STORAGE.replies, {});
  }

  function saveReplies(replies) {
    setJson(STORAGE.replies, replies);
  }

  function getThreadReplies(threadId) {
    const replies = getReplies();
    const list = replies[threadId];

    return Array.isArray(list) ? list : [];
  }

  function renderReplies(threadId) {
    if (!repliesList) return;

    const replies = getThreadReplies(threadId);

    if (!replies.length) {
      repliesList.innerHTML = `
        <p class="threads-no-results show">No replies yet. Start the discussion.</p>
      `;
      return;
    }

    repliesList.innerHTML = replies
      .map((reply) => {
        return `
          <article class="reply-item">
            <strong>${escapeHtml(reply.author)}</strong>
            <span>${escapeHtml(reply.text)}</span>
          </article>
        `;
      })
      .join("");
  }

  function openReplies(threadId) {
    activeReplyThreadId = threadId;

    renderReplies(threadId);

    repliesModal?.classList.add("show-replies");
    repliesModal?.setAttribute("aria-hidden", "false");

    setTimeout(() => {
      replyInput?.focus();
    }, 80);
  }

  function closeReplies() {
    repliesModal?.classList.remove("show-replies");
    repliesModal?.setAttribute("aria-hidden", "true");

    activeReplyThreadId = "";

    if (replyInput) {
      replyInput.value = "";
    }
  }

  function sendReply() {
    if (!activeReplyThreadId || !replyInput) return;

    const text = cleanText(replyInput.value);

    if (!text) {
      replyInput.focus();
      return;
    }

    const profile = getProfileData();
    const allReplies = getReplies();

    const threadReplies = getThreadReplies(activeReplyThreadId);

    threadReplies.push({
      id: `reply-${Date.now()}`,
      author: profile.handle || "@username",
      text,
      createdAt: new Date().toISOString()
    });

    allReplies[activeReplyThreadId] = threadReplies;
    saveReplies(allReplies);

    const threadCard = document.querySelector(`[data-thread-id="${activeReplyThreadId}"]`);
    const replyCount = threadCard?.querySelector('[data-thread-action="reply"] span');
    const viewRepliesButton = threadCard?.querySelector(".view-replies-btn");

    if (replyCount) {
      const updatedCount = parseCount(replyCount.textContent) + 1;
      replyCount.textContent = formatCount(updatedCount);

      if (viewRepliesButton) {
        viewRepliesButton.textContent = `View ${formatCount(updatedCount)} replies`;
      }
    }

    replyInput.value = "";

    renderReplies(activeReplyThreadId);
    showToast("Reply posted");
  }

  function setupReplies() {
    repliesBackdrop?.addEventListener("click", closeReplies);
    repliesCloseBtn?.addEventListener("click", closeReplies);
    sendReplyBtn?.addEventListener("click", sendReply);

    replyInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        sendReply();
      }
    });
  }

  /* ================================
     FOLLOW BUTTONS
  ================================ */

  function getFollowing() {
    const following = getJson(STORAGE.following, []);
    return Array.isArray(following) ? following : [];
  }

  function saveFollowing(following) {
    setJson(STORAGE.following, [...new Set(following)]);
  }

  function renderFollowingButtons() {
    const following = getFollowing();

    followButtons.forEach((button) => {
      const item = button.closest("[data-user-handle]");
      const handle = item?.dataset.userHandle;

      if (!handle) return;

      const isFollowing = following.includes(handle);

      button.textContent = isFollowing ? "Following" : "Follow";
      button.classList.toggle("following", isFollowing);
    });
  }

  function setupFollowButtons() {
    followButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const item = button.closest("[data-user-handle]");
        const handle = item?.dataset.userHandle;

        if (!handle) return;

        let following = getFollowing();

        if (following.includes(handle)) {
          following = following.filter((itemHandle) => itemHandle !== handle);
          showToast("Unfollowed");
        } else {
          following.push(handle);
          showToast("Following");
        }

        saveFollowing(following);
        renderFollowingButtons();
        renderStats();
      });
    });
  }

  function renderStats() {
    const following = getFollowing();
    const followers = getJson(STORAGE.followers, []);

    const followingCount = document.getElementById("threadFollowingCount");
    const followersCount = document.getElementById("threadFollowersCount");

    if (followingCount) {
      followingCount.textContent = following.length ? formatCount(following.length) : "128";
    }

    if (followersCount) {
      followersCount.textContent = Array.isArray(followers) && followers.length
        ? formatCount(followers.length)
        : "2.4K";
    }
  }

  /* ================================
     FEED FILTER
  ================================ */

  function applyThreadFilter() {
    const cards = document.querySelectorAll(".thread-card");

    cards.forEach((card) => {
      const type = card.dataset.threadType || "for-you";

      const shouldShow =
        currentThreadFilter === "for-you" ||
        type === currentThreadFilter ||
        card.closest("#createdThreadsList");

      card.classList.toggle("realm-hidden-by-search", !shouldShow);
    });
  }

  function setupThreadFilters() {
    threadFilterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        currentThreadFilter = button.dataset.threadFilter || "for-you";

        threadFilterButtons.forEach((filterButton) => {
          filterButton.classList.remove("active-filter");
        });

        button.classList.add("active-filter");

        applyThreadFilter();
        showToast(`${button.textContent.trim()} feed`);
      });
    });
  }

  /* ================================
     PAGE SEARCH
  ================================ */

  function searchThreads(query) {
    const cleanQuery = String(query || "").trim().toLowerCase();
    const items = document.querySelectorAll("[data-search-item]");

    let visibleCount = 0;

    items.forEach((item) => {
      const searchText = (
        item.dataset.search ||
        item.dataset.searchText ||
        item.textContent ||
        ""
      ).toLowerCase();

      const isVisible = !cleanQuery || searchText.includes(cleanQuery);

      item.classList.toggle("realm-hidden-by-search", !isVisible);

      if (isVisible) {
        visibleCount++;
      }
    });

    if (threadsNoResults) {
      threadsNoResults.classList.toggle("show", visibleCount === 0);
    }
  }

  function setupNavbarSearchBridge() {
    window.addEventListener("realmPageSearch", (event) => {
      if (event.detail?.page !== "threads") return;

      searchThreads(event.detail.query || "");
    });

    function updateNavbarPlaceholder() {
      const searchInput = document.getElementById("realmSearchInput");

      if (!searchInput) return false;

      searchInput.placeholder = "Search threads only...";
      searchInput.dataset.i18nPlaceholder = "search.threads.placeholder";

      return true;
    }

    if (!updateNavbarPlaceholder()) {
      window.addEventListener("realmNavbarReady", updateNavbarPlaceholder);
      setTimeout(updateNavbarPlaceholder, 800);
    }
  }

  /* ================================
     MISC
  ================================ */

  function setupSideLinks() {
    document.querySelectorAll(".sidebar-link[href='#']").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("This section will be added later");
      });
    });

    document.querySelectorAll(".trend-row, .community-row, .show-more-btn").forEach((item) => {
      item.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("Explore page will be added later");
      });
    });
  }

  function setupKeyboard() {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeReplies();
        threadEmojiPicker?.classList.remove("show-emoji-picker");
      }
    });
  }

  /* ================================
     INIT
  ================================ */

  function initThreadsPage() {
    renderProfileData();
    renderCreatedThreads();
    renderFollowingButtons();
    renderStats();

    setupComposer();
    setupThreadCards();
    setupReplies();
    setupFollowButtons();
    setupThreadFilters();
    setupNavbarSearchBridge();
    setupSideLinks();
    setupKeyboard();

    applySavedThreadStates();
    updateCharacterCount();
  }

  initThreadsPage();
});