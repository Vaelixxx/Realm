/* ================================
   REALM MESSAGES PAGE JS
================================ */

console.log("Messages JS loaded");

document.addEventListener("DOMContentLoaded", () => {
  /* ================================
     API BASE
  ================================ */

  const BACKEND_HOST =
    window.location.hostname === "127.0.0.1" ? "127.0.0.1" : "localhost";

  const MESSAGES_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/messages`;

  /* ================================
     LOCAL STORAGE KEYS
  ================================ */

  const STORAGE = {
    muted: "realm-messages-muted",
    blocked: "realm-messages-blocked",
    restricted: "realm-messages-restricted",
    hiddenConversations: "realm-messages-hidden-conversations",
    activeItem: "realm-messages-active-item",
    groups: "realm-messages-local-groups",
    pinnedMessages: "realm-messages-pinned-messages",
    reactions: "realm-messages-reactions"
  };

  /* ================================
     ELEMENTS
  ================================ */

  const chatList = document.getElementById("chatList");
  const chatSearchInput = document.getElementById("chatSearchInput");
  const clearChatSearchBtn = document.getElementById("clearChatSearchBtn");
  const messageTabs = document.querySelectorAll(".message-tab");

  const emptyChatState = document.getElementById("emptyChatState");
  const activeChatPanel = document.getElementById("activeChatPanel");

  const activeChatAvatar = document.getElementById("activeChatAvatar");
  const activeChatName = document.getElementById("activeChatName");
  const activeChatStatus = document.getElementById("activeChatStatus");
  const messagesArea = document.getElementById("messagesArea");

  const backToChatsBtn = document.getElementById("backToChatsBtn");
  const voiceCallBtn = document.getElementById("voiceCallBtn");
  const videoCallBtn = document.getElementById("videoCallBtn");

  const messageInput = document.getElementById("messageInput");
  const sendMessageBtn = document.getElementById("sendMessageBtn");

  const emojiToggleBtn = document.getElementById("emojiToggleBtn");
  const gifToggleBtn = document.getElementById("gifToggleBtn");
  const stickerToggleBtn = document.getElementById("stickerToggleBtn");
  const mediaUploadInput = document.getElementById("mediaUploadInput");
  const mediaUploadBtn = document.getElementById("mediaUploadBtn");

  const mediaPickerPanel = document.getElementById("mediaPickerPanel");
  const mediaPickerTabs = document.querySelectorAll(".media-picker-tab");
  const mediaPickerSearchInput = document.getElementById("mediaPickerSearchInput");
  const mediaPickerGrid = document.getElementById("mediaPickerGrid");

  const infoAvatar = document.getElementById("infoAvatar");
  const infoName = document.getElementById("infoName");
  const infoHandle = document.getElementById("infoHandle");
  const sharedContent = document.getElementById("sharedContent");
  const sharedTabs = document.querySelectorAll(".shared-tab");

  const sharedBrowserModal = document.getElementById("sharedBrowserModal");
  const sharedBrowserContent = document.getElementById("sharedBrowserContent");
  const sharedBrowserTabs = document.querySelectorAll(".shared-browser-tab");

  const viewProfileBtn = document.getElementById("viewProfileBtn");
  const muteChatBtn = document.getElementById("muteChatBtn");
  const restrictUserBtn = document.getElementById("restrictUserBtn");
  const blockUserBtn = document.getElementById("blockUserBtn");
  const deleteChatBtn = document.getElementById("deleteChatBtn");

  const createGroupBtn = document.getElementById("createGroupBtn");
  const emptyNewChatBtn = document.getElementById("emptyNewChatBtn");

  const newChatModal = document.getElementById("newChatModal");
  const newChatSearchInput = document.getElementById("newChatSearchInput");
  const newChatUserList = document.getElementById("newChatUserList");

  const groupModal = document.getElementById("groupModal");
  const groupNameInput = document.getElementById("groupNameInput");
  const groupUserSearchInput = document.getElementById("groupUserSearchInput");
  const groupUserList = document.getElementById("groupUserList");
  const selectedGroupUsers = document.getElementById("selectedGroupUsers");
  const createGroupSubmitBtn = document.getElementById("createGroupSubmitBtn");

  const callModal = document.getElementById("callModal");
  const callModeLabel = document.getElementById("callModeLabel");
  const callUserName = document.getElementById("callUserName");
  const callUserHandle = document.getElementById("callUserHandle");
  const callPreviewWrap = document.getElementById("callPreviewWrap");
  const callVideoPreview = document.getElementById("callVideoPreview");
  const callNote = document.getElementById("callNote");
  const endCallBtn = document.getElementById("endCallBtn");
  const muteCallBtn = document.getElementById("muteCallBtn");
  const toggleCameraBtn = document.getElementById("toggleCameraBtn");
  const screenShareBtn = document.getElementById("screenShareBtn");
  const deviceMenuBtn = document.getElementById("deviceMenuBtn");
  const callDevicePanel = document.getElementById("callDevicePanel");
  const audioInputSelect = document.getElementById("audioInputSelect");
  const videoInputSelect = document.getElementById("videoInputSelect");
  const audioOutputSelect = document.getElementById("audioOutputSelect");

  const replyPreviewBar = document.getElementById("replyPreviewBar");
  const replyPreviewTitle = document.getElementById("replyPreviewTitle");
  const replyPreviewText = document.getElementById("replyPreviewText");
  const cancelReplyBtn = document.getElementById("cancelReplyBtn");
  const groupSeenLine = document.getElementById("groupSeenLine");
  const voiceRecordBtn = document.getElementById("voiceRecordBtn");

  const forwardMessageModal = document.getElementById("forwardMessageModal");
  const forwardSearchInput = document.getElementById("forwardSearchInput");
  const forwardChatList = document.getElementById("forwardChatList");

  const messagesToast = document.getElementById("messagesToast");

  /* ================================
     STATE
  ================================ */

  let currentTab = "all";
  let sharedTab = "media";
  let mediaTab = "emoji";

  let conversations = [];
  let receivedRequests = [];
  let sentRequests = [];
  let userSearchResults = [];

  let activeType = "";
  let activeId = "";
  let activeConversation = null;
  let activeGroup = null;
  let activeMessages = [];

  let navbarSearchTimer = null;
  let newChatSearchTimer = null;
  let groupSearchTimer = null;
  let refreshTimer = null;

  let groupSelectedUsers = new Map();

  let replyTarget = null;
  let forwardingMessage = null;
  let activeMessageMenuId = "";
  let activeReactionPickerId = "";

  let mediaRecorder = null;
  let voiceChunks = [];

  let callStream = null;
  let screenStream = null;
  let currentCallMode = "voice";
  let isMicMuted = false;
  let isCameraOff = false;

  /* ================================
     EMOJIS / GIFS / STICKERS
  ================================ */

  const EMOJI_ITEMS = [
    ["😀", "grinning happy smile"], ["😃", "happy smile"], ["😄", "laugh happy"], ["😁", "grin"], ["😆", "laugh"],
    ["😂", "joy laugh"], ["🤣", "rolling laugh"], ["😭", "cry tears"], ["🥲", "smile tear"], ["😊", "blush smile"],
    ["😇", "angel"], ["🙂", "slight smile"], ["🙃", "upside down"], ["😉", "wink"], ["😍", "love heart eyes"],
    ["🥰", "love hearts"], ["😘", "kiss"], ["😗", "kiss"], ["😚", "kiss blush"], ["😋", "yum"],
    ["😛", "tongue"], ["😜", "wink tongue"], ["🤪", "crazy"], ["😝", "tongue"], ["🤑", "money"],
    ["🤗", "hug"], ["🤭", "oops"], ["🫢", "shock"], ["🫣", "peek"], ["🤫", "silent"],
    ["🤔", "thinking"], ["🫡", "salute"], ["🤐", "zip mouth"], ["🤨", "raised brow"], ["😐", "neutral"],
    ["😑", "expressionless"], ["😶", "no mouth"], ["😏", "smirk"], ["😒", "unamused"], ["🙄", "roll eyes"],
    ["😬", "grimace"], ["😮‍💨", "sigh"], ["🤥", "lie"], ["😌", "relieved"], ["😔", "sad"],
    ["😪", "sleepy"], ["🤤", "drool"], ["😴", "sleep"], ["😷", "mask"], ["🤒", "sick"],
    ["🤕", "hurt"], ["🤢", "nausea"], ["🤮", "vomit"], ["🥵", "hot"], ["🥶", "cold"],
    ["🥴", "woozy"], ["😵", "dizzy"], ["🤯", "mind blown"], ["🤠", "cowboy"], ["🥳", "party"],
    ["😎", "cool"], ["🤓", "nerd"], ["🧐", "monocle"], ["😕", "confused"], ["🫤", "unsure"],
    ["😟", "worried"], ["🙁", "frown"], ["☹️", "sad"], ["😮", "wow"], ["😯", "surprised"],
    ["😲", "shocked"], ["😳", "flushed"], ["🥺", "pleading"], ["🥹", "teary"], ["😦", "frown open"],
    ["😧", "anguish"], ["😨", "fear"], ["😰", "sweat"], ["😥", "sad sweat"], ["😢", "cry"],
    ["😱", "scream"], ["😖", "confounded"], ["😣", "persevere"], ["😞", "disappointed"], ["😓", "sweat"],
    ["😩", "tired"], ["😫", "exhausted"], ["🥱", "yawn"], ["😤", "steam"], ["😡", "angry"],
    ["😠", "mad"], ["🤬", "rage"], ["😈", "devil"], ["👿", "angry devil"], ["💀", "skull"],
    ["☠️", "skull danger"], ["💩", "poop"], ["🤡", "clown"], ["👻", "ghost"], ["👽", "alien"],
    ["🤖", "robot"], ["🎃", "pumpkin"], ["😺", "cat smile"], ["😹", "cat laugh"], ["😻", "cat love"],
    ["🙌", "hands"], ["👏", "clap"], ["🤝", "handshake"], ["👍", "like"], ["👎", "dislike"],
    ["👊", "fist"], ["✊", "raised fist"], ["🤛", "left fist"], ["🤜", "right fist"], ["🙏", "pray"],
    ["✍️", "write"], ["💅", "nails"], ["💪", "strong"], ["🧠", "brain"], ["👀", "eyes"],
    ["🫶", "heart hands"], ["❤️", "heart"], ["🧡", "orange heart"], ["💛", "yellow heart"], ["💚", "green heart"],
    ["💙", "blue heart"], ["💜", "purple heart"], ["🖤", "black heart"], ["🤍", "white heart"], ["🤎", "brown heart"],
    ["💔", "broken heart"], ["❤️‍🔥", "heart fire"], ["💯", "hundred"], ["💢", "anger"], ["💥", "boom"],
    ["💫", "dizzy"], ["💦", "sweat drops"], ["💨", "dash"], ["🕳️", "hole"], ["💣", "bomb"],
    ["💬", "speech"], ["👁️‍🗨️", "eye speech"], ["🗯️", "anger bubble"], ["💭", "thought"], ["💤", "sleep"],
    ["🔥", "fire"], ["⭐", "star"], ["🌟", "glowing star"], ["✨", "sparkles"], ["⚡", "lightning"],
    ["🌙", "moon"], ["☀️", "sun"], ["🌧️", "rain"], ["🌸", "flower"], ["🍀", "clover"],
    ["🍕", "pizza"], ["🍔", "burger"], ["🍟", "fries"], ["🍿", "popcorn"], ["🍜", "ramen"],
    ["🍥", "naruto"], ["🍙", "rice ball"], ["🍣", "sushi"], ["🍫", "chocolate"], ["🍭", "lollipop"],
    ["⚽", "football"], ["🏀", "basketball"], ["🎮", "game"], ["🎧", "headphones"], ["🎬", "movie"],
    ["🎵", "music"], ["🎉", "celebrate"], ["🎁", "gift"], ["🏆", "trophy"], ["🚀", "rocket"]
  ];

  const GIF_ITEMS = [
    {
      name: "anime wow",
      url: "https://media.giphy.com/media/11sBLVxNs7v6WA/giphy.gif"
    },
    {
      name: "excited happy",
      url: "https://media.giphy.com/media/3ohzdIuqJoo8QdKlnW/giphy.gif"
    },
    {
      name: "fire hype",
      url: "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif"
    },
    {
      name: "thumbs up",
      url: "https://media.giphy.com/media/111ebonMs90YLu/giphy.gif"
    },
    {
      name: "thinking",
      url: "https://media.giphy.com/media/3o7TKTDn976rzVgky4/giphy.gif"
    },
    {
      name: "celebrate",
      url: "https://media.giphy.com/media/26tOZ42Mg6pbTUPHW/giphy.gif"
    }
  ];

  const STICKER_ITEMS = [
    ["🔥", "fire hype"], ["💀", "skull dead"], ["😭", "cry"], ["😂", "laugh"], ["❤️", "heart"],
    ["⭐", "star"], ["👀", "eyes"], ["👍", "like"], ["🎉", "party"], ["😎", "cool"],
    ["🥺", "pleading"], ["🤝", "respect"], ["💯", "hundred"], ["⚡", "speed"], ["🍜", "ramen"],
    ["🫶", "love"], ["😤", "rage"], ["🤯", "mind blown"], ["🎮", "gaming"], ["🚀", "rocket"]
  ];

  /* ================================
     BASIC HELPERS
  ================================ */

  function showToast(message) {
    if (!messagesToast) return;

    messagesToast.textContent = message;
    messagesToast.classList.add("show-toast");

    setTimeout(() => {
      messagesToast.classList.remove("show-toast");
    }, 1900);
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
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function truncateText(value = "", max = 46) {
    const text = cleanText(value);
    if (text.length <= max) return text;
    return `${text.slice(0, max).trim()}...`;
  }

  function getJson(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
      return fallback;
    }
  }

  function setJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      showToast("Storage full.");
      return false;
    }
  }

  function formatTime(value) {
    if (!value) return "";

    const date = new Date(Number(value) || value);

    if (Number.isNaN(date.getTime())) return "";

    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;

    return date.toLocaleDateString();
  }

  function formatMessageTime(value) {
    if (!value) return "";

    const date = new Date(Number(value) || value);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function getInitials(name = "User") {
    return String(name)
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((item) => item[0]?.toUpperCase())
      .join("") || "U";
  }

  function userKey(user) {
    return String(user?.id || user?.username || user?.handle || "");
  }

  function defaultAvatar() {
    return "../images/profile.jpg";
  }

  function getUserName(user) {
    return user?.name || user?.username || "User";
  }

  function getUserHandle(user) {
    if (user?.handle) return user.handle;
    if (user?.username) return `@${user.username}`;
    return "@user";
  }

  function getUserAvatar(user) {
    return normalizeBackendImageUrl(
      user?.profileImage ||
      user?.profile_image ||
      user?.profileImageUrl ||
      user?.profile_picture_url ||
      user?.profilePicture ||
      user?.avatar ||
      user?.image ||
      ""
    ) || defaultAvatar();
  }

  function getCurrentLocalUser() {
    const possibleKeys = [
      "realm-current-user",
      "realm-auth-user",
      "currentUser",
      "loggedInUser",
      "user"
    ];

    for (const key of possibleKeys) {
      const user = getJson(key, null);
      if (user && typeof user === "object") {
        return {
          id: user.id || user.userId || "me",
          name: user.name || user.displayName || user.username || "You",
          username: user.username || "you",
          handle: user.handle || (user.username ? `@${user.username}` : "@you"),
          profileImage: user.profileImage || user.avatar || user.image || "",
          role: "admin"
        };
      }
    }

    return {
      id: "me",
      name: "You",
      username: "you",
      handle: "@you",
      profileImage: "",
      role: "admin"
    };
  }

  function getMemberKey(member) {
    return String(member?.id || member?.username || member?.handle || member?.name || "");
  }

  function getLocalArray(key) {
    const value = getJson(key, []);
    return Array.isArray(value) ? value : [];
  }

  function toggleArrayValue(key, value) {
    const list = getLocalArray(key);
    const cleanValue = String(value);
    const exists = list.includes(cleanValue);

    const updated = exists
      ? list.filter((item) => item !== cleanValue)
      : [cleanValue, ...list];

    setJson(key, updated);

    return !exists;
  }

  function hasArrayValue(key, value) {
    return getLocalArray(key).includes(String(value));
  }

  function scrollMessagesToBottom() {
    if (!messagesArea) return;

    requestAnimationFrame(() => {
      messagesArea.scrollTop = messagesArea.scrollHeight;
    });
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;

      reader.readAsDataURL(file);
    });
  }

  function getUnreadConversationTotal() {
    return conversations.reduce((total, conversation) => {
      if (isConversationHidden(conversation)) return total;

      const otherUser = conversation.otherUser;

      if (isUserRestricted(otherUser)) return total;
      if (isUserMuted(otherUser)) return total;
      if (isConversationMuted(conversation)) return total;

      return total + Number(conversation.unreadCount || 0);
    }, 0);
  }

  function getPendingRequestTotal() {
    return receivedRequests.length;
  }

  function updateTabNotifications() {
    const unreadTotal = getUnreadConversationTotal();
    const requestTotal = getPendingRequestTotal();
    const hasAnythingNew = unreadTotal > 0 || requestTotal > 0;

    const allTab = document.querySelector('[data-chat-tab="all"]');
    const unreadTab = document.querySelector('[data-chat-tab="unread"]');
    const requestsTab = document.querySelector('[data-chat-tab="requests"]');

    allTab?.classList.toggle("has-tab-notification", hasAnythingNew);
    unreadTab?.classList.toggle("has-tab-notification", unreadTotal > 0);
    requestsTab?.classList.toggle("has-tab-notification", requestTotal > 0);
  }

  /* ================================
     API
  ================================ */

  async function apiRequest(path, options = {}) {
    const response = await fetch(`${MESSAGES_API_BASE_URL}${path}`, {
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
      throw new Error(data.message || "Request failed.");
    }

    return data;
  }

  async function loadConversations() {
    const data = await apiRequest("/conversations");
    conversations = Array.isArray(data.conversations) ? data.conversations : [];
  }

  async function loadRequests() {
    const [receivedData, sentData] = await Promise.all([
      apiRequest("/requests/received"),
      apiRequest("/requests/sent")
    ]);

    receivedRequests = Array.isArray(receivedData.requests) ? receivedData.requests : [];
    sentRequests = Array.isArray(sentData.requests) ? sentData.requests : [];
  }

  async function searchUsers(query) {
    const cleanQuery = cleanText(query);

    if (!cleanQuery) {
      userSearchResults = [];
      return [];
    }

    const data = await apiRequest(`/users/search?q=${encodeURIComponent(cleanQuery)}`);
    userSearchResults = Array.isArray(data.users) ? data.users : [];
    return userSearchResults;
  }

  async function sendChatRequest(receiverId) {
    const data = await apiRequest("/requests/send", {
      method: "POST",
      body: JSON.stringify({
        receiverId
      })
    });

    showToast(data.message || "Request sent");
    await refreshAll();
  }

  async function acceptRequest(requestId) {
    const data = await apiRequest(`/requests/${requestId}/accept`, {
      method: "POST"
    });

    showToast("Request accepted");

    await refreshAll();

    if (data.conversationId) {
      openConversation(data.conversationId);
    }
  }

  async function declineRequest(requestId) {
    await apiRequest(`/requests/${requestId}/decline`, {
      method: "POST"
    });

    showToast("Request declined");
    await refreshAll();
  }

  async function cancelRequest(requestId) {
    await apiRequest(`/requests/${requestId}/cancel`, {
      method: "POST"
    });

    showToast("Request cancelled");
    await refreshAll();
  }

  async function loadConversationMessages(conversationId) {
    const data = await apiRequest(`/conversations/${conversationId}/messages`);

    activeMessages = Array.isArray(data.messages) ? data.messages : [];

    if (data.conversation) {
      activeConversation = {
        id: data.conversation.id,
        otherUser: data.conversation.otherUser
      };
    }

    return data;
  }

  async function sendBackendMessage(conversationId, messageText) {
    const data = await apiRequest(`/conversations/${conversationId}/messages`, {
      method: "POST",
      body: JSON.stringify({
        message: messageText
      })
    });

    return data.chatMessage;
  }

  async function loadGifItems(query = "") {
    const cleanQuery = cleanText(query) || "anime";

    try {
      const data = await apiRequest(`/media/gifs?q=${encodeURIComponent(cleanQuery)}&type=gif`);

      const items = data.gifs || data.items || [];

      if (Array.isArray(items) && items.length) {
        return items.map((item) => ({
          name: item.name || item.title || "GIF",
          url: item.url || item.gifUrl || item.images?.fixed_height?.url || item.images?.original?.url
        })).filter((item) => item.url);
      }
    } catch {
      /* GIPHY backend route is optional for now. Use fallback GIFs. */
    }

    return GIF_ITEMS.filter((item) => {
      return !cleanQuery || item.name.toLowerCase().includes(cleanQuery.toLowerCase());
    });
  }

  /* ================================
     GROUPS LOCAL
  ================================ */

  function getGroups() {
    const groups = getJson(STORAGE.groups, []);
    return Array.isArray(groups) ? groups : [];
  }

  function saveGroups(groups) {
    setJson(STORAGE.groups, groups);
  }

  function getGroupById(groupId) {
    return getGroups().find((group) => String(group.id) === String(groupId)) || null;
  }

  function updateGroup(updatedGroup) {
    const groups = getGroups().map((group) => {
      return group.id === updatedGroup.id ? updatedGroup : group;
    });

    saveGroups(groups);
  }

  function createLocalGroup() {
    const groupName = cleanText(groupNameInput?.value || "");

    if (!groupName) {
      showToast("Enter a group name");
      return;
    }

    const selectedUsers = [...groupSelectedUsers.values()];

    if (selectedUsers.length < 2) {
      showToast("Select at least 2 users");
      return;
    }

    const creator = getCurrentLocalUser();
    const creatorKey = getMemberKey(creator);

    const membersMap = new Map();
    membersMap.set(creatorKey, {
      ...creator,
      role: "admin",
      joinedAt: Date.now()
    });

    selectedUsers.forEach((user) => {
      membersMap.set(getMemberKey(user), {
        ...user,
        role: "member",
        joinedAt: Date.now()
      });
    });

    const group = {
      id: `group-${Date.now()}`,
      type: "group",
      name: groupName,
      username: "group",
      profileImage: "",
      ownerId: creatorKey,
      admins: [creatorKey],
      settings: {
        onlyAdminsCanEdit: true,
        onlyAdminsCanAddPeople: true
      },
      members: [...membersMap.values()],
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      unreadCount: 0
    };

    saveGroups([group, ...getGroups()]);
    closeGroupModal();
    showToast("Group created locally");
    renderChatList();
    openGroup(group.id);
  }

  /* ================================
     MESSAGE PARSING
  ================================ */

  function encodeReplyEnvelope(originalText, reply) {
    const payload = {
      text: originalText,
      reply: {
        id: reply.id,
        senderName: reply.senderName || (reply.isMine ? "You" : getUserName(getActiveUser() || {})),
        preview: getPlainMessagePreview(reply, 90)
      }
    };

    return `REPLY::${encodeURIComponent(JSON.stringify(payload))}`;
  }

  function parseMessageText(text = "") {
    const value = String(text || "");

    if (value.startsWith("REPLY::")) {
      try {
        const payload = JSON.parse(decodeURIComponent(value.replace("REPLY::", "")));
        return {
          type: "reply",
          reply: payload.reply || null,
          inner: parseMessageText(payload.text || "")
        };
      } catch {
        return {
          type: "text",
          value
        };
      }
    }

    if (value.startsWith("GIF::")) {
      return {
        type: "gif",
        value: value.replace("GIF::", "")
      };
    }

    if (value.startsWith("STICKER::")) {
      return {
        type: "sticker",
        value: value.replace("STICKER::", "")
      };
    }

    if (value.startsWith("IMAGE::")) {
      return {
        type: "image",
        value: value.replace("IMAGE::", "")
      };
    }

    if (value.startsWith("VIDEO::")) {
      return {
        type: "video",
        value: value.replace("VIDEO::", "")
      };
    }

    if (value.startsWith("AUDIO::")) {
      return {
        type: "audio",
        value: value.replace("AUDIO::", "")
      };
    }

    return {
      type: "text",
      value
    };
  }

  function getMessageInner(parsed) {
    return parsed?.type === "reply" ? parsed.inner : parsed;
  }

  function linkifyText(text = "") {
    const safe = escapeHtml(text);

    return safe.replace(
      /(https?:\/\/[^\s]+)/g,
      '<a class="message-link" href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );
  }

  function getPlainParsedPreview(parsed, max = 46) {
    const inner = getMessageInner(parsed);

    if (!inner) return "Message";
    if (inner.type === "gif") return "GIF";
    if (inner.type === "sticker") return "Sticker";
    if (inner.type === "image") return "Image";
    if (inner.type === "video") return "Video";
    if (inner.type === "audio") return "Voice message";

    return truncateText(inner.value || "Message", max);
  }

  function getPlainMessagePreview(message, max = 46) {
    if (!message) return "Message";
    return getPlainParsedPreview(parseMessageText(message.text || message.message_text || ""), max);
  }

  function getMessagePreview(message) {
    if (!message) return "No messages yet";

    const parsed = parseMessageText(message.text || message.message_text || "");
    const prefix = message.isMine ? "You: " : "";
    const inner = getMessageInner(parsed);

    if (parsed.type === "reply") {
      return `${prefix}Replied: ${getPlainParsedPreview(inner, 36)}`;
    }

    if (inner.type === "gif") {
      return message.isMine ? "You sent a GIF" : "Sent a GIF";
    }

    if (inner.type === "sticker") {
      return message.isMine ? "You sent a sticker" : "Sent a sticker";
    }

    if (inner.type === "image") {
      return message.isMine ? "You sent an image" : "Sent an image";
    }

    if (inner.type === "video") {
      return message.isMine ? "You sent a video" : "Sent a video";
    }

    if (inner.type === "audio") {
      return message.isMine ? "You sent a voice message" : "Sent a voice message";
    }

    return `${prefix}${truncateText(inner.value || "", 45)}`;
  }

  function getReactionMap() {
    const map = getJson(STORAGE.reactions, {});
    return map && typeof map === "object" ? map : {};
  }

  function saveReactionMap(map) {
    setJson(STORAGE.reactions, map);
  }

  function reactionKey(messageId) {
    return `${activeType}:${activeId}:${messageId}`;
  }

  function getMessageReaction(message) {
    if (message?.reaction) return message.reaction;
    return getReactionMap()[reactionKey(message?.id)] || "";
  }

  function getPinnedMap() {
    const map = getJson(STORAGE.pinnedMessages, {});
    return map && typeof map === "object" ? map : {};
  }

  function savePinnedMap(map) {
    setJson(STORAGE.pinnedMessages, map);
  }

  function pinnedKey() {
    return `${activeType}:${activeId}`;
  }

  function getPinnedMessageIds() {
    const map = getPinnedMap();
    const list = map[pinnedKey()] || [];
    return Array.isArray(list) ? list : [];
  }

  function isMessagePinned(messageId) {
    return getPinnedMessageIds().includes(String(messageId));
  }
/* ================================
   VOICE MESSAGE PLAYER FIX
================================ */

function buildFakeWaveform(seedText = "voice", count = 34) {
  let seed = 0;

  for (let i = 0; i < String(seedText).length; i += 1) {
    seed = (seed + String(seedText).charCodeAt(i) * (i + 3)) % 97;
  }

  return Array.from({ length: count }, (_, index) => {
    const value =
      8 +
      ((Math.sin((index + seed) * 0.75) + 1) * 12) +
      ((index * seed) % 13);

    return Math.max(7, Math.min(34, Math.round(value)));
  });
}

function createVoicePlayerHtml(src, messageId) {
  const safeId = escapeHtml(messageId || `voice-${Date.now()}`);
  const safeSrc = escapeHtml(src || "");
  const bars = buildFakeWaveform(src || "voice", 36);

  return `
    <div class="voice-message-player" data-voice-player="${safeId}">
      <button
        class="voice-play-btn"
        type="button"
        data-toggle-voice-play="${safeId}"
        title="Play voice message"
      >
        <i class="fa-solid fa-play"></i>
      </button>

      <div class="voice-waveform" data-voice-waveform="${safeId}">
        ${bars
          .map((height, index) => {
            return `<span data-wave-bar="${index}" style="height:${height}px"></span>`;
          })
          .join("")}
      </div>

      <span class="voice-duration-pill" data-voice-duration="${safeId}">0:00</span>

      <audio
        src="${safeSrc}"
        preload="metadata"
        data-voice-audio="${safeId}"
      ></audio>
    </div>
  `;
}
  function createMessageContentHtml(parsed) {
    const inner = getMessageInner(parsed);

    let content = "";

    if (inner.type === "gif") {
      content = `
        <img
          class="message-gif"
          src="${escapeHtml(inner.value)}"
          alt="GIF"
          loading="lazy"
        />
      `;
    } else if (inner.type === "sticker") {
      content = `<div class="message-sticker">${escapeHtml(inner.value)}</div>`;
    } else if (inner.type === "image") {
      content = `
        <img
          class="message-image"
          src="${escapeHtml(inner.value)}"
          alt="Sent image"
          loading="lazy"
        />
      `;
    } else if (inner.type === "video") {
      content = `
        <video
          class="message-video"
          src="${escapeHtml(inner.value)}"
          controls
          playsinline
        ></video>
      `;
    } else if (inner.type === "audio") {
      content = `
        <audio
          class="message-audio"
          src="${escapeHtml(inner.value)}"
          controls
        ></audio>
      `;
    } else {
      content = linkifyText(inner.value || "");
    }

    if (parsed.type === "reply" && parsed.reply) {
      return `
        <div class="message-reply-quote">
          <strong>Replying to ${escapeHtml(parsed.reply.senderName || "message")}</strong>
          <span>${escapeHtml(parsed.reply.preview || "Message")}</span>
        </div>
        ${content}
      `;
    }

    return content;
  }
  function getMessageStatusText(message) {
  if (!message) return "sent";

  if (activeType === "group") {
    const seenBy = Array.isArray(message.seenBy) ? message.seenBy : [];
    return seenBy.length > 0 ? "seen" : "sent";
  }

  return message.isRead ? "seen" : "sent";
}

  function createMessageHtml(message) {
    const isMine = Boolean(message.isMine || message.sender === "me");
    const side = isMine ? "mine" : "them";
    const parsed = parseMessageText(message.text || "");
    const time = formatMessageTime(message.createdAt || message.created_at || message.time);
    const content = createMessageContentHtml(parsed);
    const reaction = getMessageReaction(message);
    const pinned = isMessagePinned(message.id);
    const messageId = escapeHtml(message.id);

    return `
      <div class="message-row ${side} ${pinned ? "has-pinned-message" : ""}" data-message-id="${messageId}">
        <div class="message-bubble-wrap ${activeMessageMenuId === String(message.id) ? "show-message-menu" : ""} ${activeReactionPickerId === String(message.id) ? "show-reaction-picker" : ""}">
          <div class="message-bubble">
            ${content}
          </div>

          <div class="message-action-bar" aria-label="Message actions">
            <button class="message-action-btn" type="button" data-react-message="${messageId}" title="React">
              <i class="fa-regular fa-face-smile"></i>
            </button>

            <button class="message-action-btn" type="button" data-reply-message="${messageId}" title="Reply">
              <i class="fa-solid fa-reply"></i>
            </button>

            <button class="message-action-btn" type="button" data-open-message-menu="${messageId}" title="More options">
              <i class="fa-solid fa-ellipsis-vertical"></i>
            </button>
          </div>

          <div class="message-reaction-picker">
            ${["❤️", "😂", "😮", "😢", "🔥", "👍"].map((emoji) => `
              <button type="button" data-set-reaction="${messageId}" data-reaction="${escapeHtml(emoji)}">${escapeHtml(emoji)}</button>
            `).join("")}
          </div>

          <div class="message-options-menu">
            <button type="button" data-pin-message="${messageId}">
              <i class="fa-solid fa-thumbtack"></i>
              <span>${pinned ? "Unpin message" : "Pin message"}</span>
            </button>

            <button type="button" data-forward-message="${messageId}">
              <i class="fa-solid fa-share"></i>
              <span>Forward</span>
            </button>
          </div>

          ${reaction ? `<span class="message-reaction">${escapeHtml(reaction)}</span>` : ""}

          <span class="message-time">
            ${escapeHtml(time)}
            ${isMine ? `<span class="message-status">${getMessageStatusText(message)}</span>` : ""}
          </span>
        </div>
      </div>
    `;
  }

  function getMessageById(messageId) {
    return (activeMessages || []).find((message) => String(message.id) === String(messageId)) || null;
  }

  function setReplyTarget(messageId) {
    const message = getMessageById(messageId);

    if (!message) return;

    replyTarget = message;
    renderReplyPreview();
    messageInput?.focus();
  }

  function clearReplyTarget() {
    replyTarget = null;
    renderReplyPreview();
  }

  function renderReplyPreview() {
    if (!replyPreviewBar) return;

    if (!replyTarget) {
      replyPreviewBar.hidden = true;
      return;
    }

    const senderName = replyTarget.isMine || replyTarget.sender === "me"
      ? "yourself"
      : (replyTarget.senderName || getUserName(getActiveUser() || {}));

    if (replyPreviewTitle) replyPreviewTitle.textContent = `Replying to ${senderName}.`;
    if (replyPreviewText) replyPreviewText.textContent = getPlainMessagePreview(replyTarget, 120);

    replyPreviewBar.hidden = false;
  }

  /* ================================
     VISIBLE DATA
  ================================ */

  function isConversationMuted(conversation) {
    return hasArrayValue(STORAGE.muted, `conversation:${conversation.id}`);
  }

  function isConversationHidden(conversation) {
    return hasArrayValue(STORAGE.hiddenConversations, `conversation:${conversation.id}`);
  }

  function isGroupHidden(group) {
    return hasArrayValue(STORAGE.hiddenConversations, `group:${group.id}`);
  }

  function isUserBlocked(user) {
    return hasArrayValue(STORAGE.blocked, userKey(user));
  }

  function isUserRestricted(user) {
    return hasArrayValue(STORAGE.restricted, userKey(user));
  }

  function isUserMuted(user) {
    return hasArrayValue(STORAGE.muted, `user:${userKey(user)}`);
  }

  function getVisibleConversations() {
    const query = cleanText(chatSearchInput?.value || "").toLowerCase();

    let items = conversations
      .filter((conversation) => !isConversationHidden(conversation))
      .map((conversation) => ({
        type: "conversation",
        id: conversation.id,
        conversation,
        user: conversation.otherUser,
        unreadCount: conversation.unreadCount || 0,
        lastMessage: conversation.lastMessage || null,
        updatedAt: conversation.updatedAt
      }));

    const groupItems = getGroups()
      .filter((group) => !isGroupHidden(group))
      .map((group) => ({
        type: "group",
        id: group.id,
        group,
        user: {
          id: group.id,
          name: group.name,
          username: "group",
          handle: `${group.members.length} members`,
          profileImage: ""
        },
        unreadCount: group.unreadCount || 0,
        lastMessage: (group.messages || [])[group.messages.length - 1] || null,
        updatedAt: group.updatedAt
      }));

    items = [...groupItems, ...items];

    if (currentTab === "unread") {
      items = items.filter((item) => Number(item.unreadCount || 0) > 0);
    }

    if (query && currentTab !== "requests") {
      items = items.filter((item) => {
        const user = item.user || {};
        const messagesText = item.type === "group"
          ? (item.group.messages || []).map((message) => message.text || "").join(" ")
          : "";

        const lastText = item.lastMessage?.text || "";

        const haystack = `
          ${getUserName(user)}
          ${getUserHandle(user)}
          ${messagesText}
          ${lastText}
        `.toLowerCase();

        return haystack.includes(query);
      });
    }

    return items.sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
  }

  function getRequestItems() {
    return [
      ...receivedRequests.map((request) => ({
        ...request,
        requestDirection: "received"
      })),
      ...sentRequests.map((request) => ({
        ...request,
        requestDirection: "sent"
      }))
    ].sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  }

  /* ================================
     RENDER CHAT LIST
  ================================ */

  function renderChatList() {
    updateTabNotifications();

    if (!chatList) return;

    if (currentTab === "requests") {
      renderRequestList();
      return;
    }

    const query = cleanText(chatSearchInput?.value || "");
    const items = getVisibleConversations();

    const userResultsHtml = query
      ? renderUserSearchResultsInList()
      : "";

    if (!items.length && !userResultsHtml) {
      chatList.innerHTML = `<p class="empty-list-state">No chats found.</p>`;
      return;
    }

    chatList.innerHTML = `
      ${userResultsHtml}
      ${
        items.length
          ? items.map((item) => createChatCardHtml(item)).join("")
          : query
            ? `<p class="empty-list-state">No matching messages found.</p>`
            : ""
      }
    `;
  }

  function renderUserSearchResultsInList() {
    if (!userSearchResults.length) return "";

    return `
      <p class="user-search-title">Users</p>
      ${userSearchResults
        .map((user) => {
          const status = user.chatStatus?.status || "none";
          const buttonText =
            status === "conversation"
              ? "Open"
              : status === "request_sent"
                ? "Sent"
                : status === "request_received"
                  ? "Accept"
                  : "Request";

          return `
            <article class="new-chat-user" data-message-search>
              <img
                src="${escapeHtml(getUserAvatar(user))}"
                alt="${escapeHtml(getUserName(user))}"
                onerror="this.src='../images/profile.jpg'"
              />

              <div>
                <strong>${escapeHtml(getUserName(user))}</strong>
                <span>${escapeHtml(getUserHandle(user))}</span>
              </div>

              <button
                class="start-chat-btn ${status === "request_sent" ? "secondary-start-btn" : ""}"
                type="button"
                data-user-result-action="${escapeHtml(status)}"
                data-user-id="${escapeHtml(user.id)}"
                data-conversation-id="${escapeHtml(user.chatStatus?.conversationId || "")}"
                data-request-id="${escapeHtml(user.chatStatus?.requestId || "")}"
                ${status === "request_sent" ? "disabled" : ""}
              >
                ${escapeHtml(buttonText)}
              </button>
            </article>
          `;
        })
        .join("")}
      <p class="user-search-title">Messages</p>
    `;
  }

  function createChatCardHtml(item) {
    const isGroup = item.type === "group";
    const user = item.user;
    const active = activeType === item.type && String(activeId) === String(item.id);

    const muted = isGroup
      ? hasArrayValue(STORAGE.muted, `group:${item.id}`)
      : isConversationMuted(item.conversation) || isUserMuted(user);

    const blocked = !isGroup && isUserBlocked(user);
    const restricted = !isGroup && isUserRestricted(user);

    const unreadCount = muted || restricted ? 0 : Number(item.unreadCount || 0);

    const avatar = getUserAvatar(user);
    const name = getUserName(user);

    const preview = isGroup
      ? getGroupLastPreview(item.group)
      : getMessagePreview(item.lastMessage);

    const updatedAt = item.updatedAt || item.group?.updatedAt || item.conversation?.updatedAt;

    return `
      <article
        class="chat-card ${active ? "active-chat-card" : ""} ${unreadCount > 0 ? "has-unread" : ""} ${muted ? "is-muted" : ""} ${blocked ? "is-blocked" : ""} ${restricted ? "is-restricted" : ""}"
        data-open-item="${escapeHtml(item.id)}"
        data-item-type="${escapeHtml(item.type)}"
        data-search-item
      >
        <div class="chat-avatar-wrap">
          ${
            avatar
              ? `
                <img
                  src="${escapeHtml(avatar)}"
                  alt="${escapeHtml(name)}"
                  onerror="this.outerHTML='<div class=&quot;chat-avatar-fallback&quot;>${escapeHtml(getInitials(name))}</div>'"
                />
              `
              : `<div class="chat-avatar-fallback">${escapeHtml(isGroup ? "G" : getInitials(name))}</div>`
          }

          ${!isGroup && !blocked ? `<span class="online-dot"></span>` : ""}
        </div>

        <div class="chat-card-copy">
          <strong>${escapeHtml(name)}</strong>
          <span>${escapeHtml(preview)}</span>

          <div class="chat-card-label-row">
            ${isGroup ? `<span class="chat-mini-label">Group</span>` : ""}
            ${muted ? `<span class="chat-mini-label">Muted</span>` : ""}
            ${restricted ? `<span class="chat-mini-label warn">Restricted</span>` : ""}
            ${blocked ? `<span class="chat-mini-label danger">Blocked</span>` : ""}
          </div>
        </div>

        <div class="chat-meta">
          <span class="chat-time">${escapeHtml(formatTime(updatedAt))}</span>
          <span class="chat-new-dot" aria-hidden="true"></span>

          <button
            class="chat-card-menu-btn"
            type="button"
            data-card-menu="${escapeHtml(item.id)}"
            data-card-type="${escapeHtml(item.type)}"
            title="Chat options"
          >
            <i class="fa-solid fa-ellipsis-vertical"></i>
          </button>
        </div>

        <div class="chat-card-menu">
          <button type="button" data-menu-action="mute" data-menu-id="${escapeHtml(item.id)}" data-menu-type="${escapeHtml(item.type)}">
            <i class="fa-regular fa-bell-slash"></i>
            <span>${muted ? "Unmute" : "Mute"}</span>
          </button>

          ${
            !isGroup
              ? `
                <button type="button" data-menu-action="restrict" data-menu-id="${escapeHtml(item.id)}" data-menu-type="${escapeHtml(item.type)}">
                  <i class="fa-solid fa-user-lock"></i>
                  <span>${restricted ? "Unrestrict" : "Restrict"}</span>
                </button>

                <button class="danger-option" type="button" data-menu-action="block" data-menu-id="${escapeHtml(item.id)}" data-menu-type="${escapeHtml(item.type)}">
                  <i class="fa-solid fa-ban"></i>
                  <span>${blocked ? "Unblock" : "Block"}</span>
                </button>
              `
              : ""
          }

          <button class="danger-option" type="button" data-menu-action="delete" data-menu-id="${escapeHtml(item.id)}" data-menu-type="${escapeHtml(item.type)}">
            <i class="fa-solid fa-trash"></i>
            <span>Delete Chat</span>
          </button>
        </div>
      </article>
    `;
  }

  function getGroupLastPreview(group) {
    const messages = group.messages || [];
    const last = messages[messages.length - 1];

    if (!last) return "No messages yet";

    const parsed = parseMessageText(last.text || "");

    if (parsed.type === "gif") return "GIF";
    if (parsed.type === "sticker") return "Sticker";

    return `${last.isMine ? "You: " : ""}${truncateText(parsed.value, 45)}`;
  }

  function renderRequestList() {
    updateTabNotifications();

    const requests = getRequestItems();

    if (!requests.length) {
      chatList.innerHTML = `<p class="empty-list-state">No message requests.</p>`;
      return;
    }

    chatList.innerHTML = requests
      .map((request) => {
        const user = request.otherUser;
        const received = request.requestDirection === "received";

        return `
          <article class="request-card" data-message-search>
            <img
              src="${escapeHtml(getUserAvatar(user))}"
              alt="${escapeHtml(getUserName(user))}"
              onerror="this.src='../images/profile.jpg'"
            />

            <div>
              <strong>${escapeHtml(getUserName(user))}</strong>
              <span>${escapeHtml(getUserHandle(user))}</span>
              <span>${received ? "Wants to chat with you." : "Request sent."}</span>

              <div class="request-actions">
                ${
                  received
                    ? `
                      <button type="button" data-accept-request="${escapeHtml(request.id)}">
                        Accept
                      </button>

                      <button class="secondary-request-btn" type="button" data-decline-request="${escapeHtml(request.id)}">
                        Decline
                      </button>
                    `
                    : `
                      <button class="secondary-request-btn" type="button" data-cancel-request="${escapeHtml(request.id)}">
                        Cancel
                      </button>
                    `
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ================================
     OPEN CHAT / GROUP
  ================================ */

  async function openConversation(conversationId) {
    activeType = "conversation";
    activeId = String(conversationId);
    activeGroup = null;

    localStorage.setItem(
      STORAGE.activeItem,
      JSON.stringify({
        type: activeType,
        id: activeId
      })
    );

    try {
      await loadConversationMessages(conversationId);

      document.body.classList.add("chat-open");

      emptyChatState?.classList.add("hide-empty");
      activeChatPanel?.classList.add("show-active-chat");

      renderActiveHeader();
      renderMessages();
      renderInfoPanel();
      renderChatList();
      scrollMessagesToBottom();
    } catch (error) {
      showToast(error.message || "Unable to open chat");
    }
  }

  function openGroup(groupId) {
    activeType = "group";
    activeId = String(groupId);
    activeConversation = null;
    activeGroup = getGroupById(groupId);

    if (!activeGroup) return;

    activeMessages = activeGroup.messages || [];

    localStorage.setItem(
      STORAGE.activeItem,
      JSON.stringify({
        type: activeType,
        id: activeId
      })
    );

    document.body.classList.add("chat-open");

    emptyChatState?.classList.add("hide-empty");
    activeChatPanel?.classList.add("show-active-chat");

    renderActiveHeader();
    renderMessages();
    renderInfoPanel();
    renderChatList();
    scrollMessagesToBottom();
  }

  function getActiveUser() {
    if (activeType === "group" && activeGroup) {
      return {
        id: activeGroup.id,
        name: activeGroup.name,
        username: "group",
        handle: `${activeGroup.members.length} members`,
        profileImage: ""
      };
    }

    return activeConversation?.otherUser || null;
  }

  function renderActiveHeader() {
    const user = getActiveUser();

    if (!user) return;

    const name = getUserName(user);
    const handle = activeType === "group"
      ? `${activeGroup.members.length} members`
      : getUserHandle(user);

    if (activeChatAvatar) {
      activeChatAvatar.src = getUserAvatar(user);
      activeChatAvatar.onerror = () => {
        activeChatAvatar.src = "../images/profile.jpg";
      };
    }

    if (activeChatName) activeChatName.textContent = name;
    if (activeChatStatus) activeChatStatus.textContent = handle;
  }

  function renderMessages() {
    if (!messagesArea) return;

    const messages = activeMessages || [];
    const pinnedIds = getPinnedMessageIds();
    const pinnedMessages = pinnedIds
      .map((id) => messages.find((message) => String(message.id) === String(id)))
      .filter(Boolean);

    const pinnedHtml = pinnedMessages.length
      ? `
        <div class="pinned-message-strip">
          <i class="fa-solid fa-thumbtack"></i>
          <p><strong>Pinned:</strong> ${escapeHtml(getPlainMessagePreview(pinnedMessages[0], 110))}</p>
          <button type="button" data-jump-pinned="${escapeHtml(pinnedMessages[0].id)}" title="Jump to pinned message">
            <i class="fa-solid fa-arrow-down"></i>
          </button>
        </div>
      `
      : "";

    if (!messages.length) {
      messagesArea.innerHTML = `${pinnedHtml}<p class="empty-list-state">No messages yet. Say hi.</p>`;
      renderReplyPreview();
      renderGroupSeenLine();
      return;
    }

    messagesArea.innerHTML = `
      ${pinnedHtml}
      ${messages.map((message) => createMessageHtml(message)).join("")}
    `;

    renderReplyPreview();
    renderGroupSeenLine();
  }

  function renderGroupSeenLine() {
    if (!groupSeenLine) return;

    if (activeType !== "group" || !activeGroup || !(activeGroup.messages || []).length) {
      groupSeenLine.hidden = true;
      return;
    }

    const members = (activeGroup.members || [])
      .filter((member) => getMemberKey(member) !== "me")
      .slice(0, 2)
      .map((member) => getUserName(member));

    if (!members.length) {
      groupSeenLine.hidden = true;
      return;
    }

    const extra = Math.max((activeGroup.members || []).length - 3, 0);
    groupSeenLine.textContent = `Seen by ${members.join(", ")}${extra ? `. +${extra}` : ""}`;
    groupSeenLine.hidden = false;
  }

  function isCurrentUserGroupAdmin() {
    if (activeType !== "group" || !activeGroup) return false;

    const current = getCurrentLocalUser();
    const currentKey = getMemberKey(current);
    const admins = Array.isArray(activeGroup.admins) ? activeGroup.admins.map(String) : [];

    return admins.includes(currentKey) || admins.includes("me") || activeGroup.ownerId === currentKey || activeGroup.ownerId === "me";
  }

  function normalizeGroupData(group) {
    if (!group) return null;

    const current = getCurrentLocalUser();
    const currentKey = getMemberKey(current);
    const admins = Array.isArray(group.admins) && group.admins.length
      ? group.admins.map(String)
      : [String(group.ownerId || currentKey || "me")];

    const hasCurrent = (group.members || []).some((member) => getMemberKey(member) === currentKey || getMemberKey(member) === "me");
    const members = hasCurrent
      ? group.members
      : [{ ...current, role: "admin" }, ...(group.members || [])];

    return {
      ...group,
      ownerId: String(group.ownerId || admins[0] || currentKey || "me"),
      admins,
      settings: {
        onlyAdminsCanEdit: true,
        onlyAdminsCanAddPeople: true,
        ...(group.settings || {})
      },
      members: members.map((member) => ({
        ...member,
        role: admins.includes(getMemberKey(member)) ? "admin" : (member.role || "member")
      }))
    };
  }

  function renderInfoPanel() {
    const panel = document.getElementById("messagesRightPanel");
    const user = getActiveUser();

    if (!panel || !user) return;

    if (activeType === "group" && activeGroup) {
      activeGroup = normalizeGroupData(activeGroup);
      updateGroup(activeGroup);
      renderGroupInfoPanel(panel);
      renderSharedContent();
      return;
    }

    const avatar = getUserAvatar(user);
    const name = getUserName(user);
    const handle = getUserHandle(user);
    const muted = hasArrayValue(STORAGE.muted, `user:${userKey(user)}`) ||
      hasArrayValue(STORAGE.muted, `conversation:${activeId}`);
    const restricted = isUserRestricted(user);
    const blocked = isUserBlocked(user);

    panel.innerHTML = `
      <section class="info-profile">
        <img src="${escapeHtml(avatar)}" alt="Profile" onerror="this.src='../images/profile.jpg'" />
        <h2>${escapeHtml(name)}</h2>
        <p>${escapeHtml(handle)}</p>

        <button class="primary-btn" type="button" data-info-action="view-profile">
          <i class="fa-regular fa-user"></i>
          <span>View Profile</span>
        </button>
      </section>

      <section class="info-section">
        <h3>Chat Controls</h3>

        <button class="info-action-btn" type="button" data-info-action="mute">
          <i class="fa-regular fa-bell-slash"></i>
          <span>${muted ? "Unmute messages" : "Mute messages"}</span>
        </button>

        <button class="info-action-btn" type="button" data-info-action="restrict">
          <i class="fa-solid fa-user-lock"></i>
          <span>${restricted ? "Unrestrict user" : "Restrict user"}</span>
        </button>

        <button class="info-action-btn danger-action" type="button" data-info-action="block">
          <i class="fa-solid fa-ban"></i>
          <span>${blocked ? "Unblock user" : "Block user"}</span>
        </button>

        <button class="info-action-btn danger-action" type="button" data-info-action="delete">
          <i class="fa-solid fa-trash"></i>
          <span>Delete chat</span>
        </button>
      </section>

      <section class="info-section">
        <div class="shared-section-header">
          <h3>Shared</h3>
        </div>

        <div class="shared-tabs">
          <button class="shared-tab ${sharedTab === "media" ? "active-shared-tab" : ""}" type="button" data-shared-tab="media">Media</button>
          <button class="shared-tab ${sharedTab === "posts" ? "active-shared-tab" : ""}" type="button" data-shared-tab="posts">Posts</button>
          <button class="shared-tab ${sharedTab === "links" ? "active-shared-tab" : ""}" type="button" data-shared-tab="links">Links</button>
        </div>

        <div class="shared-content" id="sharedContent"></div>
      </section>
    `;

    renderSharedContent();
  }

  function renderGroupInfoPanel(panel) {
    const isAdmin = isCurrentUserGroupAdmin();
    const group = activeGroup;
    const members = group.members || [];
    const avatar = group.profileImage || group.avatar || "";
    const initials = getInitials(group.name || "Group");

    panel.innerHTML = `
      <section class="group-info-profile">
        <div class="group-info-avatar">
          ${avatar ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(group.name)}" />` : `<span>${escapeHtml(initials)}</span>`}
        </div>

        <h2>${escapeHtml(group.name || "Group")}</h2>
        <p>${members.length} members</p>
        ${isAdmin ? `<span class="group-admin-badge"><i class="fa-solid fa-crown"></i> Admin controls enabled</span>` : ""}
      </section>

      <section class="info-section">
        <h3>Group Controls</h3>

        <button class="group-setting-row" type="button" data-group-action="change-name" ${!isAdmin ? "disabled" : ""}>
          <i class="fa-solid fa-pen"></i>
          <span><strong>Change group name</strong><span>${isAdmin ? "Only admins can edit" : "Admin only"}</span></span>
          <i class="fa-solid fa-chevron-right"></i>
        </button>

        <button class="group-setting-row" type="button" data-group-action="change-photo" ${!isAdmin ? "disabled" : ""}>
          <i class="fa-regular fa-image"></i>
          <span><strong>Change group photo</strong><span>${isAdmin ? "Upload a new profile picture" : "Admin only"}</span></span>
          <i class="fa-solid fa-chevron-right"></i>
        </button>

        <button class="group-setting-row" type="button" data-group-action="add-people" ${!isAdmin && group.settings?.onlyAdminsCanAddPeople ? "disabled" : ""}>
          <i class="fa-solid fa-user-plus"></i>
          <span><strong>Add people</strong><span>${isAdmin ? "Invite members" : "Admin only"}</span></span>
          <i class="fa-solid fa-chevron-right"></i>
        </button>

        <button class="group-setting-row" type="button" data-group-action="toggle-add-setting" ${!isAdmin ? "disabled" : ""}>
          <i class="fa-solid fa-lock"></i>
          <span><strong>${group.settings?.onlyAdminsCanAddPeople ? "Only admins can add" : "Members can add"}</strong><span>Change add people permission</span></span>
          <i class="fa-solid fa-repeat"></i>
        </button>

        <button class="group-setting-row danger-option" type="button" data-group-action="leave-group">
          <i class="fa-solid fa-right-from-bracket"></i>
          <span><strong>Leave group</strong><span>Remove yourself from this group</span></span>
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </section>

      <section class="info-section">
        <div class="shared-section-header">
          <h3>Members</h3>
          <button class="start-chat-btn secondary-start-btn" type="button" data-group-action="add-people" ${!isAdmin && group.settings?.onlyAdminsCanAddPeople ? "disabled" : ""}>Add people</button>
        </div>

        <div class="group-member-list">
          ${members.map((member) => createGroupMemberHtml(member, isAdmin)).join("")}
        </div>
      </section>

      <section class="info-section">
        <div class="shared-section-header">
          <h3>Shared</h3>
        </div>

        <div class="shared-tabs">
          <button class="shared-tab ${sharedTab === "media" ? "active-shared-tab" : ""}" type="button" data-shared-tab="media">Media</button>
          <button class="shared-tab ${sharedTab === "posts" ? "active-shared-tab" : ""}" type="button" data-shared-tab="posts">Posts</button>
          <button class="shared-tab ${sharedTab === "links" ? "active-shared-tab" : ""}" type="button" data-shared-tab="links">Links</button>
        </div>

        <div class="shared-content" id="sharedContent"></div>
      </section>
    `;
  }

  function createGroupMemberHtml(member, isAdmin) {
    const key = escapeHtml(getMemberKey(member));
    const name = getUserName(member);
    const handle = getUserHandle(member);
    const isMemberAdmin = activeGroup?.admins?.map(String).includes(String(getMemberKey(member))) || member.role === "admin";
    const avatar = getUserAvatar(member);
    const canModerate = isAdmin && getMemberKey(member) !== "me";

    return `
      <article class="group-member-row" data-member-key="${key}">
        ${avatar ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(name)}" onerror="this.outerHTML='<div class=&quot;group-member-fallback&quot;>${escapeHtml(getInitials(name))}</div>'" />` : `<div class="group-member-fallback">${escapeHtml(getInitials(name))}</div>`}

        <div>
          <strong>${escapeHtml(name)} ${isMemberAdmin ? `<span class="member-role-badge">Admin</span>` : ""}</strong>
          <span>${escapeHtml(handle)}</span>
        </div>

        <div class="group-member-actions">
          <button class="group-member-menu-btn" type="button" data-open-member-menu="${key}" title="Member options">
            <i class="fa-solid fa-ellipsis-vertical"></i>
          </button>

          <div class="group-member-menu">
            <button type="button" data-member-action="view-profile" data-member-key="${key}">
              <i class="fa-regular fa-user"></i>
              <span>View profile</span>
            </button>

            <button type="button" data-member-action="block" data-member-key="${key}">
              <i class="fa-solid fa-ban"></i>
              <span>Block user</span>
            </button>

            ${canModerate ? `
              <button type="button" data-member-action="make-admin" data-member-key="${key}">
                <i class="fa-solid fa-crown"></i>
                <span>Make admin</span>
              </button>

              <button class="danger-option" type="button" data-member-action="kick" data-member-key="${key}">
                <i class="fa-solid fa-user-xmark"></i>
                <span>Kick from group</span>
              </button>
            ` : ""}
          </div>
        </div>
      </article>
    `;
  }

  function updateControlButtons() {
    renderInfoPanel();
  }

  /* ================================
     SHARED CONTENT
  ================================ */

  function renderSharedContent() {
    updateSharedTabDots();

    const sharedTarget = document.getElementById("sharedContent");
    if (!sharedTarget) return;

    const messages = activeMessages || [];

    if (sharedTab === "media") {
      const media = messages
        .map((message) => parseMessageText(message.text || ""))
        .filter((parsed) => parsed.type === "gif" || parsed.type === "image" || parsed.type === "video");

      if (!media.length) {
        sharedTarget.innerHTML = `<p class="empty-list-state">No shared media.</p>`;
        return;
      }

      sharedTarget.innerHTML = `
        <div class="shared-media-grid">
          ${media
            .map((item) => item.type === "video"
              ? `
                <video
                  src="${escapeHtml(item.value)}"
                  controls
                  playsinline
                ></video>
              `
              : `
                <img
                  src="${escapeHtml(item.value)}"
                  alt="Shared media"
                  loading="lazy"
                />
              `
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (sharedTab === "links") {
      const links = [];

      messages.forEach((message) => {
        const parsed = parseMessageText(message.text || "");

        if (parsed.type !== "text") return;

        const foundLinks = parsed.value.match(/https?:\/\/[^\s]+/g) || [];
        links.push(...foundLinks);
      });

      if (!links.length) {
        sharedTarget.innerHTML = `<p class="empty-list-state">No shared links.</p>`;
        return;
      }

      sharedTarget.innerHTML = links
        .map((link) => `
          <article class="shared-link-card">
            <a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">
              ${escapeHtml(link)}
            </a>
          </article>
        `)
        .join("");
      return;
    }

    if (sharedTab === "posts") {
      sharedTarget.innerHTML = `
        <p class="empty-list-state">
          Shared posts will appear here after post sharing is connected.
        </p>
      `;
    }
  }


  function openSharedBrowser(tab = "media") {
    sharedTab = tab;

    sharedBrowserModal?.classList.add("show-modal");
    sharedBrowserModal?.setAttribute("aria-hidden", "false");

    renderSharedBrowser();
  }

  function closeSharedBrowser() {
    sharedBrowserModal?.classList.remove("show-modal");
    sharedBrowserModal?.setAttribute("aria-hidden", "true");
  }

  function renderSharedBrowser() {
    if (!sharedBrowserContent) return;

    sharedBrowserTabs.forEach((button) => {
      button.classList.toggle(
        "active-shared-browser-tab",
        button.dataset.sharedBrowserTab === sharedTab
      );
    });

    const messages = activeMessages || [];

    if (sharedTab === "media") {
      const media = messages
        .map((message) => parseMessageText(message.text || ""))
        .filter((parsed) => parsed.type === "gif" || parsed.type === "image" || parsed.type === "video");

      if (!media.length) {
        sharedBrowserContent.innerHTML = `<p class="empty-list-state">No shared media yet.</p>`;
        return;
      }

      sharedBrowserContent.innerHTML = `
        <div class="shared-browser-media-grid">
          ${media
            .map((item) => `
              <article class="shared-browser-media-item">
                ${
                  item.type === "video"
                    ? `<video src="${escapeHtml(item.value)}" controls playsinline></video>`
                    : `<img src="${escapeHtml(item.value)}" alt="Shared media" loading="lazy" />`
                }
              </article>
            `)
            .join("")}
        </div>
      `;
      return;
    }

    if (sharedTab === "links") {
      const links = [];

      messages.forEach((message) => {
        const parsed = parseMessageText(message.text || "");

        if (parsed.type !== "text") return;

        const foundLinks = parsed.value.match(/https?:\/\/[^\s]+/g) || [];
        links.push(...foundLinks);
      });

      if (!links.length) {
        sharedBrowserContent.innerHTML = `<p class="empty-list-state">No shared links yet.</p>`;
        return;
      }

      sharedBrowserContent.innerHTML = `
        <div class="shared-browser-list">
          ${links
            .map((link) => `
              <article class="shared-browser-link">
                <a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">
                  ${escapeHtml(link)}
                </a>
              </article>
            `)
            .join("")}
        </div>
      `;
      return;
    }

    sharedBrowserContent.innerHTML = `
      <div class="shared-browser-list">
        <article class="shared-browser-post">
          Shared posts will appear here after post sharing is connected.
        </article>
      </div>
    `;
  }

  function updateSharedTabDots() {
    const messages = activeMessages || [];

    const mediaCount = messages
      .map((message) => parseMessageText(message.text || ""))
      .filter((parsed) => parsed.type === "gif" || parsed.type === "image" || parsed.type === "video")
      .length;

    const linkCount = messages.reduce((count, message) => {
      const parsed = parseMessageText(message.text || "");
      if (parsed.type !== "text") return count;

      return count + (parsed.value.match(/https?:\/\/[^\s]+/g) || []).length;
    }, 0);

    document.querySelectorAll(".shared-tab").forEach((button) => {
      const tab = button.dataset.sharedTab;
      const hasItems =
        (tab === "media" && mediaCount > 0) ||
        (tab === "links" && linkCount > 0);

      button.classList.toggle("has-shared-items", hasItems);
    });
  }

  /* ================================
     SEND MESSAGE
  ================================ */

  async function sendCurrentMessage() {
    const text = cleanText(messageInput?.value || "");

    if (!text) return;

    await sendMessageText(text);
  }

  async function sendMessageText(text) {
    const user = getActiveUser();

    if (!user) {
      showToast("Select a chat first");
      return;
    }

    if (activeType === "conversation" && isUserBlocked(user)) {
      showToast("Unblock this user to send messages");
      return;
    }

    let finalText = text;

    if (replyTarget) {
      finalText = encodeReplyEnvelope(text, replyTarget);
    }

    if (sendMessageBtn) sendMessageBtn.disabled = true;

    try {
      if (activeType === "conversation") {
        const message = await sendBackendMessage(activeId, finalText);
        activeMessages.push(message);
        if (messageInput) messageInput.value = "";
        clearReplyTarget();
        await refreshAll(false);
      } else if (activeType === "group" && activeGroup) {
        const message = {
          id: `local-${Date.now()}`,
          text: finalText,
          isMine: true,
          sender: "me",
          senderName: "You",
          createdAt: Date.now(),
          isRead: true
        };

        activeGroup.messages = [...(activeGroup.messages || []), message];
        activeGroup.updatedAt = Date.now();
        activeMessages = activeGroup.messages;

        updateGroup(activeGroup);

        if (messageInput) messageInput.value = "";
        clearReplyTarget();
      }

      renderMessages();
      renderChatList();
      renderInfoPanel();
      updateInputHeight();
      scrollMessagesToBottom();
    } catch (error) {
      showToast(error.message || "Unable to send message");
    } finally {
      if (sendMessageBtn) sendMessageBtn.disabled = false;
    }
  }

  async function sendSpecialMessage(prefix, value) {
    await sendMessageText(`${prefix}::${value}`);
    hideMediaPicker();
  }

  async function sendUploadedMediaFile(file) {
    if (!file) return;

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !isVideo) {
      showToast("Choose an image or video file");
      return;
    }

    const maxSize = 25 * 1024 * 1024;

    if (file.size > maxSize) {
      showToast("Choose a file under 25MB");
      return;
    }

    try {
      showToast("Preparing media...");
      const dataUrl = await fileToDataUrl(file);

      await sendSpecialMessage(isVideo ? "VIDEO" : "IMAGE", dataUrl);
    } catch (error) {
      showToast("Unable to send media");
    }
  }

  async function toggleVoiceRecording() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      voiceRecordBtn?.classList.remove("is-recording");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceChunks = [];
      mediaRecorder = new MediaRecorder(stream);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data?.size) voiceChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const audioBlob = new Blob(voiceChunks, { type: "audio/webm" });

        if (audioBlob.size > 25 * 1024 * 1024) {
          showToast("Voice message must be under 25MB");
          return;
        }

        const file = new File([audioBlob], `voice-${Date.now()}.webm`, { type: "audio/webm" });
        const dataUrl = await fileToDataUrl(file);
        await sendSpecialMessage("AUDIO", dataUrl);
      };

      mediaRecorder.start();
      voiceRecordBtn?.classList.add("is-recording");
      showToast("Recording voice...");
    } catch {
      showToast("Microphone permission denied");
    }
  }

  function updateInputHeight() {
    if (!messageInput) return;

    messageInput.style.height = "auto";
    messageInput.style.height = `${Math.min(messageInput.scrollHeight, 120)}px`;
  }

