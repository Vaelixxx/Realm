/* ================================
   REALM SETTINGS PAGE JS
   Backend-connected final version
================================ */

console.log("Settings JS loaded");

document.addEventListener("DOMContentLoaded", () => {
  /* ================================
     API CONFIG
  ================================ */

  const BACKEND_HOST = "localhost";
  const PROFILE_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/profile`;
  const AUTH_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/auth`;
  const DEFAULT_AVATAR = "../images/profile.jpg";

  const DEFAULTS = {
    profile: {
      name: "Realm User",
      handle: "@username",
      username: "username",
      email: "",
      bio: "Anime and manga explorer.",
      gender: "",
      customGender: "",
      visibility: "public",
      profileImage: DEFAULT_AVATAR,
      bannerImage: ""
    },

    privacy: {
      showAnimeList: true,
      showMangaList: true,
      showReviews: true,
      allowMessages: true,
      showOnlineStatus: true
    },

    notifications: {
      likes: true,
      comments: true,
      threadReplies: true,
      followers: true,
      mediaUpdates: true
    },

    content: {
      safeSearch: true,
      hideAdultContent: true,
      blurSensitive: true,
      showContentWarnings: true,
      hideUnknownRated: true
    }
  };

  /* ================================
     ELEMENTS
  ================================ */

  const settingsSidebarAvatar = document.getElementById("settingsSidebarAvatar");
  const settingsSidebarName = document.getElementById("settingsSidebarName");
  const settingsSidebarHandle = document.getElementById("settingsSidebarHandle");

  const profileBannerPreview = document.getElementById("profileBannerPreview");
  const profileAvatarPreview = document.getElementById("profileAvatarPreview");
  const profileNamePreview = document.getElementById("profileNamePreview");
  const profileHandlePreview = document.getElementById("profileHandlePreview");
  const profileBioPreview = document.getElementById("profileBioPreview");
  const profileGenderPreview = document.getElementById("profileGenderPreview");
  const profileVisibilityPreview = document.getElementById("profileVisibilityPreview");

  const avatarUploadInput = document.getElementById("avatarUploadInput");
  const bannerUploadInput = document.getElementById("bannerUploadInput");
  const removeProfileImagesBtn = document.getElementById("removeProfileImagesBtn");

  const displayNameInput = document.getElementById("displayNameInput");
  const handleInput = document.getElementById("handleInput");
  const emailInput = document.getElementById("emailInput");
  const genderSelect = document.getElementById("genderSelect");
  const customGenderField = document.getElementById("customGenderField");
  const customGenderInput = document.getElementById("customGenderInput");
  const bioInput = document.getElementById("bioInput");
  const bioCounter = document.getElementById("bioCounter");
  const profileVisibilitySelect = document.getElementById("profileVisibilitySelect");

  const blockedUserInput = document.getElementById("blockedUserInput");
  const addBlockedUserBtn = document.getElementById("addBlockedUserBtn");
  const blockedUsersList = document.getElementById("blockedUsersList");

  const mutedWordInput = document.getElementById("mutedWordInput");
  const addMutedWordBtn = document.getElementById("addMutedWordBtn");
  const mutedWordsList = document.getElementById("mutedWordsList");

  const blockMuteSearchInput = document.getElementById("blockMuteSearchInput");
  const blockedCount = document.getElementById("blockedCount");
  const mutedCount = document.getElementById("mutedCount");

  const settingsNoResults = document.getElementById("settingsNoResults");
  const settingsToast = document.getElementById("settingsToast");

  const unsavedChangesBar = document.getElementById("unsavedChangesBar");
  const saveChangesBtn = document.getElementById("saveChangesBtn");
  const discardChangesBtn = document.getElementById("discardChangesBtn");

  const settingsNavButtons = document.querySelectorAll(".settings-nav-btn");
  const settingsSections = document.querySelectorAll("[data-settings-feature]");

  const twoFactorStatusPill = document.getElementById("twoFactorStatusPill");
  const changePasswordModal = document.getElementById("changePasswordModal");
  const twoFactorModal = document.getElementById("twoFactorModal");
  const sessionsModal = document.getElementById("sessionsModal");
  const deleteAccountModal = document.getElementById("deleteAccountModal");
  const currentPasswordInput = document.getElementById("currentPasswordInput");
  const newPasswordInput = document.getElementById("newPasswordInput");
  const confirmPasswordInput = document.getElementById("confirmPasswordInput");
  const submitPasswordChangeBtn = document.getElementById("submitPasswordChangeBtn");
  const twoFactorModalText = document.getElementById("twoFactorModalText");
  const toggleTwoFactorBtn = document.getElementById("toggleTwoFactorBtn");
  const sessionsList = document.getElementById("sessionsList");
  const deleteAccountPasswordInput = document.getElementById("deleteAccountPasswordInput");
  const deleteAccountConfirmInput = document.getElementById("deleteAccountConfirmInput");
  const submitDeleteAccountBtn = document.getElementById("submitDeleteAccountBtn");

  /* ================================
     STATE
  ================================ */

  let savedState = clone({
    profile: DEFAULTS.profile,
    privacy: DEFAULTS.privacy,
    notifications: DEFAULTS.notifications,
    content: DEFAULTS.content,
    blockedUsers: [],
    mutedWords: [],
    security: {
      twoFactorEnabled: false
    }
  });

  let draftState = clone(savedState);
  let blockMuteSearchQuery = "";
  let userSearchResults = [];
  let userSearchTimer = null;

  /* ================================
     HELPERS
  ================================ */

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function escapeHtml(value = "") {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function showToast(message) {
    if (!settingsToast) return;

    settingsToast.textContent = message;
    settingsToast.classList.add("show-toast");

    setTimeout(() => {
      settingsToast.classList.remove("show-toast");
    }, 1900);
  }

  async function backendRequest(url, options = {}) {
    const response = await fetch(url, {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      credentials: "include",
      body: options.body !== undefined ? options.body : undefined
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Backend request failed");
    }

    return data;
  }

  function normalizeUsername(value = "") {
    return String(value || "")
      .trim()
      .replace(/^@+/, "")
      .replace(/\s+/g, "")
      .replace(/[^a-zA-Z0-9_]/g, "")
      .toLowerCase()
      .slice(0, 20);
  }

  function normalizeHandle(value = "") {
    const username = normalizeUsername(value);
    return username ? `@${username}` : "@username";
  }

  function normalizeMutedWord(value = "") {
    return String(value || "")
      .trim()
      .toLowerCase()
      .slice(0, 42);
  }

  function isValidUsername(username) {
    return /^[a-zA-Z0-9_]{3,20}$/.test(username);
  }

  function getImageUrl(value = "") {
    const image = String(value || "").trim();
    return image || DEFAULT_AVATAR;
  }

  function readFileAsDataUrl(file, maxMb = 2) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error("No file selected"));
        return;
      }

      if (!file.type.startsWith("image/")) {
        reject(new Error("Upload an image only."));
        return;
      }

      if (file.size > maxMb * 1024 * 1024) {
        reject(new Error(`Use an image under ${maxMb}MB.`));
        return;
      }

      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Unable to read image."));
      reader.readAsDataURL(file);
    });
  }

  function formatVisibility(value) {
    const labels = {
      public: "Public",
      followers: "Followers only",
      private: "Private"
    };

    return labels[value] || "Public";
  }

  function formatGender(profile) {
    if (!profile.gender) return "Gender hidden";

    if (profile.gender === "custom") {
      return profile.customGender || "Custom";
    }

    const labels = {
      male: "Male",
      female: "Female",
      "non-binary": "Non-binary"
    };

    return labels[profile.gender] || "Gender hidden";
  }

  function isDirty() {
    return JSON.stringify(savedState) !== JSON.stringify(draftState);
  }

  function updateUnsavedBar() {
    unsavedChangesBar?.classList.toggle("show-unsaved", isDirty());
  }

  function markDirty() {
    updateUnsavedBar();
  }

  function setSaving(isSaving) {
    if (saveChangesBtn) {
      saveChangesBtn.disabled = isSaving;
      saveChangesBtn.textContent = isSaving ? "Saving..." : "Save Changes";
    }

    if (discardChangesBtn) {
      discardChangesBtn.disabled = isSaving;
    }
  }

  function setButtonLoading(button, isLoading, loadingText, normalText) {
    if (!button) return;

    button.disabled = isLoading;
    button.textContent = isLoading ? loadingText : normalText;
  }

  /* ================================
     STATE MAPPING
  ================================ */

  function mapBackendSettings(data) {
    const user = data.user || {};
    const profile = data.profile || {};
    const privacy = profile.privacy || data.privacy || {};
    const settings = data.settings || {};

    const username = normalizeUsername(user.username || "username") || "username";
    const displayName = user.name || profile.displayName || user.username || "Realm User";
    const backendGender = profile.gender || "";

    return {
      profile: {
        name: displayName,
        handle: `@${username}`,
        username,
        email: user.email || "",
        bio: profile.bio || "Anime and manga explorer.",
        gender: ["male", "female", "non-binary", "custom", ""].includes(backendGender) ? backendGender : "custom",
        customGender: ["male", "female", "non-binary", ""].includes(backendGender) ? "" : backendGender,
        visibility: profile.visibility || "public",
        profileImage: getImageUrl(profile.profileImage),
        bannerImage: profile.bannerImage || ""
      },
      privacy: {
        ...DEFAULTS.privacy,
        ...privacy
      },
      notifications: {
        ...DEFAULTS.notifications,
        ...(settings.notifications || {})
      },
      content: {
        ...DEFAULTS.content,
        ...(settings.content || {}),
        hideAdultContent: true
      },
      blockedUsers: Array.isArray(data.blockedUsers) ? data.blockedUsers : [],
      mutedWords: Array.isArray(data.mutedWords) ? data.mutedWords : [],
      security: {
        twoFactorEnabled: Boolean(data.security?.twoFactorEnabled)
      }
    };
  }

  function getBackendProfilePayload() {
    const profile = draftState.profile;
    const gender = profile.gender === "custom"
      ? String(profile.customGender || "").trim()
      : profile.gender;

    return {
      name: String(profile.name || "Realm User").trim().slice(0, 40),
      username: normalizeUsername(profile.handle || profile.username),
      bio: String(profile.bio || "").trim().slice(0, 180),
      gender: String(gender || "").trim().slice(0, 32),
      customGender: String(profile.customGender || "").trim().slice(0, 32),
      visibility: profile.visibility || "public",
      profileImage: profile.profileImage === DEFAULT_AVATAR ? "" : profile.profileImage || "",
      bannerImage: profile.bannerImage || "",
      privacy: {
        ...draftState.privacy
      },
      notifications: {
        ...draftState.notifications
      },
      content: {
        ...draftState.content,
        hideAdultContent: true
      }
    };
  }

  /* ================================
     BACKEND LOAD / SAVE
  ================================ */

  async function loadSettingsFromBackend() {
    try {
      const data = await backendRequest(`${PROFILE_API_BASE_URL}/settings`);
      savedState = mapBackendSettings(data);
      draftState = clone(savedState);
      renderEverything();
      updateUnsavedBar();
      return true;
    } catch (error) {
      console.error("Settings backend load failed:", error);
      showToast("Login again to load backend settings");
      return false;
    }
  }

  async function saveDraftState() {
    draftState.content.hideAdultContent = true;

    const payload = getBackendProfilePayload();

    if (!payload.name) {
      showToast("Display name is required");
      return;
    }

    if (!isValidUsername(payload.username)) {
      showToast("Username must be 3-20 letters, numbers, or underscore");
      return;
    }

    setSaving(true);

    try {
      const data = await backendRequest(`${PROFILE_API_BASE_URL}/settings`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });

      savedState = mapBackendSettings(data);
      draftState = clone(savedState);

      renderEverything();
      updateUnsavedBar();
      dispatchSettingsEvents();

      window.dispatchEvent(new CustomEvent("realmNavbarProfileRefresh"));
      showToast("Settings saved to backend");
    } catch (error) {
      console.error("Save settings failed:", error);
      showToast(error.message || "Unable to save settings");
    } finally {
      setSaving(false);
    }
  }

  function discardDraftState() {
    draftState = clone(savedState);
    userSearchResults = [];
    renderEverything();
    updateUnsavedBar();
    showToast("Changes discarded");
  }

  function dispatchSettingsEvents() {
    window.dispatchEvent(new CustomEvent("realmProfileUpdated", { detail: draftState.profile }));
    window.dispatchEvent(new CustomEvent("realmPrivacySettingsUpdated", { detail: draftState.privacy }));
    window.dispatchEvent(new CustomEvent("realmNotificationSettingsUpdated", { detail: draftState.notifications }));
    window.dispatchEvent(new CustomEvent("realmContentSettingsUpdated", { detail: draftState.content }));
    window.dispatchEvent(new CustomEvent("realmSettingsUpdated", { detail: clone(draftState) }));
  }

  /* ================================
     ACCOUNT RENDER / EVENTS
  ================================ */

  function renderAccount() {
    const profile = draftState.profile;

    if (settingsSidebarAvatar) settingsSidebarAvatar.src = profile.profileImage || DEFAULT_AVATAR;
    if (settingsSidebarName) settingsSidebarName.textContent = profile.name;
    if (settingsSidebarHandle) settingsSidebarHandle.textContent = profile.handle;

    if (profileAvatarPreview) profileAvatarPreview.src = profile.profileImage || DEFAULT_AVATAR;
    if (profileNamePreview) profileNamePreview.textContent = profile.name;
    if (profileHandlePreview) profileHandlePreview.textContent = profile.handle;
    if (profileBioPreview) profileBioPreview.textContent = profile.bio || "Anime and manga explorer.";
    if (profileGenderPreview) profileGenderPreview.textContent = formatGender(profile);
    if (profileVisibilityPreview) profileVisibilityPreview.textContent = formatVisibility(profile.visibility);

    if (profileBannerPreview) {
      profileBannerPreview.style.backgroundImage = profile.bannerImage
        ? `url("${profile.bannerImage}")`
        : "";
    }

    if (displayNameInput) displayNameInput.value = profile.name || "";
    if (handleInput) handleInput.value = profile.handle || "@username";
    if (emailInput) {
      emailInput.value = profile.email || "";
      emailInput.readOnly = true;
      emailInput.title = "Email changes should use email verification in auth settings.";
    }
    if (genderSelect) genderSelect.value = profile.gender || "";
    if (customGenderInput) customGenderInput.value = profile.customGender || "";
    if (bioInput) bioInput.value = profile.bio || "";
    if (profileVisibilitySelect) profileVisibilitySelect.value = profile.visibility || "public";

    customGenderField?.classList.toggle("show", profile.gender === "custom");
    updateBioCounter();
    renderTwoFactorStatus();
  }

  function updateBioCounter() {
    const length = bioInput?.value.length || 0;
    if (bioCounter) bioCounter.textContent = `${length} / 180`;
  }

  function updateProfileDraftFromInputs() {
    draftState.profile.name = displayNameInput?.value.trim() || "Realm User";
    draftState.profile.handle = normalizeHandle(handleInput?.value || "");
    draftState.profile.username = normalizeUsername(draftState.profile.handle);
    draftState.profile.email = emailInput?.value.trim() || "";
    draftState.profile.gender = genderSelect?.value || "";
    draftState.profile.customGender = customGenderInput?.value.trim() || "";
    draftState.profile.bio = bioInput?.value.trim() || "Anime and manga explorer.";
    draftState.profile.visibility = profileVisibilitySelect?.value || "public";

    renderAccountPreviewOnly();
    markDirty();
  }

  function renderAccountPreviewOnly() {
    const profile = draftState.profile;

    if (settingsSidebarName) settingsSidebarName.textContent = profile.name;
    if (settingsSidebarHandle) settingsSidebarHandle.textContent = profile.handle;
    if (profileNamePreview) profileNamePreview.textContent = profile.name;
    if (profileHandlePreview) profileHandlePreview.textContent = profile.handle;
    if (profileBioPreview) profileBioPreview.textContent = profile.bio;
    if (profileGenderPreview) profileGenderPreview.textContent = formatGender(profile);
    if (profileVisibilityPreview) profileVisibilityPreview.textContent = formatVisibility(profile.visibility);

    customGenderField?.classList.toggle("show", profile.gender === "custom");
    updateBioCounter();
  }

  function setupAccountEvents() {
    [
      displayNameInput,
      handleInput,
      genderSelect,
      customGenderInput,
      bioInput,
      profileVisibilitySelect
    ].forEach((input) => {
      input?.addEventListener("input", updateProfileDraftFromInputs);
      input?.addEventListener("change", updateProfileDraftFromInputs);
    });

    handleInput?.addEventListener("blur", () => {
      handleInput.value = normalizeHandle(handleInput.value);
      updateProfileDraftFromInputs();
    });

    avatarUploadInput?.addEventListener("change", async () => {
      const file = avatarUploadInput.files?.[0];

      try {
        const image = await readFileAsDataUrl(file, 2);
        draftState.profile.profileImage = image;

        if (profileAvatarPreview) profileAvatarPreview.src = image;
        if (settingsSidebarAvatar) settingsSidebarAvatar.src = image;

        markDirty();
        showToast("Avatar preview updated");
      } catch (error) {
        alert(error.message);
      }

      avatarUploadInput.value = "";
    });

    bannerUploadInput?.addEventListener("change", async () => {
      const file = bannerUploadInput.files?.[0];

      try {
        const image = await readFileAsDataUrl(file, 2);
        draftState.profile.bannerImage = image;

        if (profileBannerPreview) {
          profileBannerPreview.style.backgroundImage = `url("${image}")`;
        }

        markDirty();
        showToast("Banner preview updated");
      } catch (error) {
        alert(error.message);
      }

      bannerUploadInput.value = "";
    });

    removeProfileImagesBtn?.addEventListener("click", () => {
      draftState.profile.profileImage = DEFAULT_AVATAR;
      draftState.profile.bannerImage = "";
      renderAccount();
      markDirty();
      showToast("Images removed from draft");
    });
  }

  /* ================================
     SETTINGS GROUPS
  ================================ */

  function renderGroups() {
    ["privacy", "notifications", "content"].forEach((groupName) => {
      const data = draftState[groupName] || {};

      document.querySelectorAll(`[data-setting-group="${groupName}"]`).forEach((input) => {
        const key = input.dataset.settingKey;
        if (!key) return;

        if (input.type === "checkbox") {
          input.checked = key === "hideAdultContent" ? true : Boolean(data[key]);
        } else {
          input.value = data[key] ?? "";
        }
      });
    });
  }

  function setupGroupEvents() {
    document.querySelectorAll("[data-setting-group]").forEach((input) => {
      input.addEventListener("change", () => {
        const groupName = input.dataset.settingGroup;
        const key = input.dataset.settingKey;
        if (!groupName || !key) return;

        if (key === "hideAdultContent") {
          input.checked = true;
          draftState.content.hideAdultContent = true;
          markDirty();
          return;
        }

        const value = input.type === "checkbox" ? input.checked : input.value;
        draftState[groupName][key] = value;

        if (groupName === "content") {
          draftState.content.hideAdultContent = true;
        }

        markDirty();
      });
    });
  }

  /* ================================
     BLOCKED / MUTED BACKEND
  ================================ */

  async function loadBlockedMutedFromBackend() {
    try {
      const [blockedData, mutedData] = await Promise.all([
        backendRequest(`${PROFILE_API_BASE_URL}/blocked-users`),
        backendRequest(`${PROFILE_API_BASE_URL}/muted-words`)
      ]);

      draftState.blockedUsers = blockedData.users || [];
      savedState.blockedUsers = clone(draftState.blockedUsers);
      draftState.mutedWords = mutedData.words || [];
      savedState.mutedWords = clone(draftState.mutedWords);
      renderBlockedMuted();
      updateUnsavedBar();
    } catch (error) {
      console.warn("Could not refresh blocked/muted backend data:", error);
    }
  }

  function isUserBlocked(username) {
    const clean = normalizeUsername(username);
    return draftState.blockedUsers.some((user) => normalizeUsername(user.username || user.handle) === clean);
  }

  function renderBackendUserResult(user) {
    const username = normalizeUsername(user.username || user.handle);
    const blocked = isUserBlocked(username);
    const image = user.profileImage || DEFAULT_AVATAR;

    return `
      <article class="backend-user-result">
        <div class="backend-user-result-left" data-open-user="${escapeHtml(username)}">
          <img src="${escapeHtml(image)}" alt="${escapeHtml(user.name || username)}" />
          <div>
            <strong>${escapeHtml(user.name || username)}</strong>
            <span>@${escapeHtml(username)}</span>
          </div>
        </div>

        <button
          type="button"
          class="${blocked ? "is-blocked" : ""}"
          data-backend-block-user="${escapeHtml(username)}"
        >
          ${blocked ? "Blocked" : "Block"}
        </button>
      </article>
    `;
  }

  function renderBlockedUserRow(user) {
    const username = normalizeUsername(user.username || user.handle || user);
    const name = user.name || username;
    const image = user.profileImage || DEFAULT_AVATAR;

    return `
      <article class="blocked-user-row" data-open-user="${escapeHtml(username)}">
        <div class="blocked-user-left">
          <img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" />
          <div>
            <strong>${escapeHtml(name)}</strong>
            <span>@${escapeHtml(username)}</span>
          </div>
        </div>

        <button
          class="remove-list-btn"
          type="button"
          data-remove-blocked="${escapeHtml(username)}"
          aria-label="Unblock ${escapeHtml(username)}"
        >
          ×
        </button>
      </article>
    `;
  }

  function renderBlockedMuted() {
    const blocked = draftState.blockedUsers || [];
    const muted = draftState.mutedWords || [];
    const query = blockMuteSearchQuery.trim().toLowerCase();

    if (blockedCount) blockedCount.textContent = String(blocked.length);
    if (mutedCount) mutedCount.textContent = String(muted.length);

    const filteredBlocked = blocked.filter((user) => {
      const searchText = `${user.name || ""} ${user.username || ""} ${user.handle || ""}`.toLowerCase();
      return !query || searchText.includes(query);
    });

    const filteredMuted = muted.filter((word) => !query || String(word).toLowerCase().includes(query));

    if (blockedUsersList) {
      const searchHtml = userSearchResults.length
        ? `
          <h4 class="backend-list-title">User search results</h4>
          ${userSearchResults.map(renderBackendUserResult).join("")}
        `
        : blockedUserInput?.value.trim()
          ? `<p class="empty-list">No backend users found.</p>`
          : "";

      const blockedHtml = filteredBlocked.length
        ? `
          <h4 class="backend-list-title">Blocked accounts</h4>
          ${filteredBlocked.map(renderBlockedUserRow).join("")}
        `
        : `<p class="empty-list">No blocked users found.</p>`;

      blockedUsersList.innerHTML = searchHtml + blockedHtml;
    }

    if (mutedWordsList) {
      mutedWordsList.innerHTML = filteredMuted.length
        ? filteredMuted.map((word) => {
            return `
              <article class="muted-word-row">
                <strong>${escapeHtml(word)}</strong>
                <button
                  class="remove-list-btn"
                  type="button"
                  data-remove-muted="${escapeHtml(word)}"
                  aria-label="Remove muted word ${escapeHtml(word)}"
                >×</button>
              </article>
            `;
          }).join("")
        : `<p class="empty-list">No muted words found.</p>`;
    }
  }

  async function searchBackendUsers(query) {
    const clean = String(query || "").trim();

    if (clean.length < 2) {
      userSearchResults = [];
      renderBlockedMuted();
      return;
    }

    try {
      const data = await backendRequest(`${PROFILE_API_BASE_URL}/users/search?q=${encodeURIComponent(clean)}`);
      userSearchResults = data.users || [];
      renderBlockedMuted();
    } catch (error) {
      console.warn("User search failed:", error);
      userSearchResults = [];
      renderBlockedMuted();
    }
  }

  async function blockUser(username) {
    const clean = normalizeUsername(username);
    if (!clean) return;

    try {
      await backendRequest(`${PROFILE_API_BASE_URL}/blocked-users`, {
        method: "POST",
        body: JSON.stringify({ username: clean })
      });
      await loadBlockedMutedFromBackend();
      showToast(`@${clean} blocked`);
    } catch (error) {
      showToast(error.message || "Unable to block user");
    }
  }

  async function unblockUser(username) {
    const clean = normalizeUsername(username);
    if (!clean) return;

    try {
      await backendRequest(`${PROFILE_API_BASE_URL}/blocked-users/${encodeURIComponent(clean)}`, {
        method: "DELETE"
      });
      await loadBlockedMutedFromBackend();
      showToast(`@${clean} unblocked`);
    } catch (error) {
      showToast(error.message || "Unable to unblock user");
    }
  }

  async function addMutedWord() {
    const value = normalizeMutedWord(mutedWordInput?.value || "");
    if (!value) return;

    try {
      await backendRequest(`${PROFILE_API_BASE_URL}/muted-words`, {
        method: "POST",
        body: JSON.stringify({ word: value })
      });
      if (mutedWordInput) mutedWordInput.value = "";
      await loadBlockedMutedFromBackend();
      showToast("Word muted");
    } catch (error) {
      showToast(error.message || "Unable to mute word");
    }
  }

  async function removeMutedWord(word) {
    const value = normalizeMutedWord(word);
    if (!value) return;

    try {
      await backendRequest(`${PROFILE_API_BASE_URL}/muted-words/${encodeURIComponent(value)}`, {
        method: "DELETE"
      });
      await loadBlockedMutedFromBackend();
      showToast("Muted word removed");
    } catch (error) {
      showToast(error.message || "Unable to remove word");
    }
  }

  function setupBlockedMutedEvents() {
    addBlockedUserBtn?.addEventListener("click", () => blockUser(blockedUserInput?.value || ""));

    blockedUserInput?.addEventListener("input", () => {
      clearTimeout(userSearchTimer);
      userSearchTimer = setTimeout(() => searchBackendUsers(blockedUserInput.value), 350);
    });

    blockedUserInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        blockUser(blockedUserInput.value);
      }
    });

    addMutedWordBtn?.addEventListener("click", addMutedWord);

    mutedWordInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        addMutedWord();
      }
    });

    blockMuteSearchInput?.addEventListener("input", () => {
      blockMuteSearchQuery = blockMuteSearchInput.value || "";
      renderBlockedMuted();
    });

    document.addEventListener("click", (event) => {
      const removeBlocked = event.target.closest("[data-remove-blocked]");
      const removeMuted = event.target.closest("[data-remove-muted]");
      const backendBlock = event.target.closest("[data-backend-block-user]");
      const openUser = event.target.closest("[data-open-user]");

      if (removeBlocked) {
        event.stopPropagation();
        unblockUser(removeBlocked.dataset.removeBlocked);
        return;
      }

      if (backendBlock) {
        event.stopPropagation();
        const username = backendBlock.dataset.backendBlockUser;
        if (isUserBlocked(username)) {
          unblockUser(username);
        } else {
          blockUser(username);
        }
        return;
      }

      if (removeMuted) {
        removeMutedWord(removeMuted.dataset.removeMuted);
        return;
      }

      if (openUser) {
        const username = openUser.dataset.openUser;
        window.location.href = `../View%20Profile/viewprofile.html?username=${encodeURIComponent(username)}`;
      }
    });
  }

  /* ================================
     SECURITY
  ================================ */

  function openModal(modal) {
    modal?.classList.add("show-modal");
    modal?.setAttribute("aria-hidden", "false");
  }

  function closeModal(modal) {
    modal?.classList.remove("show-modal");
    modal?.setAttribute("aria-hidden", "true");
  }

  function renderTwoFactorStatus() {
    const enabled = Boolean(draftState.security?.twoFactorEnabled);

    if (twoFactorStatusPill) {
      twoFactorStatusPill.textContent = enabled ? "On" : "Off";
    }

    if (twoFactorModalText) {
      twoFactorModalText.textContent = enabled
        ? "Two-factor authentication is currently enabled for this account."
        : "Two-factor authentication is currently off. Enable it to add extra login protection.";
    }

    if (toggleTwoFactorBtn) {
      toggleTwoFactorBtn.textContent = enabled ? "Disable 2FA" : "Enable 2FA";
    }
  }

  async function changePassword() {
    const currentPassword = currentPasswordInput?.value || "";
    const newPassword = newPasswordInput?.value || "";
    const confirmPassword = confirmPasswordInput?.value || "";

    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast("Fill all password fields");
      return;
    }

    if (newPassword.length < 8) {
      showToast("New password must be at least 8 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match");
      return;
    }

    setButtonLoading(submitPasswordChangeBtn, true, "Updating...", "Update Password");

    try {
      await backendRequest(`${PROFILE_API_BASE_URL}/security/change-password`, {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword })
      });

      if (currentPasswordInput) currentPasswordInput.value = "";
      if (newPasswordInput) newPasswordInput.value = "";
      if (confirmPasswordInput) confirmPasswordInput.value = "";
      closeModal(changePasswordModal);
      showToast("Password updated");
    } catch (error) {
      showToast(error.message || "Unable to change password");
    } finally {
      setButtonLoading(submitPasswordChangeBtn, false, "Updating...", "Update Password");
    }
  }

  async function toggleTwoFactor() {
    const nextEnabled = !draftState.security.twoFactorEnabled;

    setButtonLoading(toggleTwoFactorBtn, true, nextEnabled ? "Enabling..." : "Disabling...", nextEnabled ? "Enable 2FA" : "Disable 2FA");

    try {
      const data = await backendRequest(`${PROFILE_API_BASE_URL}/security/2fa/toggle`, {
        method: "POST",
        body: JSON.stringify({ enabled: nextEnabled })
      });

      draftState.security.twoFactorEnabled = Boolean(data.twoFactorEnabled);
      savedState.security.twoFactorEnabled = Boolean(data.twoFactorEnabled);
      renderTwoFactorStatus();
      showToast(data.twoFactorEnabled ? "2FA enabled" : "2FA disabled");
    } catch (error) {
      showToast(error.message || "Unable to update 2FA");
    } finally {
      setButtonLoading(toggleTwoFactorBtn, false, "Updating...", nextEnabled ? "Disable 2FA" : "Enable 2FA");
      renderTwoFactorStatus();
    }
  }

  async function loadSessions() {
    if (sessionsList) {
      sessionsList.innerHTML = `<p class="empty-list">Loading sessions...</p>`;
    }

    openModal(sessionsModal);

    try {
      const data = await backendRequest(`${PROFILE_API_BASE_URL}/security/sessions`);
      const sessions = data.sessions || [];

      if (!sessionsList) return;

      sessionsList.innerHTML = sessions.length
        ? sessions.map((session) => {
            return `
              <article class="session-row">
                <div>
                  <strong>${escapeHtml(session.device || "Current browser")}</strong>
                  <span>${escapeHtml(session.location || "Active session")} · ${escapeHtml(session.lastActive || "Now")}</span>
                </div>
                <span class="settings-pill">${session.current ? "Current" : "Active"}</span>
              </article>
            `;
          }).join("")
        : `<p class="empty-list">No active sessions found.</p>`;
    } catch (error) {
      if (sessionsList) {
        sessionsList.innerHTML = `<p class="empty-list">${escapeHtml(error.message || "Unable to load sessions")}</p>`;
      }
    }
  }

  async function deleteAccount() {
    const password = deleteAccountPasswordInput?.value || "";
    const confirmText = deleteAccountConfirmInput?.value || "";

    if (confirmText !== "DELETE") {
      showToast("Type DELETE to confirm");
      return;
    }

    if (!password) {
      showToast("Enter your password");
      return;
    }

    setButtonLoading(submitDeleteAccountBtn, true, "Deleting...", "Delete Account");

    try {
      await backendRequest(`${PROFILE_API_BASE_URL}/security/account`, {
        method: "DELETE",
        body: JSON.stringify({ password, confirmText })
      });

      showToast("Account deleted");
      setTimeout(() => {
        window.location.href = "../Register/register.html";
      }, 700);
    } catch (error) {
      showToast(error.message || "Unable to delete account");
    } finally {
      setButtonLoading(submitDeleteAccountBtn, false, "Deleting...", "Delete Account");
    }
  }

  function setupSecurityEvents() {
    document.querySelectorAll("[data-security-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.securityAction;

        if (action === "password") openModal(changePasswordModal);
        if (action === "twoFactor") {
          renderTwoFactorStatus();
          openModal(twoFactorModal);
        }
        if (action === "sessions") loadSessions();
        if (action === "deleteAccount") openModal(deleteAccountModal);
      });
    });

    document.querySelectorAll("[data-close-modal]").forEach((button) => {
      button.addEventListener("click", () => {
        closeModal(document.getElementById(button.dataset.closeModal));
      });
    });

    document.querySelectorAll(".settings-modal").forEach((modal) => {
      modal.addEventListener("click", (event) => {
        if (event.target === modal) closeModal(modal);
      });
    });

    submitPasswordChangeBtn?.addEventListener("click", changePassword);
    toggleTwoFactorBtn?.addEventListener("click", toggleTwoFactor);
    submitDeleteAccountBtn?.addEventListener("click", deleteAccount);
  }

  /* ================================
     SEARCH / NAVBAR SEARCH
  ================================ */

  function searchSettings(query) {
    const cleanQuery = String(query || "").trim().toLowerCase();
    const features = document.querySelectorAll("[data-settings-feature]");
    let visibleCount = 0;

    features.forEach((feature) => {
      const searchText = (feature.dataset.search || feature.textContent || "").toLowerCase();
      const isVisible = !cleanQuery || searchText.includes(cleanQuery);
      feature.classList.toggle("realm-hidden-by-search", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    settingsNoResults?.classList.toggle("show", visibleCount === 0);
  }

  function setupNavbarSearch() {
    function hookNavbarSearch() {
      const searchInput = document.getElementById("realmSearchInput");
      const searchButton = document.getElementById("realmSearchButton");
      const clearButton = document.getElementById("realmSearchClearButton");

      if (!searchInput) return false;
      if (searchInput.dataset.settingsSearchHooked === "true") return true;

      searchInput.dataset.settingsSearchHooked = "true";
      searchInput.placeholder = "Search settings...";
      searchInput.dataset.i18nPlaceholder = "search.settings.placeholder";

      searchInput.addEventListener("input", () => searchSettings(searchInput.value));
      searchButton?.addEventListener("click", (event) => {
        event.preventDefault();
        searchSettings(searchInput.value);
      });
      clearButton?.addEventListener("click", () => {
        searchInput.value = "";
        searchSettings("");
      });

      return true;
    }

    window.addEventListener("realmPageSearch", (event) => {
      if (event.detail?.page !== "settings") return;
      searchSettings(event.detail.query || "");
    });

    if (!hookNavbarSearch()) {
      window.addEventListener("realmNavbarReady", hookNavbarSearch);
      setTimeout(hookNavbarSearch, 800);
    }
  }

  /* ================================
     SIDEBAR / SCROLL SPY / SUPPORT
  ================================ */

  function setActiveNavByTarget(targetId) {
    settingsNavButtons.forEach((button) => {
      button.classList.toggle("active-settings-nav", button.dataset.scrollTarget === targetId);
    });
  }

  function setupSidebarScroll() {
    settingsNavButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.scrollTarget);
        if (!target) return;

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        setActiveNavByTarget(button.dataset.scrollTarget);
      });
    });

    const observer = new IntersectionObserver((entries) => {
      const visibleEntries = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (!visibleEntries.length) return;
      setActiveNavByTarget(visibleEntries[0].target.id);
    }, {
      root: null,
      rootMargin: "-32% 0px -55% 0px",
      threshold: [0.08, 0.18, 0.32, 0.48, 0.64]
    });

    settingsSections.forEach((section) => observer.observe(section));
  }

  function setupSupportEvents() {
    document.querySelectorAll("[data-support-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.supportAction;
        const messages = {
          bug: "Bug report page will be connected later.",
          feature: "Feature request form will be connected later.",
          rules: "Community rules page will be added later.",
          contact: "Support contact will be connected later."
        };
        showToast(messages[action] || "Coming soon");
      });
    });
  }

  /* ================================
     SAVE / DISCARD EVENTS
  ================================ */

  function setupSaveDiscardEvents() {
    saveChangesBtn?.addEventListener("click", saveDraftState);
    discardChangesBtn?.addEventListener("click", discardDraftState);

    window.addEventListener("beforeunload", (event) => {
      if (!isDirty()) return;
      event.preventDefault();
      event.returnValue = "";
    });
  }

  /* ================================
     PUBLIC HELPERS
  ================================ */

  window.RealmSettings = {
    getPrivacySettings() {
      return clone(draftState.privacy || DEFAULTS.privacy);
    },

    getNotificationSettings() {
      return clone(draftState.notifications || DEFAULTS.notifications);
    },

    getContentSettings() {
      return clone({
        ...DEFAULTS.content,
        ...(draftState.content || {}),
        hideAdultContent: true
      });
    },

    shouldShowNotification(type) {
      const notifications = this.getNotificationSettings();
      const map = {
        like: "likes",
        likes: "likes",
        comment: "comments",
        comments: "comments",
        reply: "threadReplies",
        threadReply: "threadReplies",
        follower: "followers",
        follow: "followers",
        mediaUpdate: "mediaUpdates",
        animeUpdate: "mediaUpdates",
        mangaUpdate: "mediaUpdates"
      };
      const key = map[type];
      return key ? Boolean(notifications[key]) : true;
    },

    shouldHideAdultContent() {
      return true;
    }
  };

  /* ================================
     INIT
  ================================ */

  function renderEverything() {
    renderAccount();
    renderGroups();
    renderBlockedMuted();
  }

  function initSettings() {
    renderEverything();

    setupAccountEvents();
    setupGroupEvents();
    setupBlockedMutedEvents();
    setupNavbarSearch();
    setupSidebarScroll();
    setupSupportEvents();
    setupSaveDiscardEvents();
    setupSecurityEvents();

    loadSettingsFromBackend();
    updateUnsavedBar();
  }

  initSettings();
});
window.dispatchEvent(new CustomEvent("realmProfileUpdated"));
window.dispatchEvent(new CustomEvent("realmSettingsUpdated"));
window.dispatchEvent(new CustomEvent("realmNavbarProfileRefresh"));

if (window.realmRefreshNavbarProfile) {
  window.realmRefreshNavbarProfile();
}