/* ================================
   REALM CUSTOMIZE PAGE JS
================================ */

const RealmTheme = window.RealmTheme;

const STORAGE = RealmTheme?.storage || {
  accent: "realm-custom-accent",
  customAccentPresets: "realm-custom-accent-presets",
  tabColor: "realm-custom-tab-color",
  background: "realm-custom-background",
  savedBackgrounds: "realm-saved-backgrounds",
  pageTheme: "realm-custom-page-theme",
  glow: "realm-custom-glow",
  blur: "realm-custom-blur",
  cardStyle: "realm-custom-card-style",
  radius: "realm-custom-radius",
  fontSize: "realm-custom-font-size",
  layout: "realm-custom-layout",
  animations: "realm-custom-animations",
  density: "realm-custom-density",
  themePresets: "realm-theme-presets"
};

const EXTENDED_STORAGE = {
  cardColor: "realm-custom-card-color",
  cardEffect: "realm-custom-card-effect",
  cardGradientOne: "realm-custom-card-gradient-one",
  cardGradientTwo: "realm-custom-card-gradient-two",
  cardGradientDirection: "realm-custom-card-gradient-direction"
};

const ACCENTS = RealmTheme?.presets || {
  purple: { name: "Purple", hex: "#9b5cff" },
  blue: { name: "Blue", hex: "#2f8cff" },
  cyan: { name: "Cyan", hex: "#00d9ff" },
  red: { name: "Red", hex: "#ff3b5f" },
  pink: { name: "Pink", hex: "#ff4fd8" },
  green: { name: "Green", hex: "#22d37f" },
  gold: { name: "Gold", hex: "#ffc857" },
  orange: { name: "Orange", hex: "#ff8a2a" },
  violet: { name: "Violet", hex: "#6d5dfc" },
  white: { name: "White", hex: "#ffffff" },
  crimson: { name: "Crimson", hex: "#dc143c" },
  mint: { name: "Mint", hex: "#7fffd4" }
};

const BACKGROUNDS = {
  default: 'url("../../images/login-page-background.jpg")',
  "purple-gradient": "linear-gradient(135deg, #10001f, #7b2cff, #050509)",
  "blue-gradient": "linear-gradient(135deg, #00142f, #188cff, #050509)",
  "red-gradient": "linear-gradient(135deg, #300008, #ff3156, #050509)",
  "green-gradient": "linear-gradient(135deg, #001e13, #22d37f, #050509)",
  "gold-gradient": "linear-gradient(135deg, #2e1f00, #ffc857, #050509)",
  "cyber-gradient": "linear-gradient(135deg, #001d22, #00f5ff, #ff2cdf)",
  "void-gradient": "radial-gradient(circle, #2e2e38, #030305 70%)"
};

const CARD_COLORS = [
  { name: "Default", value: "default", bg: "rgba(255,255,255,0.06)" },
  { name: "Purple", value: "#160828", bg: "#160828" },
  { name: "Blue", value: "#071a34", bg: "#071a34" },
  { name: "Red", value: "#2a0710", bg: "#2a0710" },
  { name: "Green", value: "#061f15", bg: "#061f15" },
  { name: "Gold", value: "#2d2107", bg: "#2d2107" },
  { name: "Black", value: "#050508", bg: "#050508" },
  { name: "Frost", value: "frost", bg: "rgba(255,255,255,0.12)" }
];