/* ================================
   MEDIA PICKER
   Separate emoji/GIF behavior
================================ */

function isMediaPickerOpen() {
  return mediaPickerPanel?.classList.contains("show-media-picker");
}

function showMediaPicker(tab = "emoji", shouldToggle = false) {
  const cleanTab = tab === "gif" ? "gif" : "emoji";

  if (shouldToggle && isMediaPickerOpen() && mediaTab === cleanTab) {
    hideMediaPicker();
    return;
  }

  mediaTab = cleanTab;

  mediaPickerPanel?.classList.add("show-media-picker");
  mediaPickerPanel?.setAttribute("aria-hidden", "false");

  mediaPickerPanel?.classList.toggle("emoji-picker-mode", cleanTab === "emoji");
  mediaPickerPanel?.classList.toggle("gif-picker-mode", cleanTab === "gif");

  mediaPickerTabs.forEach((button) => {
    button.classList.toggle("active-media-tab", button.dataset.mediaTab === cleanTab);
  });

  if (mediaPickerSearchInput) {
    mediaPickerSearchInput.value = "";
    mediaPickerSearchInput.placeholder =
      cleanTab === "gif" ? "Search GIFs..." : "Search emojis...";
  }

  renderMediaPicker();
}

function hideMediaPicker() {
  mediaPickerPanel?.classList.remove("show-media-picker");
  mediaPickerPanel?.classList.remove("emoji-picker-mode", "gif-picker-mode");
  mediaPickerPanel?.setAttribute("aria-hidden", "true");
}

