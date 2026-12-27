/* ================================
   HARD STOP FORM SUBMIT REFRESH
================================ */

window.addEventListener(
  "submit",
  (event) => {
    event.preventDefault();
    event.stopPropagation();
    return false;
  },
  true
);

/* ================================
   REGISTER PAGE
   OTP FIRST FLOW
================================ */

console.log("Register JS loaded");

document.addEventListener("DOMContentLoaded", () => {
  const API_BASE_URL = "http://localhost:5000/api/auth";
  const PROFILE_PAGE = "../User%20Profile/profile.html";

  const registerCard = document.getElementById("registerCard");
  const registerForm = document.getElementById("registerForm");
  const formMessage = document.getElementById("formMessage");

  const nameInput = document.getElementById("nameInput");
  const nameMessage = document.getElementById("nameMessage");

  const usernameInput = document.getElementById("usernameInput");
  const usernameMessage = document.getElementById("usernameMessage");

  const emailInput = document.getElementById("emailInput");
  const emailMessage = document.getElementById("emailMessage");
  const sendOtpButton = document.getElementById("sendOtpButton");

  const otpInput = document.getElementById("otpInput");
  const otpMessage = document.getElementById("otpMessage");
  const verifyOtpButton = document.getElementById("verifyOtpButton");

  const passwordInput = document.getElementById("passwordInput");
  const confirmPasswordInput = document.getElementById("confirmPasswordInput");
  const passwordMatchMessage = document.getElementById("passwordMatchMessage");
  const passwordRules = document.getElementById("passwordRules");

  const dobInput = document.getElementById("dobInput");
  const dobMessage = document.getElementById("dobMessage");

  const termsCheckbox = document.getElementById("termsCheckbox");
  const createAccountButton = document.getElementById("createAccountButton");

  const onboardingCard = document.getElementById("onboardingCard");
  const onboardingForm = document.getElementById("onboardingForm");
  const onboardingMessage = document.getElementById("onboardingMessage");

  const bannerInput = document.getElementById("bannerInput");
  const bannerPreview = document.getElementById("bannerPreview");

  const avatarInput = document.getElementById("avatarInput");
  const avatarPreview = document.getElementById("avatarPreview");

  const displayNameInput = document.getElementById("displayNameInput");
  const bioInput = document.getElementById("bioInput");
  const bioCounter = document.getElementById("bioCounter");

  const skipOnboardingButton = document.getElementById("skipOnboardingButton");
  const finishOnboardingButton = document.getElementById("finishOnboardingButton");

  const state = {
    nameValid: false,
    usernameValid: false,
    usernameAvailable: false,

    emailValid: false,
    emailAvailable: false,
    emailOtpSent: false,
    emailVerified: false,

    passwordStrong: false,
    passwordsMatch: false,
    dobValid: false,
    termsAccepted: false,

    currentUser: null,
    avatarDataUrl: "",
    bannerDataUrl: ""
  };

  let usernameCheckTimer = null;
  let emailCheckTimer = null;
  let otpCooldownTimer = null;
  let otpCooldown = 0;

  /* ================================
     UI HELPERS
  ================================ */

  function setMessage(element, text, type = "") {
    if (!element) return;

    element.textContent = text;
    element.className = "field-message";

    if (type) {
      element.classList.add(type);
    }
  }

  function setFormMessage(element, text, type = "") {
    if (!element) return;

    element.textContent = text;
    element.className = "form-message";

    if (text) {
      element.classList.add("show");
    }

    if (type) {
      element.classList.add(type);
    }
  }

  function setInputState(input, stateName) {
    const box = input?.closest(".input-box");

    if (!box) return;

    box.classList.remove("valid", "invalid");

    if (stateName) {
      box.classList.add(stateName);
    }
  }

  async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      credentials: "include",
      ...options
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  }

  /* ================================
     VALIDATION
  ================================ */

  function validateName(value) {
    const name = value.trim();
    return name.length >= 2 && name.length <= 30;
  }

  function validateUsername(value) {
    return /^[a-zA-Z0-9_]{3,20}$/.test(value.trim());
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }

  function getPasswordRules(password) {
    return {
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password)
    };
  }

  function validatePassword(password) {
    return Object.values(getPasswordRules(password)).every(Boolean);
  }

  function validateDob(value) {
    const clean = value.trim();

    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(clean)) {
      return {
        valid: false,
        message: "Use DD/MM/YYYY format."
      };
    }

    const [dayText, monthText, yearText] = clean.split("/");
    const day = Number(dayText);
    const month = Number(monthText);
    const year = Number(yearText);

    const date = new Date(year, month - 1, day);

    const isRealDate =
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day;

    if (!isRealDate) {
      return {
        valid: false,
        message: "Enter a real date."
      };
    }

    const today = new Date();

    if (date > today) {
      return {
        valid: false,
        message: "Date of birth cannot be in the future."
      };
    }

    let age = today.getFullYear() - year;

    const birthdayPassed =
      today.getMonth() > month - 1 ||
      (today.getMonth() === month - 1 && today.getDate() >= day);

    if (!birthdayPassed) {
      age--;
    }

    if (age < 13) {
      return {
        valid: false,
        message: "You must be at least 13 to create an account."
      };
    }

    if (age > 120) {
      return {
        valid: false,
        message: "Enter a valid date of birth."
      };
    }

    return {
      valid: true,
      message: "Date looks good."
    };
  }

  function formatDob(value) {
    const digits = value.replace(/[^\d]/g, "").slice(0, 8);

    if (digits.length <= 2) {
      return digits;
    }

    if (digits.length <= 4) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }

    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  }

  /* ================================
     STATE UPDATES
  ================================ */

  function setDetailsEnabled(enabled) {
    passwordInput.disabled = !enabled;
    confirmPasswordInput.disabled = !enabled;
    dobInput.disabled = !enabled;
    termsCheckbox.disabled = !enabled;

    if (!enabled) {
      setMessage(dobMessage, "Verify email first, then enter DOB.", "warning");
    } else {
      setMessage(dobMessage, "Write your date as DD/MM/YYYY.");
    }
  }

  function updateSendOtpButton() {
    const canSend =
      state.emailValid &&
      state.emailAvailable &&
      !state.emailVerified &&
      otpCooldown <= 0;

    sendOtpButton.disabled = !canSend;

    if (!state.emailOtpSent) {
      sendOtpButton.textContent = "Send OTP";
    }
  }

  function updateCreateButton() {
    const canCreate =
      state.nameValid &&
      state.usernameValid &&
      state.usernameAvailable &&
      state.emailValid &&
      state.emailAvailable &&
      state.emailVerified &&
      state.passwordStrong &&
      state.passwordsMatch &&
      state.dobValid &&
      state.termsAccepted;

    createAccountButton.disabled = !canCreate;
  }

  async function checkAvailability(payload) {
    return apiRequest("/check-availability", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }

  /* ================================
     FIELD HANDLERS
  ================================ */

  function handleNameInput() {
    const name = nameInput.value.trim();

    state.nameValid = validateName(name);

    if (!name) {
      setMessage(nameMessage, "Name can be the same as other users.");
      setInputState(nameInput, "");
    } else if (!state.nameValid) {
      setMessage(nameMessage, "Name must be 2-30 characters.", "error");
      setInputState(nameInput, "invalid");
    } else {
      setMessage(nameMessage, "Name looks good.", "success");
      setInputState(nameInput, "valid");
    }

    updateCreateButton();
  }

  function handleUsernameInput() {
    clearTimeout(usernameCheckTimer);

    let value = usernameInput.value;
    value = value.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20);

    usernameInput.value = value.toLowerCase();

    const username = usernameInput.value.trim();

    state.usernameValid = validateUsername(username);
    state.usernameAvailable = false;

    if (!username) {
      setMessage(usernameMessage, "Username must be unique. Use letters, numbers, and underscore only.");
      setInputState(usernameInput, "");
      updateCreateButton();
      return;
    }

    if (!state.usernameValid) {
      setMessage(usernameMessage, "Username must be 3-20 characters.", "error");
      setInputState(usernameInput, "invalid");
      updateCreateButton();
      return;
    }

    setMessage(usernameMessage, "Checking username...", "warning");
    setInputState(usernameInput, "");

    usernameCheckTimer = setTimeout(async () => {
      try {
        const data = await checkAvailability({ username });

        state.usernameAvailable = data.usernameAvailable;

        if (state.usernameAvailable) {
          setMessage(usernameMessage, "Username is available.", "success");
          setInputState(usernameInput, "valid");
        } else {
          setMessage(usernameMessage, "Username is already in use.", "error");
          setInputState(usernameInput, "invalid");
        }
      } catch (error) {
        setMessage(usernameMessage, "Unable to check username. Is backend running?", "error");
        setInputState(usernameInput, "invalid");
      }

      updateCreateButton();
    }, 500);
  }

  function handleEmailInput() {
    clearTimeout(emailCheckTimer);

    const email = emailInput.value.trim().toLowerCase();

    state.emailValid = validateEmail(email);
    state.emailAvailable = false;
    state.emailVerified = false;
    state.emailOtpSent = false;

    otpInput.disabled = true;
    otpInput.value = "";
    verifyOtpButton.disabled = true;
    verifyOtpButton.textContent = "Verify";

    setDetailsEnabled(false);

    if (!email) {
      setMessage(emailMessage, "Enter a valid email, then send OTP.");
      setInputState(emailInput, "");
      updateSendOtpButton();
      updateCreateButton();
      return;
    }

    if (!state.emailValid) {
      setMessage(emailMessage, "Enter a valid email address.", "error");
      setInputState(emailInput, "invalid");
      updateSendOtpButton();
      updateCreateButton();
      return;
    }

    setMessage(emailMessage, "Checking email...", "warning");
    setInputState(emailInput, "");

    emailCheckTimer = setTimeout(async () => {
      try {
        const data = await checkAvailability({ email });

        state.emailAvailable = data.emailAvailable;

        if (state.emailAvailable) {
          setMessage(emailMessage, "Email is available. Send OTP now.", "success");
          setInputState(emailInput, "valid");
        } else {
          setMessage(emailMessage, "Email is already in use.", "error");
          setInputState(emailInput, "invalid");
        }
      } catch (error) {
        setMessage(emailMessage, "Unable to check email. Is backend running?", "error");
        setInputState(emailInput, "invalid");
      }

      updateSendOtpButton();
      updateCreateButton();
    }, 500);
  }

  function handlePasswordInput() {
    const password = passwordInput.value;
    const rules = getPasswordRules(password);

    Object.entries(rules).forEach(([rule, valid]) => {
      const ruleElement = passwordRules.querySelector(`[data-rule="${rule}"]`);

      if (ruleElement) {
        ruleElement.classList.toggle("valid", valid);
      }
    });

    state.passwordStrong = validatePassword(password);

    setInputState(passwordInput, password ? (state.passwordStrong ? "valid" : "invalid") : "");

    handleConfirmPasswordInput();
    updateCreateButton();
  }

  function handleConfirmPasswordInput() {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    state.passwordsMatch = Boolean(confirmPassword) && password === confirmPassword;

    if (!confirmPassword) {
      setMessage(passwordMatchMessage, "Passwords must match.");
      setInputState(confirmPasswordInput, "");
    } else if (!state.passwordsMatch) {
      setMessage(passwordMatchMessage, "Passwords do not match.", "error");
      setInputState(confirmPasswordInput, "invalid");
    } else {
      setMessage(passwordMatchMessage, "Passwords match.", "success");
      setInputState(confirmPasswordInput, "valid");
    }

    updateCreateButton();
  }

  function handleDobInput() {
    dobInput.value = formatDob(dobInput.value);

    const result = validateDob(dobInput.value);

    state.dobValid = result.valid;

    setMessage(dobMessage, result.message, result.valid ? "success" : "error");
    setInputState(dobInput, dobInput.value ? (result.valid ? "valid" : "invalid") : "");

    updateCreateButton();
  }

  /* ================================
     OTP ACTIONS
  ================================ */

  function startOtpCooldown(seconds = 30) {
    clearInterval(otpCooldownTimer);

    otpCooldown = seconds;
    sendOtpButton.disabled = true;
    sendOtpButton.textContent = `${otpCooldown}s`;

    otpCooldownTimer = setInterval(() => {
      otpCooldown--;

      if (otpCooldown <= 0) {
        clearInterval(otpCooldownTimer);
        sendOtpButton.textContent = state.emailOtpSent ? "Resend OTP" : "Send OTP";
        updateSendOtpButton();
        return;
      }

      sendOtpButton.textContent = `${otpCooldown}s`;
    }, 1000);
  }

  async function sendOtp() {
    console.log("sendOtp() running");

    const email = emailInput.value.trim().toLowerCase();

    if (!state.emailValid || !state.emailAvailable) {
      setMessage(emailMessage, "Enter an available email first.", "error");
      return;
    }

    sendOtpButton.disabled = true;
    sendOtpButton.textContent = "Sending...";

    try {
      const data = await apiRequest("/send-register-otp", {
        method: "POST",
        body: JSON.stringify({ email })
      });

      state.emailOtpSent = true;
      state.emailVerified = false;

      otpInput.disabled = false;
      otpInput.value = "";
      otpInput.focus();

      verifyOtpButton.disabled = true;
      verifyOtpButton.textContent = "Verify";

      setMessage(emailMessage, data.message || "OTP sent.", "success");
      setMessage(otpMessage, "OTP sent. Check your backend terminal and enter it here.", "warning");

      startOtpCooldown(30);
    } catch (error) {
      console.error("Send OTP error:", error);

      setMessage(emailMessage, error.message || "Unable to send OTP.", "error");

      sendOtpButton.textContent = "Send OTP";
      updateSendOtpButton();
    }

    updateCreateButton();
  }

  async function verifyOtp() {
    console.log("verifyOtp() running");

    const email = emailInput.value.trim().toLowerCase();
    const otp = otpInput.value.trim();

    if (!state.emailOtpSent) {
      setMessage(otpMessage, "Send OTP first.", "error");
      return;
    }

    if (otp.length !== 6) {
      setMessage(otpMessage, "Enter the 6-digit OTP.", "error");
      return;
    }

    verifyOtpButton.disabled = true;
    verifyOtpButton.textContent = "Checking...";

    try {
      const data = await apiRequest("/verify-register-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp })
      });

      state.emailVerified = true;

      emailInput.disabled = true;
      sendOtpButton.disabled = true;
      sendOtpButton.textContent = "Verified";

      otpInput.disabled = true;
      verifyOtpButton.disabled = true;
      verifyOtpButton.textContent = "Verified";

      setInputState(emailInput, "valid");
      setInputState(otpInput, "valid");

      setMessage(otpMessage, data.message || "Email verified.", "success");
      setFormMessage(formMessage, "Email verified. Now fill the details below.", "success");

      setDetailsEnabled(true);
    } catch (error) {
      console.error("Verify OTP error:", error);

      state.emailVerified = false;

      verifyOtpButton.disabled = false;
      verifyOtpButton.textContent = "Verify";

      setMessage(otpMessage, error.message || "Unable to verify OTP.", "error");
    }

    updateCreateButton();
  }

  /* ================================
     CREATE ACCOUNT
  ================================ */

  async function submitRegister() {
    console.log("submitRegister() running");

    if (!state.emailVerified) {
      setFormMessage(formMessage, "Verify your email OTP first.", "error");
      return;
    }

    if (createAccountButton.disabled) {
      setFormMessage(formMessage, "Complete all fields correctly first.", "error");
      return;
    }

    createAccountButton.disabled = true;
    createAccountButton.textContent = "Creating...";

    try {
      const data = await apiRequest("/register", {
        method: "POST",
        body: JSON.stringify({
          name: nameInput.value.trim(),
          username: usernameInput.value.trim().toLowerCase(),
          email: emailInput.value.trim().toLowerCase(),
          password: passwordInput.value
        })
      });

      state.currentUser = data.user;

      localStorage.setItem("realm_current_user", JSON.stringify(data.user));

      registerCard.classList.add("hidden");
      onboardingCard.classList.remove("hidden");

      displayNameInput.value = data.user.name || "";
      updateBioCounter();

      setFormMessage(onboardingMessage, "Account created. Set up your profile now.", "success");
    } catch (error) {
      console.error("Create account error:", error);

      createAccountButton.disabled = false;
      createAccountButton.textContent = "Create Account";

      setFormMessage(formMessage, error.message || "Unable to create account.", "error");
    }
  }

  /* ================================
     PASSWORD TOGGLE
  ================================ */

  function setupPasswordToggles() {
    document.querySelectorAll("[data-toggle-password]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();

        const inputId = button.getAttribute("data-toggle-password");
        const input = document.getElementById(inputId);
        const icon = button.querySelector("i");

        if (!input) return;

        const isPassword = input.type === "password";

        input.type = isPassword ? "text" : "password";

        if (icon) {
          icon.className = isPassword ? "bx bx-hide" : "bx bx-show";
        }
      });
    });
  }

  /* ================================
     IMAGE PREVIEW
  ================================ */

  function readImageAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve("");
        return;
      }

      if (!file.type.startsWith("image/")) {
        reject(new Error("Please choose an image file."));
        return;
      }

      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Unable to read image."));

      reader.readAsDataURL(file);
    });
  }

  async function handleAvatarPreview() {
    try {
      const file = avatarInput.files[0];
      const dataUrl = await readImageAsDataUrl(file);

      state.avatarDataUrl = dataUrl;

      if (dataUrl) {
        avatarPreview.src = dataUrl;
      }
    } catch (error) {
      setFormMessage(onboardingMessage, error.message, "error");
    }
  }

  async function handleBannerPreview() {
    try {
      const file = bannerInput.files[0];
      const dataUrl = await readImageAsDataUrl(file);

      state.bannerDataUrl = dataUrl;

      if (dataUrl) {
        bannerPreview.style.backgroundImage = `
          linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent),
          url("${dataUrl}")
        `;
      }
    } catch (error) {
      setFormMessage(onboardingMessage, error.message, "error");
    }
  }

  function updateBioCounter() {
    bioCounter.textContent = `${bioInput.value.length} / 180`;
  }

  /* ================================
     ONBOARDING
  ================================ */

  function saveOnboardingLocally() {
    const user =
      state.currentUser ||
      JSON.parse(localStorage.getItem("realm_current_user") || "null");

    if (!user) return;

    const profileData = {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      displayName: displayNameInput.value.trim() || user.name,
      bio: bioInput.value.trim(),
      avatar: state.avatarDataUrl,
      banner: state.bannerDataUrl,
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(`realm_profile_${user.id}`, JSON.stringify(profileData));
    localStorage.setItem("realm_profile_current", JSON.stringify(profileData));
  }

  function goToProfile() {
    window.location.href = PROFILE_PAGE;
  }

  function submitOnboarding() {
    saveOnboardingLocally();

    setFormMessage(onboardingMessage, "Profile setup saved. Redirecting...", "success");

    setTimeout(goToProfile, 700);
  }

  function skipOnboarding() {
    saveOnboardingLocally();

    setFormMessage(onboardingMessage, "Skipped for now. Redirecting...", "success");

    setTimeout(goToProfile, 500);
  }

  /* ================================
     EVENTS
  ================================ */

  nameInput.addEventListener("input", handleNameInput);
  usernameInput.addEventListener("input", handleUsernameInput);
  emailInput.addEventListener("input", handleEmailInput);

  otpInput.addEventListener("input", () => {
    otpInput.value = otpInput.value.replace(/[^\d]/g, "").slice(0, 6);
    verifyOtpButton.disabled = otpInput.value.length !== 6;
  });

  passwordInput.addEventListener("input", handlePasswordInput);
  confirmPasswordInput.addEventListener("input", handleConfirmPasswordInput);
  dobInput.addEventListener("input", handleDobInput);

  termsCheckbox.addEventListener("change", () => {
    state.termsAccepted = termsCheckbox.checked;
    updateCreateButton();
  });

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    event.stopPropagation();
    return false;
  });

  onboardingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    event.stopPropagation();
    return false;
  });

  avatarInput.addEventListener("change", handleAvatarPreview);
  bannerInput.addEventListener("change", handleBannerPreview);
  bioInput.addEventListener("input", updateBioCounter);

  /* ================================
     GLOBAL BUTTON FUNCTIONS
     USED BY HTML onclick
  ================================ */

  window.sendOtpFromRegisterPage = function (event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    console.log("Send OTP button clicked");
    sendOtp();
    return false;
  };

  window.verifyOtpFromRegisterPage = function (event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    console.log("Verify OTP button clicked");
    verifyOtp();
    return false;
  };

  window.createAccountFromRegisterPage = function (event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    console.log("Create Account button clicked");
    submitRegister();
    return false;
  };

  window.finishOnboardingFromRegisterPage = function (event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    console.log("Finish onboarding clicked");
    submitOnboarding();
    return false;
  };

  window.skipOnboardingFromRegisterPage = function (event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    console.log("Skip onboarding clicked");
    skipOnboarding();
    return false;
  };

  setupPasswordToggles();
  setDetailsEnabled(false);
  updateSendOtpButton();
  updateCreateButton();
  updateBioCounter();
});