document.addEventListener("DOMContentLoaded", () => {
  const backgroundPreview = document.getElementById("backgroundPreview");
  const backgroundUpload = document.getElementById("backgroundUpload");
  const removeBackgroundBtn = document.getElementById("removeBackgroundBtn");
  const saveCurrentBackgroundBtn = document.getElementById("saveCurrentBackgroundBtn");
  const clearSavedBackgroundsBtn = document.getElementById("clearSavedBackgroundsBtn");
  const savedBackgroundGrid = document.getElementById("savedBackgroundGrid");
  const savedBackgroundArea = document.getElementById("savedBackgroundArea");

  const backgroundColorPicker = document.getElementById("backgroundColorPicker");
  const backgroundColorValue = document.getElementById("backgroundColorValue");
  const applyBackgroundColorBtn = document.getElementById("applyBackgroundColorBtn");

  const resetAllBtn = document.getElementById("resetAllBtn");

  const presetAccentGrid = document.getElementById("presetAccentGrid");
  const customAccentGrid = document.getElementById("customAccentGrid");
  const savedColorArea = document.getElementById("savedColorArea");
  const clearSavedColorsBtn = document.getElementById("clearSavedColorsBtn");

  const customColorPicker = document.getElementById("customColorPicker");
  const customColorValue = document.getElementById("customColorValue");
  const applyCustomColorBtn = document.getElementById("applyCustomColorBtn");

  const tabColorGrid = document.getElementById("tabColorGrid");
  const customTabColorPicker = document.getElementById("customTabColorPicker");
  const customTabColorValue = document.getElementById("customTabColorValue");
  const applyCustomTabColorBtn = document.getElementById("applyCustomTabColorBtn");

  const accentAppliedLabel = document.getElementById("accentAppliedLabel");
  const tabAppliedLabel = document.getElementById("tabAppliedLabel");

  const cardColorGrid = document.getElementById("cardColorGrid");
  const customCardColorPicker = document.getElementById("customCardColorPicker");
  const customCardColorValue = document.getElementById("customCardColorValue");
  const applyCustomCardColorBtn = document.getElementById("applyCustomCardColorBtn");

  const gradientColorOnePicker = document.getElementById("gradientColorOnePicker");
  const gradientColorOneValue = document.getElementById("gradientColorOneValue");
  const gradientColorTwoPicker = document.getElementById("gradientColorTwoPicker");
  const gradientColorTwoValue = document.getElementById("gradientColorTwoValue");
  const gradientDirectionSelect = document.getElementById("gradientDirectionSelect");
  const applyGradientBtn = document.getElementById("applyGradientBtn");

  const themePresetNameInput = document.getElementById("themePresetNameInput");
  const saveThemePresetBtn = document.getElementById("saveThemePresetBtn");
  const themePresetGrid = document.getElementById("themePresetGrid");

  const noResultsText = document.getElementById("noResultsText");
  const toast = document.getElementById("customizeToast");

  initCustomize();

  window.addEventListener("realmThemeChanged", () => {
    syncEverything();
  });

  /* ================================
     INIT
  ================================ */

  function initCustomize() {
    RealmTheme?.applySavedTheme?.();

    renderColorButtons();
    renderCardColors();
    renderSavedBackgrounds();
    renderThemePresets();

    setupOptionButtons();
    setupBackgroundControls();
    setupColorControls();
    setupCardControls();
    setupThemePresets();
    setupJumpButtons();
    setupCustomizeSearch();
    setupReset();

    syncEverything();
  }

  function syncEverything() {
    syncPickerValues();
    syncBackgroundPreview();
    applyExtendedTheme();
    setActiveButtons();
    renderSavedBackgrounds();
    renderThemePresets();
  }

  /* ================================
     BASIC HELPERS
  ================================ */

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show-toast");

    setTimeout(() => {
      toast.classList.remove("show-toast");
    }, 1800);
  }

  function getStorageValue(key, fallback = "") {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }

  function setStorageValue(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      console.warn("REALM customize: localStorage save failed.");
      showToast("Storage is full");
    }
  }

  function removeStorageValue(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      console.warn("REALM customize: localStorage remove failed.");
    }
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
      return true;
    } catch {
      showToast("Storage is full");
      return false;
    }
  }

  function normalizeHex(hex) {
    if (RealmTheme?.normalizeHex) {
      return RealmTheme.normalizeHex(hex);
    }

    if (!hex || typeof hex !== "string") return "#9b5cff";

    let cleanHex = hex.trim();

    if (!cleanHex.startsWith("#")) {
      cleanHex = `#${cleanHex}`;
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(cleanHex)) {
      return "#9b5cff";
    }

    return cleanHex.toLowerCase();
  }

  function hexToRgb(hex) {
    const cleanHex = normalizeHex(hex).replace("#", "");

    const red = parseInt(cleanHex.slice(0, 2), 16);
    const green = parseInt(cleanHex.slice(2, 4), 16);
    const blue = parseInt(cleanHex.slice(4, 6), 16);

    return { red, green, blue };
  }

  function hexToRgba(hex, alpha = 1) {
    const rgb = hexToRgb(hex);
    return `rgba(${rgb.red}, ${rgb.green}, ${rgb.blue}, ${alpha})`;
  }

  function getBackgroundValue(value) {
    if (RealmTheme?.getBackgroundValue) {
      return RealmTheme.getBackgroundValue(value);
    }

    if (value?.startsWith("data:image")) {
      return `url("${value}")`;
    }

    if (value?.startsWith("color:")) {
      const color = normalizeHex(value.replace("color:", ""));
      return `linear-gradient(135deg, ${color}, ${color})`;
    }

    return BACKGROUNDS[value] || value || BACKGROUNDS.default;
  }

  function normalizeBackgroundValue(value) {
    if (RealmTheme?.normalizeBackgroundValue) {
      return RealmTheme.normalizeBackgroundValue(value);
    }

    return value || "default";
  }

  function escapeHtml(value = "") {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function getStorageKey(settingName) {
    return STORAGE[settingName] || EXTENDED_STORAGE[settingName];
  }

  function getCurrentSettings() {
    const baseSettings = RealmTheme?.getCurrentSettings?.() || {
      accent: getStorageValue(STORAGE.accent, "#9b5cff"),
      tabColor: getStorageValue(STORAGE.tabColor, ""),
      background: getStorageValue(STORAGE.background, "default"),
      pageTheme: getStorageValue(STORAGE.pageTheme, "dark"),
      glow: getStorageValue(STORAGE.glow, "normal"),
      blur: getStorageValue(STORAGE.blur, "medium"),
      cardStyle: getStorageValue(STORAGE.cardStyle, "glass"),
      radius: getStorageValue(STORAGE.radius, "smooth"),
      fontSize: getStorageValue(STORAGE.fontSize, "default"),
      layout: getStorageValue(STORAGE.layout, "grid"),
      animations: getStorageValue(STORAGE.animations, "on"),
      density: getStorageValue(STORAGE.density, "comfortable")
    };

    const accent = normalizeHex(baseSettings.accent || getStorageValue(STORAGE.accent, "#9b5cff"));
    const tabColor = baseSettings.tabColor || getStorageValue(STORAGE.tabColor, "");

    return {
      ...baseSettings,
      accent,
      tabColor,
      resolvedTabColor: tabColor ? normalizeHex(tabColor) : accent,
      cardColor: getStorageValue(EXTENDED_STORAGE.cardColor, "default"),
      cardEffect: getStorageValue(EXTENDED_STORAGE.cardEffect, "soft-shadow"),
      cardGradientOne: getStorageValue(EXTENDED_STORAGE.cardGradientOne, "#9b5cff"),
      cardGradientTwo: getStorageValue(EXTENDED_STORAGE.cardGradientTwo, "#050508"),
      cardGradientDirection: getStorageValue(EXTENDED_STORAGE.cardGradientDirection, "135deg")
    };
  }

  function resolveColorValue(value) {
    if (!value) return "#9b5cff";

    if (value === "accent") {
      return getStorageValue(STORAGE.accent, "#9b5cff");
    }

    if (value.startsWith("#")) {
      return normalizeHex(value);
    }

    return normalizeHex(ACCENTS[value]?.hex || value);
  }

  /* ================================
     APPLY EXTENDED THEME
  ================================ */

  function applyExtendedTheme() {
    const settings = getCurrentSettings();

    const accent = normalizeHex(settings.accent || "#9b5cff");
    const tabColor = settings.tabColor ? normalizeHex(settings.tabColor) : accent;

    document.documentElement.style.setProperty("--realm-accent", accent);
    document.documentElement.style.setProperty("--realm-accent-soft", hexToRgba(accent, 0.24));
    document.documentElement.style.setProperty("--realm-accent-mid", hexToRgba(accent, 0.46));
    document.documentElement.style.setProperty("--realm-accent-strong", hexToRgba(accent, 0.72));

    document.documentElement.style.setProperty("--realm-tab-color", tabColor);
    document.documentElement.style.setProperty("--realm-tab-soft", hexToRgba(tabColor, 0.24));
    document.documentElement.style.setProperty("--realm-tab-mid", hexToRgba(tabColor, 0.46));

    const backgroundValue = getBackgroundValue(settings.background || "default");
    document.documentElement.style.setProperty("--realm-global-bg-image", backgroundValue);
    document.documentElement.style.setProperty("--customize-bg-image", backgroundValue);

    document.body.dataset.pageTheme = settings.pageTheme || "dark";
    document.body.dataset.glow = settings.glow || "normal";
    document.body.dataset.blur = settings.blur || "medium";
    document.body.dataset.cardStyle = settings.cardStyle || "glass";
    document.body.dataset.radius = settings.radius || "smooth";
    document.body.dataset.fontSize = settings.fontSize || "default";
    document.body.dataset.layout = settings.layout || "grid";
    document.body.dataset.animations = settings.animations || "on";
    document.body.dataset.density = settings.density || "comfortable";
    document.body.dataset.cardEffect = settings.cardEffect || "soft-shadow";

    document.body.classList.toggle("animations-off", settings.animations === "off");

    applyCardVariables(settings);
  }

function applyCardVariables(settings = getCurrentSettings()) {
  const cardColor = settings.cardColor || "default";
  const cardEffect = settings.cardEffect || "soft-shadow";
  const cardStyle = settings.cardStyle || "glass";

  let cardBg = "rgba(255, 255, 255, 0.06)";
  let cardBorder = "rgba(255, 255, 255, 0.14)";

  let opacity = 0.68;

  if (cardStyle === "glass") {
    opacity = 0.68;
  }

  if (cardStyle === "solid") {
    opacity = 0.96;
  }

  if (cardStyle === "compact") {
    opacity = 0.72;
  }

  if (cardColor === "default") {
    cardBg = "rgba(255, 255, 255, 0.06)";
    cardBorder = "rgba(255, 255, 255, 0.14)";
  } else if (cardColor === "frost") {
    cardBg = "rgba(255, 255, 255, 0.13)";
    cardBorder = "rgba(255, 255, 255, 0.28)";
  } else if (cardColor.startsWith("#")) {
    cardBg = hexToRgba(cardColor, opacity);
    cardBorder = hexToRgba(cardColor, 0.95);
  }

  const gradient = `linear-gradient(${settings.cardGradientDirection || "135deg"}, ${settings.cardGradientOne || "#9b5cff"}, ${settings.cardGradientTwo || "#050508"})`;

  if (cardEffect === "gradient") {
    cardBg = gradient;
  }

  document.documentElement.style.setProperty("--realm-custom-card-bg", cardBg);
  document.documentElement.style.setProperty("--realm-custom-card-border", cardBorder);
  document.documentElement.style.setProperty("--realm-custom-card-gradient", gradient);

  document.body.style.setProperty("--realm-custom-card-bg", cardBg);
  document.body.style.setProperty("--realm-custom-card-border", cardBorder);
  document.body.style.setProperty("--realm-custom-card-gradient", gradient);

  forceApplyCardColor(cardBg, cardBorder, gradient, cardEffect);
}

function forceApplyCardColor(cardBg, cardBorder, gradient, cardEffect) {
  const cardTargets = document.querySelectorAll(`
    .custom-card.realm-glass:not(.customize-hero),
    .details-modal-box-preview,
    .details-glass-card-preview
  `);

  cardTargets.forEach((card) => {
    if (cardEffect === "gradient") {
      card.style.setProperty("background", gradient, "important");
    } else {
      card.style.setProperty("background", cardBg, "important");
    }

    card.style.setProperty("border-color", cardBorder, "important");
  });
}

  function saveSetting(settingName, value) {
    const storageKey = getStorageKey(settingName);

    if (!storageKey) return;

    if (RealmTheme?.setSetting && STORAGE[settingName]) {
      RealmTheme.setSetting(settingName, value);
    } else {
      setStorageValue(storageKey, value);
    }

    applyExtendedTheme();
    setActiveButtons();

    window.dispatchEvent(
      new CustomEvent("realmCustomizeChanged", {
        detail: {
          settingName,
          value
        }
      })
    );
  }

  /* ================================
     COLORS
  ================================ */

  function getAccentList() {
    return Object.entries(ACCENTS).map(([value, color]) => ({
      value,
      name: color.name,
      hex: normalizeHex(color.hex)
    }));
  }

  function getCustomAccentPresets() {
    if (RealmTheme?.getCustomAccentPresets) {
      return RealmTheme.getCustomAccentPresets();
    }

    const parsed = getStoredJson(STORAGE.customAccentPresets, []);
    return Array.isArray(parsed) ? parsed.map(normalizeHex) : [];
  }

  function saveCustomAccentPresets(colors) {
    setStoredJson(STORAGE.customAccentPresets, colors);
  }

  function addCustomAccentPreset(hex) {
    const finalHex = normalizeHex(hex);

    if (RealmTheme?.addCustomAccentPreset) {
      return RealmTheme.addCustomAccentPreset(finalHex);
    }

    const current = getCustomAccentPresets().filter((color) => color !== finalHex);
    const updated = [finalHex, ...current].slice(0, 18);

    saveCustomAccentPresets(updated);
    return updated;
  }

  function removeCustomAccentPreset(hex) {
    if (RealmTheme?.removeCustomAccentPreset) {
      RealmTheme.removeCustomAccentPreset(hex);
      return;
    }

    const finalHex = normalizeHex(hex);
    const updated = getCustomAccentPresets().filter((color) => color !== finalHex);

    saveCustomAccentPresets(updated);
  }

  function clearCustomAccentPresets() {
    if (RealmTheme?.clearCustomAccentPresets) {
      RealmTheme.clearCustomAccentPresets();
      return;
    }

    saveCustomAccentPresets([]);
  }

  function buildColorButton({ value, name, hex, removable = false }) {
    const wrapper = document.createElement("div");
    wrapper.className = removable ? "saved-color-chip" : "";

    const button = document.createElement("button");
    button.className = "accent-btn";
    button.type = "button";
    button.dataset.value = value;
    button.dataset.color = hex;
    button.title = name;
    button.setAttribute("aria-label", name);
    button.style.background = hex;
    button.style.color = hex;

    if (!removable) {
      return button;
    }

    const removeButton = document.createElement("button");
    removeButton.className = "remove-color-btn";
    removeButton.type = "button";
    removeButton.dataset.removeColor = hex;
    removeButton.textContent = "×";

    wrapper.appendChild(button);
    wrapper.appendChild(removeButton);

    return wrapper;
  }

  function renderColorButtons() {
    const defaultColors = getAccentList();
    const customColors = getCustomAccentPresets();

    if (presetAccentGrid) {
      presetAccentGrid.innerHTML = "";

      defaultColors.forEach((color) => {
        presetAccentGrid.appendChild(buildColorButton(color));
      });
    }

    if (tabColorGrid) {
      tabColorGrid.innerHTML = "";

      defaultColors.forEach((color) => {
        tabColorGrid.appendChild(
          buildColorButton({
            value: color.hex,
            name: `${color.name} Tabs`,
            hex: color.hex
          })
        );
      });

      customColors.forEach((hex) => {
        tabColorGrid.appendChild(
          buildColorButton({
            value: hex,
            name: `${hex.toUpperCase()} Tabs`,
            hex
          })
        );
      });
    }

    if (customAccentGrid && savedColorArea) {
      customAccentGrid.innerHTML = "";

      customColors.forEach((hex) => {
        customAccentGrid.appendChild(
          buildColorButton({
            value: hex,
            name: hex.toUpperCase(),
            hex,
            removable: true
          })
        );
      });

      savedColorArea.classList.toggle("show", customColors.length > 0);
    }

    setActiveButtons();
  }

  function applyAccentColor(hex) {
    const finalHex = normalizeHex(hex);

    if (RealmTheme?.setAccentColor) {
      RealmTheme.setAccentColor(finalHex);
    } else {
      setStorageValue(STORAGE.accent, finalHex);
    }

    setStorageValue(STORAGE.accent, finalHex);

    applyExtendedTheme();
    syncPickerValues();
  }

  function applyTabColor(value) {
    if (value === "accent") {
      removeStorageValue(STORAGE.tabColor);

      if (RealmTheme?.setTabColor) {
        RealmTheme.setTabColor("accent");
      }

      applyExtendedTheme();
      syncPickerValues();
      return;
    }

    const finalHex = normalizeHex(value);

    if (RealmTheme?.setTabColor) {
      RealmTheme.setTabColor(finalHex);
    }

    setStorageValue(STORAGE.tabColor, finalHex);

    applyExtendedTheme();
    syncPickerValues();
  }

  function setupColorControls() {
    customColorPicker?.addEventListener("input", () => {
      const selectedColor = normalizeHex(customColorPicker.value);

      if (customColorValue) {
        customColorValue.textContent = selectedColor.toUpperCase();
      }

      updateAppliedLabels();
    });

    applyCustomColorBtn?.addEventListener("click", () => {
      const selectedColor = normalizeHex(customColorPicker.value);

      addCustomAccentPreset(selectedColor);
      applyAccentColor(selectedColor);

      if (!getStorageValue(STORAGE.tabColor, "")) {
        applyTabColor("accent");
      }

      renderColorButtons();
      showToast("Accent color applied");
    });

    customTabColorPicker?.addEventListener("input", () => {
      const selectedColor = normalizeHex(customTabColorPicker.value);

      if (customTabColorValue) {
        customTabColorValue.textContent = selectedColor.toUpperCase();
      }

      updateAppliedLabels();
    });

    applyCustomTabColorBtn?.addEventListener("click", () => {
      const selectedColor = normalizeHex(customTabColorPicker.value);

      addCustomAccentPreset(selectedColor);
      applyTabColor(selectedColor);

      renderColorButtons();
      showToast("Tabs color applied");
    });

    clearSavedColorsBtn?.addEventListener("click", () => {
      clearCustomAccentPresets();
      renderColorButtons();
      showToast("Saved colors cleared");
    });

    document.addEventListener("click", (event) => {
      const removeColorButton = event.target.closest("[data-remove-color]");

      if (!removeColorButton) return;

      event.preventDefault();
      event.stopPropagation();

      const color = removeColorButton.dataset.removeColor;

      removeCustomAccentPreset(color);
      renderColorButtons();
      showToast("Color removed");
    });
  }

  function updateAppliedLabels() {
    const settings = getCurrentSettings();

    const selectedAccent = normalizeHex(customColorPicker?.value || "#9b5cff");
    const selectedTab = normalizeHex(customTabColorPicker?.value || "#9b5cff");

    accentAppliedLabel?.classList.toggle("show", selectedAccent === normalizeHex(settings.accent));
    tabAppliedLabel?.classList.toggle("show", selectedTab === normalizeHex(settings.resolvedTabColor));

    if (applyCustomColorBtn) {
      applyCustomColorBtn.innerHTML = selectedAccent === normalizeHex(settings.accent)
        ? '<i class="fa-solid fa-check"></i><span>Applied</span>'
        : "Apply Accent";
    }

    if (applyCustomTabColorBtn) {
      applyCustomTabColorBtn.innerHTML = selectedTab === normalizeHex(settings.resolvedTabColor)
        ? '<i class="fa-solid fa-check"></i><span>Applied</span>'
        : "Apply Tabs";
    }
  }

  /* ================================
     CARD CONTROLS
  ================================ */

  function renderCardColors() {
    if (!cardColorGrid) return;

    cardColorGrid.innerHTML = CARD_COLORS.map((item) => {
      return `
        <button
          class="card-swatch-btn"
          type="button"
          data-card-color="${escapeHtml(item.value)}"
          style="background:${escapeHtml(item.bg)};"
          title="${escapeHtml(item.name)}"
        >
          <span>${escapeHtml(item.name)}</span>
        </button>
      `;
    }).join("");

    setActiveButtons();
  }

  function applyCardColor(value) {
    setStorageValue(EXTENDED_STORAGE.cardColor, value);
    applyExtendedTheme();
    setActiveButtons();
    showToast("Card color applied");
  }

  function applyCardEffect(value) {
    setStorageValue(EXTENDED_STORAGE.cardEffect, value);
    applyExtendedTheme();
    setActiveButtons();
    showToast("Card effect applied");
  }

  function setupCardControls() {
    cardColorGrid?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-card-color]");

      if (!button) return;

      applyCardColor(button.dataset.cardColor);
    });

    customCardColorPicker?.addEventListener("input", () => {
      const selectedColor = normalizeHex(customCardColorPicker.value);

      if (customCardColorValue) {
        customCardColorValue.textContent = selectedColor.toUpperCase();
      }
    });

    applyCustomCardColorBtn?.addEventListener("click", () => {
      const selectedColor = normalizeHex(customCardColorPicker?.value || "#121827");

      applyCardColor(selectedColor);
    });

    document.addEventListener("click", (event) => {
      const effectButton = event.target.closest(".effect-btn[data-value]");

      if (!effectButton) return;

      const effect = effectButton.dataset.value;

      if (!effect) return;

      applyCardEffect(effect);
    });

    gradientColorOnePicker?.addEventListener("input", () => {
      const color = normalizeHex(gradientColorOnePicker.value);

      if (gradientColorOneValue) {
        gradientColorOneValue.textContent = color.toUpperCase();
      }
    });

    gradientColorTwoPicker?.addEventListener("input", () => {
      const color = normalizeHex(gradientColorTwoPicker.value);

      if (gradientColorTwoValue) {
        gradientColorTwoValue.textContent = color.toUpperCase();
      }
    });

    applyGradientBtn?.addEventListener("click", () => {
      const colorOne = normalizeHex(gradientColorOnePicker?.value || "#9b5cff");
      const colorTwo = normalizeHex(gradientColorTwoPicker?.value || "#050508");
      const direction = gradientDirectionSelect?.value || "135deg";

      setStorageValue(EXTENDED_STORAGE.cardGradientOne, colorOne);
      setStorageValue(EXTENDED_STORAGE.cardGradientTwo, colorTwo);
      setStorageValue(EXTENDED_STORAGE.cardGradientDirection, direction);
      setStorageValue(EXTENDED_STORAGE.cardEffect, "gradient");

      applyExtendedTheme();
      setActiveButtons();
      showToast("Card gradient applied");
    });
  }

  /* ================================
     BACKGROUNDS
  ================================ */

  function getSavedBackgroundPresets() {
    if (RealmTheme?.getSavedBackgroundPresets) {
      return RealmTheme.getSavedBackgroundPresets();
    }

    const saved = getStoredJson(STORAGE.savedBackgrounds, []);
    return Array.isArray(saved) ? saved : [];
  }

  function addSavedBackgroundPreset(value, name = "Saved Background") {
    if (RealmTheme?.addSavedBackgroundPreset) {
      RealmTheme.addSavedBackgroundPreset(value, name);
      return;
    }

    const current = getSavedBackgroundPresets();
    const preset = {
      id: `bg-${Date.now()}`,
      name,
      value
    };

    const updated = [preset, ...current].slice(0, 12);
    setStoredJson(STORAGE.savedBackgrounds, updated);
  }

  function removeSavedBackgroundPreset(id) {
    if (RealmTheme?.removeSavedBackgroundPreset) {
      RealmTheme.removeSavedBackgroundPreset(id);
      return;
    }

    const updated = getSavedBackgroundPresets().filter((item) => item.id !== id);
    setStoredJson(STORAGE.savedBackgrounds, updated);
  }

  function clearSavedBackgroundPresets() {
    if (RealmTheme?.clearSavedBackgroundPresets) {
      RealmTheme.clearSavedBackgroundPresets();
      return;
    }

    setStoredJson(STORAGE.savedBackgrounds, []);
  }

  function applyBackground(value, saveAsPreset = false, presetName = "") {
    const finalValue = normalizeBackgroundValue(value);

    if (RealmTheme?.setBackground) {
      RealmTheme.setBackground(finalValue, true, saveAsPreset, presetName);
    } else {
      setStorageValue(STORAGE.background, finalValue);

      if (saveAsPreset) {
        addSavedBackgroundPreset(finalValue, presetName || "Saved Background");
      }
    }

    setStorageValue(STORAGE.background, finalValue);

    if (saveAsPreset && !RealmTheme?.setBackground) {
      addSavedBackgroundPreset(finalValue, presetName || "Saved Background");
    }

    syncBackgroundPreview();
    applyExtendedTheme();
  }

  function syncBackgroundPreview() {
    const savedBackground = getStorageValue(STORAGE.background, "default");
    const backgroundValue = getBackgroundValue(savedBackground);

    document.documentElement.style.setProperty("--customize-bg-image", backgroundValue);

    if (backgroundPreview) {
      backgroundPreview.style.backgroundImage = backgroundValue;
    }
  }

  function renderSavedBackgrounds() {
    if (!savedBackgroundGrid || !savedBackgroundArea) return;

    const backgrounds = getSavedBackgroundPresets();

    savedBackgroundArea.style.display = backgrounds.length ? "block" : "none";

    if (!backgrounds.length) {
      savedBackgroundGrid.innerHTML = "";
      return;
    }

    savedBackgroundGrid.innerHTML = backgrounds
      .map((item) => {
        const preview = getBackgroundValue(item.value);

        return `
          <article class="saved-bg-card">
            <div
              class="saved-bg-preview"
              style="background-image: ${preview};"
            ></div>

            <strong>${escapeHtml(item.name || "Saved Background")}</strong>

            <div class="saved-bg-actions">
              <button type="button" data-apply-bg="${escapeHtml(item.value)}">
                Apply
              </button>

              <button type="button" data-remove-bg="${escapeHtml(item.id)}">
                Remove
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setupBackgroundControls() {
    document.querySelectorAll(".preset-bg").forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.dataset.bg;

        if (!value) return;

        applyBackground(value, true, button.title || "Preset Background");
        setActiveButtons();
        renderSavedBackgrounds();
        showToast("Background applied");
      });
    });

    backgroundUpload?.addEventListener("change", () => {
      const file = backgroundUpload.files?.[0];

      if (!file) return;

      if (!file.type.startsWith("image/")) {
        alert("Upload an image file only.");
        backgroundUpload.value = "";
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        alert("Use an image under 2MB for now.");
        backgroundUpload.value = "";
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        const imageData = reader.result;

        applyBackground(imageData, true, file.name || "Uploaded Image");
        setActiveButtons();
        renderSavedBackgrounds();
        showToast("Background image saved");
      };

      reader.readAsDataURL(file);
    });

    backgroundColorPicker?.addEventListener("input", () => {
      const selectedColor = normalizeHex(backgroundColorPicker.value);

      if (backgroundColorValue) {
        backgroundColorValue.textContent = selectedColor.toUpperCase();
      }
    });

    applyBackgroundColorBtn?.addEventListener("click", () => {
      const selectedColor = normalizeHex(backgroundColorPicker.value);

      if (RealmTheme?.setBackgroundColor) {
        RealmTheme.setBackgroundColor(selectedColor, true, true);
      } else {
        applyBackground(`color:${selectedColor}`, true, selectedColor.toUpperCase());
      }

      setStorageValue(STORAGE.background, `color:${selectedColor}`);
      setActiveButtons();
      renderSavedBackgrounds();
      syncBackgroundPreview();
      applyExtendedTheme();
      showToast("Background color applied");
    });

    saveCurrentBackgroundBtn?.addEventListener("click", () => {
      const savedBackground = getStorageValue(STORAGE.background, "default");

      addSavedBackgroundPreset(savedBackground, "Saved Background");
      renderSavedBackgrounds();
      showToast("Background saved");
    });

    removeBackgroundBtn?.addEventListener("click", () => {
      applyBackground("default", false);
      setActiveButtons();

      if (backgroundUpload) {
        backgroundUpload.value = "";
      }

      showToast("Current background removed");
    });

    clearSavedBackgroundsBtn?.addEventListener("click", () => {
      clearSavedBackgroundPresets();
      renderSavedBackgrounds();
      showToast("Saved backgrounds cleared");
    });

    document.addEventListener("click", (event) => {
      const applyButton = event.target.closest("[data-apply-bg]");
      const removeButton = event.target.closest("[data-remove-bg]");

      if (applyButton) {
        applyBackground(applyButton.dataset.applyBg, false);
        setActiveButtons();
        showToast("Background applied");
        return;
      }

      if (removeButton) {
        removeSavedBackgroundPreset(removeButton.dataset.removeBg);
        renderSavedBackgrounds();
        showToast("Background removed");
      }
    });
  }

  /* ================================
     OPTION BUTTONS
  ================================ */

  function setupOptionButtons() {
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-setting] button");

      if (!button) return;

      if (button.classList.contains("effect-btn")) return;

      const group = button.closest("[data-setting]");
      const settingName = group.dataset.setting;
      const storageKey = getStorageKey(settingName);
      const value = button.dataset.value;

      if (!value || !storageKey) return;

      if (settingName === "accent") {
        const selectedColor = resolveColorValue(value);

        applyAccentColor(selectedColor);

        if (!getStorageValue(STORAGE.tabColor, "")) {
          applyTabColor("accent");
        }

        setActiveButtons();
        showToast("Accent applied");
        return;
      }

      if (settingName === "tabColor") {
        applyTabColor(value);
        setActiveButtons();
        showToast("Tab color applied");
        return;
      }

      saveSetting(settingName, value);
      showToast("Setting applied");
    });
  }

  function setActiveButtons() {
    const settings = getCurrentSettings();

    const savedAccent = normalizeHex(settings.accent || "#9b5cff");
    const savedTabColor = settings.tabColor || "";
    const savedBackground = getStorageValue(STORAGE.background, "default");
    const savedCardColor = settings.cardColor || "default";
    const savedCardEffect = settings.cardEffect || "soft-shadow";

    document.querySelectorAll("[data-setting]").forEach((group) => {
      const settingName = group.dataset.setting;
      const storageKey = getStorageKey(settingName);
      const savedValue = getStorageValue(storageKey, "");

      group.querySelectorAll("button").forEach((button) => {
        let isActive = false;

        if (settingName === "accent") {
          const color = normalizeHex(button.dataset.color || resolveColorValue(button.dataset.value));
          isActive = color === savedAccent;
        } else if (settingName === "tabColor") {
          if (button.dataset.value === "accent") {
            isActive = !savedTabColor;
          } else {
            const color = normalizeHex(button.dataset.color || resolveColorValue(button.dataset.value));
            isActive = normalizeHex(savedTabColor || savedAccent) === color && Boolean(savedTabColor);
          }
        } else if (settingName === "cardEffect") {
          isActive = button.dataset.value === savedCardEffect;
        } else {
          isActive = button.dataset.value === savedValue;
        }

        button.classList.toggle("active", isActive);
      });
    });

    document.querySelectorAll(".preset-bg").forEach((button) => {
      button.classList.toggle("active", button.dataset.bg === savedBackground);
    });

    document.querySelectorAll("[data-card-color]").forEach((button) => {
      button.classList.toggle("active", button.dataset.cardColor === savedCardColor);
    });

    document.querySelectorAll(".effect-btn[data-value]").forEach((button) => {
      button.classList.toggle("active", button.dataset.value === savedCardEffect);
    });

    updateAppliedLabels();
  }

  /* ================================
     THEME PRESETS
  ================================ */

  function getThemePresets() {
    if (RealmTheme?.getThemePresets) {
      return RealmTheme.getThemePresets();
    }

    const presets = getStoredJson(STORAGE.themePresets, []);
    return Array.isArray(presets) ? presets : [];
  }

  function saveThemePresetFallback(name) {
    const presets = getThemePresets();

    if (presets.length >= 4) {
      return {
        ok: false,
        message: "Preset limit reached"
      };
    }

    const preset = {
      id: `theme-${Date.now()}`,
      name,
      settings: getCurrentSettings()
    };

    setStoredJson(STORAGE.themePresets, [preset, ...presets]);

    return {
      ok: true,
      preset
    };
  }

  function applyThemePresetFallback(id) {
    const preset = getThemePresets().find((item) => item.id === id);

    if (!preset) return;

    const settings = preset.settings || {};

    Object.entries(settings).forEach(([key, value]) => {
      const storageKey = getStorageKey(key);

      if (storageKey && value !== undefined && value !== null) {
        setStorageValue(storageKey, value);
      }
    });

    applyExtendedTheme();
  }

  function removeThemePresetFallback(id) {
    const updated = getThemePresets().filter((item) => item.id !== id);
    setStoredJson(STORAGE.themePresets, updated);
  }

  function setupThemePresets() {
    saveThemePresetBtn?.addEventListener("click", () => {
      const name = themePresetNameInput?.value.trim() || "My Preset";

      let result;

      if (RealmTheme?.saveThemePreset) {
        result = RealmTheme.saveThemePreset(name);
      } else {
        result = saveThemePresetFallback(name);
      }

      if (result && !result.ok) {
        showToast(result.message || "Preset limit reached");
        return;
      }

      if (themePresetNameInput) {
        themePresetNameInput.value = "";
      }

      renderThemePresets();
      showToast("Theme preset saved");
    });

    document.addEventListener("click", (event) => {
      const applyButton = event.target.closest("[data-apply-theme-preset]");
      const removeButton = event.target.closest("[data-remove-theme-preset]");

      if (applyButton) {
        const presetId = applyButton.dataset.applyThemePreset;

        if (RealmTheme?.applyThemePreset) {
          RealmTheme.applyThemePreset(presetId);
        } else {
          applyThemePresetFallback(presetId);
        }

        syncEverything();
        showToast("Preset applied");
        return;
      }

      if (removeButton) {
        const presetId = removeButton.dataset.removeThemePreset;

        if (RealmTheme?.removeThemePreset) {
          RealmTheme.removeThemePreset(presetId);
        } else {
          removeThemePresetFallback(presetId);
        }

        renderThemePresets();
        showToast("Preset removed");
      }
    });
  }

  function renderThemePresets() {
    if (!themePresetGrid) return;

    const presets = getThemePresets();

    if (!presets.length) {
      themePresetGrid.innerHTML = `
        <p class="card-desc">
          No saved presets yet. Create one using the box above.
        </p>
      `;
      return;
    }

    themePresetGrid.innerHTML = presets
      .map((preset) => {
        const settings = preset.settings || {};
        const accent = normalizeHex(settings.accent || "#9b5cff");
        const tabColor = normalizeHex(settings.resolvedTabColor || settings.tabColor || accent);
        const cardColor = settings.cardColor || "default";
        const cardEffect = settings.cardEffect || "soft-shadow";
        const backgroundLabel = getReadableBackgroundName(settings.background || "default");

        return `
          <article class="theme-preset-card">
            <h3>${escapeHtml(preset.name || "Theme Preset")}</h3>
            <p>${escapeHtml(backgroundLabel)}</p>

            <div class="preset-color-strip">
              <span class="preset-dot" style="background:${accent};"></span>
              <span class="preset-dot" style="background:${tabColor};"></span>
            </div>

            <p>
              ${escapeHtml(settings.radius || "smooth")} corners ·
              ${escapeHtml(settings.glow || "normal")} glow ·
              ${escapeHtml(settings.blur || "medium")} blur
            </p>

            <p>
              ${escapeHtml(cardColor)} card · ${escapeHtml(cardEffect)}
            </p>

            <div class="theme-preset-actions">
              <button
                class="apply-preset-btn"
                type="button"
                data-apply-theme-preset="${escapeHtml(preset.id)}"
              >
                Apply
              </button>

              <button
                class="remove-preset-btn"
                type="button"
                data-remove-theme-preset="${escapeHtml(preset.id)}"
              >
                Remove
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function getReadableBackgroundName(value) {
    if (RealmTheme?.getReadableBackgroundName) {
      return RealmTheme.getReadableBackgroundName(value);
    }

    if (!value || value === "default") return "Default Background";
    if (value.startsWith("data:image")) return "Uploaded Image";
    if (value.startsWith("color:")) return `Color ${value.replace("color:", "").toUpperCase()}`;

    return value
      .replaceAll("-", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  /* ================================
     PICKERS
  ================================ */

  function syncPickerValues() {
    const settings = getCurrentSettings();

    const savedAccent = normalizeHex(settings.accent || "#9b5cff");
    const savedTabColor = normalizeHex(settings.resolvedTabColor || settings.tabColor || savedAccent);

    if (customColorPicker) {
      customColorPicker.value = savedAccent;
    }

    if (customColorValue) {
      customColorValue.textContent = savedAccent.toUpperCase();
    }

    if (customTabColorPicker) {
      customTabColorPicker.value = savedTabColor;
    }

    if (customTabColorValue) {
      customTabColorValue.textContent = savedTabColor.toUpperCase();
    }

    const savedBackground = normalizeBackgroundValue(settings.background || "default");

    if (savedBackground.startsWith("color:")) {
      const bgColor = normalizeHex(savedBackground.replace("color:", ""));

      if (backgroundColorPicker) {
        backgroundColorPicker.value = bgColor;
      }

      if (backgroundColorValue) {
        backgroundColorValue.textContent = bgColor.toUpperCase();
      }
    }

    const savedCardColor = settings.cardColor;

    if (savedCardColor && savedCardColor.startsWith("#")) {
      if (customCardColorPicker) {
        customCardColorPicker.value = normalizeHex(savedCardColor);
      }

      if (customCardColorValue) {
        customCardColorValue.textContent = normalizeHex(savedCardColor).toUpperCase();
      }
    }

    if (gradientColorOnePicker) {
      gradientColorOnePicker.value = normalizeHex(settings.cardGradientOne || "#9b5cff");
    }

    if (gradientColorOneValue) {
      gradientColorOneValue.textContent = normalizeHex(settings.cardGradientOne || "#9b5cff").toUpperCase();
    }

    if (gradientColorTwoPicker) {
      gradientColorTwoPicker.value = normalizeHex(settings.cardGradientTwo || "#050508");
    }

    if (gradientColorTwoValue) {
      gradientColorTwoValue.textContent = normalizeHex(settings.cardGradientTwo || "#050508").toUpperCase();
    }

    if (gradientDirectionSelect) {
      gradientDirectionSelect.value = settings.cardGradientDirection || "135deg";
    }

    updateAppliedLabels();
  }

  /* ================================
     SEARCH + JUMP + RESET
  ================================ */

  function setupJumpButtons() {
    document.querySelectorAll("[data-jump]").forEach((button) => {
      button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.jump);

        if (target) {
          target.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      });
    });
  }

  function setupCustomizeSearch() {
    window.addEventListener("realmPageSearch", (event) => {
      if (event.detail?.page !== "customize") return;

      filterCustomizeFeatures(event.detail.query || "");
    });

    function updateNavbarPlaceholder() {
      const searchInput = document.getElementById("realmSearchInput");

      if (!searchInput) return false;

      searchInput.placeholder = "Search customize options...";
      searchInput.dataset.i18nPlaceholder = "search.customize.placeholder";

      return true;
    }

    if (!updateNavbarPlaceholder()) {
      window.addEventListener("realmNavbarReady", updateNavbarPlaceholder);
      setTimeout(updateNavbarPlaceholder, 900);
    }
  }

  function filterCustomizeFeatures(query) {
    const cleanQuery = String(query || "").trim().toLowerCase();
    const features = document.querySelectorAll("[data-feature]");

    let visibleCount = 0;

    features.forEach((feature) => {
      const searchText = (
        feature.dataset.search ||
        feature.textContent ||
        ""
      ).toLowerCase();

      const matches = !cleanQuery || searchText.includes(cleanQuery);

      feature.classList.toggle("realm-hidden-by-search", !matches);

      if (matches) {
        visibleCount++;
      }
    });

    if (noResultsText) {
      noResultsText.classList.toggle("show", visibleCount === 0);
    }
  }

  function setupReset() {
    resetAllBtn?.addEventListener("click", () => {
      const keys = [
        STORAGE.accent,
        STORAGE.customAccentPresets,
        STORAGE.tabColor,
        STORAGE.background,
        STORAGE.savedBackgrounds,
        STORAGE.pageTheme,
        STORAGE.glow,
        STORAGE.blur,
        STORAGE.cardStyle,
        STORAGE.radius,
        STORAGE.fontSize,
        STORAGE.layout,
        STORAGE.animations,
        STORAGE.density,
        STORAGE.themePresets,
        EXTENDED_STORAGE.cardColor,
        EXTENDED_STORAGE.cardEffect,
        EXTENDED_STORAGE.cardGradientOne,
        EXTENDED_STORAGE.cardGradientTwo,
        EXTENDED_STORAGE.cardGradientDirection
      ];

      keys.forEach((key) => {
        removeStorageValue(key);
      });

      RealmTheme?.resetTheme?.();

      renderColorButtons();
      renderCardColors();
      renderSavedBackgrounds();
      renderThemePresets();
      syncEverything();

      showToast("Customize settings reset");
    });
  }
});