async function renderMediaPicker() {
  if (!mediaPickerGrid) return;

  const query = cleanText(mediaPickerSearchInput?.value || "").toLowerCase();

  if (mediaTab === "emoji") {
    mediaPickerGrid.className = "media-picker-grid emoji-mart-host";
    mediaPickerGrid.innerHTML = "";

    if (window.EmojiMart?.Picker) {
      const picker = new EmojiMart.Picker({
        theme: "dark",
        previewPosition: "none",
        skinTonePosition: "none",
        navPosition: "top",
        searchPosition: "sticky",
        perLine: 8,
        maxFrequentRows: 1,
        onEmojiSelect(emoji) {
          if (!messageInput) return;

          messageInput.value += emoji.native || "";
          messageInput.focus();
          updateInputHeight();
        }
      });

      mediaPickerGrid.appendChild(picker);
      return;
    }

    mediaPickerGrid.className = "media-picker-grid fallback-emoji-grid";

    const emojis = EMOJI_ITEMS.filter((item) => {
      return !query || `${item[0]} ${item[1]}`.toLowerCase().includes(query);
    });

    mediaPickerGrid.innerHTML = emojis
      .map((item) => `
        <button
          class="media-picker-item"
          type="button"
          title="${escapeHtml(item[1])}"
          data-pick-emoji="${escapeHtml(item[0])}"
        >
          ${escapeHtml(item[0])}
        </button>
      `)
      .join("");

    return;
  }

  if (mediaTab === "gif") {
    mediaPickerGrid.className = "media-picker-grid gif-picker-grid";
    mediaPickerGrid.innerHTML = `<p class="empty-list-state">Loading GIFs...</p>`;

    const gifs = await loadGifItems(query);

    if (!gifs.length) {
      mediaPickerGrid.innerHTML = `<p class="empty-list-state">No GIFs found.</p>`;
      return;
    }

    mediaPickerGrid.innerHTML = gifs
      .map((item) => `
        <button
          class="media-picker-item gif-item"
          type="button"
          title="${escapeHtml(item.name)}"
          data-pick-gif="${escapeHtml(item.url)}"
        >
          <img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.name)}" loading="lazy" />
        </button>
      `)
      .join("");
  }
}

  /* ================================
     NEW CHAT MODAL
  ================================ */

  function openNewChatModal() {
    newChatModal?.classList.add("show-modal");
    newChatModal?.setAttribute("aria-hidden", "false");

    if (newChatSearchInput) {
      newChatSearchInput.value = "";
    }

    if (newChatUserList) {
      newChatUserList.innerHTML = `<p class="empty-list-state">Search a username to send a request.</p>`;
    }
  }

  function closeNewChatModal() {
    newChatModal?.classList.remove("show-modal");
    newChatModal?.setAttribute("aria-hidden", "true");
  }

  async function renderNewChatUsers(query) {
    if (!newChatUserList) return;

    const cleanQuery = cleanText(query);

    if (!cleanQuery) {
      newChatUserList.innerHTML = `<p class="empty-list-state">Search a username to send a request.</p>`;
      return;
    }

    newChatUserList.innerHTML = `<p class="empty-list-state">Searching...</p>`;

    try {
      const users = await searchUsers(cleanQuery);

      if (!users.length) {
        newChatUserList.innerHTML = `<p class="empty-list-state">No users found.</p>`;
        return;
      }

      newChatUserList.innerHTML = users
        .map((user) => createUserSearchCard(user))
        .join("");
    } catch (error) {
      newChatUserList.innerHTML = `<p class="empty-list-state">${escapeHtml(error.message || "Search failed")}</p>`;
    }
  }

  function createUserSearchCard(user) {
    const status = user.chatStatus?.status || "none";

    let button = "";

    if (status === "conversation") {
      button = `
        <button
          class="start-chat-btn"
          type="button"
          data-open-conversation="${escapeHtml(user.chatStatus.conversationId)}"
        >
          Open
        </button>
      `;
    } else if (status === "request_sent") {
      button = `
        <button class="start-chat-btn secondary-start-btn" type="button" disabled>
          Sent
        </button>
      `;
    } else if (status === "request_received") {
      button = `
        <button
          class="start-chat-btn"
          type="button"
          data-accept-request="${escapeHtml(user.chatStatus.requestId)}"
        >
          Accept
        </button>
      `;
    } else {
      button = `
        <button
          class="start-chat-btn"
          type="button"
          data-send-request="${escapeHtml(user.id)}"
        >
          Request
        </button>
      `;
    }

    return `
      <article class="new-chat-user" data-message-search>
        <img
          src="${escapeHtml(getUserAvatar(user))}"
          alt="${escapeHtml(getUserName(user))}"
          onerror="this.src='../images/profile.jpg'"
        />

        <div>
          <strong>${escapeHtml(getUserName(user))}</strong>
          <span>${escapeHtml(getUserHandle(user))}</span>
        </div>

        ${button}
      </article>
    `;
  }

  /* ================================
     GROUP MODAL
  ================================ */

  function openGroupModal() {
    groupModal?.classList.add("show-modal");
    groupModal?.setAttribute("aria-hidden", "false");

    groupSelectedUsers = new Map();

    if (groupNameInput) groupNameInput.value = "";
    if (groupUserSearchInput) groupUserSearchInput.value = "";
    if (selectedGroupUsers) selectedGroupUsers.innerHTML = "";
    if (groupUserList) {
      groupUserList.innerHTML = `<p class="empty-list-state">Search users to add them.</p>`;
    }
  }

  function closeGroupModal() {
    groupModal?.classList.remove("show-modal");
    groupModal?.setAttribute("aria-hidden", "true");
  }

  async function renderGroupUsers(query) {
    if (!groupUserList) return;

    const cleanQuery = cleanText(query);

    if (!cleanQuery) {
      groupUserList.innerHTML = `<p class="empty-list-state">Search users to add them.</p>`;
      return;
    }

    groupUserList.innerHTML = `<p class="empty-list-state">Searching...</p>`;

    try {
      const users = await searchUsers(cleanQuery);

      if (!users.length) {
        groupUserList.innerHTML = `<p class="empty-list-state">No users found.</p>`;
        return;
      }

      groupUserList.innerHTML = users
        .map((user) => {
          const selected = groupSelectedUsers.has(String(user.id));

          return `
            <article class="new-chat-user">
              <img
                src="${escapeHtml(getUserAvatar(user))}"
                alt="${escapeHtml(getUserName(user))}"
                onerror="this.src='../images/profile.jpg'"
              />

              <div>
                <strong>${escapeHtml(getUserName(user))}</strong>
                <span>${escapeHtml(getUserHandle(user))}</span>
              </div>

              <button
                class="start-chat-btn ${selected ? "secondary-start-btn" : ""}"
                type="button"
                data-toggle-group-user="${escapeHtml(user.id)}"
                data-group-user='${escapeHtml(JSON.stringify(user))}'
              >
                ${selected ? "Remove" : "Add"}
              </button>
            </article>
          `;
        })
        .join("");
    } catch (error) {
      groupUserList.innerHTML = `<p class="empty-list-state">${escapeHtml(error.message || "Search failed")}</p>`;
    }
  }

  function renderSelectedGroupUsers() {
    if (!selectedGroupUsers) return;

    const users = [...groupSelectedUsers.values()];

    if (!users.length) {
      selectedGroupUsers.innerHTML = "";
      return;
    }

    selectedGroupUsers.innerHTML = users
      .map((user) => `
        <span class="selected-user-pill">
          ${escapeHtml(getUserHandle(user))}
          <button type="button" data-remove-group-user="${escapeHtml(user.id)}">
            ×
          </button>
        </span>
      `)
      .join("");
  }

  /* ================================
     LOCAL ACTIONS
  ================================ */

  function getItemByType(type, id) {
    if (type === "group") {
      const group = getGroupById(id);

      return {
        type: "group",
        id,
        group,
        user: {
          id: group?.id,
          name: group?.name || "Group",
          username: "group",
          handle: `${group?.members?.length || 0} members`
        }
      };
    }

    const conversation = conversations.find((item) => String(item.id) === String(id));

    return {
      type: "conversation",
      id,
      conversation,
      user: conversation?.otherUser
    };
  }

  function toggleMuteItem(type, id) {
    const item = getItemByType(type, id);

    if (type === "group") {
      const muted = toggleArrayValue(STORAGE.muted, `group:${id}`);
      showToast(muted ? "Group muted" : "Group unmuted");
    } else {
      const muted = toggleArrayValue(STORAGE.muted, `user:${userKey(item.user)}`);
      showToast(muted ? "User muted" : "User unmuted");
    }

    renderChatList();
    renderInfoPanel();
  }

  function toggleRestrictItem(type, id) {
    if (type === "group") return;

    const item = getItemByType(type, id);
    const restricted = toggleArrayValue(STORAGE.restricted, userKey(item.user));

    showToast(restricted ? "User restricted" : "User unrestricted");
    renderChatList();
    renderInfoPanel();
  }

  function toggleBlockItem(type, id) {
    if (type === "group") return;

    const item = getItemByType(type, id);
    const blocked = toggleArrayValue(STORAGE.blocked, userKey(item.user));

    showToast(blocked ? "User blocked" : "User unblocked");
    renderChatList();
    renderInfoPanel();
  }

  function deleteItem(type, id) {
    const confirmed = confirm("Delete this chat from your list?");

    if (!confirmed) return;

    toggleArrayValue(STORAGE.hiddenConversations, `${type}:${id}`);

    if (activeType === type && String(activeId) === String(id)) {
      closeActiveChat();
    }

    showToast("Chat deleted from your list");
    renderChatList();
  }

  function closeActiveChat() {
    activeType = "";
    activeId = "";
    activeConversation = null;
    activeGroup = null;
    activeMessages = [];

    localStorage.removeItem(STORAGE.activeItem);

    activeChatPanel?.classList.remove("show-active-chat");
    emptyChatState?.classList.remove("hide-empty");
    document.body.classList.remove("chat-open");
  }

/* ================================
   OPEN PUBLIC VIEW PROFILE PAGE
================================ */

function openPublicViewProfile(user) {
  if (!user) {
    showToast("Profile route needs user");
    return;
  }

  const username = String(
    user.username ||
    user.handle ||
    ""
  )
    .replace(/^@+/, "")
    .trim();

  const userId = user.id || user.userId || "";

  if (!username && !userId) {
    showToast("Profile route needs username");
    return;
  }

  const params = new URLSearchParams();

  if (username) {
    params.set("username", username);
  } else {
    params.set("id", userId);
  }

  window.location.href = `../View%20Profile/viewprofile.html?${params.toString()}`;
}

function viewActiveProfile() {
  const user = getActiveUser();

  if (!user || activeType === "group") {
    showToast("Open a user chat first");
    return;
  }

  openPublicViewProfile(user);
}
  /* ================================
     CALLS
  ================================ */

  async function populateDeviceLists() {
    if (!navigator.mediaDevices?.enumerateDevices) return;

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter((device) => device.kind === "audioinput");
      const videoInputs = devices.filter((device) => device.kind === "videoinput");
      const audioOutputs = devices.filter((device) => device.kind === "audiooutput");

      function fillSelect(select, items, fallbackLabel) {
        if (!select) return;

        select.innerHTML = items.length
          ? items.map((device, index) => `
            <option value="${escapeHtml(device.deviceId)}">
              ${escapeHtml(device.label || `${fallbackLabel} ${index + 1}`)}
            </option>
          `).join("")
          : `<option value="">No ${escapeHtml(fallbackLabel.toLowerCase())} found</option>`;
      }

      fillSelect(audioInputSelect, audioInputs, "Microphone");
      fillSelect(videoInputSelect, videoInputs, "Camera");
      fillSelect(audioOutputSelect, audioOutputs, "Speaker");
    } catch {
      /* Device labels are only available after permission. */
    }
  }

  async function startCall(mode) {
    const user = getActiveUser();

    if (!user) {
      showToast("Select a chat first");
      return;
    }

    stopCallStream();
    currentCallMode = mode;
    isMicMuted = false;
    isCameraOff = false;

    try {
      const constraints = {
        audio: audioInputSelect?.value ? { deviceId: { exact: audioInputSelect.value } } : true,
        video: mode === "video"
          ? (videoInputSelect?.value ? { deviceId: { exact: videoInputSelect.value } } : true)
          : false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      callStream = stream;

      if (callModeLabel) callModeLabel.textContent = mode === "video" ? "VIDEO CALL" : "VOICE CALL";
      if (callUserName) callUserName.textContent = getUserName(user);
      if (callUserHandle) callUserHandle.textContent = activeType === "group" ? `${activeGroup.members.length} members` : getUserHandle(user);
      if (callNote) callNote.textContent = "Local preview is active. Connect Socket.IO/WebRTC signaling in backend for real calls.";

      if (callVideoPreview) {
        callVideoPreview.srcObject = stream;
      }

      callPreviewWrap?.classList.toggle("show-video", mode === "video");
      callPreviewWrap?.classList.remove("is-screen-sharing");
      muteCallBtn?.classList.remove("is-off");
      toggleCameraBtn?.classList.toggle("is-off", mode !== "video");
      toggleCameraBtn?.toggleAttribute("disabled", mode !== "video");
      callModal?.classList.add("show-call-modal");

      await populateDeviceLists();
    } catch (error) {
      showToast("Camera/mic permission denied or unavailable");
    }
  }

  function stopCallStream() {
    if (callStream) {
      callStream.getTracks().forEach((track) => track.stop());
      callStream = null;
    }

    if (screenStream) {
      screenStream.getTracks().forEach((track) => track.stop());
      screenStream = null;
    }

    if (callVideoPreview) {
      callVideoPreview.srcObject = null;
    }

    callPreviewWrap?.classList.remove("show-video", "is-screen-sharing");
    callDevicePanel?.setAttribute("hidden", "");
    callModal?.classList.remove("show-call-modal");
  }

  function toggleCallMute() {
    if (!callStream) return;

    isMicMuted = !isMicMuted;
    callStream.getAudioTracks().forEach((track) => {
      track.enabled = !isMicMuted;
    });

    muteCallBtn?.classList.toggle("is-off", isMicMuted);
    muteCallBtn?.querySelector("i")?.classList.toggle("fa-microphone-slash", isMicMuted);
    muteCallBtn?.querySelector("i")?.classList.toggle("fa-microphone", !isMicMuted);
  }

  function toggleCallCamera() {
    if (!callStream || currentCallMode !== "video") return;

    isCameraOff = !isCameraOff;
    callStream.getVideoTracks().forEach((track) => {
      track.enabled = !isCameraOff;
    });

    toggleCameraBtn?.classList.toggle("is-off", isCameraOff);
    toggleCameraBtn?.querySelector("i")?.classList.toggle("fa-video-slash", isCameraOff);
    toggleCameraBtn?.querySelector("i")?.classList.toggle("fa-video", !isCameraOff);
  }

  async function toggleScreenShare() {
    if (!callModal?.classList.contains("show-call-modal")) {
      showToast("Start a call first");
      return;
    }

    if (screenStream) {
      screenStream.getTracks().forEach((track) => track.stop());
      screenStream = null;
      if (callVideoPreview) callVideoPreview.srcObject = callStream;
      callPreviewWrap?.classList.toggle("show-video", currentCallMode === "video");
      callPreviewWrap?.classList.remove("is-screen-sharing");
      showToast("Screen share stopped");
      return;
    }

    try {
      screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      if (callVideoPreview) callVideoPreview.srcObject = screenStream;
      callPreviewWrap?.classList.add("show-video", "is-screen-sharing");

      screenStream.getVideoTracks()[0].onended = () => {
        screenStream = null;
        if (callVideoPreview) callVideoPreview.srcObject = callStream;
        callPreviewWrap?.classList.toggle("show-video", currentCallMode === "video");
        callPreviewWrap?.classList.remove("is-screen-sharing");
      };

      showToast("Screen sharing");
    } catch {
      showToast("Screen share cancelled");
    }
  }

  async function changeCallDevice() {
    if (!callModal?.classList.contains("show-call-modal")) return;
    await startCall(currentCallMode);
  }

  function closeMessageOverlays() {
    activeMessageMenuId = "";
    activeReactionPickerId = "";
    document.querySelectorAll(".message-bubble-wrap.show-message-menu, .message-bubble-wrap.show-reaction-picker").forEach((wrap) => {
      wrap.classList.remove("show-message-menu", "show-reaction-picker");
    });
    document.querySelectorAll(".group-member-row.show-member-menu").forEach((row) => {
      row.classList.remove("show-member-menu");
    });
  }

  function toggleMessageMenu(messageId) {
    activeReactionPickerId = "";
    activeMessageMenuId = activeMessageMenuId === String(messageId) ? "" : String(messageId);
    renderMessages();
  }

  function toggleReactionPicker(messageId) {
    activeMessageMenuId = "";
    activeReactionPickerId = activeReactionPickerId === String(messageId) ? "" : String(messageId);
    renderMessages();
  }

  function setMessageReaction(messageId, reaction) {
    const message = getMessageById(messageId);
    if (!message) return;

    if (activeType === "group" && activeGroup) {
      activeGroup.messages = (activeGroup.messages || []).map((item) => {
        return String(item.id) === String(messageId)
          ? { ...item, reaction }
          : item;
      });
      activeMessages = activeGroup.messages;
      updateGroup(activeGroup);
    } else {
      const map = getReactionMap();
      map[reactionKey(messageId)] = reaction;
      saveReactionMap(map);
    }

    activeReactionPickerId = "";
    renderMessages();
  }

  function togglePinMessage(messageId) {
    const map = getPinnedMap();
    const key = pinnedKey();
    const list = Array.isArray(map[key]) ? map[key].map(String) : [];
    const id = String(messageId);

    map[key] = list.includes(id)
      ? list.filter((item) => item !== id)
      : [id, ...list];

    savePinnedMap(map);
    activeMessageMenuId = "";
    renderMessages();
    showToast(list.includes(id) ? "Message unpinned" : "Message pinned");
  }

  function openForwardModal(messageId) {
    forwardingMessage = getMessageById(messageId);

    if (!forwardingMessage) {
      showToast("Message not found");
      return;
    }

    activeMessageMenuId = "";
    forwardMessageModal?.classList.add("show-modal");
    forwardMessageModal?.setAttribute("aria-hidden", "false");

    if (forwardSearchInput) forwardSearchInput.value = "";
    renderForwardTargets();
  }

  function closeForwardModal() {
    forwardingMessage = null;
    forwardMessageModal?.classList.remove("show-modal");
    forwardMessageModal?.setAttribute("aria-hidden", "true");
  }

  function renderForwardTargets() {
    if (!forwardChatList) return;

    const query = cleanText(forwardSearchInput?.value || "").toLowerCase();
    const conversationTargets = conversations.map((conversation) => ({
      type: "conversation",
      id: conversation.id,
      user: conversation.otherUser
    }));
    const groupTargets = getGroups().map((group) => ({
      type: "group",
      id: group.id,
      user: {
        name: group.name,
        username: "group",
        handle: `${(group.members || []).length} members`,
        profileImage: group.profileImage || ""
      }
    }));

    let targets = [...groupTargets, ...conversationTargets].filter((item) => {
      if (!query) return true;
      return `${getUserName(item.user)} ${getUserHandle(item.user)}`.toLowerCase().includes(query);
    });

    if (!targets.length) {
      forwardChatList.innerHTML = `<p class="empty-list-state">No chats found.</p>`;
      return;
    }

    forwardChatList.innerHTML = targets.map((item) => `
      <article class="new-chat-user">
        ${getUserAvatar(item.user) ? `<img src="${escapeHtml(getUserAvatar(item.user))}" alt="${escapeHtml(getUserName(item.user))}" onerror="this.src='../images/profile.jpg'" />` : `<div class="chat-avatar-fallback">${escapeHtml(getInitials(getUserName(item.user)))}</div>`}
        <div>
          <strong>${escapeHtml(getUserName(item.user))}</strong>
          <span>${escapeHtml(getUserHandle(item.user))}</span>
        </div>
        <button class="start-chat-btn" type="button" data-forward-target="${escapeHtml(item.id)}" data-forward-type="${escapeHtml(item.type)}">
          Send
        </button>
      </article>
    `).join("");
  }

  async function forwardMessageToTarget(type, id) {
    if (!forwardingMessage) return;

    try {
      const text = forwardingMessage.text || "";

      if (type === "conversation") {
        await sendBackendMessage(id, text);
      } else {
        const group = getGroupById(id);
        if (!group) throw new Error("Group not found");

        const message = {
          id: `local-${Date.now()}`,
          text,
          isMine: true,
          sender: "me",
          senderName: "You",
          createdAt: Date.now(),
          isRead: true,
          forwarded: true
        };

        group.messages = [...(group.messages || []), message];
        group.updatedAt = Date.now();
        updateGroup(group);
      }

      closeForwardModal();
      showToast("Message forwarded");
      await refreshAll(false);
      renderChatList();
    } catch (error) {
      showToast(error.message || "Unable to forward");
    }
  }

  function handleInfoAction(action) {
    if (!activeType || !activeId) return;

    if (action === "view-profile") {
      viewActiveProfile();
      return;
    }

    if (action === "mute") toggleMuteItem(activeType, activeId);
    if (action === "restrict" && activeType === "conversation") toggleRestrictItem(activeType, activeId);
    if (action === "block" && activeType === "conversation") toggleBlockItem(activeType, activeId);
    if (action === "delete") deleteItem(activeType, activeId);
  }

  function handleGroupAction(action) {
    if (activeType !== "group" || !activeGroup) return;

    const isAdmin = isCurrentUserGroupAdmin();

    if (action === "change-name") {
      if (!isAdmin) return showToast("Only admins can change group name");
      const nextName = cleanText(prompt("New group name", activeGroup.name || "") || "");
      if (!nextName) return;
      activeGroup.name = nextName;
      activeGroup.updatedAt = Date.now();
      updateGroup(activeGroup);
      renderActiveHeader();
      renderInfoPanel();
      renderChatList();
      return;
    }

    if (action === "change-photo") {
      if (!isAdmin) return showToast("Only admins can change group photo");
      const imageUrl = cleanText(prompt("Paste group profile image URL", activeGroup.profileImage || "") || "");
      if (!imageUrl) return;
      activeGroup.profileImage = imageUrl;
      activeGroup.updatedAt = Date.now();
      updateGroup(activeGroup);
      renderActiveHeader();
      renderInfoPanel();
      renderChatList();
      return;
    }

    if (action === "add-people") {
      if (!isAdmin && activeGroup.settings?.onlyAdminsCanAddPeople) return showToast("Only admins can add people");
      showToast("Search users, then add-to-existing-group backend can connect here");
      openGroupModal();
      return;
    }

    if (action === "toggle-add-setting") {
      if (!isAdmin) return showToast("Only admins can change group settings");
      activeGroup.settings = {
        ...(activeGroup.settings || {}),
        onlyAdminsCanAddPeople: !activeGroup.settings?.onlyAdminsCanAddPeople
      };
      updateGroup(activeGroup);
      renderInfoPanel();
      return;
    }

    if (action === "leave-group") {
      if (!confirm("Leave this group?")) return;
      const currentKey = getMemberKey(getCurrentLocalUser());
      activeGroup.members = (activeGroup.members || []).filter((member) => {
        const key = getMemberKey(member);
        return key !== currentKey && key !== "me";
      });
      activeGroup.admins = (activeGroup.admins || []).filter((key) => key !== currentKey && key !== "me");
      updateGroup(activeGroup);
      deleteItem("group", activeGroup.id);
    }
  }

  function handleMemberAction(action, memberKey) {
    if (activeType !== "group" || !activeGroup) return;

    const member = (activeGroup.members || []).find((item) => getMemberKey(item) === String(memberKey));
    if (!member) return;

    if (action === "view-profile") {
      const username = normalizeUsername(member.username || member.handle || "");
      if (username) {
        window.location.href = `../View%20Profile/viewprofile.html?username=${encodeURIComponent(username)}`;
      } else {
        showToast("Profile route needs username");
      }
      return;
    }

    if (action === "block") {
      toggleArrayValue(STORAGE.blocked, getMemberKey(member));
      showToast("Block setting updated");
      renderInfoPanel();
      return;
    }

    if (!isCurrentUserGroupAdmin()) {
      showToast("Only admins can do that");
      return;
    }

    if (action === "make-admin") {
      const admins = new Set(activeGroup.admins || []);
      admins.add(getMemberKey(member));
      activeGroup.admins = [...admins];
      activeGroup.members = activeGroup.members.map((item) => {
        return getMemberKey(item) === getMemberKey(member) ? { ...item, role: "admin" } : item;
      });
      updateGroup(activeGroup);
      renderInfoPanel();
      showToast("Admin added");
      return;
    }

    if (action === "kick") {
      if (!confirm(`Kick ${getUserName(member)} from group?`)) return;
      activeGroup.members = activeGroup.members.filter((item) => getMemberKey(item) !== getMemberKey(member));
      activeGroup.admins = (activeGroup.admins || []).filter((key) => key !== getMemberKey(member));
      updateGroup(activeGroup);
      renderInfoPanel();
      renderActiveHeader();
      renderChatList();
      showToast("Member removed");
    }
  }

  /* ================================
     EVENTS
  ================================ */

  function setupEvents() {
    chatSearchInput?.addEventListener("input", () => {
      const navbarSearchInput = document.getElementById("realmSearchInput");

      if (navbarSearchInput && navbarSearchInput.value !== chatSearchInput.value) {
        navbarSearchInput.value = chatSearchInput.value;
      }

      runMainSearch(chatSearchInput.value);
    });

    clearChatSearchBtn?.addEventListener("click", () => {
      if (chatSearchInput) chatSearchInput.value = "";

      const navbarSearchInput = document.getElementById("realmSearchInput");
      if (navbarSearchInput) navbarSearchInput.value = "";

      userSearchResults = [];
      renderChatList();
    });

    messageTabs.forEach((button) => {
      button.addEventListener("click", () => {
        currentTab = button.dataset.chatTab || "all";

        messageTabs.forEach((tab) => tab.classList.remove("active-message-tab"));
        button.classList.add("active-message-tab");

        renderChatList();
      });
    });

    document.querySelectorAll(".shared-tab").forEach((button) => {
      button.addEventListener("click", () => {
        sharedTab = button.dataset.sharedTab || "media";

        sharedTabs.forEach((tab) => tab.classList.remove("active-shared-tab"));
        button.classList.add("active-shared-tab");

        renderSharedContent();
        openSharedBrowser(sharedTab);
      });
    });

    sharedBrowserTabs.forEach((button) => {
      button.addEventListener("click", () => {
        sharedTab = button.dataset.sharedBrowserTab || "media";

        renderSharedContent();
        renderSharedBrowser();
      });
    });

    document.addEventListener("click", async (event) => {
      const openItem = event.target.closest("[data-open-item]");
      const menuButton = event.target.closest("[data-card-menu]");
      const menuAction = event.target.closest("[data-menu-action]");
      const messageMenuButton = event.target.closest("[data-open-message-menu]");
      const messageReactButton = event.target.closest("[data-react-message]");
      const messageReplyButton = event.target.closest("[data-reply-message]");
      const messageReactionButton = event.target.closest("[data-set-reaction]");
      const messagePinButton = event.target.closest("[data-pin-message]");
      const messageForwardButton = event.target.closest("[data-forward-message]");
      const forwardTargetButton = event.target.closest("[data-forward-target]");
      const infoActionButton = event.target.closest("[data-info-action]");
      const groupActionButton = event.target.closest("[data-group-action]");
      const memberMenuButton = event.target.closest("[data-open-member-menu]");
      const memberActionButton = event.target.closest("[data-member-action]");
      const sharedTabButton = event.target.closest("[data-shared-tab]");
      const jumpPinnedButton = event.target.closest("[data-jump-pinned]");

      if (!event.target.closest("#mediaPickerPanel, #emojiToggleBtn, #gifToggleBtn")) {
        hideMediaPicker();
      }

      if (messageMenuButton) {
        event.stopPropagation();
        toggleMessageMenu(messageMenuButton.dataset.openMessageMenu);
        return;
      }

      if (messageReactButton) {
        event.stopPropagation();
        toggleReactionPicker(messageReactButton.dataset.reactMessage);
        return;
      }

      if (messageReplyButton) {
        event.stopPropagation();
        setReplyTarget(messageReplyButton.dataset.replyMessage);
        return;
      }

      if (messageReactionButton) {
        event.stopPropagation();
        setMessageReaction(messageReactionButton.dataset.setReaction, messageReactionButton.dataset.reaction);
        return;
      }

      if (messagePinButton) {
        event.stopPropagation();
        togglePinMessage(messagePinButton.dataset.pinMessage);
        return;
      }

      if (messageForwardButton) {
        event.stopPropagation();
        openForwardModal(messageForwardButton.dataset.forwardMessage);
        return;
      }

      if (forwardTargetButton) {
        event.stopPropagation();
        await forwardMessageToTarget(forwardTargetButton.dataset.forwardType, forwardTargetButton.dataset.forwardTarget);
        return;
      }

      if (infoActionButton) {
        event.stopPropagation();
        handleInfoAction(infoActionButton.dataset.infoAction);
        return;
      }

      if (groupActionButton) {
        event.stopPropagation();
        handleGroupAction(groupActionButton.dataset.groupAction);
        return;
      }

      if (memberMenuButton) {
        event.stopPropagation();
        const row = memberMenuButton.closest(".group-member-row");
        const alreadyOpen = row?.classList.contains("show-member-menu");
        document.querySelectorAll(".group-member-row.show-member-menu").forEach((item) => item.classList.remove("show-member-menu"));
        if (!alreadyOpen) row?.classList.add("show-member-menu");
        return;
      }

      if (memberActionButton) {
        event.stopPropagation();
        handleMemberAction(memberActionButton.dataset.memberAction, memberActionButton.dataset.memberKey);
        return;
      }

      if (sharedTabButton) {
        event.stopPropagation();
        sharedTab = sharedTabButton.dataset.sharedTab || "media";
        document.querySelectorAll(".shared-tab").forEach((tab) => tab.classList.remove("active-shared-tab"));
        sharedTabButton.classList.add("active-shared-tab");
        renderSharedContent();
        openSharedBrowser(sharedTab);
        return;
      }

      if (jumpPinnedButton) {
        event.stopPropagation();
        const row = document.querySelector(`[data-message-id="${CSS.escape(jumpPinnedButton.dataset.jumpPinned)}"]`);
        row?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      if (menuButton) {
        event.stopPropagation();

        const card = menuButton.closest(".chat-card");
        const alreadyOpen = card?.classList.contains("show-card-menu");

        closeAllCardMenus();

        if (!alreadyOpen) {
          card?.classList.add("show-card-menu");
        }

        return;
      }

      if (menuAction) {
        event.stopPropagation();

        const action = menuAction.dataset.menuAction;
        const id = menuAction.dataset.menuId;
        const type = menuAction.dataset.menuType;

        closeAllCardMenus();

        if (action === "mute") toggleMuteItem(type, id);
        if (action === "restrict") toggleRestrictItem(type, id);
        if (action === "block") toggleBlockItem(type, id);
        if (action === "delete") deleteItem(type, id);

        return;
      }

      closeAllCardMenus();

      if (openItem) {
        const id = openItem.dataset.openItem;
        const type = openItem.dataset.itemType;

        if (type === "group") {
          openGroup(id);
        } else {
          openConversation(id);
        }

        return;
      }

      const closeModalButton = event.target.closest("[data-close-modal]");

      if (closeModalButton) {
        const modalType = closeModalButton.dataset.closeModal;

        if (modalType === "new-chat") closeNewChatModal();
        if (modalType === "group") closeGroupModal();
        if (modalType === "shared-browser") closeSharedBrowser();
        if (modalType === "forward-message") closeForwardModal();

        return;
      }

      /* 
        Important fix:
        This handles the Request/Open/Accept buttons that appear
        inside the main left search result list.
      */
      const userResultButton = event.target.closest("[data-user-result-action]");

      if (userResultButton) {
        const action = userResultButton.dataset.userResultAction;
        const userId = userResultButton.dataset.userId;
        const conversationId = userResultButton.dataset.conversationId;
        const requestId = userResultButton.dataset.requestId;

        if (action === "conversation" && conversationId) {
          await openConversation(conversationId);
          return;
        }

        if (action === "request_received" && requestId) {
          await acceptRequest(requestId);
          return;
        }

        if (action === "request_sent") {
          showToast("Request already sent");
          return;
        }

        await sendChatRequest(userId);
        return;
      }

      const sendRequestButton = event.target.closest("[data-send-request]");

      if (sendRequestButton) {
        await sendChatRequest(sendRequestButton.dataset.sendRequest);
        return;
      }

      const openConversationButton = event.target.closest("[data-open-conversation]");

      if (openConversationButton) {
        closeNewChatModal();
        await openConversation(openConversationButton.dataset.openConversation);
        return;
      }

      const acceptButton = event.target.closest("[data-accept-request]");

      if (acceptButton) {
        closeNewChatModal();
        await acceptRequest(acceptButton.dataset.acceptRequest);
        return;
      }

      const declineButton = event.target.closest("[data-decline-request]");

      if (declineButton) {
        await declineRequest(declineButton.dataset.declineRequest);
        return;
      }

      const cancelButton = event.target.closest("[data-cancel-request]");

      if (cancelButton) {
        await cancelRequest(cancelButton.dataset.cancelRequest);
        return;
      }

      const pickEmoji = event.target.closest("[data-pick-emoji]");

      if (pickEmoji && messageInput) {
        messageInput.value += pickEmoji.dataset.pickEmoji;
        messageInput.focus();
        updateInputHeight();
        return;
      }

      const pickGif = event.target.closest("[data-pick-gif]");

      if (pickGif) {
        await sendSpecialMessage("GIF", pickGif.dataset.pickGif);
        return;
      }

      const pickSticker = event.target.closest("[data-pick-sticker]");

      if (pickSticker) {
        await sendSpecialMessage("STICKER", pickSticker.dataset.pickSticker);
        return;
      }

      const openMediaUploadFromPicker = event.target.closest("#openMediaUploadFromPicker");

      if (openMediaUploadFromPicker) {
        mediaUploadInput?.click();
        return;
      }

      const toggleGroupUser = event.target.closest("[data-toggle-group-user]");

      if (toggleGroupUser) {
        const user = JSON.parse(toggleGroupUser.dataset.groupUser || "{}");
        const id = String(user.id);

        if (groupSelectedUsers.has(id)) {
          groupSelectedUsers.delete(id);
        } else {
          groupSelectedUsers.set(id, user);
        }

        renderSelectedGroupUsers();
        renderGroupUsers(groupUserSearchInput?.value || "");
        return;
      }

      const removeGroupUser = event.target.closest("[data-remove-group-user]");

      if (removeGroupUser) {
        groupSelectedUsers.delete(String(removeGroupUser.dataset.removeGroupUser));
        renderSelectedGroupUsers();
        renderGroupUsers(groupUserSearchInput?.value || "");
        return;
      }

      if (!event.target.closest(".message-bubble-wrap, .group-member-row")) {
        closeMessageOverlays();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAllCardMenus();
        closeNewChatModal();
        closeGroupModal();
        closeSharedBrowser();
        closeForwardModal();
        hideMediaPicker();
        stopCallStream();
      }
    });

    sendMessageBtn?.addEventListener("click", sendCurrentMessage);
    cancelReplyBtn?.addEventListener("click", clearReplyTarget);
    voiceRecordBtn?.addEventListener("click", toggleVoiceRecording);

    messageInput?.addEventListener("input", updateInputHeight);

    messageInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendCurrentMessage();
      }
    });

