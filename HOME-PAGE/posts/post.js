/* ================================
   POSTS PAGE JS
================================ */

document.addEventListener("DOMContentLoaded", () => {
  console.log("Posts page loaded");

  /* ================================
     STORAGE KEYS
  ================================ */

  const STORAGE = {
    profile: "realm-profile-data",
    createdPosts: "realm-posts-created",
    likes: "realm-posts-likes",
    bookmarks: "realm-posts-bookmarks",
    comments: "realm-posts-comments",
    following: "realm-following",
    followers: "realm-followers"
  };

  const MAX_IMAGE_MB = 2;

  /* ================================
     ELEMENT SELECTORS
  ================================ */

  const postSidebarAvatar = document.getElementById("postSidebarAvatar");
  const postSidebarName = document.getElementById("postSidebarName");
  const postSidebarHandle = document.getElementById("postSidebarHandle");
  const composerAvatar = document.getElementById("composerAvatar");

  const createPostButton = document.getElementById("createPostButton");
  const composerCard = document.getElementById("composerCard");
  const composerTextarea = document.getElementById("composerTextarea");
  const publishPostButton = document.getElementById("publishPostButton");
  const postCharacterCount = document.getElementById("postCharacterCount");

  const composerImageInput = document.getElementById("composerImageInput");
  const composerImagePreview = document.getElementById("composerImagePreview");
  const composerPreviewImage = document.getElementById("composerPreviewImage");
  const removeComposerImageBtn = document.getElementById("removeComposerImageBtn");

  const emojiToggleButton = document.getElementById("emojiToggleButton");
  const composerEmojiPicker = document.getElementById("composerEmojiPicker");
  const pollComingSoonButton = document.getElementById("pollComingSoonButton");

  const createdPostsList = document.getElementById("createdPostsList");
  const postsNoResults = document.getElementById("postsNoResults");

  const feedFilterButtons = document.querySelectorAll(".feed-filter-btn");
  const followButtons = document.querySelectorAll(".follow-btn");

  const commentsModal = document.getElementById("commentsModal");
  const commentsBackdrop = document.getElementById("commentsBackdrop");
  const commentsCloseBtn = document.getElementById("commentsCloseBtn");
  const commentsList = document.getElementById("commentsList");
  const commentInput = document.getElementById("commentInput");
  const sendCommentBtn = document.getElementById("sendCommentBtn");

  const postsToast = document.getElementById("postsToast");

  let composerImageData = "";
  let activeCommentPostId = "";
  let currentFeedFilter = "for-you";

  /* ================================
     HELPERS
  ================================ */

  function showToast(message) {
    if (!postsToast) return;

    postsToast.textContent = message;
    postsToast.classList.add("show-toast");

    setTimeout(() => {
      postsToast.classList.remove("show-toast");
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

  function getTimeLabel() {
    return "now";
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
      bio: "Anime & Manga explorer",
      profileImage: "../../images/profile.jpg"
    });
  }

  function renderProfileData() {
    const profile = getProfileData();

    const name = profile.name || "Realm User";
    const handle = profile.handle || "@username";
    const image = profile.profileImage || "../../images/profile.jpg";

    if (postSidebarAvatar) postSidebarAvatar.src = image;
    if (composerAvatar) composerAvatar.src = image;

    if (postSidebarName) postSidebarName.textContent = name;
    if (postSidebarHandle) postSidebarHandle.textContent = handle;
  }

  /* ================================
     CREATED POSTS
  ================================ */

  function getCreatedPosts() {
    const posts = getJson(STORAGE.createdPosts, []);
    return Array.isArray(posts) ? posts : [];
  }

  function saveCreatedPosts(posts) {
    setJson(STORAGE.createdPosts, posts);
  }

  function createPostObject(text, image = "") {
    const profile = getProfileData();

    return {
      id: `created-post-${Date.now()}`,
      authorName: profile.name || "Realm User",
      authorHandle: profile.handle || "@username",
      authorAvatar: profile.profileImage || "../../images/profile.jpg",
      text,
      image,
      time: getTimeLabel(),
      likes: 0,
      comments: 0,
      shares: 0,
      feedType: "for-you",
      createdAt: new Date().toISOString()
    };
  }

  function renderCreatedPosts() {
    if (!createdPostsList) return;

    const posts = getCreatedPosts();

    createdPostsList.innerHTML = posts
      .map((post) => createPostHtml(post, true))
      .join("");

    setupPostCards();
    applySavedPostStates();
  }

  function createPostHtml(post, isCreated = false) {
    const searchText = `
      ${post.authorName}
      ${post.authorHandle}
      ${post.text}
    `;

    const imageHtml = post.image
      ? `
        <div class="post-image uploaded-post-image">
          <img src="${escapeHtml(post.image)}" alt="Uploaded post image" />
        </div>
      `
      : "";

    return `
      <article
        class="post-card"
        data-search-item
        data-post-id="${escapeHtml(post.id)}"
        data-search="${escapeHtml(searchText)}"
        data-feed-type="${escapeHtml(post.feedType || "for-you")}"
      >
        <div class="post-header">
          <img
            src="${escapeHtml(post.authorAvatar || "../../images/profile.jpg")}"
            alt="User avatar"
            class="post-avatar"
          />

          <div class="post-user">
            <strong>${escapeHtml(post.authorName || "Realm User")}</strong>
            <span>${escapeHtml(post.authorHandle || "@username")} · ${escapeHtml(post.time || "now")}</span>
          </div>

          <button class="more-btn" type="button">•••</button>
        </div>

        <p class="post-text">${escapeHtml(post.text || "")}</p>

        ${imageHtml}

        <div class="post-actions">
          <button type="button" data-post-action="like">
            ♡ <span>${formatCount(post.likes || 0)}</span>
          </button>

          <button type="button" data-post-action="comment">
            ◌ <span>${formatCount(post.comments || 0)}</span>
          </button>

          <button type="button" data-post-action="share">
            ↗ <span>${formatCount(post.shares || 0)}</span>
          </button>

          <button type="button" data-post-action="bookmark">
            ▱
          </button>
        </div>
      </article>
    `;
  }

  function publishPost() {
    if (!composerTextarea) return;

    const text = cleanText(composerTextarea.value);

    if (!text && !composerImageData) {
      composerTextarea.focus();
      return;
    }

    const finalText = text || "Shared an image.";
    const post = createPostObject(finalText, composerImageData);

    const posts = getCreatedPosts();
    saveCreatedPosts([post, ...posts]);

    composerTextarea.value = "";
    clearComposerImage();
    updateCharacterCount();

    renderCreatedPosts();

    const newPost = document.querySelector(`[data-post-id="${post.id}"]`);

    newPost?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    showToast("Post created");
  }

  /* ================================
     COMPOSER
  ================================ */

  function updateCharacterCount() {
    if (!composerTextarea || !postCharacterCount) return;

    postCharacterCount.textContent = `${composerTextarea.value.length} / 600`;
  }

  function clearComposerImage() {
    composerImageData = "";

    if (composerPreviewImage) composerPreviewImage.src = "";
    composerImagePreview?.classList.remove("show-preview");

    if (composerImageInput) composerImageInput.value = "";
  }

  function setupComposer() {
    createPostButton?.addEventListener("click", () => {
      composerTextarea?.focus();

      composerCard?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    });

    composerTextarea?.addEventListener("input", updateCharacterCount);

    publishPostButton?.addEventListener("click", publishPost);

    composerImageInput?.addEventListener("change", async () => {
      const file = composerImageInput.files?.[0];

      try {
        composerImageData = await readImageFile(file);

        if (composerPreviewImage) {
          composerPreviewImage.src = composerImageData;
        }

        composerImagePreview?.classList.add("show-preview");
      } catch (error) {
        alert(error.message);
        composerImageInput.value = "";
      }
    });

    removeComposerImageBtn?.addEventListener("click", clearComposerImage);

    emojiToggleButton?.addEventListener("click", () => {
      composerEmojiPicker?.classList.toggle("show-emoji-picker");
    });

    composerEmojiPicker?.addEventListener("click", (event) => {
      const emojiButton = event.target.closest("[data-emoji]");

      if (!emojiButton || !composerTextarea) return;

      composerTextarea.value += emojiButton.dataset.emoji;
      composerTextarea.focus();

      updateCharacterCount();
    });

    pollComingSoonButton?.addEventListener("click", () => {
      showToast("Polls will be added later");
    });
  }

  /* ================================
     POST ACTION STATES
  ================================ */

  function getLikedPosts() {
    const likes = getJson(STORAGE.likes, []);
    return Array.isArray(likes) ? likes : [];
  }

  function saveLikedPosts(likes) {
    setJson(STORAGE.likes, likes);
  }

  function getBookmarkedPosts() {
    const bookmarks = getJson(STORAGE.bookmarks, []);
    return Array.isArray(bookmarks) ? bookmarks : [];
  }

  function saveBookmarkedPosts(bookmarks) {
    setJson(STORAGE.bookmarks, bookmarks);
  }

  function applySavedPostStates() {
    const likedPosts = getLikedPosts();
    const bookmarkedPosts = getBookmarkedPosts();

    document.querySelectorAll(".post-card").forEach((postCard) => {
      const postId = postCard.dataset.postId;

      const likeButton = postCard.querySelector('[data-post-action="like"]');
      const bookmarkButton = postCard.querySelector('[data-post-action="bookmark"]');

      if (likedPosts.includes(postId)) {
        likeButton?.classList.add("liked");
      }

      if (bookmarkedPosts.includes(postId)) {
        bookmarkButton?.classList.add("bookmarked");
      }
    });
  }

  function toggleLike(postCard) {
    const postId = postCard.dataset.postId;
    const likeButton = postCard.querySelector('[data-post-action="like"]');
    const count = likeButton?.querySelector("span");

    if (!postId || !likeButton || !count) return;

    let likedPosts = getLikedPosts();
    let number = parseCount(count.textContent);

    const alreadyLiked = likedPosts.includes(postId);

    if (alreadyLiked) {
      likedPosts = likedPosts.filter((id) => id !== postId);
      number = Math.max(0, number - 1);
      likeButton.classList.remove("liked");
    } else {
      likedPosts.push(postId);
      number += 1;
      likeButton.classList.add("liked");
    }

    count.textContent = formatCount(number);
    saveLikedPosts([...new Set(likedPosts)]);
  }

  function forceLike(postCard) {
    const postId = postCard.dataset.postId;
    const likeButton = postCard.querySelector('[data-post-action="like"]');
    const count = likeButton?.querySelector("span");

    if (!postId || !likeButton || !count) return;

    let likedPosts = getLikedPosts();

    if (likedPosts.includes(postId)) return;

    likedPosts.push(postId);
    likeButton.classList.add("liked");
    count.textContent = formatCount(parseCount(count.textContent) + 1);

    saveLikedPosts([...new Set(likedPosts)]);
  }

  function toggleBookmark(postCard) {
    const postId = postCard.dataset.postId;
    const bookmarkButton = postCard.querySelector('[data-post-action="bookmark"]');

    if (!postId || !bookmarkButton) return;

    let bookmarks = getBookmarkedPosts();
    const alreadyBookmarked = bookmarks.includes(postId);

    if (alreadyBookmarked) {
      bookmarks = bookmarks.filter((id) => id !== postId);
      bookmarkButton.classList.remove("bookmarked");
      showToast("Removed from bookmarks");
    } else {
      bookmarks.push(postId);
      bookmarkButton.classList.add("bookmarked");
      showToast("Saved to bookmarks");
    }

    saveBookmarkedPosts([...new Set(bookmarks)]);
  }

  function showHeartAnimation(postCard) {
    const heart = document.createElement("div");
    heart.className = "double-tap-heart";
    heart.textContent = "❤";

    postCard.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 800);
  }

  async function sharePost(postCard) {
    const postId = postCard.dataset.postId || "post";
    const shareButton = postCard.querySelector('[data-post-action="share"]');
    const count = shareButton?.querySelector("span");

    try {
      await navigator.clipboard.writeText(`${window.location.href}#${postId}`);
      showToast("Post link copied");
    } catch {
      showToast("Copy the page link from your browser");
    }

    if (count) {
      count.textContent = formatCount(parseCount(count.textContent) + 1);
    }
  }

  function setupPostCards() {
    document.querySelectorAll(".post-card").forEach((postCard) => {
      if (postCard.dataset.postReady === "true") return;

      postCard.dataset.postReady = "true";

      postCard.addEventListener("dblclick", () => {
        forceLike(postCard);
        showHeartAnimation(postCard);
      });

      postCard.querySelectorAll("[data-post-action]").forEach((button) => {
        button.addEventListener("click", () => {
          const action = button.dataset.postAction;

          if (action === "like") {
            toggleLike(postCard);
          }

          if (action === "comment") {
            openComments(postCard.dataset.postId);
          }

          if (action === "share") {
            sharePost(postCard);
          }

          if (action === "bookmark") {
            toggleBookmark(postCard);
          }
        });
      });
    });
  }

  /* ================================
     COMMENTS
  ================================ */

  function getComments() {
    return getJson(STORAGE.comments, {});
  }

  function saveComments(comments) {
    setJson(STORAGE.comments, comments);
  }

  function getPostComments(postId) {
    const allComments = getComments();
    const list = allComments[postId];

    return Array.isArray(list) ? list : [];
  }

  function renderComments(postId) {
    if (!commentsList) return;

    const comments = getPostComments(postId);

    if (!comments.length) {
      commentsList.innerHTML = `
        <p class="posts-no-results show">No comments yet. Start the discussion.</p>
      `;
      return;
    }

    commentsList.innerHTML = comments
      .map((comment) => {
        return `
          <article class="comment-item">
            <strong>${escapeHtml(comment.author)}</strong>
            <span>${escapeHtml(comment.text)}</span>
          </article>
        `;
      })
      .join("");
  }

  function openComments(postId) {
    activeCommentPostId = postId;

    renderComments(postId);

    commentsModal?.classList.add("show-comments");
    commentsModal?.setAttribute("aria-hidden", "false");

    setTimeout(() => {
      commentInput?.focus();
    }, 80);
  }

  function closeComments() {
    commentsModal?.classList.remove("show-comments");
    commentsModal?.setAttribute("aria-hidden", "true");

    activeCommentPostId = "";

    if (commentInput) {
      commentInput.value = "";
    }
  }

  function sendComment() {
    if (!activeCommentPostId || !commentInput) return;

    const text = cleanText(commentInput.value);

    if (!text) {
      commentInput.focus();
      return;
    }

    const profile = getProfileData();
    const comments = getComments();

    const postComments = getPostComments(activeCommentPostId);

    postComments.push({
      id: `comment-${Date.now()}`,
      author: profile.handle || "@username",
      text,
      createdAt: new Date().toISOString()
    });

    comments[activeCommentPostId] = postComments;
    saveComments(comments);

    const postCard = document.querySelector(`[data-post-id="${activeCommentPostId}"]`);
    const commentCount = postCard?.querySelector('[data-post-action="comment"] span');

    if (commentCount) {
      commentCount.textContent = formatCount(parseCount(commentCount.textContent) + 1);
    }

    commentInput.value = "";

    renderComments(activeCommentPostId);
    showToast("Comment added");
  }

  function setupComments() {
    commentsBackdrop?.addEventListener("click", closeComments);
    commentsCloseBtn?.addEventListener("click", closeComments);
    sendCommentBtn?.addEventListener("click", sendComment);

    commentInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        sendComment();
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
      const item = button.closest(".follow-item");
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
        const item = button.closest(".follow-item");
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

    const followingCount = document.getElementById("followingCount");
    const followersCount = document.getElementById("followersCount");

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

  function applyFeedFilter() {
    const cards = document.querySelectorAll(".post-card");

    cards.forEach((card) => {
      const type = card.dataset.feedType || "for-you";

      const shouldShow =
        currentFeedFilter === "for-you" ||
        type === currentFeedFilter ||
        card.closest("#createdPostsList");

      card.classList.toggle("realm-hidden-by-search", !shouldShow);
    });
  }

  function setupFeedFilters() {
    feedFilterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        currentFeedFilter = button.dataset.feedFilter || "for-you";

        feedFilterButtons.forEach((filterButton) => {
          filterButton.classList.remove("active-filter");
        });

        button.classList.add("active-filter");

        applyFeedFilter();
        showToast(`${button.textContent.trim()} feed`);
      });
    });
  }

  /* ================================
     PAGE SEARCH
  ================================ */

  function searchPosts(query) {
    const cleanQuery = String(query || "").trim().toLowerCase();
    const cards = document.querySelectorAll("[data-search-item]");

    let visibleCount = 0;

    cards.forEach((card) => {
      const searchText = (
        card.dataset.search ||
        card.dataset.searchText ||
        card.textContent ||
        ""
      ).toLowerCase();

      const isVisible = !cleanQuery || searchText.includes(cleanQuery);

      card.classList.toggle("realm-hidden-by-search", !isVisible);

      if (isVisible) {
        visibleCount++;
      }
    });

    if (postsNoResults) {
      postsNoResults.classList.toggle("show", visibleCount === 0);
    }
  }

  function setupNavbarSearchBridge() {
    window.addEventListener("realmPageSearch", (event) => {
      if (event.detail?.page !== "posts") return;

      searchPosts(event.detail.query || "");
    });

    function updateNavbarPlaceholder() {
      const searchInput = document.getElementById("realmSearchInput");

      if (!searchInput) return false;

      searchInput.placeholder = "Search posts only...";
      searchInput.dataset.i18nPlaceholder = "search.posts.placeholder";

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
    document.querySelectorAll(".side-link[href='#']").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("This section will be added later");
      });
    });

    document.querySelectorAll(".show-more, .trend-item").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("Explore page will be added later");
      });
    });
  }

  function setupKeyboard() {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeComments();
        composerEmojiPicker?.classList.remove("show-emoji-picker");
      }
    });
  }

  /* ================================
     INIT
  ================================ */

  function initPostsPage() {
    renderProfileData();
    renderCreatedPosts();
    renderFollowingButtons();
    renderStats();

    setupComposer();
    setupPostCards();
    setupComments();
    setupFollowButtons();
    setupFeedFilters();
    setupNavbarSearchBridge();
    setupSideLinks();
    setupKeyboard();

    applySavedPostStates();
    updateCharacterCount();
  }

  initPostsPage();
});