/* ================================
   REALM GLOBAL THEME SYSTEM
   Add this JS to every page
================================ */

(function () {
  "use strict";

  const scriptUrl = document.currentScript?.src || window.location.href;
  const DEFAULT_BACKGROUND_URL = new URL("../../images/login-page-background.jpg", scriptUrl).href;

  const STORAGE = {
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

    cardColor: "realm-custom-card-color",
    cardEffect: "realm-custom-card-effect",
    cardGradientOne: "realm-custom-card-gradient-one",
    cardGradientTwo: "realm-custom-card-gradient-two",
    cardGradientDirection: "realm-custom-card-gradient-direction",

    themePresets: "realm-theme-presets"
  };

  const PRESET_COLORS = {
    purple: { name: "Purple", hex: "#9b5cff" },
    blue: { name: "Blue", hex: "#2f8cff" },
    electricBlue: { name: "Electric Blue", hex: "#0066ff" },
    azure: { name: "Azure", hex: "#00a2ff" },
    cyan: { name: "Cyan", hex: "#00d9ff" },
    teal: { name: "Teal", hex: "#00bfa6" },
    mint: { name: "Mint", hex: "#7fffd4" },
    green: { name: "Green", hex: "#22d37f" },
    lime: { name: "Lime", hex: "#a3ff12" },
    gold: { name: "Gold", hex: "#ffc857" },
    amber: { name: "Amber", hex: "#ffb000" },
    orange: { name: "Orange", hex: "#ff8a2a" },
    coral: { name: "Coral", hex: "#ff6b6b" },
    red: { name: "Red", hex: "#ff3b5f" },
    crimson: { name: "Crimson", hex: "#dc143c" },
    rose: { name: "Rose", hex: "#ff4f81" },
    pink: { name: "Pink", hex: "#ff4fd8" },
    magenta: { name: "Magenta", hex: "#d946ef" },
    violet: { name: "Violet", hex: "#6d5dfc" },
    indigo: { name: "Indigo", hex: "#4f46e5" },
    lavender: { name: "Lavender", hex: "#b794f4" },
    silver: { name: "Silver", hex: "#cbd5e1" },
    white: { name: "White", hex: "#ffffff" }
  };

  const BACKGROUNDS = {
    default: `url("${DEFAULT_BACKGROUND_URL}")`,
    "purple-gradient": "linear-gradient(135deg, #10001f, #7b2cff, #050509)",
    "blue-gradient": "linear-gradient(135deg, #00142f, #188cff, #050509)",
    "red-gradient": "linear-gradient(135deg, #300008, #ff3156, #050509)",
    "green-gradient": "linear-gradient(135deg, #001e13, #22d37f, #050509)",
    "gold-gradient": "linear-gradient(135deg, #2e1f00, #ffc857, #050509)",
    "cyber-gradient": "linear-gradient(135deg, #001d22, #00f5ff, #ff2cdf)",
    "void-gradient": "radial-gradient(circle, #2e2e38, #030305 70%)"
  };

  const DEFAULTS = {
    accent: PRESET_COLORS.purple.hex,
    background: "default",
    pageTheme: "dark",
    glow: "normal",
    blur: "medium",
    cardStyle: "glass",
    radius: "smooth",
    fontSize: "default",
    layout: "grid",
    animations: "on",
    density: "comfortable",

    cardColor: "default",
    cardEffect: "soft-shadow",
    cardGradientOne: PRESET_COLORS.purple.hex,
    cardGradientTwo: "#050508",
    cardGradientDirection: "135deg"
  };

  /* ================================
     STORAGE HELPERS
  ================================ */

  function readStorage(key, fallback = "") {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      console.warn("REALM theme: localStorage save failed.");
      return false;
    }
  }

  function removeStorage(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      console.warn("REALM theme: localStorage remove failed.");
      return false;
    }
  }

  function readJsonStorage(key, fallback) {
    try {
      const parsed = JSON.parse(readStorage(key, ""));

      if (parsed === null || parsed === undefined) {
        return fallback;
      }

      return parsed;
    } catch {
      return fallback;
    }
  }

  function writeJsonStorage(key, value) {
    return writeStorage(key, JSON.stringify(value));
  }

  /* ================================
     COLOR HELPERS
  ================================ */

  function normalizeHex(hex) {
    if (!hex || typeof hex !== "string") return DEFAULTS.accent;

    let cleanHex = hex.trim();

    if (!cleanHex.startsWith("#")) {
      cleanHex = `#${cleanHex}`;
    }

    if (/^#[0-9a-fA-F]{3}$/.test(cleanHex)) {
      cleanHex = cleanHex
        .split("")
        .map((char, index) => (index === 0 ? char : char + char))
        .join("");
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(cleanHex)) {
      return DEFAULTS.accent;
    }

    return cleanHex.toLowerCase();
  }

  function isHexColor(value) {
    if (!value || typeof value !== "string") return false;

    const cleanValue = value.trim();

    return /^#[0-9a-fA-F]{3}$/.test(cleanValue) || /^#[0-9a-fA-F]{6}$/.test(cleanValue);
  }

  function hexToRgb(hex) {
    const cleanHex = normalizeHex(hex).replace("#", "");
    const number = parseInt(cleanHex, 16);

    return {
      r: (number >> 16) & 255,
      g: (number >> 8) & 255,
      b: number & 255
    };
  }

  function hexToRgba(hex, alpha = 1) {
    const rgb = hexToRgb(hex);
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
  }

  function setAccentVars(hex) {
    const finalHex = normalizeHex(hex);
    const rgb = hexToRgb(finalHex);
    const root = document.documentElement;

    root.style.setProperty("--realm-accent", finalHex);
    root.style.setProperty("--realm-accent-rgb", `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    root.style.setProperty("--realm-accent-soft", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.24)`);
    root.style.setProperty("--realm-accent-mid", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.42)`);
    root.style.setProperty("--realm-accent-strong", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.72)`);
  }

  function setTabVars(hex) {
    const finalHex = normalizeHex(hex);
    const rgb = hexToRgb(finalHex);
    const root = document.documentElement;

    root.style.setProperty("--realm-tab-color", finalHex);
    root.style.setProperty("--realm-tab-rgb", `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    root.style.setProperty("--realm-tab-soft", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.22)`);
    root.style.setProperty("--realm-tab-mid", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.45)`);
    root.style.setProperty("--realm-tab-strong", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.75)`);
  }

  /* ================================
     BACKGROUND HELPERS
  ================================ */

  function normalizeBackgroundValue(value) {
    if (!value || typeof value !== "string") {
      return DEFAULTS.background;
    }

    const cleanValue = value.trim();

    if (!cleanValue) {
      return DEFAULTS.background;
    }

    if (cleanValue.startsWith("data:image")) {
      return cleanValue;
    }

    if (cleanValue.startsWith("color:")) {
      const color = cleanValue.replace("color:", "").trim();
      return `color:${normalizeHex(color)}`;
    }

    if (isHexColor(cleanValue)) {
      return `color:${normalizeHex(cleanValue)}`;
    }

    return cleanValue;
  }

  function getReadableBackgroundName(value) {
    const finalValue = normalizeBackgroundValue(value);

    if (finalValue === "default") return "Default Background";

    if (BACKGROUNDS[finalValue]) {
      return finalValue
        .replace("-gradient", "")
        .replace(/-/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
    }

    if (finalValue.startsWith("color:")) {
      return finalValue.replace("color:", "").toUpperCase();
    }

    if (finalValue.startsWith("data:image")) {
      return "Uploaded Image";
    }

    if (
      finalValue.startsWith("linear-gradient") ||
      finalValue.startsWith("radial-gradient")
    ) {
      return "Custom Gradient";
    }

    return "Custom Background";
  }

  function getBackgroundValue(value) {
    const savedBackground = normalizeBackgroundValue(value);

    if (savedBackground.startsWith("data:image")) {
      return `url("${savedBackground}")`;
    }

    if (savedBackground.startsWith("color:")) {
      const color = normalizeHex(savedBackground.replace("color:", ""));
      return `linear-gradient(135deg, ${color}, ${color})`;
    }

    if (
      savedBackground.startsWith("linear-gradient") ||
      savedBackground.startsWith("radial-gradient")
    ) {
      return savedBackground;
    }

    return BACKGROUNDS[savedBackground] || BACKGROUNDS.default;
  }

  function applyBackground(value) {
    const backgroundValue = getBackgroundValue(value);
    const normalizedValue = normalizeBackgroundValue(value);

    document.documentElement.style.setProperty("--realm-global-bg-image", backgroundValue);
    document.documentElement.style.setProperty("--customize-bg-image", backgroundValue);

    if (normalizedValue.startsWith("color:")) {
      document.documentElement.style.setProperty(
        "--realm-page-bg",
        normalizeHex(normalizedValue.replace("color:", ""))
      );
    }
  }

  /* ================================
     CARD HELPERS
  ================================ */

  function getCardOpacity(cardStyle, cardEffect) {
    if (cardEffect === "frosted") return 0.18;
    if (cardStyle === "solid") return 0.96;
    if (cardStyle === "compact") return 0.72;
    return 0.68;
  }

  function getDefaultCardBg(cardStyle) {
    if (cardStyle === "solid") {
      return "rgba(7, 7, 12, 0.92)";
    }

    if (cardStyle === "compact") {
      return "rgba(10, 10, 18, 0.62)";
    }

    return "rgba(10, 10, 18, 0.56)";
  }

  function getCardShadow(cardEffect) {
    if (cardEffect === "flat") {
      return "none";
    }

    if (cardEffect === "strong-shadow") {
      return "0 28px 80px rgba(0, 0, 0, 0.62)";
    }

    if (cardEffect === "glow") {
      return "0 0 34px var(--realm-accent-soft), 0 26px 72px rgba(0, 0, 0, 0.42)";
    }

    if (cardEffect === "neon-border") {
      return "0 0 0 1px var(--realm-accent-mid) inset, 0 0 34px var(--realm-accent-soft), 0 26px 72px rgba(0, 0, 0, 0.42)";
    }

    return "0 16px 42px rgba(0, 0, 0, 0.26)";
  }

  function applyCardVariables(settings = getCurrentSettings()) {
    const cardColor = settings.cardColor || DEFAULTS.cardColor;
    const cardEffect = settings.cardEffect || DEFAULTS.cardEffect;
    const cardStyle = settings.cardStyle || DEFAULTS.cardStyle;

    const gradientOne = normalizeHex(settings.cardGradientOne || DEFAULTS.cardGradientOne);
    const gradientTwo = normalizeHex(settings.cardGradientTwo || DEFAULTS.cardGradientTwo);
    const gradientDirection = settings.cardGradientDirection || DEFAULTS.cardGradientDirection;

    const opacity = getCardOpacity(cardStyle, cardEffect);

    let cardBg = getDefaultCardBg(cardStyle);
    let cardBorder = "rgba(255, 255, 255, 0.13)";
    let cardShadow = getCardShadow(cardEffect);

    const gradient = `linear-gradient(${gradientDirection}, ${gradientOne}, ${gradientTwo})`;

    if (cardColor === "frost") {
      cardBg = "rgba(255, 255, 255, 0.13)";
      cardBorder = "rgba(255, 255, 255, 0.28)";
    } else if (cardColor !== "default" && isHexColor(cardColor)) {
      const finalColor = normalizeHex(cardColor);
      cardBg = hexToRgba(finalColor, opacity);
      cardBorder = hexToRgba(finalColor, 0.95);
    }

    if (cardEffect === "gradient") {
      cardBg = gradient;
    }

    if (cardEffect === "neon-border") {
      cardBorder = "var(--realm-accent-mid)";
    }

    document.documentElement.style.setProperty("--realm-card-opacity", String(opacity));
    document.documentElement.style.setProperty("--realm-custom-card-bg", cardBg);
    document.documentElement.style.setProperty("--realm-custom-card-border", cardBorder);
    document.documentElement.style.setProperty("--realm-custom-card-shadow", cardShadow);
    document.documentElement.style.setProperty("--realm-custom-card-gradient", gradient);

    if (document.body) {
      document.body.style.setProperty("--realm-card-opacity", String(opacity));
      document.body.style.setProperty("--realm-custom-card-bg", cardBg);
      document.body.style.setProperty("--realm-custom-card-border", cardBorder);
      document.body.style.setProperty("--realm-custom-card-shadow", cardShadow);
      document.body.style.setProperty("--realm-custom-card-gradient", gradient);
      document.body.dataset.cardEffect = cardEffect;
    }
  }

  /* ================================
     EVENTS
  ================================ */

  function emitThemeChange() {
    window.dispatchEvent(
      new CustomEvent("realmThemeChanged", {
        detail: getCurrentSettings()
      })
    );
  }

  /* ================================
     CUSTOM ACCENT PRESETS
  ================================ */

  function getCustomAccentPresets() {
    const parsed = readJsonStorage(STORAGE.customAccentPresets, []);

    if (!Array.isArray(parsed)) return [];

    return [...new Set(parsed.map(normalizeHex))].filter(Boolean);
  }

  function addCustomAccentPreset(hex) {
    const finalHex = normalizeHex(hex);
    const defaultHexes = Object.values(PRESET_COLORS).map((color) => normalizeHex(color.hex));

    if (defaultHexes.includes(finalHex)) {
      return getCustomAccentPresets();
    }

    const current = getCustomAccentPresets().filter((color) => color !== finalHex);
    const updated = [finalHex, ...current].slice(0, 18);

    writeJsonStorage(STORAGE.customAccentPresets, updated);

    return updated;
  }

  function removeCustomAccentPreset(hex) {
    const finalHex = normalizeHex(hex);
    const updated = getCustomAccentPresets().filter((color) => color !== finalHex);

    writeJsonStorage(STORAGE.customAccentPresets, updated);

    return updated;
  }

  function clearCustomAccentPresets() {
    writeJsonStorage(STORAGE.customAccentPresets, []);
    return [];
  }

  /* ================================
     SAVED BACKGROUND PRESETS
  ================================ */

  function getSavedBackgroundPresets() {
    const parsed = readJsonStorage(STORAGE.savedBackgrounds, []);

    if (!Array.isArray(parsed)) return [];

    const seen = new Set();

    return parsed
      .filter((item) => item && typeof item === "object")
      .map((item) => {
        const value = normalizeBackgroundValue(item.value);
        const id = item.id || createBackgroundId(value);

        return {
          id,
          name: item.name || getReadableBackgroundName(value),
          value,
          type: item.type || getBackgroundType(value),
          savedAt: item.savedAt || new Date().toISOString()
        };
      })
      .filter((item) => {
        if (seen.has(item.value)) return false;

        seen.add(item.value);
        return true;
      });
  }

  function getBackgroundType(value) {
    const finalValue = normalizeBackgroundValue(value);

    if (finalValue.startsWith("data:image")) return "image";
    if (finalValue.startsWith("color:")) return "color";
    if (
      finalValue.startsWith("linear-gradient") ||
      finalValue.startsWith("radial-gradient") ||
      BACKGROUNDS[finalValue]
    ) {
      return "gradient";
    }

    return "background";
  }

  function createBackgroundId(value) {
    let hash = 0;
    const text = normalizeBackgroundValue(value);

    for (let index = 0; index < text.length; index += 1) {
      hash = (hash << 5) - hash + text.charCodeAt(index);
      hash |= 0;
    }

    return `bg-${Math.abs(hash)}`;
  }

  function addSavedBackgroundPreset(value, name = "") {
    const finalValue = normalizeBackgroundValue(value);
    const current = getSavedBackgroundPresets().filter((item) => item.value !== finalValue);

    const newItem = {
      id: createBackgroundId(finalValue),
      name: name || getReadableBackgroundName(finalValue),
      value: finalValue,
      type: getBackgroundType(finalValue),
      savedAt: new Date().toISOString()
    };

    const updated = [newItem, ...current].slice(0, 24);

    writeJsonStorage(STORAGE.savedBackgrounds, updated);

    return updated;
  }

  function removeSavedBackgroundPreset(idOrValue) {
    const cleanValue = normalizeBackgroundValue(idOrValue);

    const updated = getSavedBackgroundPresets().filter((item) => {
      return item.id !== idOrValue && item.value !== cleanValue;
    });

    writeJsonStorage(STORAGE.savedBackgrounds, updated);

    return updated;
  }

  function clearSavedBackgroundPresets() {
    writeJsonStorage(STORAGE.savedBackgrounds, []);
    return [];
  }

  /* ================================
     SETTERS
  ================================ */

  function setAccentColor(hex, shouldSave = true) {
    const finalHex = normalizeHex(hex);

    if (shouldSave) {
      writeStorage(STORAGE.accent, finalHex);
    }

    setAccentVars(finalHex);

    const savedTabColor = readStorage(STORAGE.tabColor, "");

    if (!savedTabColor) {
      setTabVars(finalHex);
    }

    applyCardVariables();
    emitThemeChange();
  }

  function setTabColor(value, shouldSave = true) {
    if (value === "accent") {
      removeStorage(STORAGE.tabColor);

      const accent = readStorage(STORAGE.accent, DEFAULTS.accent);
      setTabVars(accent);
      applyCardVariables();
      emitThemeChange();
      return;
    }

    const finalHex = normalizeHex(value);

    if (shouldSave) {
      writeStorage(STORAGE.tabColor, finalHex);
    }

    setTabVars(finalHex);
    applyCardVariables();
    emitThemeChange();
  }

  function setBackground(value, shouldSave = true, shouldSavePreset = false, presetName = "") {
    const finalValue = normalizeBackgroundValue(value);

    if (shouldSave) {
      writeStorage(STORAGE.background, finalValue);
    }

    if (shouldSavePreset) {
      addSavedBackgroundPreset(finalValue, presetName);
    }

    applyBackground(finalValue);
    applyCardVariables();
    emitThemeChange();
  }

  function setBackgroundColor(hex, shouldSave = true, shouldSavePreset = true) {
    const finalValue = `color:${normalizeHex(hex)}`;

    setBackground(finalValue, shouldSave, shouldSavePreset, normalizeHex(hex).toUpperCase());
  }

  function setCardColor(value, shouldSave = true) {
    const finalValue = value === "default" || value === "frost"
      ? value
      : normalizeHex(value);

    if (shouldSave) {
      writeStorage(STORAGE.cardColor, finalValue);
    }

    applyCardVariables();
    emitThemeChange();
  }

  function setCardEffect(value, shouldSave = true) {
    const allowed = [
      "flat",
      "soft-shadow",
      "strong-shadow",
      "glow",
      "neon-border",
      "frosted",
      "gradient"
    ];

    const finalValue = allowed.includes(value) ? value : DEFAULTS.cardEffect;

    if (shouldSave) {
      writeStorage(STORAGE.cardEffect, finalValue);
    }

    applyCardVariables();
    emitThemeChange();
  }

  function setCardGradient(colorOne, colorTwo, direction = "135deg", shouldSave = true) {
    const finalColorOne = normalizeHex(colorOne);
    const finalColorTwo = normalizeHex(colorTwo);
    const finalDirection = String(direction || "135deg");

    if (shouldSave) {
      writeStorage(STORAGE.cardGradientOne, finalColorOne);
      writeStorage(STORAGE.cardGradientTwo, finalColorTwo);
      writeStorage(STORAGE.cardGradientDirection, finalDirection);
      writeStorage(STORAGE.cardEffect, "gradient");
    }

    applyCardVariables();
    emitThemeChange();
  }

  function setSetting(settingName, value, shouldSave = true) {
    if (!STORAGE[settingName]) return;

    if (settingName === "cardColor") {
      setCardColor(value, shouldSave);
      return;
    }

    if (settingName === "cardEffect") {
      setCardEffect(value, shouldSave);
      return;
    }

    if (shouldSave) {
      writeStorage(STORAGE[settingName], value);
    }

    applyDatasetSetting(settingName, value, DEFAULTS[settingName] || value);

    if (
      settingName === "cardStyle" ||
      settingName === "glow" ||
      settingName === "blur" ||
      settingName === "pageTheme"
    ) {
      applyCardVariables();
    }

    emitThemeChange();
  }

  function applyDatasetSetting(settingName, value, fallback) {
    if (!document.body) return;

    const finalValue = value || fallback;
    document.body.dataset[settingName] = finalValue;
  }

  /* ================================
     CURRENT SETTINGS / PRESETS
  ================================ */

  function getCurrentSettings() {
    const accent = readStorage(STORAGE.accent, DEFAULTS.accent);
    const tabColor = readStorage(STORAGE.tabColor, "");

    return {
      accent,
      tabColor,
      background: readStorage(STORAGE.background, DEFAULTS.background),
      pageTheme: readStorage(STORAGE.pageTheme, DEFAULTS.pageTheme),
      glow: readStorage(STORAGE.glow, DEFAULTS.glow),
      blur: readStorage(STORAGE.blur, DEFAULTS.blur),
      cardStyle: readStorage(STORAGE.cardStyle, DEFAULTS.cardStyle),
      radius: readStorage(STORAGE.radius, DEFAULTS.radius),
      fontSize: readStorage(STORAGE.fontSize, DEFAULTS.fontSize),
      layout: readStorage(STORAGE.layout, DEFAULTS.layout),
      animations: readStorage(STORAGE.animations, DEFAULTS.animations),
      density: readStorage(STORAGE.density, DEFAULTS.density),

      cardColor: readStorage(STORAGE.cardColor, DEFAULTS.cardColor),
      cardEffect: readStorage(STORAGE.cardEffect, DEFAULTS.cardEffect),
      cardGradientOne: readStorage(STORAGE.cardGradientOne, DEFAULTS.cardGradientOne),
      cardGradientTwo: readStorage(STORAGE.cardGradientTwo, DEFAULTS.cardGradientTwo),
      cardGradientDirection: readStorage(STORAGE.cardGradientDirection, DEFAULTS.cardGradientDirection),

      resolvedTabColor: tabColor || accent
    };
  }

  function getThemePresets() {
    const parsed = readJsonStorage(STORAGE.themePresets, []);

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((preset) => preset && typeof preset === "object")
      .slice(0, 4);
  }

  function saveThemePreset(name = "My Preset", slotId = "") {
    const cleanName = String(name || "My Preset").trim().slice(0, 28) || "My Preset";
    const current = getThemePresets();

    const preset = {
      id: slotId || `preset-${Date.now()}`,
      name: cleanName,
      settings: getCurrentSettings(),
      savedAt: new Date().toISOString()
    };

    let updated = [];

    if (slotId) {
      updated = current.map((item) => {
        return item.id === slotId ? preset : item;
      });

      if (!updated.some((item) => item.id === slotId)) {
        updated.unshift(preset);
      }
    } else {
      const withoutSameName = current.filter((item) => {
        return item.name.toLowerCase() !== cleanName.toLowerCase();
      });

      if (withoutSameName.length >= 4) {
        return {
          ok: false,
          reason: "limit",
          message: "You can save only 4 presets.",
          presets: current
        };
      }

      updated = [preset, ...withoutSameName].slice(0, 4);
    }

    writeJsonStorage(STORAGE.themePresets, updated);

    return {
      ok: true,
      preset,
      presets: updated
    };
  }

  function applyThemePreset(presetId) {
    const preset = getThemePresets().find((item) => item.id === presetId);

    if (!preset) {
      return false;
    }

    applySettingsObject(preset.settings || {});
    return true;
  }

  function removeThemePreset(presetId) {
    const updated = getThemePresets().filter((item) => item.id !== presetId);

    writeJsonStorage(STORAGE.themePresets, updated);

    return updated;
  }

  function clearThemePresets() {
    writeJsonStorage(STORAGE.themePresets, []);
    return [];
  }

  function applySettingsObject(settings = {}) {
    if (settings.accent) {
      writeStorage(STORAGE.accent, normalizeHex(settings.accent));
    }

    if (settings.tabColor) {
      writeStorage(STORAGE.tabColor, normalizeHex(settings.tabColor));
    } else {
      removeStorage(STORAGE.tabColor);
    }

    if (settings.background) {
      writeStorage(STORAGE.background, normalizeBackgroundValue(settings.background));
    }

    [
      "pageTheme",
      "glow",
      "blur",
      "cardStyle",
      "radius",
      "fontSize",
      "layout",
      "animations",
      "density",
      "cardColor",
      "cardEffect",
      "cardGradientOne",
      "cardGradientTwo",
      "cardGradientDirection"
    ].forEach((key) => {
      if (settings[key]) {
        const value = key.includes("Gradient") && key !== "cardGradientDirection"
          ? normalizeHex(settings[key])
          : settings[key];

        writeStorage(STORAGE[key], value);
      }
    });

    applySavedTheme();
  }

  /* ================================
     APPLY SAVED THEME
  ================================ */

  function applySavedTheme() {
    const savedAccent = readStorage(STORAGE.accent, DEFAULTS.accent);
    const savedTabColor = readStorage(STORAGE.tabColor, "");
    const savedBackground = readStorage(STORAGE.background, DEFAULTS.background);

    setAccentVars(savedAccent);
    setTabVars(savedTabColor || savedAccent);
    applyBackground(savedBackground);

    if (document.body) {
      document.body.classList.add("realm-theme-loaded");

      applyDatasetSetting("pageTheme", readStorage(STORAGE.pageTheme, DEFAULTS.pageTheme), DEFAULTS.pageTheme);
      applyDatasetSetting("glow", readStorage(STORAGE.glow, DEFAULTS.glow), DEFAULTS.glow);
      applyDatasetSetting("blur", readStorage(STORAGE.blur, DEFAULTS.blur), DEFAULTS.blur);
      applyDatasetSetting("cardStyle", readStorage(STORAGE.cardStyle, DEFAULTS.cardStyle), DEFAULTS.cardStyle);
      applyDatasetSetting("cardEffect", readStorage(STORAGE.cardEffect, DEFAULTS.cardEffect), DEFAULTS.cardEffect);
      applyDatasetSetting("radius", readStorage(STORAGE.radius, DEFAULTS.radius), DEFAULTS.radius);
      applyDatasetSetting("fontSize", readStorage(STORAGE.fontSize, DEFAULTS.fontSize), DEFAULTS.fontSize);
      applyDatasetSetting("layout", readStorage(STORAGE.layout, DEFAULTS.layout), DEFAULTS.layout);
      applyDatasetSetting("density", readStorage(STORAGE.density, DEFAULTS.density), DEFAULTS.density);

      const animations = readStorage(STORAGE.animations, DEFAULTS.animations);
      document.body.classList.toggle("animations-off", animations === "off");
      document.body.dataset.animations = animations;
    }

    applyCardVariables(getCurrentSettings());
    emitThemeChange();
  }

  function resetAllThemeSettings() {
    Object.values(STORAGE).forEach(removeStorage);

    writeStorage(STORAGE.accent, DEFAULTS.accent);
    writeStorage(STORAGE.background, DEFAULTS.background);
    writeStorage(STORAGE.pageTheme, DEFAULTS.pageTheme);
    writeStorage(STORAGE.glow, DEFAULTS.glow);
    writeStorage(STORAGE.blur, DEFAULTS.blur);
    writeStorage(STORAGE.cardStyle, DEFAULTS.cardStyle);
    writeStorage(STORAGE.radius, DEFAULTS.radius);
    writeStorage(STORAGE.fontSize, DEFAULTS.fontSize);
    writeStorage(STORAGE.layout, DEFAULTS.layout);
    writeStorage(STORAGE.animations, DEFAULTS.animations);
    writeStorage(STORAGE.density, DEFAULTS.density);

    writeStorage(STORAGE.cardColor, DEFAULTS.cardColor);
    writeStorage(STORAGE.cardEffect, DEFAULTS.cardEffect);
    writeStorage(STORAGE.cardGradientOne, DEFAULTS.cardGradientOne);
    writeStorage(STORAGE.cardGradientTwo, DEFAULTS.cardGradientTwo);
    writeStorage(STORAGE.cardGradientDirection, DEFAULTS.cardGradientDirection);

    applySavedTheme();
  }

  /* ================================
     AUTO REFRESH THEME
  ================================ */

  window.addEventListener("storage", (event) => {
    if (!event.key) return;

    if (Object.values(STORAGE).includes(event.key)) {
      applySavedTheme();
    }
  });

  window.addEventListener("realmCustomizeChanged", () => {
    applySavedTheme();
  });

  /* ================================
     PUBLIC API
  ================================ */

  window.RealmTheme = {
    storage: STORAGE,
    presets: PRESET_COLORS,
    backgrounds: BACKGROUNDS,
    defaults: DEFAULTS,

    normalizeHex,
    hexToRgb,
    hexToRgba,
    isHexColor,

    getBackgroundValue,
    normalizeBackgroundValue,
    getReadableBackgroundName,

    getCurrentSettings,

    getCustomAccentPresets,
    addCustomAccentPreset,
    removeCustomAccentPreset,
    clearCustomAccentPresets,

    getSavedBackgroundPresets,
    addSavedBackgroundPreset,
    removeSavedBackgroundPreset,
    clearSavedBackgroundPresets,

    getThemePresets,
    saveThemePreset,
    applyThemePreset,
    removeThemePreset,
    clearThemePresets,

    setAccentColor,
    setTabColor,
    setBackground,
    setBackgroundColor,
    setSetting,

    setCardColor,
    setCardEffect,
    setCardGradient,
    applyCardVariables,

    applySettingsObject,
    applySavedTheme,
    resetAllThemeSettings
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applySavedTheme);
  } else {
    applySavedTheme();
  }
})();