emojiToggleBtn?.addEventListener("click", (event) => {
  event.stopPropagation();
  showMediaPicker("emoji", true);
});

gifToggleBtn?.addEventListener("click", (event) => {
  event.stopPropagation();
  showMediaPicker("gif", true);
});
stickerToggleBtn?.addEventListener("click", (event) => {
  event.stopPropagation();
  showMediaPicker("emoji", true);
});
    mediaUploadInput?.addEventListener("change", async () => {
      const file = mediaUploadInput.files?.[0];

      await sendUploadedMediaFile(file);

      mediaUploadInput.value = "";
    });

    mediaPickerTabs.forEach((button) => {
      button.addEventListener("click", () => {
        showMediaPicker(button.dataset.mediaTab || "emoji");
      });
    });

    mediaPickerSearchInput?.addEventListener("input", renderMediaPicker);

    forwardSearchInput?.addEventListener("input", renderForwardTargets);

    backToChatsBtn?.addEventListener("click", () => {
      document.body.classList.remove("chat-open");
    });

    createGroupBtn?.addEventListener("click", openGroupModal);
    emptyNewChatBtn?.addEventListener("click", openNewChatModal);

    newChatSearchInput?.addEventListener("input", () => {
      clearTimeout(newChatSearchTimer);

      newChatSearchTimer = setTimeout(() => {
        renderNewChatUsers(newChatSearchInput.value);
      }, 350);
    });

    groupUserSearchInput?.addEventListener("input", () => {
      clearTimeout(groupSearchTimer);

      groupSearchTimer = setTimeout(() => {
        renderGroupUsers(groupUserSearchInput.value);
      }, 350);
    });

    createGroupSubmitBtn?.addEventListener("click", createLocalGroup);

    muteChatBtn?.addEventListener("click", () => {
      if (!activeType || !activeId) return;
      toggleMuteItem(activeType, activeId);
    });

    restrictUserBtn?.addEventListener("click", () => {
      if (activeType !== "conversation") return;
      toggleRestrictItem(activeType, activeId);
    });

    blockUserBtn?.addEventListener("click", () => {
      if (activeType !== "conversation") return;
      toggleBlockItem(activeType, activeId);
    });

    deleteChatBtn?.addEventListener("click", () => {
      if (!activeType || !activeId) return;
      deleteItem(activeType, activeId);
    });

    viewProfileBtn?.addEventListener("click", viewActiveProfile);
    document
  .getElementById("activeChatProfileTrigger")
  ?.addEventListener("click", viewActiveProfile);

    voiceCallBtn?.addEventListener("click", () => startCall("voice"));
    videoCallBtn?.addEventListener("click", () => startCall("video"));
    endCallBtn?.addEventListener("click", stopCallStream);
    muteCallBtn?.addEventListener("click", toggleCallMute);
    toggleCameraBtn?.addEventListener("click", toggleCallCamera);
    screenShareBtn?.addEventListener("click", toggleScreenShare);
    deviceMenuBtn?.addEventListener("click", () => {
      if (!callDevicePanel) return;
      callDevicePanel.hidden = !callDevicePanel.hidden;
    });
    audioInputSelect?.addEventListener("change", changeCallDevice);
    videoInputSelect?.addEventListener("change", changeCallDevice);
    audioOutputSelect?.addEventListener("change", () => {
      if (callVideoPreview?.setSinkId && audioOutputSelect.value) {
        callVideoPreview.setSinkId(audioOutputSelect.value).catch(() => {
          showToast("Unable to change speaker");
        });
      } else {
        showToast("Speaker switching is not supported in this browser");
      }
    });
  }

  function closeAllCardMenus() {
    document.querySelectorAll(".chat-card.show-card-menu").forEach((card) => {
      card.classList.remove("show-card-menu");
    });
  }


  /* ================================
     HOTFIX: MAIN SEARCH + BACKEND GROUPS
     Fixes missing runMainSearch/refreshAll/setupNavbarSearch
     and makes created backend groups appear in the left chat list.
  ================================ */

  let backendGroups = [];

  function normalizeBackendGroup(group) {
    if (!group) return null;

    const members = Array.isArray(group.members) ? group.members : [];
    const admins = members
      .filter((member) => member.role === "admin")
      .map((member) => String(member.id || member.userId || member.username || ""))
      .filter(Boolean);

    const memberCount = members.length || Number(group.memberCount || 0) || 0;

    return {
      ...group,
      type: "group",
      id: String(group.id),
      name: group.name || "Group",
      username: "group",
      handle: memberCount ? `${memberCount} members` : (group.handle || "Group"),
      profileImage: group.profileImage || group.profile_image || "",
      ownerId: String(group.creatorId || group.creator_id || group.ownerId || admins[0] || ""),
      creatorId: group.creatorId || group.creator_id || group.ownerId || "",
      admins,
      isAdmin: Boolean(group.isAdmin || admins.includes(String(group.creatorId || group.creator_id || group.ownerId || ""))),
      settings: {
        onlyAdminsCanEdit: group.onlyAdminsEdit !== undefined ? Boolean(group.onlyAdminsEdit) : true,
        onlyAdminsCanAddPeople: group.onlyAdminsCanAddPeople !== undefined ? Boolean(group.onlyAdminsCanAddPeople) : true,
        ...(group.settings || {})
      },
      members,
      messages: Array.isArray(group.messages) ? group.messages : [],
      unreadCount: Number(group.unreadCount || 0),
      lastMessage: group.lastMessage || null,
      updatedAt: group.updatedAt || group.updated_at || group.createdAt || Date.now(),
      createdAt: group.createdAt || group.created_at || Date.now()
    };
  }

  async function loadGroups() {
    try {
      const data = await apiRequest("/groups");
      backendGroups = Array.isArray(data.groups)
        ? data.groups.map(normalizeBackendGroup).filter(Boolean)
        : [];

      saveGroups(backendGroups);
      return backendGroups;
    } catch (error) {
      /* fallback keeps old local groups visible if backend groups fail */
      const localGroups = getJson(STORAGE.groups, []);
      backendGroups = Array.isArray(localGroups)
        ? localGroups.map(normalizeBackendGroup).filter(Boolean)
        : [];
      return backendGroups;
    }
  }

  function getGroups() {
    if (Array.isArray(backendGroups) && backendGroups.length) return backendGroups;

    const localGroups = getJson(STORAGE.groups, []);
    return Array.isArray(localGroups)
      ? localGroups.map(normalizeBackendGroup).filter(Boolean)
      : [];
  }

  function saveGroups(nextGroups) {
    backendGroups = Array.isArray(nextGroups)
      ? nextGroups.map(normalizeBackendGroup).filter(Boolean)
      : [];

    setJson(STORAGE.groups, backendGroups);
  }

  function getGroupById(groupId) {
    return getGroups().find((group) => String(group.id) === String(groupId)) || null;
  }

  function updateGroup(updatedGroup) {
    const normalized = normalizeBackendGroup(updatedGroup);
    if (!normalized) return;

    const nextGroups = getGroups().map((group) => {
      return String(group.id) === String(normalized.id) ? normalized : group;
    });

    if (!nextGroups.some((group) => String(group.id) === String(normalized.id))) {
      nextGroups.unshift(normalized);
    }

    saveGroups(nextGroups);
  }

  async function createLocalGroup() {
    const groupName = cleanText(groupNameInput?.value || "");

    if (!groupName) {
      showToast("Enter a group name");
      return;
    }

    const selectedUsers = [...groupSelectedUsers.values()];

    if (selectedUsers.length < 2) {
      showToast("Select at least 2 users");
      return;
    }

    if (createGroupSubmitBtn) createGroupSubmitBtn.disabled = true;

    try {
      const data = await apiRequest("/groups", {
        method: "POST",
        body: JSON.stringify({
          name: groupName,
          memberIds: selectedUsers.map((user) => user.id)
        })
      });

      const group = normalizeBackendGroup(data.group);
      if (!group) throw new Error("Group was created but not returned");

      updateGroup(group);
      closeGroupModal();
      showToast("Group created");
      renderChatList();
      await openGroup(group.id);
    } catch (error) {
      showToast(error.message || "Unable to create group");
    } finally {
      if (createGroupSubmitBtn) createGroupSubmitBtn.disabled = false;
    }
  }

  async function loadGroupMessages(groupId) {
    const data = await apiRequest(`/groups/${groupId}/messages`);

    const group = normalizeBackendGroup({
      ...(data.group || {}),
      messages: Array.isArray(data.messages) ? data.messages : []
    });

    if (group) {
      updateGroup(group);
      activeGroup = group;
    }

    activeMessages = Array.isArray(data.messages) ? data.messages : [];
    return data;
  }

  async function openGroup(groupId) {
    activeType = "group";
    activeId = String(groupId);
    activeConversation = null;
    activeGroup = getGroupById(groupId);

    localStorage.setItem(
      STORAGE.activeItem,
      JSON.stringify({
        type: activeType,
        id: activeId
      })
    );

    try {
      await loadGroupMessages(groupId);
    } catch (error) {
      if (!activeGroup) {
        showToast(error.message || "Unable to open group");
        return;
      }
      activeMessages = activeGroup.messages || [];
    }

    document.body.classList.add("chat-open");

    emptyChatState?.classList.add("hide-empty");
    activeChatPanel?.classList.add("show-active-chat");

    renderActiveHeader();
    renderMessages();
    renderInfoPanel();
    renderChatList();
    scrollMessagesToBottom();
  }

  async function sendMessageText(text) {
    const user = getActiveUser();

    if (!user) {
      showToast("Select a chat first");
      return;
    }

    if (activeType === "conversation" && isUserBlocked(user)) {
      showToast("Unblock this user to send messages");
      return;
    }

    let finalText = text;

    if (replyTarget) {
      finalText = encodeReplyEnvelope(text, replyTarget);
    }

    if (sendMessageBtn) sendMessageBtn.disabled = true;

    try {
      if (activeType === "conversation") {
        const message = await sendBackendMessage(activeId, finalText);
        activeMessages.push(message);
        await refreshAll(false);
      } else if (activeType === "group" && activeGroup) {
        const data = await apiRequest(`/groups/${activeId}/messages`, {
          method: "POST",
          body: JSON.stringify({
            message: finalText,
            type: "text"
          })
        });

        const message = data.chatMessage || data.groupMessage || data.message;
        if (message) activeMessages.push(message);
        await refreshAll(false);
      }

      if (messageInput) messageInput.value = "";
      clearReplyTarget();
      renderMessages();
      renderChatList();
      renderInfoPanel();
      updateInputHeight();
      scrollMessagesToBottom();
    } catch (error) {
      showToast(error.message || "Unable to send message");
    } finally {
      if (sendMessageBtn) sendMessageBtn.disabled = false;
    }
  }

  async function runMainSearch(value = "") {
    const query = cleanText(value);

    clearTimeout(navbarSearchTimer);

    if (!query) {
      userSearchResults = [];
      renderChatList();
      return;
    }

    /* First render local chat/message filtering instantly. */
    renderChatList();

    navbarSearchTimer = setTimeout(async () => {
      try {
        await searchUsers(query);
      } catch (error) {
        userSearchResults = [];
        showToast(error.message || "Unable to search users");
      }

      renderChatList();
    }, 300);
  }

  function setupNavbarSearch() {
    const attach = () => {
      const navbarSearchInput = document.getElementById("realmSearchInput");
      const navbarClearButton = document.getElementById("realmSearchClearButton");

      if (!navbarSearchInput || navbarSearchInput.dataset.messagesSearchReady === "true") return;

      navbarSearchInput.dataset.messagesSearchReady = "true";
      navbarSearchInput.placeholder = "Search messages and users...";

      navbarSearchInput.addEventListener("input", () => {
        if (chatSearchInput && chatSearchInput.value !== navbarSearchInput.value) {
          chatSearchInput.value = navbarSearchInput.value;
        }

        runMainSearch(navbarSearchInput.value);
      });

      navbarClearButton?.addEventListener("click", () => {
        navbarSearchInput.value = "";
        if (chatSearchInput) chatSearchInput.value = "";
        userSearchResults = [];
        renderChatList();
      });
    };

    attach();
    setTimeout(attach, 250);
    setTimeout(attach, 900);
  }

  async function refreshAll(shouldRender = true) {
    try {
      await Promise.all([
        loadConversations(),
        loadRequests(),
        loadGroups()
      ]);

      if (activeType === "conversation" && activeId) {
        const selected = conversations.find((conversation) => String(conversation.id) === String(activeId));
        if (selected) activeConversation = selected;
      }

      if (activeType === "group" && activeId) {
        activeGroup = getGroupById(activeId) || activeGroup;
      }

      updateTabNotifications();

      if (shouldRender) {
        renderChatList();
        renderInfoPanel();
        renderActiveHeader();
      }
    } catch (error) {
      showToast(error.message || "Unable to refresh messages");
    }
  }

  function startRefreshLoop() {
    clearInterval(refreshTimer);

    refreshTimer = setInterval(() => {
      refreshAll(false);
    }, 12000);
  }


  /* ================================
     REALM MESSAGES UPGRADE PATCH
     Added for message search, profile clicks, stable media/voice UI,
     group settings, add people, and smoother refresh.
  ================================ */

  const AUTH_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/auth`;
  const PROFILE_API_BASE_URL = `http://${BACKEND_HOST}:5000/api/profile`;
  const GROUP_PHOTO_FALLBACK = "../images/profile.jpg";

  let currentLoggedInUser = null;
  let currentLoggedInProfile = null;
  let searchMessageCache = new Map();
  let addPeopleSelectedUsers = new Map();
  let addPeopleSearchTimer = null;
  let groupPhotoDataUrl = "";
  let editGroupPhotoDataUrl = "";
  let voiceStream = null;
  let voiceStartTime = 0;
  let voiceTimerInterval = null;
  let voiceAnimationFrame = null;
  let voiceAudioContext = null;
  let voiceAnalyser = null;
  let voiceRecordCancelled = false;

  function getEl(id) {
    return document.getElementById(id);
  }

  function getSafeJsonFromStorage(key) {
    try {
      const value = localStorage.getItem(key) || sessionStorage.getItem(key);
      if (!value) return null;
      return JSON.parse(value);
    } catch {
      return null;
    }
  }


  function normalizeBackendImageUrl(value = "") {
    const image = String(value || "").trim();

    if (!image) return "";
    if (image.startsWith("data:")) return image;
    if (image.startsWith("blob:")) return image;
    if (image.startsWith("http://") || image.startsWith("https://")) return image;
    if (image.startsWith("/uploads")) return `http://${BACKEND_HOST}:5000${image}`;
    if (image.startsWith("uploads")) return `http://${BACKEND_HOST}:5000/${image}`;

    return image;
  }

  function normalizeAuthUser(user) {
    if (!user || typeof user !== "object") return null;

    const rawUser = user.user && typeof user.user === "object" ? user.user : user;
    const username = String(
      rawUser.username ||
      rawUser.handle?.replace("@", "") ||
      rawUser.name?.replace(/\s+/g, "").toLowerCase() ||
      "user"
    ).replace(/^@+/, "");

    return {
      id: rawUser.id || rawUser.userId || rawUser._id || rawUser.email || username || "me",
      name: rawUser.name || rawUser.displayName || rawUser.fullName || username || "User",
      username,
      handle: rawUser.handle || `@${username}`,
      email: rawUser.email || "",
      profileImage: normalizeBackendImageUrl(
        rawUser.profileImage ||
        rawUser.profile_image ||
        rawUser.profileImageUrl ||
        rawUser.profile_picture_url ||
        rawUser.avatar ||
        rawUser.image ||
        rawUser.photoUrl ||
        rawUser.picture ||
        ""
      ),
      role: rawUser.role || "admin"
    };
  }

  function getCurrentLocalUser() {
    if (currentLoggedInUser) {
      const username = String(currentLoggedInUser.username || "you").replace(/^@+/, "");
      const profileImage = normalizeBackendImageUrl(
        currentLoggedInProfile?.profileImage ||
        currentLoggedInProfile?.profile_image ||
        currentLoggedInProfile?.profileImageUrl ||
        currentLoggedInProfile?.profile_picture_url ||
        currentLoggedInUser.profileImage ||
        currentLoggedInUser.avatar ||
        currentLoggedInUser.image ||
        ""
      );

      return {
        ...currentLoggedInUser,
        username,
        handle: currentLoggedInUser.handle || (username ? `@${username}` : "@you"),
        name:
          currentLoggedInProfile?.displayName ||
          currentLoggedInProfile?.display_name ||
          currentLoggedInUser.name ||
          currentLoggedInUser.displayName ||
          username ||
          "You",
        profileImage,
        role: currentLoggedInUser.role || "admin"
      };
    }

    const backendStoredUser = normalizeAuthUser(getSafeJsonFromStorage("realm_current_user"));

    if (backendStoredUser) {
      currentLoggedInUser = backendStoredUser;
      return getCurrentLocalUser();
    }

    const possibleKeys = [
      "realm-current-user",
      "realm-auth-user",
      "realm-user",
      "currentUser",
      "loggedInUser",
      "authUser",
      "user"
    ];

    for (const key of possibleKeys) {
      const normalized = normalizeAuthUser(getSafeJsonFromStorage(key));
      if (normalized) {
        currentLoggedInUser = normalized;
        return getCurrentLocalUser();
      }
    }

    return {
      id: "me",
      name: "You",
      username: "you",
      handle: "@you",
      profileImage: "",
      role: "admin"
    };
  }

  async function loadCurrentLoggedInUser() {
    const cached = getCurrentLocalUser();

    try {
      const [authResult, profileResult] = await Promise.allSettled([
        fetch(`${AUTH_API_BASE_URL}/me`, {
          credentials: "include"
        }).then((response) => response.json().catch(() => ({}))),

        fetch(`${PROFILE_API_BASE_URL}/me`, {
          credentials: "include"
        }).then((response) => response.json().catch(() => ({})))
      ]);

      if (authResult.status === "fulfilled") {
        const normalizedAuthUser = normalizeAuthUser(
          authResult.value?.user || authResult.value?.currentUser || authResult.value
        );

        if (normalizedAuthUser) {
          currentLoggedInUser = normalizedAuthUser;
        }
      }

      if (profileResult.status === "fulfilled") {
        const profileData = profileResult.value || {};
        const normalizedProfileUser = normalizeAuthUser(
          profileData.user || profileData.currentUser || profileData.data?.user
        );

        if (normalizedProfileUser) {
          currentLoggedInUser = normalizedProfileUser;
        }

        currentLoggedInProfile =
          profileData.profile ||
          profileData.data?.profile ||
          profileData.settings ||
          currentLoggedInProfile ||
          null;
      }

      if (currentLoggedInUser) {
        const current = getCurrentLocalUser();
        setJson("realm-current-user", current);
        localStorage.setItem("realm_current_user", JSON.stringify(current));
        return current;
      }
    } catch {
      /* Local storage auth user is enough for frontend rendering. */
    }

    return cached;
  }

  function getMemberKey(member) {
    return String(member?.id || member?.userId || member?._id || member?.email || member?.username || member?.handle || member?.name || "");
  }

  function getUserHandle(user) {
    if (user?.handle) return String(user.handle).startsWith("@") ? user.handle : `@${user.handle}`;
    if (user?.username) return `@${user.username}`;
    return "@user";
  }

  function getUserAvatar(user) {
    return normalizeBackendImageUrl(
      user?.profileImage ||
      user?.profile_image ||
      user?.profileImageUrl ||
      user?.profile_picture_url ||
      user?.profilePicture ||
      user?.avatar ||
      user?.image ||
      ""
    ) || defaultAvatar();
  }

  function getMessageText(message) {
    return String(message?.text || message?.message || message?.message_text || message?.content || "");
  }

  function getMessageId(message, index = 0) {
    return String(message?.id || message?._id || message?.messageId || `${activeType}-${activeId}-${message?.createdAt || message?.created_at || index}`);
  }

  function isMessageMine(message) {
    const current = getCurrentLocalUser();
    const currentKeys = new Set([
      "me",
      String(current.id || ""),
      String(current.username || ""),
      String(current.email || ""),
      String(current.handle || "").replace("@", "")
    ].filter(Boolean));

    return Boolean(
      message?.isMine ||
      message?.mine ||
      message?.sender === "me" ||
      currentKeys.has(String(message?.senderId || "")) ||
      currentKeys.has(String(message?.sender_id || "")) ||
      currentKeys.has(String(message?.userId || "")) ||
      currentKeys.has(String(message?.username || ""))
    );
  }

  function normalizeMessage(message, index = 0) {
    const text = getMessageText(message);
    const isMine = isMessageMine(message);

    return {
      ...message,
      id: getMessageId(message, index),
      text,
      isMine,
      sender: isMine ? "me" : (message?.sender || message?.senderId || message?.sender_id || "them"),
      senderName: message?.senderName || message?.sender_name || (isMine ? getCurrentLocalUser().name : message?.name),
      createdAt: message?.createdAt || message?.created_at || message?.time || Date.now(),
      isRead: Boolean(message?.isRead || message?.is_read || message?.read)
    };
  }

  function normalizeMessageList(list = []) {
    return Array.isArray(list) ? list.map((message, index) => normalizeMessage(message, index)) : [];
  }

  async function loadConversationMessages(conversationId) {
    const data = await apiRequest(`/conversations/${conversationId}/messages`);

    activeMessages = normalizeMessageList(data.messages);
    searchMessageCache.set(String(conversationId), activeMessages);

    if (data.conversation) {
      activeConversation = {
        ...data.conversation,
        id: data.conversation.id,
        otherUser: data.conversation.otherUser
      };
    }

    return data;
  }

  function normalizeBackendGroup(group) {
    if (!group) return null;

    const current = getCurrentLocalUser();
    const currentKey = getMemberKey(current);
    const rawMembers = Array.isArray(group.members) ? group.members : [];
    const normalizedMembers = rawMembers.map((member) => {
      const normalized = normalizeAuthUser(member) || member;
      const key = getMemberKey(normalized);
      const isCurrent = key === currentKey || key === "me" || member?.isMe || member?.isCurrentUser;

      return {
        ...normalized,
        id: isCurrent ? current.id : (normalized.id || member.id || member.userId || key),
        name: isCurrent ? current.name : getUserName(normalized),
        username: isCurrent ? current.username : (normalized.username || String(normalized.handle || "").replace("@", "")),
        handle: isCurrent ? current.handle : getUserHandle(normalized),
        profileImage: isCurrent ? current.profileImage : getUserAvatar(normalized),
        role: member.role || normalized.role || "member",
        joinedAt: member.joinedAt || member.joined_at || Date.now()
      };
    });

    const adminsFromMembers = normalizedMembers
      .filter((member) => member.role === "admin" || member.isAdmin)
      .map((member) => getMemberKey(member));

    const admins = Array.isArray(group.admins) && group.admins.length
      ? group.admins.map(String)
      : adminsFromMembers;

    const ownerId = String(group.ownerId || group.creatorId || group.creator_id || admins[0] || currentKey || "me");
    const hasCurrent = normalizedMembers.some((member) => {
      const key = getMemberKey(member);
      return key === currentKey || key === "me" || member.username === current.username || member.email === current.email;
    });

    const members = hasCurrent
      ? normalizedMembers
      : [{ ...current, role: admins.includes(currentKey) || ownerId === currentKey ? "admin" : "member", joinedAt: Date.now() }, ...normalizedMembers];

    const finalAdmins = Array.from(new Set([
      ...admins,
      ...(ownerId ? [ownerId] : [])
    ].filter(Boolean).map(String)));

    const messages = normalizeMessageList(group.messages || []);

    return {
      ...group,
      type: "group",
      id: String(group.id || group.groupId || group.clientGroupId || `group-${Date.now()}`),
      name: group.name || group.groupName || "Group",
      username: "group",
      handle: `${members.length} members`,
      profileImage: group.profileImage || group.profile_image || group.avatar || group.image || "",
      ownerId,
      creatorId: group.creatorId || group.creator_id || ownerId,
      admins: finalAdmins,
      isAdmin: Boolean(group.isAdmin || finalAdmins.includes(currentKey) || ownerId === currentKey || finalAdmins.includes("me")),
      settings: {
        onlyAdminsCanEdit: true,
        onlyAdminsCanAddPeople: true,
        ...(group.settings || {})
      },
      members: members.map((member) => ({
        ...member,
        role: finalAdmins.includes(getMemberKey(member)) || member.role === "admin" ? "admin" : "member"
      })),
      messages,
      unreadCount: Number(group.unreadCount || 0),
      lastMessage: group.lastMessage || messages[messages.length - 1] || null,
      updatedAt: group.updatedAt || group.updated_at || group.createdAt || group.created_at || Date.now(),
      createdAt: group.createdAt || group.created_at || Date.now()
    };
  }

  function saveGroups(nextGroups) {
    backendGroups = Array.isArray(nextGroups)
      ? nextGroups.map(normalizeBackendGroup).filter(Boolean)
      : [];

    setJson(STORAGE.groups, backendGroups);
  }

  function getGroups() {
    const merged = new Map();

    const localGroups = getJson(STORAGE.groups, []);
    if (Array.isArray(localGroups)) {
      localGroups.map(normalizeBackendGroup).filter(Boolean).forEach((group) => {
        merged.set(String(group.id), group);
      });
    }

    if (Array.isArray(backendGroups)) {
      backendGroups.map(normalizeBackendGroup).filter(Boolean).forEach((group) => {
        merged.set(String(group.id), group);
      });
    }

    return [...merged.values()].sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
  }

  function getGroupById(groupId) {
    return getGroups().find((group) => String(group.id) === String(groupId)) || null;
  }

  function updateGroup(updatedGroup) {
    const normalized = normalizeBackendGroup(updatedGroup);
    if (!normalized) return;

    const nextGroups = getGroups().filter((group) => String(group.id) !== String(normalized.id));
    saveGroups([normalized, ...nextGroups]);
  }

  async function loadGroups() {
    try {
      const data = await apiRequest("/groups");
      backendGroups = Array.isArray(data.groups)
        ? data.groups.map(normalizeBackendGroup).filter(Boolean)
        : [];

      const localOnlyGroups = getJson(STORAGE.groups, [])
        .filter((group) => String(group.id || "").startsWith("local-group-"))
        .map(normalizeBackendGroup)
        .filter(Boolean);

      saveGroups([...localOnlyGroups, ...backendGroups]);
      return getGroups();
    } catch {
      backendGroups = getGroups();
      return backendGroups;
    }
  }

  async function loadGroupMessages(groupId) {
    const localGroup = getGroupById(groupId);

    if (String(groupId).startsWith("local-group-")) {
      activeGroup = localGroup;
      activeMessages = normalizeMessageList(localGroup?.messages || []);
      searchMessageCache.set(`group:${groupId}`, activeMessages);
      return { group: activeGroup, messages: activeMessages };
    }

    try {
      const data = await apiRequest(`/groups/${groupId}/messages`);
      const group = normalizeBackendGroup({
        ...(localGroup || {}),
        ...(data.group || {}),
        id: groupId,
        messages: Array.isArray(data.messages) ? data.messages : (localGroup?.messages || [])
      });

      if (group) {
        updateGroup(group);
        activeGroup = group;
      }

      activeMessages = normalizeMessageList(data.messages || group?.messages || []);
      searchMessageCache.set(`group:${groupId}`, activeMessages);
      return data;
    } catch (error) {
      if (!localGroup) throw error;
      activeGroup = localGroup;
      activeMessages = normalizeMessageList(localGroup.messages || []);
      searchMessageCache.set(`group:${groupId}`, activeMessages);
      return { group: localGroup, messages: activeMessages };
    }
  }

  function makeConversationSearchText(item) {
    const user = item.user || {};
    const localMessages = item.type === "group"
      ? (item.group?.messages || [])
      : (searchMessageCache.get(String(item.id)) || []);

    const messagesText = normalizeMessageList(localMessages)
      .map((message) => {
        const parsed = parseMessageText(getMessageText(message));
        return getPlainParsedPreview(parsed, 999);
      })
      .join(" ");

    return `
      ${getUserName(user)}
      ${getUserHandle(user)}
      ${getMessagePreview(item.lastMessage)}
      ${messagesText}
    `.toLowerCase();
  }

  async function preloadConversationMessagesForSearch() {
    const query = cleanText(chatSearchInput?.value || "");
    if (!query) return;

    const visible = conversations.filter((conversation) => !isConversationHidden(conversation));
    const missing = visible.filter((conversation) => !searchMessageCache.has(String(conversation.id))).slice(0, 20);

    await Promise.allSettled(missing.map(async (conversation) => {
      const data = await apiRequest(`/conversations/${conversation.id}/messages`);
      searchMessageCache.set(String(conversation.id), normalizeMessageList(data.messages || []));
    }));
  }

  function getVisibleConversations() {
    const query = cleanText(chatSearchInput?.value || "").toLowerCase();

    let items = conversations
      .filter((conversation) => !isConversationHidden(conversation))
      .map((conversation) => ({
        type: "conversation",
        id: conversation.id,
        conversation,
        user: conversation.otherUser,
        unreadCount: conversation.unreadCount || 0,
        lastMessage: conversation.lastMessage || null,
        updatedAt: conversation.updatedAt || conversation.updated_at || conversation.lastMessage?.createdAt || 0
      }));

    const groupItems = getGroups()
      .filter((group) => !isGroupHidden(group))
      .map((group) => ({
        type: "group",
        id: group.id,
        group,
        user: {
          id: group.id,
          name: group.name,
          username: "group",
          handle: `${group.members?.length || 0} members`,
          profileImage: group.profileImage || ""
        },
        unreadCount: group.unreadCount || 0,
        lastMessage: group.lastMessage || (group.messages || [])[group.messages.length - 1] || null,
        updatedAt: group.updatedAt || group.createdAt || 0
      }));

    items = [...groupItems, ...items];

    if (currentTab === "unread") {
      items = items.filter((item) => Number(item.unreadCount || 0) > 0);
    }

    if (query && currentTab !== "requests") {
      items = items.filter((item) => makeConversationSearchText(item).includes(query));
    }

    return items.sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0));
  }

  function createChatCardHtml(item) {
    const isGroup = item.type === "group";
    const user = item.user || {};
    const active = activeType === item.type && String(activeId) === String(item.id);

    const muted = isGroup
      ? hasArrayValue(STORAGE.muted, `group:${item.id}`)
      : isConversationMuted(item.conversation) || isUserMuted(user);

    const blocked = !isGroup && isUserBlocked(user);
    const restricted = !isGroup && isUserRestricted(user);
    const unreadCount = muted || restricted ? 0 : Number(item.unreadCount || 0);
    const avatar = isGroup ? (item.group?.profileImage || "") : getUserAvatar(user);
    const name = getUserName(user);
    const preview = isGroup ? getGroupLastPreview(item.group) : getMessagePreview(item.lastMessage);
    const updatedAt = item.updatedAt || item.group?.updatedAt || item.conversation?.updatedAt;

    return `
      <article
        class="chat-card ${active ? "active-chat-card" : ""} ${unreadCount > 0 ? "has-unread" : ""} ${muted ? "is-muted" : ""} ${blocked ? "is-blocked" : ""} ${restricted ? "is-restricted" : ""}"
        data-open-item="${escapeHtml(item.id)}"
        data-item-type="${escapeHtml(item.type)}"
        data-search-item
      >
        <div class="chat-avatar-wrap">
          ${avatar
            ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(name)}" onerror="this.outerHTML='<div class=&quot;chat-avatar-fallback&quot;>${escapeHtml(isGroup ? getInitials(name) : getInitials(name))}</div>'" />`
            : `<div class="chat-avatar-fallback">${escapeHtml(isGroup ? getInitials(name || "G") : getInitials(name))}</div>`
          }
          ${!isGroup && !blocked ? `<span class="online-dot"></span>` : ""}
        </div>

        <div class="chat-card-copy">
          <strong>${escapeHtml(name)}</strong>
          <span>${escapeHtml(preview)}</span>
          <div class="chat-card-label-row">
            ${muted ? `<span class="chat-mini-label">Muted</span>` : ""}
            ${restricted ? `<span class="chat-mini-label warn">Restricted</span>` : ""}
            ${blocked ? `<span class="chat-mini-label danger">Blocked</span>` : ""}
          </div>
        </div>

        <div class="chat-meta">
          <span class="chat-time">${escapeHtml(formatTime(updatedAt))}</span>
          <span class="chat-new-dot" aria-hidden="true"></span>
          <button class="chat-card-menu-btn" type="button" data-card-menu="${escapeHtml(item.id)}" data-card-type="${escapeHtml(item.type)}" title="Chat options">
            <i class="fa-solid fa-ellipsis-vertical"></i>
          </button>
        </div>

        <div class="chat-card-menu">
          <button type="button" data-menu-action="mute" data-menu-id="${escapeHtml(item.id)}" data-menu-type="${escapeHtml(item.type)}">
            <i class="fa-regular fa-bell-slash"></i>
            <span>${muted ? "Unmute" : "Mute"}</span>
          </button>
          ${!isGroup ? `
            <button type="button" data-menu-action="restrict" data-menu-id="${escapeHtml(item.id)}" data-menu-type="${escapeHtml(item.type)}">
              <i class="fa-solid fa-user-lock"></i>
              <span>${restricted ? "Unrestrict" : "Restrict"}</span>
            </button>
            <button class="danger-option" type="button" data-menu-action="block" data-menu-id="${escapeHtml(item.id)}" data-menu-type="${escapeHtml(item.type)}">
              <i class="fa-solid fa-ban"></i>
              <span>${blocked ? "Unblock" : "Block"}</span>
            </button>
          ` : ""}
          <button class="danger-option" type="button" data-menu-action="delete" data-menu-id="${escapeHtml(item.id)}" data-menu-type="${escapeHtml(item.type)}">
            <i class="fa-solid fa-trash"></i>
            <span>Delete Chat</span>
          </button>
        </div>
      </article>
    `;
  }

  function getGroupLastPreview(group) {
    const messages = normalizeMessageList(group?.messages || []);
    const last = group?.lastMessage || messages[messages.length - 1];

    if (!last) return "No messages yet";
    return getMessagePreview(last);
  }

  async function runMainSearch(value = "") {
    const query = cleanText(value);

    clearTimeout(navbarSearchTimer);

    if (!query) {
      userSearchResults = [];
      renderChatList();
      return;
    }

    renderChatList();

    navbarSearchTimer = setTimeout(async () => {
      try {
        await Promise.allSettled([
          searchUsers(query),
          preloadConversationMessagesForSearch()
        ]);
      } catch (error) {
        userSearchResults = [];
        showToast(error.message || "Unable to search");
      }

      renderChatList();
    }, 220);
  }

  function getActiveUser() {
    if (activeType === "group" && activeGroup) {
      const group = normalizeBackendGroup(activeGroup);
      return {
        id: group.id,
        name: group.name,
        username: "group",
        handle: `${group.members?.length || 0} members`,
        profileImage: group.profileImage || ""
      };
    }

    return activeConversation?.otherUser || null;
  }

  function renderActiveHeader() {
    const user = getActiveUser();
    if (!user) return;

    const name = getUserName(user);
    const handle = activeType === "group"
      ? `${activeGroup?.members?.length || 0} members`
      : getUserHandle(user);
    const avatar = getUserAvatar(user);

    if (activeChatAvatar) {
      activeChatAvatar.src = avatar;
      activeChatAvatar.onerror = () => {
        activeChatAvatar.src = GROUP_PHOTO_FALLBACK;
      };
    }

    if (activeChatName) activeChatName.textContent = name;
    if (activeChatStatus) activeChatStatus.textContent = handle;

    const trigger = getEl("activeChatProfileTrigger");
    if (trigger) {
      trigger.disabled = activeType === "group";
      trigger.title = activeType === "group" ? "Group chat" : "Open profile";
    }
  }

/* ================================
   OPEN PUBLIC VIEW PROFILE PAGE
================================ */

function openPublicViewProfile(user) {
  if (!user) {
    showToast("Profile route needs user");
    return;
  }

  const username = String(
    user.username ||
    user.handle ||
    ""
  )
    .replace(/^@+/, "")
    .trim();

  const userId = user.id || user.userId || "";

  if (!username && !userId) {
    showToast("Profile route needs username");
    return;
  }

  const params = new URLSearchParams();

  if (username) {
    params.set("username", username);
  } else {
    params.set("id", userId);
  }

  window.location.href = `../View%20Profile/viewprofile.html?${params.toString()}`;
}

function viewActiveProfile() {
  const user = getActiveUser();

  if (!user || activeType === "group") {
    showToast("Open a user chat first");
    return;
  }

  openPublicViewProfile(user);
}

  function createMessageContentHtml(parsed, messageId = "") {
    const inner = getMessageInner(parsed);
    let content = "";

    if (!inner) return "";

    if (inner.type === "gif") {
      content = `<img class="message-gif" src="${escapeHtml(inner.value)}" alt="GIF" loading="lazy" data-open-media-lightbox="${escapeHtml(inner.value)}" data-media-type="image" />`;
    } else if (inner.type === "sticker") {
      content = `<div class="message-sticker">${escapeHtml(inner.value)}</div>`;
    } else if (inner.type === "image") {
      content = `<img class="message-image" src="${escapeHtml(inner.value)}" alt="Sent image" loading="lazy" data-open-media-lightbox="${escapeHtml(inner.value)}" data-media-type="image" />`;
    } else if (inner.type === "video") {
      content = `<video class="message-video" src="${escapeHtml(inner.value)}" controls playsinline data-open-media-lightbox="${escapeHtml(inner.value)}" data-media-type="video"></video>`;
    } else if (inner.type === "audio") {
      content = typeof createVoicePlayerHtml === "function"
  ? createVoicePlayerHtml(inner.value, messageId || `voice-${Date.now()}`)
  : `<audio controls src="${escapeHtml(inner.value || "")}"></audio>`;
    } else {
      content = linkifyText(inner.value || "");
    }

    if (parsed.type === "reply" && parsed.reply) {
      return `
        <div class="message-reply-quote">
          <strong>Replying to ${escapeHtml(parsed.reply.senderName || "message")}</strong>
          <span>${escapeHtml(parsed.reply.preview || "Message")}</span>
        </div>
        ${content}
      `;
    }

    return content;
  }

  function createMessageHtml(message, index = 0) {
    const normalized = normalizeMessage(message, index);
    const isMine = Boolean(normalized.isMine);
    const side = isMine ? "mine" : "them";
    const parsed = parseMessageText(normalized.text || "");
    const messageId = escapeHtml(getMessageId(normalized, index));
    const time = formatMessageTime(normalized.createdAt || normalized.created_at || normalized.time);
    const content = createMessageContentHtml(parsed, messageId);
    const reaction = getMessageReaction(normalized);
    const pinned = isMessagePinned(messageId);

    return `
      <div class="message-row ${side} ${pinned ? "has-pinned-message" : ""}" data-message-id="${messageId}">
        <div class="message-bubble-wrap ${activeMessageMenuId === String(messageId) ? "show-message-menu" : ""} ${activeReactionPickerId === String(messageId) ? "show-reaction-picker" : ""}">
          <div class="message-bubble">${content}</div>

          <div class="message-action-bar" aria-label="Message actions">
            <button class="message-action-btn" type="button" data-react-message="${messageId}" title="React">
              <i class="fa-regular fa-face-smile"></i>
            </button>
            <button class="message-action-btn" type="button" data-reply-message="${messageId}" title="Reply">
              <i class="fa-solid fa-reply"></i>
            </button>
            <button class="message-action-btn" type="button" data-open-message-menu="${messageId}" title="More options">
              <i class="fa-solid fa-ellipsis-vertical"></i>
            </button>
          </div>

          <div class="message-reaction-picker">
            ${["❤️", "😂", "😮", "😢", "🔥", "👍"].map((emoji) => `<button type="button" data-set-reaction="${messageId}" data-reaction="${escapeHtml(emoji)}">${escapeHtml(emoji)}</button>`).join("")}
          </div>

          <div class="message-options-menu">
            <button type="button" data-pin-message="${messageId}">
              <i class="fa-solid fa-thumbtack"></i>
              <span>${pinned ? "Unpin message" : "Pin message"}</span>
            </button>
            <button type="button" data-forward-message="${messageId}">
              <i class="fa-solid fa-share"></i>
              <span>Forward</span>
            </button>
          </div>

          ${reaction ? `<span class="message-reaction">${escapeHtml(reaction)}</span>` : ""}
          <span class="message-time">${escapeHtml(time)}${isMine ? `<span class="message-status">${normalized.isRead ? "seen" : "sent"}</span>` : ""}</span>
        </div>
      </div>
    `;
  }

  function renderMessages() {
    if (!messagesArea) return;

    const messages = normalizeMessageList(activeMessages || []);
    activeMessages = messages;

    const pinnedIds = getPinnedMessageIds();
    const pinnedMessages = pinnedIds
      .map((id) => messages.find((message, index) => String(getMessageId(message, index)) === String(id)))
      .filter(Boolean);

    const pinnedHtml = pinnedMessages.length
      ? `
        <div class="pinned-message-strip">
          <i class="fa-solid fa-thumbtack"></i>
          <p><strong>Pinned:</strong> ${escapeHtml(getPlainMessagePreview(pinnedMessages[0], 110))}</p>
          <button type="button" data-jump-pinned="${escapeHtml(getMessageId(pinnedMessages[0]))}" title="Jump to pinned message">
            <i class="fa-solid fa-arrow-down"></i>
          </button>
        </div>
      `
      : "";

    if (!messages.length) {
      messagesArea.innerHTML = `${pinnedHtml}<p class="empty-list-state">No messages yet. Say hi.</p>`;
      renderReplyPreview();
      renderGroupSeenLine();
      renderSharedContent();
      return;
    }

    messagesArea.innerHTML = `${pinnedHtml}${messages.map((message, index) => createMessageHtml(message, index)).join("")}`;

    renderReplyPreview();
    renderGroupSeenLine();
    renderSharedContent();
    requestAnimationFrame(updateAllVoiceDurations);
  }

  function updateAllVoiceDurations() {
    document.querySelectorAll("audio[data-voice-audio]").forEach((audio) => {
      const id = audio.dataset.voiceAudio;
      const pill = document.querySelector(`[data-voice-duration="${CSS.escape(id)}"]`);
      const update = () => {
        const total = Number.isFinite(audio.duration) ? audio.duration : 0;
        const current = audio.currentTime || 0;
        pill.textContent = formatAudioDuration(audio.paused ? total : current);
        updateVoiceWaveProgress(id, total ? current / total : 0);
      };
      audio.onloadedmetadata = update;
      audio.ontimeupdate = update;
      audio.onended = () => {
        const btn = document.querySelector(`[data-toggle-voice-play="${CSS.escape(id)}"] i`);
        btn?.classList.remove("fa-pause");
        btn?.classList.add("fa-play");
        updateVoiceWaveProgress(id, 0);
        update();
      };
      update();
    });
  }

  function updateVoiceWaveProgress(id, percent) {
    const bars = document.querySelectorAll(`[data-voice-waveform="${CSS.escape(id)}"] span`);
    const activeCount = Math.round(bars.length * Math.max(0, Math.min(1, percent)));
    bars.forEach((bar, index) => {
      bar.style.opacity = index <= activeCount ? "1" : "0.45";
      bar.style.transform = index <= activeCount ? "scaleY(1.08)" : "scaleY(0.82)";
    });
  }

  function formatAudioDuration(seconds = 0) {
    const value = Math.max(0, Math.floor(Number(seconds) || 0));
    const mins = Math.floor(value / 60);
    const secs = value % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function toggleVoicePlayback(id) {
    const audio = document.querySelector(`audio[data-voice-audio="${CSS.escape(id)}"]`);
    const icon = document.querySelector(`[data-toggle-voice-play="${CSS.escape(id)}"] i`);
    if (!audio) return;

    document.querySelectorAll("audio[data-voice-audio]").forEach((item) => {
      if (item !== audio) {
        item.pause();
        const otherIcon = document.querySelector(`[data-toggle-voice-play="${CSS.escape(item.dataset.voiceAudio)}"] i`);
        otherIcon?.classList.remove("fa-pause");
        otherIcon?.classList.add("fa-play");
      }
    });

    if (audio.paused) {
      audio.play().then(() => {
        icon?.classList.remove("fa-play");
        icon?.classList.add("fa-pause");
      }).catch(() => showToast("Unable to play voice message"));
    } else {
      audio.pause();
      icon?.classList.remove("fa-pause");
      icon?.classList.add("fa-play");
    }
  }

  function renderGroupSeenLine() {
    if (!groupSeenLine) return;

    if (activeType !== "group" || !activeGroup || !(activeMessages || []).length) {
      groupSeenLine.hidden = true;
      return;
    }

    const currentKey = getMemberKey(getCurrentLocalUser());
    const members = (activeGroup.members || [])
      .filter((member) => {
        const key = getMemberKey(member);
        return key !== currentKey && key !== "me";
      })
      .slice(0, 2)
      .map((member) => getUserName(member));

    if (!members.length) {
      groupSeenLine.hidden = true;
      return;
    }

    const extra = Math.max((activeGroup.members || []).length - members.length - 1, 0);
    groupSeenLine.textContent = `Seen by ${members.join(", ")}${extra ? `. +${extra}` : ""}`;
    groupSeenLine.hidden = false;
  }

  function renderInfoPanel() {
    const panel = getEl("messagesRightPanel");
    const user = getActiveUser();
    if (!panel || !user) return;

    if (activeType === "group" && activeGroup) {
      activeGroup = normalizeBackendGroup(activeGroup);
      updateGroup(activeGroup);
      renderGroupInfoPanel(panel);
      renderSharedContent();
      return;
    }

    const avatar = getUserAvatar(user);
    const name = getUserName(user);
    const handle = getUserHandle(user);
    const muted = hasArrayValue(STORAGE.muted, `user:${userKey(user)}`) || hasArrayValue(STORAGE.muted, `conversation:${activeId}`);
    const restricted = isUserRestricted(user);
    const blocked = isUserBlocked(user);

    panel.innerHTML = `
      <section class="info-profile">
        <img src="${escapeHtml(avatar)}" alt="Profile" onerror="this.src='../images/profile.jpg'" />
        <h2>${escapeHtml(name)}</h2>
        <p>${escapeHtml(handle)}</p>
        <button class="primary-btn" type="button" data-info-action="view-profile">
          <i class="fa-regular fa-user"></i>
          <span>View Profile</span>
        </button>
      </section>

      <section class="info-section">
        <h3>Chat Controls</h3>
        <button class="info-action-btn" type="button" data-info-action="mute"><i class="fa-regular fa-bell-slash"></i><span>${muted ? "Unmute messages" : "Mute messages"}</span></button>
        <button class="info-action-btn" type="button" data-info-action="restrict"><i class="fa-solid fa-user-lock"></i><span>${restricted ? "Unrestrict user" : "Restrict user"}</span></button>
        <button class="info-action-btn danger-action" type="button" data-info-action="block"><i class="fa-solid fa-ban"></i><span>${blocked ? "Unblock user" : "Block user"}</span></button>
        <button class="info-action-btn danger-action" type="button" data-info-action="delete"><i class="fa-solid fa-trash"></i><span>Delete chat</span></button>
      </section>
      ${createSharedSectionHtml()}
    `;

    renderSharedContent();
  }

  function createSharedSectionHtml() {
    return `
      <section class="info-section">
        <div class="shared-section-header"><h3>Shared</h3></div>
        <div class="shared-tabs">
          <button class="shared-tab ${sharedTab === "media" ? "active-shared-tab" : ""}" type="button" data-shared-tab="media">Media</button>
          <button class="shared-tab ${sharedTab === "posts" ? "active-shared-tab" : ""}" type="button" data-shared-tab="posts">Posts</button>
          <button class="shared-tab ${sharedTab === "links" ? "active-shared-tab" : ""}" type="button" data-shared-tab="links">Links</button>
        </div>
        <div class="shared-content" id="sharedContent"></div>
      </section>
    `;
  }

  function isCurrentUserGroupAdmin() {
    if (activeType !== "group" || !activeGroup) return false;

    const current = getCurrentLocalUser();
    const currentKey = getMemberKey(current);
    const admins = Array.isArray(activeGroup.admins) ? activeGroup.admins.map(String) : [];

    return Boolean(activeGroup.isAdmin || admins.includes(currentKey) || admins.includes("me") || activeGroup.ownerId === currentKey || activeGroup.ownerId === "me");
  }

  function renderGroupInfoPanel(panel) {
    const group = normalizeBackendGroup(activeGroup);
    const isAdmin = isCurrentUserGroupAdmin();
    const members = group.members || [];
    const avatar = group.profileImage || group.avatar || "";
    const initials = getInitials(group.name || "Group");

    panel.innerHTML = `
      <section class="group-info-profile">
        <div class="group-info-avatar">
          ${avatar ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(group.name)}" onerror="this.outerHTML='<span>${escapeHtml(initials)}</span>'" />` : `<span>${escapeHtml(initials)}</span>`}
        </div>
        <h2>${escapeHtml(group.name || "Group")}</h2>
        <p>${members.length} members</p>
      </section>

      <section class="info-section group-controls-section">
        <h3>Group Controls</h3>
        ${isAdmin ? `
          <button class="info-action-btn" type="button" data-group-action="open-settings">
            <i class="fa-solid fa-gear"></i>
            <span>Change group settings</span>
          </button>
        ` : ""}
        <button class="info-action-btn" type="button" data-group-action="add-people" ${!isAdmin && group.settings?.onlyAdminsCanAddPeople ? "disabled" : ""}>
          <i class="fa-solid fa-user-plus"></i>
          <span>Add people</span>
        </button>
        <button class="info-action-btn danger-action" type="button" data-group-action="leave-group">
          <i class="fa-solid fa-right-from-bracket"></i>
          <span>Leave group</span>
        </button>
      </section>

      <section class="info-section group-members-section">
        <div class="group-members-header">
          <h3>Members</h3>
          <button class="small-pill-btn" type="button" data-group-action="add-people" ${!isAdmin && group.settings?.onlyAdminsCanAddPeople ? "disabled" : ""}>Add people</button>
        </div>
        <div class="group-members-list">
          ${members.map((member) => createGroupMemberHtml(member, isAdmin)).join("")}
        </div>
      </section>
      ${createSharedSectionHtml()}
    `;
  }

  function createGroupMemberHtml(member, isAdmin) {
    const currentKey = getMemberKey(getCurrentLocalUser());
    const memberKey = getMemberKey(member);
    const key = escapeHtml(memberKey);
    const name = getUserName(member);
    const handle = getUserHandle(member);
    const isMemberAdmin = activeGroup?.admins?.map(String).includes(String(memberKey)) || member.role === "admin";
    const avatar = getUserAvatar(member);
    const canModerate = isAdmin && memberKey !== currentKey && memberKey !== "me";

    return `
      <article class="group-member-row" data-member-key="${key}">
        ${avatar ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(name)}" onerror="this.outerHTML='<div class=&quot;group-member-avatar&quot;>${escapeHtml(getInitials(name))}</div>'" />` : `<div class="group-member-avatar">${escapeHtml(getInitials(name))}</div>`}
        <div class="group-member-copy">
          <strong>${escapeHtml(name)}</strong>
          <span>${escapeHtml(handle)}</span>
          ${isMemberAdmin ? `<span class="member-role-pill">Admin</span>` : ""}
        </div>
        <button class="group-member-menu-btn" type="button" data-open-member-menu="${key}" title="Member options">
          <i class="fa-solid fa-ellipsis-vertical"></i>
        </button>
        <div class="group-member-menu">
          <button type="button" data-member-action="view-profile" data-member-key="${key}"><i class="fa-regular fa-user"></i><span>View profile</span></button>
          <button type="button" data-member-action="block" data-member-key="${key}"><i class="fa-solid fa-ban"></i><span>Block user</span></button>
          ${canModerate ? `
            ${isMemberAdmin ? "" : `<button type="button" data-member-action="make-admin" data-member-key="${key}"><i class="fa-solid fa-crown"></i><span>Make admin</span></button>`}
            <button class="danger-option" type="button" data-member-action="kick" data-member-key="${key}"><i class="fa-solid fa-user-xmark"></i><span>Kick from group</span></button>
          ` : ""}
        </div>
      </article>
    `;
  }

  function getSharedItems() {
    const media = [];
    const links = [];

    normalizeMessageList(activeMessages || []).forEach((message) => {
      const parsed = parseMessageText(getMessageText(message));
      const inner = getMessageInner(parsed);

      if (["gif", "image", "video"].includes(inner?.type)) {
        media.push({ type: inner.type, value: inner.value });
      }

      if (inner?.type === "text") {
        links.push(...(inner.value.match(/https?:\/\/[^\s]+/g) || []));
      }
    });

    return { media, links };
  }

  function renderSharedContent() {
    const sharedTarget = getEl("sharedContent");
    if (!sharedTarget) return;

    const { media, links } = getSharedItems();

    if (sharedTab === "media") {
      if (!media.length) {
        sharedTarget.innerHTML = `<p class="empty-list-state">No shared media.</p>`;
        return;
      }

      sharedTarget.innerHTML = `
        <div class="shared-media-grid">
          ${media.slice(-18).reverse().map((item) => item.type === "video"
            ? `<video src="${escapeHtml(item.value)}" muted playsinline preload="metadata" data-open-media-lightbox="${escapeHtml(item.value)}" data-media-type="video"></video>`
            : `<img src="${escapeHtml(item.value)}" alt="Shared media" loading="lazy" decoding="async" data-open-media-lightbox="${escapeHtml(item.value)}" data-media-type="image" />`
          ).join("")}
        </div>
      `;
      return;
    }

    if (sharedTab === "links") {
      if (!links.length) {
        sharedTarget.innerHTML = `<p class="empty-list-state">No shared links.</p>`;
        return;
      }

      sharedTarget.innerHTML = links.slice(-20).reverse().map((link) => `
        <article class="shared-link-card"><a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link)}</a></article>
      `).join("");
      return;
    }

    sharedTarget.innerHTML = `<p class="empty-list-state">Shared posts will appear here after post sharing is connected.</p>`;
  }

  function renderSharedBrowser() {
    if (!sharedBrowserContent) return;

    sharedBrowserTabs.forEach((button) => {
      button.classList.toggle("active-shared-browser-tab", button.dataset.sharedBrowserTab === sharedTab);
    });

    const { media, links } = getSharedItems();

    if (sharedTab === "media") {
      sharedBrowserContent.innerHTML = media.length
        ? `<div class="shared-browser-media-grid">${media.slice().reverse().map((item) => `
          <article class="shared-browser-media-item">
            ${item.type === "video"
              ? `<video src="${escapeHtml(item.value)}" controls playsinline preload="metadata"></video>`
              : `<img src="${escapeHtml(item.value)}" alt="Shared media" loading="lazy" decoding="async" data-open-media-lightbox="${escapeHtml(item.value)}" data-media-type="image" />`}
          </article>
        `).join("")}</div>`
        : `<p class="empty-list-state">No shared media yet.</p>`;
      return;
    }

    if (sharedTab === "links") {
      sharedBrowserContent.innerHTML = links.length
        ? `<div class="shared-browser-list">${links.slice().reverse().map((link) => `<article class="shared-browser-link"><a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link)}</a></article>`).join("")}</div>`
        : `<p class="empty-list-state">No shared links yet.</p>`;
      return;
    }

    sharedBrowserContent.innerHTML = `<div class="shared-browser-list"><article class="shared-browser-post">Shared posts will appear here after post sharing is connected.</article></div>`;
  }

  function updateSharedTabDots() {
    document.querySelectorAll(".shared-tab.has-shared-items").forEach((button) => button.classList.remove("has-shared-items"));
  }

  function openMediaLightbox(src, type = "image") {
    const modal = getEl("mediaLightboxModal");
    const content = getEl("mediaLightboxContent");
    const download = getEl("mediaLightboxDownload");

    if (!modal || !content) return;

    content.innerHTML = type === "video"
      ? `<video src="${escapeHtml(src)}" controls autoplay playsinline></video>`
      : `<img src="${escapeHtml(src)}" alt="Media preview" />`;

    if (download) {
      download.href = src;
      download.download = type === "video" ? `realm-video-${Date.now()}.mp4` : `realm-image-${Date.now()}.png`;
    }

    modal.classList.add("show-modal");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeMediaLightbox() {
    const modal = getEl("mediaLightboxModal");
    const content = getEl("mediaLightboxContent");
    modal?.classList.remove("show-modal");
    modal?.setAttribute("aria-hidden", "true");
    if (content) content.innerHTML = "";
  }

  function openGroupSettingsModal() {
    if (activeType !== "group" || !activeGroup || !isCurrentUserGroupAdmin()) return;

    const modal = getEl("groupSettingsModal");
    const nameInput = getEl("editGroupNameInput");
    const photoPreview = getEl("editGroupPhotoPreview");

    editGroupPhotoDataUrl = activeGroup.profileImage || "";
    if (nameInput) nameInput.value = activeGroup.name || "";
    if (photoPreview) photoPreview.src = editGroupPhotoDataUrl || GROUP_PHOTO_FALLBACK;

    modal?.classList.add("show-modal");
    modal?.setAttribute("aria-hidden", "false");
  }

  function closeGroupSettingsModal() {
    const modal = getEl("groupSettingsModal");
    modal?.classList.remove("show-modal");
    modal?.setAttribute("aria-hidden", "true");
  }

  async function saveGroupSettings() {
    if (activeType !== "group" || !activeGroup || !isCurrentUserGroupAdmin()) return;

    const nextName = cleanText(getEl("editGroupNameInput")?.value || "");
    if (!nextName) return showToast("Enter a group name");

    const previous = { ...activeGroup };
    activeGroup.name = nextName;
    activeGroup.profileImage = editGroupPhotoDataUrl || activeGroup.profileImage || "";
    activeGroup.updatedAt = Date.now();

    try {
      if (!String(activeGroup.id).startsWith("local-group-")) {
        await apiRequest(`/groups/${activeGroup.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: activeGroup.name,
            profileImage: activeGroup.profileImage
          })
        });
      }
    } catch {
      activeGroup = { ...previous, name: nextName, profileImage: editGroupPhotoDataUrl || previous.profileImage || "", updatedAt: Date.now() };
    }

    updateGroup(activeGroup);
    closeGroupSettingsModal();
    renderActiveHeader();
    renderInfoPanel();
    renderChatList();
    showToast("Group settings updated");
  }

  function openAddPeopleModal() {
    if (activeType !== "group" || !activeGroup) return;
    if (!isCurrentUserGroupAdmin() && activeGroup.settings?.onlyAdminsCanAddPeople) return showToast("Only admins can add people");

    addPeopleSelectedUsers = new Map();
    const modal = getEl("addPeopleModal");
    const input = getEl("addPeopleSearchInput");
    const list = getEl("addPeopleUserList");
    const selected = getEl("selectedAddPeopleUsers");

    if (input) input.value = "";
    if (selected) selected.innerHTML = "";
    if (list) list.innerHTML = `<p class="empty-list-state">Search users to add them.</p>`;

    modal?.classList.add("show-modal");
    modal?.setAttribute("aria-hidden", "false");
  }

  function closeAddPeopleModal() {
    const modal = getEl("addPeopleModal");
    modal?.classList.remove("show-modal");
    modal?.setAttribute("aria-hidden", "true");
  }

  function renderSelectedAddPeopleUsers() {
    const target = getEl("selectedAddPeopleUsers");
    if (!target) return;

    const users = [...addPeopleSelectedUsers.values()];
    target.innerHTML = users.map((user) => `
      <span class="selected-user-pill">
        ${escapeHtml(getUserHandle(user))}
        <button type="button" data-remove-add-person="${escapeHtml(user.id)}">×</button>
      </span>
    `).join("");
  }

  async function renderAddPeopleUsers(query) {
    const list = getEl("addPeopleUserList");
    if (!list) return;

    const cleanQuery = cleanText(query);
    if (!cleanQuery) {
      list.innerHTML = `<p class="empty-list-state">Search users to add them.</p>`;
      return;
    }

    list.innerHTML = `<p class="empty-list-state">Searching...</p>`;

    try {
      const existingKeys = new Set((activeGroup?.members || []).map(getMemberKey));
      const users = (await searchUsers(cleanQuery)).filter((user) => !existingKeys.has(getMemberKey(user)));

      if (!users.length) {
        list.innerHTML = `<p class="empty-list-state">No new users found.</p>`;
        return;
      }

      list.innerHTML = users.map((user) => {
        const id = String(user.id || user.userId || user.username);
        const selected = addPeopleSelectedUsers.has(id);

        return `
          <article class="new-chat-user">
            <img src="${escapeHtml(getUserAvatar(user))}" alt="${escapeHtml(getUserName(user))}" onerror="this.src='../images/profile.jpg'" />
            <div><strong>${escapeHtml(getUserName(user))}</strong><span>${escapeHtml(getUserHandle(user))}</span></div>
            <button class="start-chat-btn ${selected ? "secondary-start-btn" : ""}" type="button" data-toggle-add-person="${escapeHtml(id)}" data-add-person='${escapeHtml(JSON.stringify(user))}'>${selected ? "Remove" : "Add"}</button>
          </article>
        `;
      }).join("");
    } catch (error) {
      list.innerHTML = `<p class="empty-list-state">${escapeHtml(error.message || "Search failed")}</p>`;
    }
  }

  async function addPeopleToActiveGroup() {
    if (activeType !== "group" || !activeGroup) return;

    const users = [...addPeopleSelectedUsers.values()];
    if (!users.length) return showToast("Select people to add");

    const currentMembers = new Map((activeGroup.members || []).map((member) => [getMemberKey(member), member]));

    users.forEach((user) => {
      currentMembers.set(getMemberKey(user), {
        ...user,
        role: "member",
        joinedAt: Date.now()
      });
    });

    const previousGroup = { ...activeGroup, members: [...(activeGroup.members || [])] };
    activeGroup.members = [...currentMembers.values()];
    activeGroup.updatedAt = Date.now();

    try {
      if (!String(activeGroup.id).startsWith("local-group-")) {
        await apiRequest(`/groups/${activeGroup.id}/members`, {
          method: "POST",
          body: JSON.stringify({ memberIds: users.map((user) => user.id || user.userId) })
        });
      }
    } catch {
      activeGroup = { ...previousGroup, members: [...currentMembers.values()], updatedAt: Date.now() };
    }

    updateGroup(activeGroup);
    closeAddPeopleModal();
    renderActiveHeader();
    renderInfoPanel();
    renderChatList();
    showToast("People added");
  }

  function handleGroupAction(action) {
    if (activeType !== "group" || !activeGroup) return;

    const isAdmin = isCurrentUserGroupAdmin();

    if (action === "open-settings") {
      if (!isAdmin) return showToast("Only admins can change settings");
      openGroupSettingsModal();
      return;
    }

    if (action === "change-name" || action === "change-photo") {
      if (!isAdmin) return showToast("Only admins can change settings");
      openGroupSettingsModal();
      return;
    }

    if (action === "add-people") {
      openAddPeopleModal();
      return;
    }

    if (action === "leave-group") {
      leaveActiveGroup();
    }
  }

  async function leaveActiveGroup() {
    if (activeType !== "group" || !activeGroup) return;
    if (!confirm("Leave this group?")) return;

    const leavingId = activeGroup.id;
    const currentKey = getMemberKey(getCurrentLocalUser());

    activeGroup.members = (activeGroup.members || []).filter((member) => {
      const key = getMemberKey(member);
      return key !== currentKey && key !== "me";
    });
    activeGroup.admins = (activeGroup.admins || []).filter((key) => key !== currentKey && key !== "me");

    try {
      if (!String(leavingId).startsWith("local-group-")) {
        await apiRequest(`/groups/${leavingId}/leave`, { method: "POST" });
      }
    } catch {
      /* Keep frontend leave functional even if backend route is not ready. */
    }

    toggleArrayValue(STORAGE.hiddenConversations, `group:${leavingId}`);
    closeActiveChat();
    renderChatList();
    showToast("Left group");
  }

  async function handleMemberAction(action, memberKey) {
    if (activeType !== "group" || !activeGroup) return;

    const member = (activeGroup.members || []).find((item) => getMemberKey(item) === String(memberKey));
    if (!member) return;

    if (action === "view-profile") {
      const username = String(member.username || getUserHandle(member).replace("@", "") || "").trim();
      if (username && username !== "group") {
        window.location.href = `../View%20Profile/viewprofile.html?username=${encodeURIComponent(username)}`;
      } else {
        showToast("Profile route needs username");
      }
      return;
    }

    if (action === "block") {
      toggleArrayValue(STORAGE.blocked, getMemberKey(member));
      showToast("Block setting updated");
      renderInfoPanel();
      return;
    }

    if (!isCurrentUserGroupAdmin()) {
      showToast("Only admins can do that");
      return;
    }

    if (action === "make-admin") {
      const admins = new Set((activeGroup.admins || []).map(String));
      admins.add(getMemberKey(member));
      activeGroup.admins = [...admins];
      activeGroup.members = activeGroup.members.map((item) => getMemberKey(item) === getMemberKey(member) ? { ...item, role: "admin" } : item);

      try {
        if (!String(activeGroup.id).startsWith("local-group-")) {
          await apiRequest(`/groups/${activeGroup.id}/admins`, {
            method: "POST",
            body: JSON.stringify({ memberId: member.id || member.userId || memberKey })
          });
        }
      } catch {
        /* Local admin update still works. */
      }

      updateGroup(activeGroup);
      renderInfoPanel();
      showToast("Admin added");
      return;
    }

    if (action === "kick") {
      if (!confirm(`Kick ${getUserName(member)} from group?`)) return;
      activeGroup.members = activeGroup.members.filter((item) => getMemberKey(item) !== getMemberKey(member));
      activeGroup.admins = (activeGroup.admins || []).filter((key) => key !== getMemberKey(member));

      try {
        if (!String(activeGroup.id).startsWith("local-group-")) {
          await apiRequest(`/groups/${activeGroup.id}/members/${member.id || member.userId || memberKey}`, { method: "DELETE" });
        }
      } catch {
        /* Local kick still works. */
      }

      updateGroup(activeGroup);
      renderInfoPanel();
      renderActiveHeader();
      renderChatList();
      showToast("Member removed");
    }
  }

  async function createLocalGroup() {
    const groupName = cleanText(groupNameInput?.value || "");
    const selectedUsers = [...groupSelectedUsers.values()];

    if (!groupName) return showToast("Enter a group name");
    if (selectedUsers.length < 2) return showToast("Select at least 2 users");

    if (createGroupSubmitBtn) createGroupSubmitBtn.disabled = true;

    const creator = getCurrentLocalUser();
    const creatorKey = getMemberKey(creator);
    const clientGroupId = `local-group-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const membersMap = new Map();

    membersMap.set(creatorKey, { ...creator, role: "admin", joinedAt: Date.now() });
    selectedUsers.forEach((user) => membersMap.set(getMemberKey(user), { ...user, role: "member", joinedAt: Date.now() }));

    const fallbackGroup = normalizeBackendGroup({
      id: clientGroupId,
      clientGroupId,
      name: groupName,
      profileImage: groupPhotoDataUrl || "",
      ownerId: creatorKey,
      admins: [creatorKey],
      members: [...membersMap.values()],
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      settings: {
        onlyAdminsCanEdit: true,
        onlyAdminsCanAddPeople: true
      }
    });

    try {
      const data = await apiRequest("/groups", {
        method: "POST",
        body: JSON.stringify({
          name: groupName,
          profileImage: groupPhotoDataUrl || "",
          memberIds: selectedUsers.map((user) => user.id || user.userId),
          clientGroupId,
          forceNewGroup: true,
          duplicateAllowed: true
        })
      });

      const group = normalizeBackendGroup(data.group || fallbackGroup);
      updateGroup(group);
      closeGroupModal();
      showToast("Group created");
      renderChatList();
      await openGroup(group.id);
    } catch {
      updateGroup(fallbackGroup);
      closeGroupModal();
      showToast("Group created locally");
      renderChatList();
      await openGroup(fallbackGroup.id);
    } finally {
      if (createGroupSubmitBtn) createGroupSubmitBtn.disabled = false;
    }
  }

  async function openGroup(groupId) {
    activeType = "group";
    activeId = String(groupId);
    activeConversation = null;
    activeGroup = getGroupById(groupId);

    localStorage.setItem(STORAGE.activeItem, JSON.stringify({ type: activeType, id: activeId }));

    try {
      await loadGroupMessages(groupId);
    } catch (error) {
      if (!activeGroup) {
        showToast(error.message || "Unable to open group");
        return;
      }
      activeMessages = normalizeMessageList(activeGroup.messages || []);
    }

    document.body.classList.add("chat-open");
    emptyChatState?.classList.add("hide-empty");
    activeChatPanel?.classList.add("show-active-chat");

    renderActiveHeader();
    renderMessages();
    renderInfoPanel();
    renderChatList();
    scrollMessagesToBottom();
  }

  async function sendMessageText(text) {
    const user = getActiveUser();

    if (!user) return showToast("Select a chat first");
    if (activeType === "conversation" && isUserBlocked(user)) return showToast("Unblock this user to send messages");

    let finalText = text;
    if (replyTarget) finalText = encodeReplyEnvelope(text, replyTarget);
    if (sendMessageBtn) sendMessageBtn.disabled = true;

    try {
      if (activeType === "conversation") {
        const message = await sendBackendMessage(activeId, finalText);
        activeMessages = [...activeMessages, normalizeMessage(message || { text: finalText, isMine: true, createdAt: Date.now() })];
        searchMessageCache.set(String(activeId), activeMessages);
        await refreshAll(false);
      } else if (activeType === "group" && activeGroup) {
        const localMessage = normalizeMessage({
          id: `local-${Date.now()}`,
          text: finalText,
          isMine: true,
          sender: "me",
          senderName: getCurrentLocalUser().name,
          createdAt: Date.now(),
          isRead: true
        });

        if (!String(activeId).startsWith("local-group-")) {
          try {
            const data = await apiRequest(`/groups/${activeId}/messages`, {
              method: "POST",
              body: JSON.stringify({ message: finalText, type: "text" })
            });
            const message = data.chatMessage || data.groupMessage || data.message || localMessage;
            activeMessages = [...activeMessages, normalizeMessage(message)];
          } catch {
            activeMessages = [...activeMessages, localMessage];
          }
        } else {
          activeMessages = [...activeMessages, localMessage];
        }

        activeGroup.messages = activeMessages;
        activeGroup.lastMessage = activeMessages[activeMessages.length - 1];
        activeGroup.updatedAt = Date.now();
        updateGroup(activeGroup);
        searchMessageCache.set(`group:${activeId}`, activeMessages);
      }

      if (messageInput) messageInput.value = "";
      clearReplyTarget();
      renderMessages();
      renderChatList();
      renderInfoPanel();
      updateInputHeight();
      scrollMessagesToBottom();
    } catch (error) {
      showToast(error.message || "Unable to send message");
    } finally {
      if (sendMessageBtn) sendMessageBtn.disabled = false;
    }
  }

  function showRecordingBar(show) {
    const inputBar = getEl("messageInputBar");
    const recordingBar = getEl("voiceRecordingBar");
    if (inputBar) inputBar.hidden = show;
    if (recordingBar) recordingBar.hidden = !show;
  }

  function updateVoiceRecordTimer() {
    const timer = getEl("voiceRecordTimer");
    if (!timer || !voiceStartTime) return;
    timer.textContent = formatAudioDuration((Date.now() - voiceStartTime) / 1000);
  }

  function drawVoiceRecordCanvas() {
    const canvas = getEl("voiceRecordCanvas");
    if (!canvas || !voiceAnalyser) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));

    const ctx = canvas.getContext("2d");
    const data = new Uint8Array(voiceAnalyser.frequencyBinCount);
    voiceAnalyser.getByteTimeDomainData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = Math.max(2, 2 * dpr);
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();

    const slice = canvas.width / data.length;
    data.forEach((value, index) => {
      const x = index * slice;
      const y = (value / 255) * canvas.height;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.stroke();
    voiceAnimationFrame = requestAnimationFrame(drawVoiceRecordCanvas);
  }

  function cleanupVoiceRecording() {
    clearInterval(voiceTimerInterval);
    voiceTimerInterval = null;

    if (voiceAnimationFrame) cancelAnimationFrame(voiceAnimationFrame);
    voiceAnimationFrame = null;

    if (voiceAudioContext) {
      voiceAudioContext.close().catch(() => {});
      voiceAudioContext = null;
    }

    voiceAnalyser = null;

    if (voiceStream) {
      voiceStream.getTracks().forEach((track) => track.stop());
      voiceStream = null;
    }

    voiceRecordBtn?.classList.remove("is-recording");
    showRecordingBar(false);
  }

  async function startVoiceRecording() {
    try {
      voiceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceChunks = [];
      voiceRecordCancelled = false;
      mediaRecorder = new MediaRecorder(voiceStream);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data?.size) voiceChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const chunks = [...voiceChunks];
        cleanupVoiceRecording();

        if (voiceRecordCancelled) return;

        const audioBlob = new Blob(chunks, { type: "audio/webm" });
        if (audioBlob.size < 600) return showToast("Voice message was too short");
        if (audioBlob.size > 25 * 1024 * 1024) return showToast("Voice message must be under 25MB");

        const file = new File([audioBlob], `voice-${Date.now()}.webm`, { type: "audio/webm" });
        const dataUrl = await fileToDataUrl(file);
        await sendSpecialMessage("AUDIO", dataUrl);
      };

      voiceAudioContext = new AudioContext();
      const source = voiceAudioContext.createMediaStreamSource(voiceStream);
      voiceAnalyser = voiceAudioContext.createAnalyser();
      voiceAnalyser.fftSize = 256;
      source.connect(voiceAnalyser);

      mediaRecorder.start();
      voiceStartTime = Date.now();
      voiceTimerInterval = setInterval(updateVoiceRecordTimer, 250);
      updateVoiceRecordTimer();
      showRecordingBar(true);
      voiceRecordBtn?.classList.add("is-recording");
      drawVoiceRecordCanvas();
    } catch {
      cleanupVoiceRecording();
      showToast("Microphone permission denied");
    }
  }

  function stopVoiceRecording(shouldSend = true) {
    if (!mediaRecorder || mediaRecorder.state !== "recording") return;
    voiceRecordCancelled = !shouldSend;
    mediaRecorder.stop();
  }

  async function toggleVoiceRecording() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      stopVoiceRecording(true);
      return;
    }

    await startVoiceRecording();
  }

  function openGroupModal() {
    groupModal?.classList.add("show-modal");
    groupModal?.setAttribute("aria-hidden", "false");

    groupSelectedUsers = new Map();
    groupPhotoDataUrl = "";

    if (groupNameInput) groupNameInput.value = "";
    if (groupUserSearchInput) groupUserSearchInput.value = "";
    if (selectedGroupUsers) selectedGroupUsers.innerHTML = "";
    if (getEl("groupPhotoPreview")) getEl("groupPhotoPreview").src = GROUP_PHOTO_FALLBACK;
    if (groupUserList) groupUserList.innerHTML = `<p class="empty-list-state">Search users to add them.</p>`;
  }

  function closeModalByType(modalType) {
    if (modalType === "new-chat") closeNewChatModal();
    if (modalType === "group") closeGroupModal();
    if (modalType === "shared-browser") closeSharedBrowser();
    if (modalType === "forward-message") closeForwardModal();
    if (modalType === "media-lightbox") closeMediaLightbox();
    if (modalType === "group-settings") closeGroupSettingsModal();
    if (modalType === "add-people") closeAddPeopleModal();
  }

  async function refreshAll(shouldRender = true) {
    try {
      await Promise.allSettled([
        loadCurrentLoggedInUser(),
        loadConversations(),
        loadRequests(),
        loadGroups()
      ]);

      let activeMessagesChanged = false;

      if (activeType === "conversation" && activeId) {
        const selected = conversations.find((conversation) => String(conversation.id) === String(activeId));
        if (selected) activeConversation = selected;

        try {
          const previous = JSON.stringify(activeMessages.map((message) => getMessageId(message)));
          await loadConversationMessages(activeId);
          const next = JSON.stringify(activeMessages.map((message) => getMessageId(message)));
          activeMessagesChanged = previous !== next;
        } catch {
          /* Keep current visible messages. */
        }
      }

      if (activeType === "group" && activeId) {
        activeGroup = getGroupById(activeId) || activeGroup;
        try {
          const previous = JSON.stringify(activeMessages.map((message) => getMessageId(message)));
          await loadGroupMessages(activeId);
          const next = JSON.stringify(activeMessages.map((message) => getMessageId(message)));
          activeMessagesChanged = previous !== next;
        } catch {
          /* Keep current visible group messages. */
        }
      }

      updateTabNotifications();

      if (shouldRender) {
        renderChatList();
        renderInfoPanel();
        renderActiveHeader();
        if (activeType && activeId) renderMessages();
      } else if (activeMessagesChanged) {
        renderMessages();
        renderInfoPanel();
        scrollMessagesToBottom();
      }
    } catch (error) {
      showToast(error.message || "Unable to refresh messages");
    }
  }

  function startRefreshLoop() {
    clearInterval(refreshTimer);
    refreshTimer = setInterval(() => {
      refreshAll(false);
    }, 5000);
  }

  function setupUpgradeEvents() {
    getEl("activeChatProfileTrigger")?.addEventListener("click", viewActiveProfile);
    activeChatAvatar?.addEventListener("click", viewActiveProfile);
    activeChatName?.addEventListener("click", viewActiveProfile);
    activeChatStatus?.addEventListener("click", viewActiveProfile);

    getEl("cancelVoiceRecordBtn")?.addEventListener("click", () => stopVoiceRecording(false));
    getEl("sendVoiceRecordBtn")?.addEventListener("click", () => stopVoiceRecording(true));

    getEl("groupPhotoInput")?.addEventListener("change", async () => {
      const file = getEl("groupPhotoInput")?.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) return showToast("Choose an image");
      if (file.size > 25 * 1024 * 1024) return showToast("Choose an image under 25MB");
      groupPhotoDataUrl = await fileToDataUrl(file);
      if (getEl("groupPhotoPreview")) getEl("groupPhotoPreview").src = groupPhotoDataUrl;
    });

    getEl("editGroupPhotoInput")?.addEventListener("change", async () => {
      const file = getEl("editGroupPhotoInput")?.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) return showToast("Choose an image");
      if (file.size > 25 * 1024 * 1024) return showToast("Choose an image under 25MB");
      editGroupPhotoDataUrl = await fileToDataUrl(file);
      if (getEl("editGroupPhotoPreview")) getEl("editGroupPhotoPreview").src = editGroupPhotoDataUrl;
    });

    getEl("saveGroupSettingsBtn")?.addEventListener("click", saveGroupSettings);

    getEl("addPeopleSearchInput")?.addEventListener("input", () => {
      clearTimeout(addPeopleSearchTimer);
      addPeopleSearchTimer = setTimeout(() => renderAddPeopleUsers(getEl("addPeopleSearchInput")?.value || ""), 300);
    });

    getEl("addPeopleSubmitBtn")?.addEventListener("click", addPeopleToActiveGroup);

    document.addEventListener("click", async (event) => {
      const media = event.target.closest("[data-open-media-lightbox]");
      if (media) {
        event.stopPropagation();
        openMediaLightbox(media.dataset.openMediaLightbox, media.dataset.mediaType || "image");
        return;
      }

      const closeModalButton = event.target.closest("[data-close-modal]");
      if (closeModalButton) {
        closeModalByType(closeModalButton.dataset.closeModal);
        return;
      }

      const voiceButton = event.target.closest("[data-toggle-voice-play]");
      if (voiceButton) {
        event.stopPropagation();
        toggleVoicePlayback(voiceButton.dataset.toggleVoicePlay);
        return;
      }

      const toggleAddPerson = event.target.closest("[data-toggle-add-person]");
      if (toggleAddPerson) {
        const user = JSON.parse(toggleAddPerson.dataset.addPerson || "{}");
        const id = String(toggleAddPerson.dataset.toggleAddPerson || user.id || user.username);
        if (addPeopleSelectedUsers.has(id)) addPeopleSelectedUsers.delete(id);
        else addPeopleSelectedUsers.set(id, user);
        renderSelectedAddPeopleUsers();
        renderAddPeopleUsers(getEl("addPeopleSearchInput")?.value || "");
        return;
      }

      const removeAddPerson = event.target.closest("[data-remove-add-person]");
      if (removeAddPerson) {
        addPeopleSelectedUsers.delete(String(removeAddPerson.dataset.removeAddPerson));
        renderSelectedAddPeopleUsers();
        renderAddPeopleUsers(getEl("addPeopleSearchInput")?.value || "");
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      closeMediaLightbox();
      closeGroupSettingsModal();
      closeAddPeopleModal();
      if (mediaRecorder && mediaRecorder.state === "recording") stopVoiceRecording(false);
    });
  }



  /* ================================
     REALM FINAL BACKEND + UI PATCH
     Delete for me/everyone, real group settings, invites,
     pinned bar, real seen names, upload fixes, voice recording fixes.
  ================================ */

  let realmSelectedDeleteMessageId = "";
  let realmSelectedPinnedIndex = 0;
  let realmConfirmResolve = null;
  let realmCreateGroupPhotoFile = null;
  let realmEditGroupPhotoFile = null;

  function realmToAbsoluteUrl(url = "") {
    const value = String(url || "").trim();
    if (!value) return "";
    if (/^(https?:|data:|blob:)/i.test(value)) return value;
    return `http://${BACKEND_HOST}:5000${value.startsWith("/") ? value : `/${value}`}`;
  }

  function realmMessageRoute(messageId, suffix = "") {
    if (activeType === "group") return `/groups/${activeId}/messages/${messageId}${suffix}`;
    return `/conversations/${activeId}/messages/${messageId}${suffix}`;
  }

  function realmMessageForwardRoute(messageId) {
    return activeType === "group" ? `/group-messages/${messageId}/forward` : `/messages/${messageId}/forward`;
  }

  const realmOriginalApiRequest = apiRequest;
  apiRequest = async function patchedApiRequest(path, options = {}) {
    const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

    const response = await fetch(`${MESSAGES_API_BASE_URL}${path}`, {
      method: options.method || "GET",
      headers: isFormData
        ? { ...(options.headers || {}) }
        : {
            "Content-Type": "application/json",
            ...(options.headers || {})
          },
      credentials: "include",
      body: options.body || undefined
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  };

  const realmOriginalNormalizeBackendGroup = normalizeBackendGroup;
  normalizeBackendGroup = function patchedNormalizeBackendGroup(group) {
    const normalized = realmOriginalNormalizeBackendGroup(group);
    if (!normalized) return normalized;

    const allowMembersAddPeople = Boolean(group.allowMembersAddPeople ?? group.allow_members_add_people ?? group.settings?.allowMembersAddPeople ?? false);
    const allowMembersInviteLink = Boolean(group.allowMembersInviteLink ?? group.allow_members_invite_link ?? group.settings?.allowMembersInviteLink ?? false);
    const onlyAdminsEdit = Boolean(group.onlyAdminsEdit ?? group.only_admins_edit ?? group.settings?.onlyAdminsCanEdit ?? true);

    normalized.profileImage = realmToAbsoluteUrl(normalized.profileImage || group.profileImage || group.profile_image || "");
    normalized.onlyAdminsEdit = onlyAdminsEdit;
    normalized.allowMembersAddPeople = allowMembersAddPeople;
    normalized.allowMembersInviteLink = allowMembersInviteLink;
    normalized.inviteCode = group.inviteCode || group.invite_code || "";
    normalized.settings = {
      ...(normalized.settings || {}),
      onlyAdminsCanEdit: onlyAdminsEdit,
      onlyAdminsCanAddPeople: !allowMembersAddPeople,
      allowMembersAddPeople,
      allowMembersInviteLink
    };

    normalized.members = (normalized.members || []).map((member) => ({
      ...member,
      profileImage: realmToAbsoluteUrl(member.profileImage || member.profile_image || "")
    }));

    if (normalized.lastMessage) normalized.lastMessage = normalizeMessage(normalized.lastMessage);
    normalized.messages = normalizeMessageList(normalized.messages || []);

    return normalized;
  };

  const realmOriginalParseMessageText = parseMessageText;
  parseMessageText = function patchedParseMessageText(text = "") {
    const value = String(text || "");
    if (value.startsWith("DELETED::") || value === "This message was deleted") {
      return { type: "deleted", value: "This message was deleted" };
    }
    return realmOriginalParseMessageText(value);
  };

  const realmOriginalNormalizeMessage = normalizeMessage;
  normalizeMessage = function patchedNormalizeMessage(message, index = 0) {
    const rawType = String(message?.type || message?.messageType || message?.message_type || "").toLowerCase();
    const mediaUrl = realmToAbsoluteUrl(message?.mediaUrl || message?.media_url || "");
    const deleted = Boolean(message?.isDeletedForEveryone || message?.is_deleted_for_everyone || rawType === "deleted");

    let fixed = { ...(message || {}) };

    if (deleted) {
      fixed.text = "DELETED::";
      fixed.type = "deleted";
    } else if (mediaUrl && ["image", "video", "audio"].includes(rawType)) {
      fixed.text = `${rawType.toUpperCase()}::${mediaUrl}`;
      fixed.type = rawType;
      fixed.mediaUrl = mediaUrl;
    } else if (rawType === "gif") {
      const value = mediaUrl || getMessageText(message);
      fixed.text = String(value || "").startsWith("GIF::") ? value : `GIF::${value}`;
      fixed.type = "gif";
    } else if (rawType === "sticker") {
      const value = getMessageText(message);
      fixed.text = String(value || "").startsWith("STICKER::") ? value : `STICKER::${value}`;
      fixed.type = "sticker";
    }

    const normalized = realmOriginalNormalizeMessage(fixed, index);
    normalized.type = fixed.type || rawType || normalized.type || "text";
    normalized.mediaUrl = mediaUrl || normalized.mediaUrl || "";
    normalized.isPinned = Boolean(message?.isPinned || message?.is_pinned || normalized.isPinned);
    normalized.isDeletedForEveryone = deleted;
    normalized.deletedAt = message?.deletedAt || message?.deleted_at || null;
    normalized.deletedBy = message?.deletedBy || message?.deleted_by || null;
    normalized.reactions = Array.isArray(message?.reactions) ? message.reactions : (normalized.reactions || []);
    normalized.myReaction = message?.myReaction || message?.my_reaction || normalized.myReaction || "";
    normalized.seenBy = Array.isArray(message?.seenBy) ? message.seenBy : (message?.seen_by || normalized.seenBy || []);

    if (message?.replyTo) {
      normalized.replyTo = message.replyTo;
    }

    return normalized;
  };

  getMessageReaction = function patchedGetMessageReaction(message) {
    if (!message) return "";
    if (message.myReaction) return message.myReaction;
    if (message.reaction) return message.reaction;
    if (Array.isArray(message.reactions) && message.reactions.length) {
      return message.reactions[0]?.emoji || "";
    }
    return getReactionMap()[reactionKey(getMessageId(message))] || "";
  };

  getPinnedMessageIds = function patchedGetPinnedMessageIds() {
    const localMap = getPinnedMap();
    const localList = Array.isArray(localMap[pinnedKey()]) ? localMap[pinnedKey()].map(String) : [];
    const backendList = normalizeMessageList(activeMessages || [])
      .filter((message, index) => Boolean(message.isPinned || message.is_pinned))
      .map((message, index) => String(getMessageId(message, index)));

    return [...new Set([...backendList, ...localList])];
  };

  isMessagePinned = function patchedIsMessagePinned(messageId) {
    return getPinnedMessageIds().includes(String(messageId));
  };

  function realmCreateDeletedHtml() {
    return `<span class="deleted-message-placeholder"><i class="fa-regular fa-circle-xmark"></i> This message was deleted</span>`;
  }

  createMessageContentHtml = function patchedCreateMessageContentHtml(parsed, messageId = "") {
    if (!parsed) return "";
    if (parsed.type === "deleted") return realmCreateDeletedHtml();

    const inner = getMessageInner(parsed);
    let content = "";

    if (!inner) return "";

    if (inner.type === "deleted") {
      content = realmCreateDeletedHtml();
    } else if (inner.type === "gif") {
      content = `<img class="message-gif" src="${escapeHtml(inner.value)}" alt="GIF" loading="lazy" data-open-media-lightbox="${escapeHtml(inner.value)}" data-media-type="image" />`;
    } else if (inner.type === "sticker") {
      content = `<div class="message-sticker">${escapeHtml(inner.value)}</div>`;
    } else if (inner.type === "image") {
      content = `<img class="message-image" src="${escapeHtml(inner.value)}" alt="Sent image" loading="lazy" data-open-media-lightbox="${escapeHtml(inner.value)}" data-media-type="image" />`;
    } else if (inner.type === "video") {
      content = `<video class="message-video" src="${escapeHtml(inner.value)}" controls playsinline data-open-media-lightbox="${escapeHtml(inner.value)}" data-media-type="video"></video>`;
    } else if (inner.type === "audio") {
      content = typeof createVoicePlayerHtml === "function"
  ? createVoicePlayerHtml(inner.value, messageId || `voice-${Date.now()}`)
  : `<audio controls src="${escapeHtml(inner.value || "")}"></audio>`;
    } else {
      content = linkifyText(inner.value || "");
    }

    if (parsed.type === "reply" && parsed.reply) {
      return `
        <div class="message-reply-quote">
          <strong>Replying to ${escapeHtml(parsed.reply.senderName || "message")}</strong>
          <span>${escapeHtml(parsed.reply.preview || "Message")}</span>
        </div>
        ${content}
      `;
    }

    return content;
  };

  createMessageHtml = function patchedCreateMessageHtml(message, index = 0) {
    const normalized = normalizeMessage(message, index);
    const isMine = Boolean(normalized.isMine);
    const side = isMine ? "mine" : "them";
    const parsed = parseMessageText(normalized.text || "");
    const messageIdRaw = getMessageId(normalized, index);
    const messageId = escapeHtml(messageIdRaw);
    const time = formatMessageTime(normalized.createdAt || normalized.created_at || normalized.time);
    const content = createMessageContentHtml(parsed, messageIdRaw);
    const reaction = getMessageReaction(normalized);
    const pinned = isMessagePinned(messageIdRaw);
    const deleted = Boolean(normalized.isDeletedForEveryone || parsed.type === "deleted");

    return `
      <div class="message-row ${side} ${pinned ? "has-pinned-message" : ""} ${deleted ? "is-deleted-message" : ""}" data-message-id="${messageId}">
        <div class="message-bubble-wrap ${activeMessageMenuId === String(messageIdRaw) ? "show-message-menu" : ""} ${activeReactionPickerId === String(messageIdRaw) ? "show-reaction-picker" : ""}">
          <div class="message-bubble">${content}</div>

          <div class="message-action-bar" aria-label="Message actions">
            ${deleted ? "" : `
              <button class="message-action-btn" type="button" data-react-message="${messageId}" title="React"><i class="fa-regular fa-face-smile"></i></button>
              <button class="message-action-btn" type="button" data-reply-message="${messageId}" title="Reply"><i class="fa-solid fa-reply"></i></button>
            `}
            <button class="message-action-btn" type="button" data-open-message-menu="${messageId}" title="More options"><i class="fa-solid fa-ellipsis-vertical"></i></button>
          </div>

          <div class="message-reaction-picker">
            ${["❤️", "😂", "😮", "😢", "🔥", "👍"].map((emoji) => `<button type="button" data-set-reaction="${messageId}" data-reaction="${escapeHtml(emoji)}">${escapeHtml(emoji)}</button>`).join("")}
          </div>

          <div class="message-options-menu">
            ${deleted ? "" : `
              <button type="button" data-pin-message="${messageId}"><i class="fa-solid fa-thumbtack"></i><span>${pinned ? "Unpin message" : "Pin message"}</span></button>
              <button type="button" data-forward-message="${messageId}"><i class="fa-solid fa-share"></i><span>Forward</span></button>
            `}
            <button class="danger-option" type="button" data-delete-message="${messageId}"><i class="fa-solid fa-trash"></i><span>Delete</span></button>
          </div>

          ${reaction && !deleted ? `<span class="message-reaction">${escapeHtml(reaction)}</span>` : ""}
          <span class="message-time">${escapeHtml(time)}${isMine ? `<span class="message-status">${normalized.isRead ? "seen" : "sent"}</span>` : ""}</span>
        </div>
      </div>
    `;
  };

  function realmPinnedMessages() {
    const messages = normalizeMessageList(activeMessages || []);
    const ids = getPinnedMessageIds();
    return ids.map((id) => messages.find((message, index) => String(getMessageId(message, index)) === String(id))).filter(Boolean);
  }

  function realmPinnedPreview(message) {
    const parsed = parseMessageText(getMessageText(message));
    const inner = getMessageInner(parsed);
    if (inner?.type === "image") return { label: "Pinned", text: "Photo", thumb: inner.value, type: "image" };
    if (inner?.type === "video") return { label: "Pinned", text: "Video", thumb: inner.value, type: "video" };
    if (inner?.type === "gif") return { label: "Pinned", text: "GIF", thumb: inner.value, type: "image" };
    if (inner?.type === "audio") return { label: "Pinned", text: "Voice message", thumb: "", type: "audio" };
    if (inner?.type === "deleted" || parsed.type === "deleted") return { label: "Pinned", text: "This message was deleted", thumb: "", type: "deleted" };
    return { label: "Pinned", text: getPlainMessagePreview(message, 110), thumb: "", type: "text" };
  }

  function renderPinnedBar() {
    const bar = getEl("pinnedMessageBar");
    if (!bar) return;

    const pinned = realmPinnedMessages();
    if (!pinned.length) {
      bar.hidden = true;
      return;
    }

    if (realmSelectedPinnedIndex >= pinned.length) realmSelectedPinnedIndex = 0;
    if (realmSelectedPinnedIndex < 0) realmSelectedPinnedIndex = pinned.length - 1;

    const selected = pinned[realmSelectedPinnedIndex];
    const preview = realmPinnedPreview(selected);
    const thumb = getEl("pinnedPreviewThumb");

    if (getEl("pinnedMessageLabel")) getEl("pinnedMessageLabel").textContent = preview.label;
    if (getEl("pinnedMessageText")) getEl("pinnedMessageText").textContent = preview.text;
    if (getEl("pinnedMessageCount")) getEl("pinnedMessageCount").textContent = `${realmSelectedPinnedIndex + 1}/${pinned.length}`;

    if (thumb) {
      if (preview.thumb) {
        thumb.hidden = false;
        thumb.innerHTML = preview.type === "video"
          ? `<video src="${escapeHtml(preview.thumb)}" muted playsinline></video>`
          : `<img src="${escapeHtml(preview.thumb)}" alt="Pinned preview" />`;
      } else {
        thumb.hidden = true;
        thumb.innerHTML = "";
      }
    }

    bar.dataset.selectedPinnedMessage = getMessageId(selected);
    bar.hidden = false;
  }

  renderMessages = function patchedRenderMessages() {
    if (!messagesArea) return;

    const messages = normalizeMessageList(activeMessages || []);
    activeMessages = messages;

    if (!messages.length) {
      messagesArea.innerHTML = `<p class="empty-list-state">No messages yet. Say hi.</p>`;
      renderPinnedBar();
      renderReplyPreview();
      renderGroupSeenLine();
      renderSharedContent();
      return;
    }

    messagesArea.innerHTML = messages.map((message, index) => createMessageHtml(message, index)).join("");
    renderPinnedBar();
    renderReplyPreview();
    renderGroupSeenLine();
    renderSharedContent();
    requestAnimationFrame(updateAllVoiceDurations);
  };

  function realmGoToMessage(messageId) {
    const row = document.querySelector(`[data-message-id="${CSS.escape(String(messageId))}"]`);
    if (!row) return showToast("Pinned message is not loaded yet");
    row.scrollIntoView({ behavior: "smooth", block: "center" });
    row.classList.add("message-highlight");
    setTimeout(() => row.classList.remove("message-highlight"), 1300);
  }

  function openPinnedOptionsModal() {
    const pinned = realmPinnedMessages();
    const message = pinned[realmSelectedPinnedIndex];
    if (!message) return;

    const preview = realmPinnedPreview(message);
    const modal = getEl("pinnedOptionsModal");
    if (getEl("pinnedOptionsTitle")) getEl("pinnedOptionsTitle").textContent = preview.label;
    if (getEl("pinnedOptionsText")) getEl("pinnedOptionsText").textContent = preview.text;
    modal?.classList.add("show-modal");
    modal?.setAttribute("aria-hidden", "false");
  }

  function closePinnedOptionsModal() {
    const modal = getEl("pinnedOptionsModal");
    modal?.classList.remove("show-modal");
    modal?.setAttribute("aria-hidden", "true");
  }

  function openDeleteMessageModal(messageId) {
    const message = getMessageById(messageId);
    if (!message) return showToast("Message not found");

    realmSelectedDeleteMessageId = String(messageId);
    const modal = getEl("deleteMessageModal");
    const deleteEveryone = getEl("deleteMessageForEveryoneBtn");
    const isMine = isMessageMine(message);
    const isDeleted = Boolean(message.isDeletedForEveryone || parseMessageText(getMessageText(message)).type === "deleted");

    if (deleteEveryone) {
      deleteEveryone.hidden = !isMine || isDeleted;
      deleteEveryone.disabled = !isMine || isDeleted;
    }

    if (getEl("deleteMessageInfo")) {
      getEl("deleteMessageInfo").textContent = isMine && !isDeleted
        ? "Delete only for you, or delete for everyone."
        : "You can delete this message only for yourself.";
    }

    activeMessageMenuId = "";
    renderMessages();
    modal?.classList.add("show-modal");
    modal?.setAttribute("aria-hidden", "false");
  }

  function closeDeleteMessageModal() {
    const modal = getEl("deleteMessageModal");
    modal?.classList.remove("show-modal");
    modal?.setAttribute("aria-hidden", "true");
  }

  async function deleteSelectedMessage(scope = "me") {
    if (!realmSelectedDeleteMessageId) return;

    const messageId = realmSelectedDeleteMessageId;
    const message = getMessageById(messageId);
    if (!message) return closeDeleteMessageModal();

    try {
      if (!String(messageId).startsWith("local-")) {
        const data = await apiRequest(`${realmMessageRoute(messageId, "/delete")}`, {
          method: "POST",
          body: JSON.stringify({ scope })
        });

        if (scope === "everyone") {
          const replacement = normalizeMessage(data.message || { ...message, text: "DELETED::", type: "deleted", isDeletedForEveryone: true });
          activeMessages = activeMessages.map((item) => String(getMessageId(item)) === String(messageId) ? replacement : item);
        } else {
          activeMessages = activeMessages.filter((item) => String(getMessageId(item)) !== String(messageId));
        }
      } else if (scope === "everyone" && isMessageMine(message)) {
        activeMessages = activeMessages.map((item) => String(getMessageId(item)) === String(messageId) ? { ...item, text: "DELETED::", type: "deleted", isDeletedForEveryone: true } : item);
      } else {
        activeMessages = activeMessages.filter((item) => String(getMessageId(item)) !== String(messageId));
      }

      if (activeType === "group" && activeGroup) {
        activeGroup.messages = activeMessages;
        updateGroup(activeGroup);
      }

      closeDeleteMessageModal();
      renderMessages();
      renderChatList();
      renderInfoPanel();
      showToast(scope === "everyone" ? "Message deleted for everyone" : "Message deleted for you");
    } catch (error) {
      showToast(error.message || "Unable to delete message");
    }
  }

  async function realmConfirm({ label = "CONFIRM", title = "Are you sure?", text = "Please confirm this action.", acceptText = "Confirm", danger = true } = {}) {
    const modal = getEl("realmConfirmModal");
    if (!modal) return window.confirm(text || title);

    if (getEl("realmConfirmLabel")) getEl("realmConfirmLabel").textContent = label;
    if (getEl("realmConfirmTitle")) getEl("realmConfirmTitle").textContent = title;
    if (getEl("realmConfirmText")) getEl("realmConfirmText").textContent = text;
    if (getEl("realmConfirmAcceptBtn")) {
      getEl("realmConfirmAcceptBtn").querySelector("span").textContent = acceptText;
      getEl("realmConfirmAcceptBtn").classList.toggle("danger-action", Boolean(danger));
    }

    modal.classList.add("show-modal");
    modal.setAttribute("aria-hidden", "false");

    return new Promise((resolve) => {
      realmConfirmResolve = resolve;
    });
  }

  function closeRealmConfirm(result = false) {
    const modal = getEl("realmConfirmModal");
    modal?.classList.remove("show-modal");
    modal?.setAttribute("aria-hidden", "true");
    if (realmConfirmResolve) realmConfirmResolve(result);
    realmConfirmResolve = null;
  }

  async function togglePinMessage(messageId) {
    const currentlyPinned = isMessagePinned(messageId);
    const nextPinned = !currentlyPinned;

    try {
      if (!String(messageId).startsWith("local-")) {
        await apiRequest(realmMessageRoute(messageId, "/pin"), {
          method: "PATCH",
          body: JSON.stringify({ pinned: nextPinned })
        });
      }

      activeMessages = activeMessages.map((message, index) => {
        return String(getMessageId(message, index)) === String(messageId)
          ? { ...message, isPinned: nextPinned, is_pinned: nextPinned }
          : message;
      });

      const map = getPinnedMap();
      const key = pinnedKey();
      const list = Array.isArray(map[key]) ? map[key].map(String) : [];
      map[key] = nextPinned ? [String(messageId), ...list.filter((id) => id !== String(messageId))] : list.filter((id) => id !== String(messageId));
      savePinnedMap(map);

      if (activeType === "group" && activeGroup) {
        activeGroup.messages = activeMessages;
        updateGroup(activeGroup);
      }

      activeMessageMenuId = "";
      renderMessages();
      showToast(nextPinned ? "Message pinned" : "Message unpinned");
    } catch (error) {
      showToast(error.message || "Unable to pin message");
    }
  }

  async function setMessageReaction(messageId, reaction) {
    const message = getMessageById(messageId);
    if (!message) return;

    try {
      if (!String(messageId).startsWith("local-")) {
        const data = await apiRequest(`${realmMessageRoute(messageId, "/reactions")}`, {
          method: "POST",
          body: JSON.stringify({ emoji: reaction })
        });

        activeMessages = activeMessages.map((item) => String(getMessageId(item)) === String(messageId)
          ? { ...item, myReaction: data.myReaction || reaction, reactions: data.reactions || item.reactions || [] }
          : item
        );
      } else {
        const map = getReactionMap();
        map[reactionKey(messageId)] = reaction;
        saveReactionMap(map);
      }

      if (activeType === "group" && activeGroup) {
        activeGroup.messages = activeMessages;
        updateGroup(activeGroup);
      }

      activeReactionPickerId = "";
      renderMessages();
    } catch (error) {
      showToast(error.message || "Unable to react");
    }
  }

  async function forwardMessageToTarget(type, id) {
    if (!forwardingMessage) return;

    try {
      const sourceId = getMessageId(forwardingMessage);

      if (!String(sourceId).startsWith("local-")) {
        await apiRequest(realmMessageForwardRoute(sourceId), {
          method: "POST",
          body: JSON.stringify({ targetType: type, targetId: id })
        });
      } else {
        const text = forwardingMessage.text || "";
        if (type === "conversation") await sendBackendMessage(id, text);
        if (type === "group") {
          const group = getGroupById(id);
          if (!group) throw new Error("Group not found");
          group.messages = [...(group.messages || []), { ...forwardingMessage, id: `local-${Date.now()}`, forwarded: true, isMine: true, createdAt: Date.now() }];
          group.updatedAt = Date.now();
          updateGroup(group);
        }
      }

      closeForwardModal();
      showToast("Message forwarded");
      await refreshAll(true);
    } catch (error) {
      showToast(error.message || "Unable to forward message");
    }
  }

  async function sendMessagePayload({ text = "", type = "text", file = null, mediaUrl = "" } = {}) {
    const user = getActiveUser();
    if (!user) return showToast("Select a chat first");
    if (activeType === "conversation" && isUserBlocked(user)) return showToast("Unblock this user to send messages");

    if (sendMessageBtn) sendMessageBtn.disabled = true;

    try {
      const route = activeType === "group" ? `/groups/${activeId}/messages` : `/conversations/${activeId}/messages`;
      const replyId = replyTarget ? getMessageId(replyTarget) : "";
      let data;

      if (file) {
        const form = new FormData();
        form.append("media", file);
        form.append("type", type);
        form.append("message", text || "");
        if (replyId) form.append("replyToMessageId", replyId);
        data = await apiRequest(route, { method: "POST", body: form });
      } else {
        data = await apiRequest(route, {
          method: "POST",
          body: JSON.stringify({ message: text || "", type, mediaUrl, replyToMessageId: replyId || undefined })
        });
      }

      const sent = normalizeMessage(data.chatMessage || data.groupMessage || data.message || { text, type, isMine: true, createdAt: Date.now() });
      activeMessages = [...normalizeMessageList(activeMessages || []), sent];

      if (activeType === "group" && activeGroup) {
        activeGroup.messages = activeMessages;
        activeGroup.lastMessage = sent;
        activeGroup.updatedAt = Date.now();
        updateGroup(activeGroup);
      }

      if (messageInput) messageInput.value = "";
      clearReplyTarget();
      renderMessages();
      renderChatList();
      renderInfoPanel();
      updateInputHeight();
      scrollMessagesToBottom();
    } catch (error) {
      showToast(error.message || "Unable to send message");
    } finally {
      if (sendMessageBtn) sendMessageBtn.disabled = false;
    }
  }

  sendMessageText = async function patchedSendMessageText(text) {
    let finalText = text;
    if (replyTarget) finalText = encodeReplyEnvelope(text, replyTarget);
    await sendMessagePayload({ text: finalText, type: "text" });
  };

  sendSpecialMessage = async function patchedSendSpecialMessage(prefix, value) {
    const type = String(prefix || "text").toLowerCase();
    await sendMessagePayload({ text: value, type, mediaUrl: ["gif", "image", "video", "audio"].includes(type) ? value : "" });
    hideMediaPicker();
  };

  sendUploadedMediaFile = async function patchedSendUploadedMediaFile(file) {
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if (!isImage && !isVideo) return showToast("Choose an image or video file");
    if (file.size > 25 * 1024 * 1024) return showToast("Choose a file under 25MB");
    await sendMessagePayload({ file, type: isVideo ? "video" : "image" });
  };

  async function sendVoiceFile(file) {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) return showToast("Voice message must be under 25MB");
    await sendMessagePayload({ file, type: "audio" });
  }

  startVoiceRecording = async function patchedStartVoiceRecording() {
    try {
      voiceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceChunks = [];
      voiceRecordCancelled = false;
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
      mediaRecorder = new MediaRecorder(voiceStream, { mimeType });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data?.size) voiceChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const chunks = [...voiceChunks];
        cleanupVoiceRecording();
        if (voiceRecordCancelled) return;
        const audioBlob = new Blob(chunks, { type: "audio/webm" });
        if (audioBlob.size < 600) return showToast("Voice message was too short");
        const file = new File([audioBlob], `voice-${Date.now()}.webm`, { type: "audio/webm" });
        await sendVoiceFile(file);
      };

      voiceAudioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = voiceAudioContext.createMediaStreamSource(voiceStream);
      voiceAnalyser = voiceAudioContext.createAnalyser();
      voiceAnalyser.fftSize = 256;
      source.connect(voiceAnalyser);

      mediaRecorder.start();
      voiceStartTime = Date.now();
      voiceTimerInterval = setInterval(updateVoiceRecordTimer, 250);
      updateVoiceRecordTimer();
      showRecordingBar(true);
      voiceRecordBtn?.classList.add("is-recording");
      drawVoiceRecordCanvas();
    } catch {
      cleanupVoiceRecording();
      showToast("Microphone permission denied");
    }
  };

  stopVoiceRecording = function patchedStopVoiceRecording(shouldSend = true) {
    if (!mediaRecorder || mediaRecorder.state !== "recording") return;
    voiceRecordCancelled = !shouldSend;
    mediaRecorder.stop();
  };

  toggleVoiceRecording = async function patchedToggleVoiceRecording() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      stopVoiceRecording(true);
      return;
    }
    await startVoiceRecording();
  };

  function getChatPeopleForPicker(excludeCurrentMembers = false) {
    const existing = new Set(excludeCurrentMembers && activeGroup ? (activeGroup.members || []).map(getMemberKey) : []);
    return conversations
      .map((conversation) => conversation.otherUser)
      .filter(Boolean)
      .filter((user) => !existing.has(getMemberKey(user)));
  }

  function createSelectableUserCard(user, selected, actionName, actionLabel = "Add") {
    const id = String(user.id || user.userId || user.username);
    return `
      <article class="new-chat-user">
        <img src="${escapeHtml(getUserAvatar(user))}" alt="${escapeHtml(getUserName(user))}" onerror="this.src='../images/profile.jpg'" />
        <div><strong>${escapeHtml(getUserName(user))}</strong><span>${escapeHtml(getUserHandle(user))}</span></div>
        <button class="start-chat-btn ${selected ? "secondary-start-btn" : ""}" type="button" data-${actionName}="${escapeHtml(id)}" data-user-payload='${escapeHtml(JSON.stringify(user))}'>${selected ? "Remove" : actionLabel}</button>
      </article>
    `;
  }

  renderGroupUsers = async function patchedRenderGroupUsers(query) {
    if (!groupUserList) return;
    const cleanQuery = cleanText(query);
    groupUserList.innerHTML = `<p class="empty-list-state">Loading users...</p>`;

    try {
      const users = cleanQuery ? await searchUsers(cleanQuery) : getChatPeopleForPicker(false);
      if (!users.length) {
        groupUserList.innerHTML = `<p class="empty-list-state">${cleanQuery ? "No users found." : "No chats yet. Search users above."}</p>`;
        return;
      }

      groupUserList.innerHTML = users.map((user) => {
        const id = String(user.id || user.userId || user.username);
        return createSelectableUserCard(user, groupSelectedUsers.has(id), "toggle-group-user", "Add");
      }).join("");
    } catch (error) {
      groupUserList.innerHTML = `<p class="empty-list-state">${escapeHtml(error.message || "Unable to load users")}</p>`;
    }
  };

  openGroupModal = function patchedOpenGroupModal() {
    groupModal?.classList.add("show-modal");
    groupModal?.setAttribute("aria-hidden", "false");
    groupSelectedUsers = new Map();
    groupPhotoDataUrl = "";
    realmCreateGroupPhotoFile = null;
    if (groupNameInput) groupNameInput.value = "";
    if (groupUserSearchInput) groupUserSearchInput.value = "";
    if (selectedGroupUsers) selectedGroupUsers.innerHTML = "";
    if (getEl("groupPhotoPreview")) getEl("groupPhotoPreview").src = GROUP_PHOTO_FALLBACK;
    renderGroupUsers("");
  };

  createLocalGroup = async function patchedCreateGroup() {
    const groupName = cleanText(groupNameInput?.value || "");
    const selectedUsers = [...groupSelectedUsers.values()];
    if (!groupName) return showToast("Enter a group name");
    if (selectedUsers.length < 2) return showToast("Select at least 2 users");
    if (createGroupSubmitBtn) createGroupSubmitBtn.disabled = true;

    try {
      const form = new FormData();
      form.append("name", groupName);
      form.append("memberIds", selectedUsers.map((user) => user.id || user.userId).filter(Boolean).join(","));
      form.append("forceNewGroup", "true");
      if (realmCreateGroupPhotoFile) form.append("profileImage", realmCreateGroupPhotoFile);
      else if (groupPhotoDataUrl) form.append("profileImage", groupPhotoDataUrl);

      const data = await apiRequest("/groups", { method: "POST", body: form });
      const group = normalizeBackendGroup(data.group);
      updateGroup(group);
      closeGroupModal();
      showToast("Group created");
      renderChatList();
      await openGroup(group.id);
    } catch (error) {
      showToast(error.message || "Unable to create group");
    } finally {
      if (createGroupSubmitBtn) createGroupSubmitBtn.disabled = false;
    }
  };

  openGroupSettingsModal = async function patchedOpenGroupSettingsModal() {
    if (activeType !== "group" || !activeGroup || !isCurrentUserGroupAdmin()) return;
    const modal = getEl("groupSettingsModal");
    realmEditGroupPhotoFile = null;
    editGroupPhotoDataUrl = activeGroup.profileImage || "";
    if (getEl("editGroupNameInput")) getEl("editGroupNameInput").value = activeGroup.name || "";
    if (getEl("editGroupPhotoPreview")) getEl("editGroupPhotoPreview").src = activeGroup.profileImage || GROUP_PHOTO_FALLBACK;
    if (getEl("allowMembersAddPeopleInput")) getEl("allowMembersAddPeopleInput").checked = Boolean(activeGroup.settings?.allowMembersAddPeople || activeGroup.allowMembersAddPeople);
    if (getEl("allowMembersInviteLinkInput")) getEl("allowMembersInviteLinkInput").checked = Boolean(activeGroup.settings?.allowMembersInviteLink || activeGroup.allowMembersInviteLink);
    if (getEl("onlyAdminsEditGroupInput")) getEl("onlyAdminsEditGroupInput").checked = Boolean(activeGroup.settings?.onlyAdminsCanEdit ?? activeGroup.onlyAdminsEdit ?? true);
    if (getEl("groupInviteLinkText")) getEl("groupInviteLinkText").textContent = activeGroup.inviteCode ? `${window.location.origin}${window.location.pathname}?groupInvite=${activeGroup.inviteCode}` : "Generate an invite link when you need it.";
    modal?.classList.add("show-modal");
    modal?.setAttribute("aria-hidden", "false");
  };

  saveGroupSettings = async function patchedSaveGroupSettings() {
    if (activeType !== "group" || !activeGroup || !isCurrentUserGroupAdmin()) return;
    const nextName = cleanText(getEl("editGroupNameInput")?.value || "");
    if (!nextName) return showToast("Enter a group name");

    try {
      const form = new FormData();
      form.append("name", nextName);
      form.append("onlyAdminsEdit", getEl("onlyAdminsEditGroupInput")?.checked ? "1" : "0");
      form.append("allowMembersAddPeople", getEl("allowMembersAddPeopleInput")?.checked ? "1" : "0");
      form.append("allowMembersInviteLink", getEl("allowMembersInviteLinkInput")?.checked ? "1" : "0");
      if (realmEditGroupPhotoFile) form.append("profileImage", realmEditGroupPhotoFile);
      else if (editGroupPhotoDataUrl) form.append("profileImage", editGroupPhotoDataUrl);

      const data = await apiRequest(`/groups/${activeGroup.id}/settings`, { method: "PATCH", body: form });
      activeGroup = normalizeBackendGroup(data.group);
      updateGroup(activeGroup);
      closeGroupSettingsModal();
      renderActiveHeader();
      renderInfoPanel();
      renderChatList();
      showToast("Group settings saved");
    } catch (error) {
      showToast(error.message || "Unable to save group settings");
    }
  };

  async function realmLoadInviteLink(reset = false) {
    if (activeType !== "group" || !activeGroup) return;
    try {
      const data = await apiRequest(`/groups/${activeGroup.id}/invite-link${reset ? "/reset" : ""}`, { method: reset ? "POST" : "GET" });
      const code = data.inviteCode || data.invite_code;
      const link = `${window.location.origin}${window.location.pathname}?groupInvite=${encodeURIComponent(code)}`;
      if (getEl("groupInviteLinkText")) getEl("groupInviteLinkText").textContent = link;
      if (data.group) {
        activeGroup = normalizeBackendGroup(data.group);
        updateGroup(activeGroup);
        renderInfoPanel();
      }
      return link;
    } catch (error) {
      showToast(error.message || "Unable to get invite link");
      return "";
    }
  }

  async function copyActiveGroupInviteLink() {
    const link = await realmLoadInviteLink(false);
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      showToast("Invite link copied");
    } catch {
      showToast(link);
    }
  }

  openAddPeopleModal = function patchedOpenAddPeopleModal() {
    if (activeType !== "group" || !activeGroup) return;
    if (!isCurrentUserGroupAdmin() && activeGroup.settings?.onlyAdminsCanAddPeople) return showToast("Only admins can add people");
    addPeopleSelectedUsers = new Map();
    if (getEl("addPeopleSearchInput")) getEl("addPeopleSearchInput").value = "";
    if (getEl("selectedAddPeopleUsers")) getEl("selectedAddPeopleUsers").innerHTML = "";
    getEl("addPeopleModal")?.classList.add("show-modal");
    getEl("addPeopleModal")?.setAttribute("aria-hidden", "false");
    renderAddPeopleUsers("");
  };

  renderAddPeopleUsers = async function patchedRenderAddPeopleUsers(query) {
    const list = getEl("addPeopleUserList");
    if (!list) return;
    const cleanQuery = cleanText(query);
    try {
      const existingKeys = new Set((activeGroup?.members || []).map(getMemberKey));
      const users = (cleanQuery ? await searchUsers(cleanQuery) : getChatPeopleForPicker(true)).filter((user) => !existingKeys.has(getMemberKey(user)));
      if (!users.length) {
        list.innerHTML = `<p class="empty-list-state">${cleanQuery ? "No new users found." : "No chats available. Search users above."}</p>`;
        return;
      }
      list.innerHTML = users.map((user) => {
        const id = String(user.id || user.userId || user.username);
        return createSelectableUserCard(user, addPeopleSelectedUsers.has(id), "toggle-add-person", "Add").replace("data-user-payload", "data-add-person");
      }).join("");
    } catch (error) {
      list.innerHTML = `<p class="empty-list-state">${escapeHtml(error.message || "Search failed")}</p>`;
    }
  };

  addPeopleToActiveGroup = async function patchedAddPeopleToActiveGroup() {
    if (activeType !== "group" || !activeGroup) return;
    const users = [...addPeopleSelectedUsers.values()];
    if (!users.length) return showToast("Select people to add");

    try {
      const data = await apiRequest(`/groups/${activeGroup.id}/members`, {
        method: "POST",
        body: JSON.stringify({ memberIds: users.map((user) => user.id || user.userId).filter(Boolean) })
      });
      activeGroup = normalizeBackendGroup(data.group || activeGroup);
      updateGroup(activeGroup);
      closeAddPeopleModal();
      renderActiveHeader();
      renderInfoPanel();
      renderChatList();
      showToast("People added");
    } catch (error) {
      showToast(error.message || "Unable to add people");
    }
  };

  renderGroupInfoPanel = function patchedRenderGroupInfoPanel(panel) {
    const group = normalizeBackendGroup(activeGroup);
    activeGroup = group;
    const isAdmin = isCurrentUserGroupAdmin();
    const members = group.members || [];
    const avatar = group.profileImage || "";
    const initials = getInitials(group.name || "Group");
    const canInvite = isAdmin || Boolean(group.settings?.allowMembersInviteLink || group.allowMembersInviteLink);

    panel.innerHTML = `
      <section class="group-info-profile">
        <div class="group-info-avatar">${avatar ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(group.name)}" onerror="this.outerHTML='<span>${escapeHtml(initials)}</span>'" />` : `<span>${escapeHtml(initials)}</span>`}</div>
        <h2>${escapeHtml(group.name || "Group")}</h2>
        <p>${members.length} members</p>
      </section>

      <section class="info-section group-controls-section">
        <h3>Group Controls</h3>
        ${isAdmin ? `<button class="info-action-btn" type="button" data-group-action="open-settings"><i class="fa-solid fa-gear"></i><span>Change group settings</span></button>` : ""}
        <button class="info-action-btn" type="button" data-group-action="add-people" ${!isAdmin && group.settings?.onlyAdminsCanAddPeople ? "disabled" : ""}><i class="fa-solid fa-user-plus"></i><span>Add people</span></button>
        ${canInvite ? `<button class="info-action-btn" type="button" data-group-action="copy-invite"><i class="fa-solid fa-link"></i><span>Copy invite link</span></button>` : ""}
        <button class="info-action-btn danger-action" type="button" data-group-action="leave-group"><i class="fa-solid fa-right-from-bracket"></i><span>Leave group</span></button>
      </section>

      <section class="info-section group-members-section">
        <div class="group-members-header"><h3>Members</h3></div>
        <div class="group-members-list">${members.map((member) => createGroupMemberHtml(member, isAdmin)).join("")}</div>
      </section>
      ${createSharedSectionHtml()}
    `;
  };

  handleGroupAction = function patchedHandleGroupAction(action) {
    if (activeType !== "group" || !activeGroup) return;
    if (action === "open-settings") return openGroupSettingsModal();
    if (action === "add-people") return openAddPeopleModal();
    if (action === "copy-invite") return copyActiveGroupInviteLink();
    if (action === "leave-group") return leaveActiveGroup();
  };

  leaveActiveGroup = async function patchedLeaveActiveGroup() {
    if (activeType !== "group" || !activeGroup) return;
    const ok = await realmConfirm({ label: "LEAVE GROUP", title: "Leave this group?", text: "You will stop receiving messages from this group.", acceptText: "Leave group" });
    if (!ok) return;

    try {
      await apiRequest(`/groups/${activeGroup.id}/leave`, { method: "POST" });
      toggleArrayValue(STORAGE.hiddenConversations, `group:${activeGroup.id}`);
      closeActiveChat();
      await refreshAll(true);
      showToast("Left group");
    } catch (error) {
      showToast(error.message || "Unable to leave group");
    }
  };

  handleMemberAction = async function patchedHandleMemberAction(action, memberKey) {
    if (activeType !== "group" || !activeGroup) return;
    const member = (activeGroup.members || []).find((item) => getMemberKey(item) === String(memberKey));
    if (!member) return;

    if (action === "view-profile") {
      const username = String(member.username || getUserHandle(member).replace("@", "") || "").trim();
      if (username && username !== "group") window.location.href = `../View%20Profile/viewprofile.html?username=${encodeURIComponent(username)}`;
      else showToast("Profile route needs username");
      return;
    }

    if (action === "block") {
      toggleArrayValue(STORAGE.blocked, getMemberKey(member));
      showToast("Block setting updated");
      renderInfoPanel();
      return;
    }

    if (!isCurrentUserGroupAdmin()) return showToast("Only admins can do that");

    const targetUserId = member.id || member.userId || memberKey;

    if (action === "make-admin") {
      try {
        const data = await apiRequest(`/groups/${activeGroup.id}/members/${targetUserId}/admin`, {
          method: "PATCH",
          body: JSON.stringify({ admin: true })
        });
        activeGroup = normalizeBackendGroup(data.group || activeGroup);
        updateGroup(activeGroup);
        renderInfoPanel();
        showToast("Admin added");
      } catch (error) {
        showToast(error.message || "Unable to make admin");
      }
      return;
    }

    if (action === "kick") {
      const ok = await realmConfirm({ label: "KICK MEMBER", title: `Kick ${getUserName(member)}?`, text: `${getUserName(member)} will be removed from this group.`, acceptText: "Kick member" });
      if (!ok) return;
      try {
        const data = await apiRequest(`/groups/${activeGroup.id}/members/${targetUserId}`, { method: "DELETE" });
        activeGroup = normalizeBackendGroup(data.group || activeGroup);
        updateGroup(activeGroup);
        renderInfoPanel();
        renderActiveHeader();
        renderChatList();
        showToast("Member removed");
      } catch (error) {
        showToast(error.message || "Unable to remove member");
      }
    }
  };

  renderGroupSeenLine = function patchedRenderGroupSeenLine() {
    if (!groupSeenLine) return;
    if (activeType !== "group" || !activeGroup || !(activeMessages || []).length) {
      groupSeenLine.hidden = true;
      return;
    }

    const messages = normalizeMessageList(activeMessages || []);
    const latestOwn = [...messages].reverse().find((message) => isMessageMine(message));
    if (!latestOwn) {
      groupSeenLine.hidden = true;
      return;
    }

    const seenBy = Array.isArray(latestOwn.seenBy) ? latestOwn.seenBy.filter(Boolean) : [];
    if (!seenBy.length) {
      groupSeenLine.textContent = "sent";
      groupSeenLine.hidden = false;
      return;
    }

    const names = seenBy.slice(0, 2).map((user) => getUserName(user));
    const extra = Math.max(seenBy.length - names.length, 0);
    groupSeenLine.textContent = `Seen by ${names.join(", ")}${extra ? `. +${extra}` : ""}`;
    groupSeenLine.hidden = false;
  };

  const realmOriginalUpdateInputHeight = updateInputHeight;
  updateInputHeight = function patchedUpdateInputHeight() {
    if (!messageInput) return;
    messageInput.style.height = "auto";
    const maxHeight = 120;
    const nextHeight = Math.min(messageInput.scrollHeight, maxHeight);
    messageInput.style.height = `${Math.max(nextHeight, 42)}px`;
    messageInput.classList.toggle("is-scrollable", messageInput.scrollHeight > maxHeight + 2);
  };

  const realmOriginalCloseModalByType = closeModalByType;
  closeModalByType = function patchedCloseModalByType(modalType) {
    if (modalType === "delete-message") return closeDeleteMessageModal();
    if (modalType === "pinned-options") return closePinnedOptionsModal();
    if (modalType === "realm-confirm") return closeRealmConfirm(false);
    if (modalType === "group-settings") return closeGroupSettingsModal();
    if (modalType === "add-people") return closeAddPeopleModal();
    if (modalType === "media-lightbox") return closeMediaLightbox();
    return realmOriginalCloseModalByType(modalType);
  };

  const realmOriginalSetupUpgradeEvents = setupUpgradeEvents;
  setupUpgradeEvents = function patchedSetupUpgradeEvents() {
    realmOriginalSetupUpgradeEvents();

    getEl("deleteMessageForMeBtn")?.addEventListener("click", () => deleteSelectedMessage("me"));
    getEl("deleteMessageForEveryoneBtn")?.addEventListener("click", () => deleteSelectedMessage("everyone"));
    getEl("realmConfirmCancelBtn")?.addEventListener("click", () => closeRealmConfirm(false));
    getEl("realmConfirmAcceptBtn")?.addEventListener("click", () => closeRealmConfirm(true));
    getEl("pinnedMessageButton")?.addEventListener("click", openPinnedOptionsModal);
    getEl("goToPinnedMessageBtn")?.addEventListener("click", () => {
      const pinned = realmPinnedMessages();
      const message = pinned[realmSelectedPinnedIndex];
      closePinnedOptionsModal();
      if (message) realmGoToMessage(getMessageId(message));
    });
    getEl("unpinSelectedMessageBtn")?.addEventListener("click", async () => {
      const pinned = realmPinnedMessages();
      const message = pinned[realmSelectedPinnedIndex];
      closePinnedOptionsModal();
      if (message) await togglePinMessage(getMessageId(message));
    });
    getEl("prevPinnedBtn")?.addEventListener("click", () => {
      realmSelectedPinnedIndex -= 1;
      renderPinnedBar();
    });
    getEl("nextPinnedBtn")?.addEventListener("click", () => {
      realmSelectedPinnedIndex += 1;
      renderPinnedBar();
    });
    getEl("generateInviteLinkBtn")?.addEventListener("click", () => realmLoadInviteLink(true));
    getEl("copyInviteLinkBtn")?.addEventListener("click", copyActiveGroupInviteLink);
    getEl("copyGroupInviteBtn")?.addEventListener("click", copyActiveGroupInviteLink);

    getEl("groupPhotoInput")?.addEventListener("change", async () => {
      const file = getEl("groupPhotoInput")?.files?.[0];
      realmCreateGroupPhotoFile = file || null;
    });

    getEl("editGroupPhotoInput")?.addEventListener("change", async () => {
      const file = getEl("editGroupPhotoInput")?.files?.[0];
      realmEditGroupPhotoFile = file || null;
    });

    document.addEventListener("click", async (event) => {
      const deleteBtn = event.target.closest("[data-delete-message]");
      const pinBtn = event.target.closest("[data-pin-message]");
      const memberAction = event.target.closest("[data-member-action]");
      const groupAction = event.target.closest("[data-group-action]");

      if (deleteBtn) {
        event.preventDefault();
        event.stopPropagation();
        openDeleteMessageModal(deleteBtn.dataset.deleteMessage);
        return;
      }

      if (pinBtn) {
        event.preventDefault();
        event.stopPropagation();
        await togglePinMessage(pinBtn.dataset.pinMessage);
        return;
      }

      if (memberAction) {
        event.preventDefault();
        event.stopPropagation();
        await handleMemberAction(memberAction.dataset.memberAction, memberAction.dataset.memberKey);
        return;
      }

      if (groupAction && ["open-settings", "add-people", "copy-invite", "leave-group"].includes(groupAction.dataset.groupAction)) {
        event.preventDefault();
        event.stopPropagation();
        handleGroupAction(groupAction.dataset.groupAction);
      }
    }, true);

    const params = new URLSearchParams(window.location.search);
    const inviteCode = params.get("groupInvite");
    if (inviteCode) {
      apiRequest(`/groups/join/${encodeURIComponent(inviteCode)}`, { method: "POST" })
        .then(async (data) => {
          if (data.group) {
            updateGroup(normalizeBackendGroup(data.group));
            await refreshAll(true);
            openGroup(data.group.id);
            showToast("Joined group");
          }
        })
        .catch((error) => showToast(error.message || "Unable to join group"));
    }
  };


  window.addEventListener("realmProfileUpdated", async () => {
    await loadCurrentLoggedInUser();
    renderChatList();
    renderInfoPanel();
    renderActiveHeader();
  });

  window.addEventListener("realmSettingsUpdated", async () => {
    await loadCurrentLoggedInUser();
    renderChatList();
    renderInfoPanel();
    renderActiveHeader();
  });

  window.addEventListener("realmNavbarProfileRefresh", async () => {
    await loadCurrentLoggedInUser();
    renderChatList();
    renderInfoPanel();
    renderActiveHeader();
  });

  window.addEventListener("realmProfilePictureUpdated", async () => {
    await loadCurrentLoggedInUser();
    renderChatList();
    renderInfoPanel();
    renderActiveHeader();
  });

  /* ================================
     INIT
  ================================ */

  async function initMessages() {
    setupEvents();
    setupUpgradeEvents();
    setupNavbarSearch();
    updateInputHeight();

    await refreshAll();

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE.activeItem) || "{}");

      if (saved?.type === "conversation" && saved?.id) {
        await openConversation(saved.id);
      }

      if (saved?.type === "group" && saved?.id) {
        openGroup(saved.id);
      }
    } catch {
      /* Ignore bad saved state */
    }

    startRefreshLoop();
  }

  initMessages();
});

/* ================================
   NEW REALM IMAGE EDITOR
   Images only:
   - Chat image upload
   - Create group photo
   - Edit group photo

   Videos are not intercepted and upload directly.
================================ */

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("realmImageEditorModal");
  const backdrop = document.getElementById("realmImageEditorBackdrop");
  const canvas = document.getElementById("realmImageEditorCanvas");
  const stage = document.getElementById("realmImageEditorStage");

  const title = document.getElementById("realmImageEditorTitle");
  const label = document.getElementById("realmImageEditorLabel");
  const hint = document.getElementById("realmImageEditorHint");

  const closeBtn = document.getElementById("realmImageEditorCloseBtn");
  const cancelBtn = document.getElementById("realmImageEditorCancelBtn");
  const applyBtn = document.getElementById("realmImageEditorApplyBtn");

  const zoomInput = document.getElementById("realmNewEditorZoomInput");
  const rotateLeftBtn = document.getElementById("realmRotateLeftBtn");
  const rotateRightBtn = document.getElementById("realmRotateRightBtn");

  const moveImageBtn = document.getElementById("realmMoveImageBtn");
  const moveTextBtn = document.getElementById("realmMoveTextBtn");

  const textInput = document.getElementById("realmImageTextInput");
  const textColorInput = document.getElementById("realmImageTextColorInput");
  const textStyleInput = document.getElementById("realmImageTextStyleInput");
  const textBoundaryInput = document.getElementById("realmImageTextBoundaryInput");
  const addTextBtn = document.getElementById("realmAddImageTextBtn");
  const removeTextBtn = document.getElementById("realmImageEditorRemoveTextBtn");
  const resetBtn = document.getElementById("realmImageEditorResetBtn");

  const cropButtons = [...document.querySelectorAll("[data-new-editor-crop]")];

  if (!modal || !canvas || !stage) return;

  const ctx = canvas.getContext("2d");
  const MAX_FILE_SIZE = 25 * 1024 * 1024;

  const editorState = {
    input: null,
    file: null,
    image: null,
    objectUrl: "",

    cropMode: "original",
    aspect: 1,

    outputWidth: 900,
    outputHeight: 900,

    zoom: 1,
    rotate: 0,
    panX: 0,
    panY: 0,

    dragging: false,
    dragTarget: "image",
    lastX: 0,
    lastY: 0,

    text: null
  };

  function editorToast(message) {
    const toast = document.getElementById("messagesToast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show-toast");

    setTimeout(() => {
      toast.classList.remove("show-toast");
    }, 1800);
  }

  function setActiveEditorMode(mode) {
    editorState.dragTarget = mode === "text" ? "text" : "image";

    moveImageBtn?.classList.toggle("active-editor-tool", editorState.dragTarget === "image");
    moveTextBtn?.classList.toggle("active-editor-tool", editorState.dragTarget === "text");
  }

  function shouldOpenNewEditor(input, file) {
    if (!input || !file) return false;

    if (input.dataset.realmImageEditorBypass === "1") {
      delete input.dataset.realmImageEditorBypass;
      return false;
    }

    if (!file.type.startsWith("image/")) return false;

    if (file.size > MAX_FILE_SIZE) {
      editorToast("Choose an image under 25MB");
      input.value = "";
      return false;
    }

    return ["mediaUploadInput", "groupPhotoInput", "editGroupPhotoInput"].includes(input.id);
  }

  function getDefaultCropMode(input) {
    if (!input) return "original";

    if (input.id === "groupPhotoInput" || input.id === "editGroupPhotoInput") {
      return "square";
    }

    return "original";
  }

  function updateCropButtons() {
    cropButtons.forEach((button) => {
      button.classList.toggle(
        "active-editor-tool",
        button.dataset.newEditorCrop === editorState.cropMode
      );
    });
  }

  function setCropMode(mode) {
    editorState.cropMode = mode || "original";

    if (editorState.cropMode === "square") {
      editorState.aspect = 1;
      editorState.outputWidth = 900;
      editorState.outputHeight = 900;
    } else if (editorState.cropMode === "wide") {
      editorState.aspect = 16 / 9;
      editorState.outputWidth = 1280;
      editorState.outputHeight = 720;
    } else if (editorState.cropMode === "portrait") {
      editorState.aspect = 4 / 5;
      editorState.outputWidth = 900;
      editorState.outputHeight = 1125;
    } else {
      const image = editorState.image;
      const aspect = image ? image.naturalWidth / image.naturalHeight : 1;

      editorState.aspect = aspect;
      editorState.outputWidth = 1000;
      editorState.outputHeight = Math.max(520, Math.round(1000 / aspect));
    }

    canvas.width = editorState.outputWidth;
    canvas.height = editorState.outputHeight;

    stage?.classList.toggle(
      "circle-preview",
      editorState.input?.id === "groupPhotoInput" || editorState.input?.id === "editGroupPhotoInput"
    );

    updateCropButtons();
    clampPan();
    renderEditor();
  }

  function resetEditor() {
    editorState.zoom = 1;
    editorState.rotate = 0;
    editorState.panX = 0;
    editorState.panY = 0;
    editorState.text = null;

    if (zoomInput) zoomInput.value = "1";
    if (textInput) textInput.value = "";

    setActiveEditorMode("image");
    setCropMode(getDefaultCropMode(editorState.input));
    renderEditor();
  }

  function getRotatedImageSize() {
    const image = editorState.image;
    if (!image) return { width: 1, height: 1 };

    const isSideways = Math.abs(editorState.rotate % 180) === 90;

    return {
      width: isSideways ? image.naturalHeight : image.naturalWidth,
      height: isSideways ? image.naturalWidth : image.naturalHeight
    };
  }

  function getDrawData() {
    const image = editorState.image;
    if (!image) return null;

    const rotated = getRotatedImageSize();

    const baseScale = Math.max(
      canvas.width / rotated.width,
      canvas.height / rotated.height
    );

    const scale = baseScale * editorState.zoom;

    const drawWidth = image.naturalWidth * scale;
    const drawHeight = image.naturalHeight * scale;

    const rotatedWidth = rotated.width * scale;
    const rotatedHeight = rotated.height * scale;

    return {
      image,
      drawWidth,
      drawHeight,
      rotatedWidth,
      rotatedHeight
    };
  }

  function clampPan() {
    const data = getDrawData();
    if (!data) return;

    const maxX = Math.max(0, (data.rotatedWidth - canvas.width) / 2);
    const maxY = Math.max(0, (data.rotatedHeight - canvas.height) / 2);

    editorState.panX = Math.max(-maxX, Math.min(maxX, editorState.panX));
    editorState.panY = Math.max(-maxY, Math.min(maxY, editorState.panY));
  }

  function drawGrid() {
    ctx.save();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
    ctx.lineWidth = 1;

    for (let i = 1; i <= 2; i += 1) {
      const x = (canvas.width / 3) * i;
      const y = (canvas.height / 3) * i;

      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    const isGroupPhoto =
      editorState.input?.id === "groupPhotoInput" ||
      editorState.input?.id === "editGroupPhotoInput";

    if (isGroupPhoto) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 5;

      ctx.beginPath();
      ctx.arc(
        canvas.width / 2,
        canvas.height / 2,
        Math.min(canvas.width, canvas.height) / 2 - 6,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawImage() {
    const data = getDrawData();
    if (!data) return;

    clampPan();

    ctx.save();

    ctx.translate(
      canvas.width / 2 + editorState.panX,
      canvas.height / 2 + editorState.panY
    );

    ctx.rotate((editorState.rotate * Math.PI) / 180);

    ctx.drawImage(
      data.image,
      -data.drawWidth / 2,
      -data.drawHeight / 2,
      data.drawWidth,
      data.drawHeight
    );

    ctx.restore();
  }

  function drawText() {
    const text = editorState.text;
    if (!text?.value) return;

    ctx.save();

    const size = text.size || Math.max(38, Math.round(canvas.width / 15));
    const fontWeight = text.style === "normal" ? "500" : text.style === "heavy" ? "1000" : "900";
    const fontStyle = text.style === "italic" ? "italic" : "normal";

    ctx.font = `${fontStyle} ${fontWeight} ${size}px Poppins, Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const metrics = ctx.measureText(text.value);
    const textWidth = metrics.width;
    const textHeight = size * 1.28;

    if (text.boundary === "background") {
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      roundRect(
        ctx,
        text.x - textWidth / 2 - 18,
        text.y - textHeight / 2 - 8,
        textWidth + 36,
        textHeight + 16,
        18
      );
      ctx.fill();
    }

    if (text.boundary === "outline") {
      ctx.lineWidth = Math.max(5, Math.round(size / 10));
      ctx.strokeStyle = "rgba(0, 0, 0, 0.8)";
      ctx.strokeText(text.value, text.x, text.y);
    }

    if (text.boundary === "shadow") {
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 5;
    }

    ctx.fillStyle = text.color || "#ffffff";
    ctx.fillText(text.value, text.x, text.y);

    ctx.restore();
  }

  function roundRect(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);

    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function renderEditor() {
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#050509";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawImage();
    drawText();
    /* Grid removed so it does not appear in preview or exported/sent images. */
  }

  function openNewImageEditor(input, file) {
    if (!file) return;

    if (editorState.objectUrl) {
      URL.revokeObjectURL(editorState.objectUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      editorState.input = input;
      editorState.file = file;
      editorState.image = image;
      editorState.objectUrl = objectUrl;

      editorState.zoom = 1;
      editorState.rotate = 0;
      editorState.panX = 0;
      editorState.panY = 0;
      editorState.text = null;

      if (zoomInput) zoomInput.value = "1";
      if (textInput) textInput.value = "";

      const isGroupPhoto =
        input.id === "groupPhotoInput" ||
        input.id === "editGroupPhotoInput";

      if (label) label.textContent = isGroupPhoto ? "GROUP PHOTO EDITOR" : "IMAGE EDITOR";
      if (title) title.textContent = isGroupPhoto ? "Edit group picture" : "Edit image before sending";
      if (hint) {
        hint.textContent = isGroupPhoto
          ? "Drag, zoom, and rotate so the best part fits inside the circle."
          : "Drag image to reposition. Add text, then drag text to place it.";
      }

      modal.classList.add("show-modal");
      modal.setAttribute("aria-hidden", "false");

      setActiveEditorMode("image");
      setCropMode(getDefaultCropMode(input));
      renderEditor();
    };

    image.onerror = () => {
      editorToast("Unable to open this image");
      input.value = "";
      URL.revokeObjectURL(objectUrl);
    };

    image.src = objectUrl;
  }

  function closeNewImageEditor() {
    modal.classList.remove("show-modal");
    modal.setAttribute("aria-hidden", "true");

    canvas.classList.remove("dragging-image-editor");

    if (editorState.objectUrl) {
      URL.revokeObjectURL(editorState.objectUrl);
    }

    if (editorState.input) {
      editorState.input.value = "";
    }

    editorState.input = null;
    editorState.file = null;
    editorState.image = null;
    editorState.objectUrl = "";
    editorState.dragging = false;
    editorState.text = null;
  }

  function addTextOverlay() {
    const value = String(textInput?.value || "").trim();

    if (!value) {
      editorToast("Write text first");
      return;
    }

    editorState.text = {
      value,
      color: textColorInput?.value || "#ffffff",
      style: textStyleInput?.value || "bold",
      boundary: textBoundaryInput?.value || "outline",
      size: Math.max(40, Math.round(canvas.width / 14)),
      x: canvas.width / 2,
      y: canvas.height / 2
    };

    setActiveEditorMode("text");
    renderEditor();
  }

  function updateTextStyleOnly() {
    if (!editorState.text) return;

    editorState.text.color = textColorInput?.value || editorState.text.color || "#ffffff";
    editorState.text.style = textStyleInput?.value || editorState.text.style || "bold";
    editorState.text.boundary = textBoundaryInput?.value || editorState.text.boundary || "outline";

    renderEditor();
  }

  function replaceInputFile(input, file) {
    const transfer = new DataTransfer();
    transfer.items.add(file);

    input.files = transfer.files;
    input.dataset.realmImageEditorBypass = "1";

    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function exportEditedImage() {
    return new Promise((resolve, reject) => {
      renderEditor();

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Unable to export image"));
            return;
          }

          const originalName = editorState.file?.name || "realm-image.png";
          const baseName = originalName.replace(/\.[^.]+$/, "") || "realm-image";
          const editedFile = new File([blob], `${baseName}-edited.png`, {
            type: "image/png"
          });

          resolve(editedFile);
        },
        "image/png",
        0.95
      );
    });
  }

  async function applyNewEditedImage() {
    if (!editorState.input || !editorState.file) {
      closeNewImageEditor();
      return;
    }

    if (applyBtn) {
      applyBtn.disabled = true;
      applyBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i><span>Applying...</span>`;
    }

    try {
      const editedFile = await exportEditedImage();
      const input = editorState.input;

      closeNewImageEditor();
      replaceInputFile(input, editedFile);
    } catch (error) {
      editorToast(error.message || "Unable to apply image");
    } finally {
      if (applyBtn) {
        applyBtn.disabled = false;
        applyBtn.innerHTML = `<i class="fa-solid fa-check"></i><span>Apply</span>`;
      }
    }
  }

  function getCanvasPoint(event) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function beginDrag(event) {
    if (!editorState.image) return;

    event.preventDefault();

    const point = getCanvasPoint(event);

    editorState.dragging = true;
    editorState.lastX = point.x;
    editorState.lastY = point.y;

    canvas.classList.add("dragging-image-editor");

    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      /* Ignore */
    }
  }

  function moveDrag(event) {
    if (!editorState.dragging) return;

    event.preventDefault();

    const point = getCanvasPoint(event);
    const dx = point.x - editorState.lastX;
    const dy = point.y - editorState.lastY;

    editorState.lastX = point.x;
    editorState.lastY = point.y;

    if (editorState.dragTarget === "text" && editorState.text) {
      editorState.text.x += dx;
      editorState.text.y += dy;
    } else {
      editorState.panX += dx;
      editorState.panY += dy;
      clampPan();
    }

    renderEditor();
  }

  function endDrag() {
    editorState.dragging = false;
    canvas.classList.remove("dragging-image-editor");
  }

  function interceptImageOnly(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!shouldOpenNewEditor(input, file)) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    input.value = "";
    openNewImageEditor(input, file);
  }

  ["mediaUploadInput", "groupPhotoInput", "editGroupPhotoInput"].forEach((id) => {
    const input = document.getElementById(id);
    input?.addEventListener("change", interceptImageOnly, true);
  });

  cropButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setCropMode(button.dataset.newEditorCrop || "original");
    });
  });

  zoomInput?.addEventListener("input", () => {
    editorState.zoom = Number(zoomInput.value || 1);
    clampPan();
    renderEditor();
  });

  rotateLeftBtn?.addEventListener("click", () => {
    editorState.rotate = (editorState.rotate - 90 + 360) % 360;
    clampPan();
    renderEditor();
  });

  rotateRightBtn?.addEventListener("click", () => {
    editorState.rotate = (editorState.rotate + 90) % 360;
    clampPan();
    renderEditor();
  });

  moveImageBtn?.addEventListener("click", () => setActiveEditorMode("image"));
  moveTextBtn?.addEventListener("click", () => setActiveEditorMode("text"));

  addTextBtn?.addEventListener("click", addTextOverlay);

  textInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addTextOverlay();
    }
  });

  textColorInput?.addEventListener("input", updateTextStyleOnly);
  textStyleInput?.addEventListener("change", updateTextStyleOnly);
  textBoundaryInput?.addEventListener("change", updateTextStyleOnly);

  removeTextBtn?.addEventListener("click", () => {
    editorState.text = null;
    renderEditor();
  });

  resetBtn?.addEventListener("click", resetEditor);

  canvas.addEventListener("pointerdown", beginDrag);
  canvas.addEventListener("pointermove", moveDrag);
  window.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointerleave", endDrag);

  closeBtn?.addEventListener("click", closeNewImageEditor);
  cancelBtn?.addEventListener("click", closeNewImageEditor);
  backdrop?.addEventListener("click", closeNewImageEditor);
  applyBtn?.addEventListener("click", applyNewEditedImage);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.getAttribute("aria-hidden") === "false") {
      closeNewImageEditor();
    }
  });
});
