
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   MAIN APP CONTROLLER
========================================= */

const $ = (id) => document.getElementById(id);

const STORAGE_KEY = "fasalMitraUltraProfile";

const state = {
  profile: null,
  selectedImage: null,
  activeSection: "home"
};

/* =========================================
   LANGUAGE GREETINGS
========================================= */

const greetings = {
  en: (name) => `Hello ${name}! Welcome to Fasal Mitra.`,
  hi: (name) => `नमस्ते ${name}! Fasal Mitra में आपका स्वागत है।`,
  kn: (name) => `ನಮಸ್ಕಾರ ${name}! Fasal Mitra ಗೆ ಸ್ವಾಗತ.`,
  te: (name) => `నమస్కారం ${name}! Fasal Mitra కు స్వాగతం.`,
  ta: (name) => `வணக்கம் ${name}! Fasal Mitra-க்கு வரவேற்கிறோம்.`,
  mr: (name) => `नमस्कार ${name}! Fasal Mitra मध्ये स्वागत आहे.`,
  bn: (name) => `নমস্কার ${name}! Fasal Mitra-তে স্বাগতম।`,
  gu: (name) => `નમસ્તે ${name}! Fasal Mitra માં સ્વાગત છે.`,
  pa: (name) => `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${name}! Fasal Mitra ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ।`,
  ml: (name) => `നമസ്കാരം ${name}! Fasal Mitra-യിലേക്ക് സ്വാഗതം.`,
  or: (name) => `ନମସ୍କାର ${name}! Fasal Mitra କୁ ସ୍ୱାଗତ।`,
  ur: (name) => `السلام علیکم ${name}! Fasal Mitra میں خوش آمدید۔`,
  ja: (name) => `こんにちは ${name}さん！Fasal Mitraへようこそ。`
};

/* =========================================
   PROFILE STORAGE
========================================= */

function loadProfile() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return null;

    const profile = JSON.parse(saved);

    if (
      !profile ||
      typeof profile.name !== "string" ||
      typeof profile.language !== "string"
    ) {
      return null;
    }

    return profile;
  } catch (error) {
    console.error("Profile loading failed:", error);
    return null;
  }
}

function saveProfile(profile) {
  state.profile = profile;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error("Profile saving failed:", error);
  }

  document.dispatchEvent(
    new CustomEvent("fasal:profile-change", {
      detail: profile
    })
  );
}

function showOnboarding() {
  const modal = $("onboardingModal");

  if (modal) {
    modal.hidden = false;
    modal.classList.add("active");
  }
}

function hideOnboarding() {
  const modal = $("onboardingModal");

  if (modal) {
    modal.hidden = true;
    modal.classList.remove("active");
  }
}

function updateGreeting() {
  const profile = state.profile;

  if (!profile) return;

  const language = profile.language || "en";
  const greeting = greetings[language] || greetings.en;

  const title = $("welcomeTitle");
  const subtitle = $("welcomeSubtitle");
  const assistantGreeting = $("assistantGreeting");

  const message = greeting(profile.name);

  if (title) title.textContent = message;
  if (assistantGreeting) assistantGreeting.textContent = message;

  if (subtitle) {
    subtitle.textContent =
      profile.role === "farmer"
        ? "Your smart farming companion is ready."
        : "Explore agriculture with AI-powered learning.";
  }

  document.documentElement.lang = language;
}

/* =========================================
   ONBOARDING FORM
========================================= */

function setupOnboarding() {
  const form = $("onboardingForm");

  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = $("userName")?.value.trim();
    const role = $("userRole")?.value;
    const region = $("userState")?.value;
    const language = $("userLanguage")?.value || "en";

    if (!name) {
      alert("Please enter your name.");
      return;
    }

    if (!role || !region) {
      alert("Please complete your profile.");
      return;
    }

    const profile = {
      name: name.slice(0, 50),
      role,
      region,
      language
    };

    saveProfile(profile);
    updateGreeting();
    hideOnboarding();
  });
}

/* =========================================
   NAVIGATION
========================================= */

function showSection(sectionName) {
  const validSections = [
    "home",
    "assistant",
    "insects",
    "diseases",
    "crops"
  ];

  if (!validSections.includes(sectionName)) return;

  state.activeSection = sectionName;

  document.querySelectorAll("[data-section]").forEach((section) => {
    section.hidden = section.dataset.section !== sectionName;
  });

  document.querySelectorAll("[data-nav]").forEach((button) => {
    const active = button.dataset.nav === sectionName;

    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });

  document.dispatchEvent(
    new CustomEvent("fasal:section-change", {
      detail: { section: sectionName }
    })
  );

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function setupNavigation() {
  document.addEventListener("click", (event) => {
    const navButton = event.target.closest("[data-nav]");
    const sectionButton = event.target.closest("[data-open-section]");

    if (navButton) {
      showSection(navButton.dataset.nav);
      return;
    }

    if (sectionButton) {
      showSection(sectionButton.dataset.openSection);
    }
  });

  document.querySelectorAll("[data-section]").forEach((section) => {
    section.hidden = section.dataset.section !== "home";
  });
}

/* =========================================
   ATTACHMENT MENU
========================================= */

function setupAttachments() {
  const attachmentButton = $("attachmentBtn");
  const attachmentMenu = $("attachmentMenu");
  const cameraButton = $("cameraBtn");
  const galleryButton = $("galleryBtn");

  const cameraInput = $("cameraInput");
  const galleryInput = $("galleryInput");

  if (attachmentButton && attachmentMenu) {
    attachmentButton.addEventListener("click", (event) => {
      event.stopPropagation();

      const isOpen = !attachmentMenu.hidden;

      attachmentMenu.hidden = isOpen;
      attachmentButton.setAttribute(
        "aria-expanded",
        String(!isOpen)
      );
    });

    document.addEventListener("click", (event) => {
      if (
        !attachmentMenu.contains(event.target) &&
        !attachmentButton.contains(event.target)
      ) {
        attachmentMenu.hidden = true;
        attachmentButton.setAttribute("aria-expanded", "false");
      }
    });
  }

  cameraButton?.addEventListener("click", () => {
    attachmentMenu.hidden = true;
    cameraInput?.click();
  });

  galleryButton?.addEventListener("click", () => {
    attachmentMenu.hidden = true;
    galleryInput?.click();
  });

  cameraInput?.addEventListener("change", handleImageSelection);
  galleryInput?.addEventListener("change", handleImageSelection);
}

/* =========================================
   IMAGE PREVIEW
========================================= */

function handleImageSelection(event) {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select a valid image.");
    event.target.value = "";
    return;
  }

  const MAX_SIZE = 10 * 1024 * 1024;

  if (file.size > MAX_SIZE) {
    alert("Image must be smaller than 10 MB.");
    event.target.value = "";
    return;
  }

  state.selectedImage = file;

  const previewContainer = $("imagePreviewContainer");
  const previewImage = $("imagePreview");

  if (!previewContainer || !previewImage) return;

  if (previewImage.dataset.objectUrl) {
    URL.revokeObjectURL(previewImage.dataset.objectUrl);
  }

  const imageUrl = URL.createObjectURL(file);

  previewImage.src = imageUrl;
  previewImage.dataset.objectUrl = imageUrl;

  previewContainer.hidden = false;

  document.dispatchEvent(
    new CustomEvent("fasal:image-selected", {
      detail: { file }
    })
  );

  event.target.value = "";
}

function removeSelectedImage() {
  state.selectedImage = null;

  const previewContainer = $("imagePreviewContainer");
  const previewImage = $("imagePreview");

  if (previewImage) {
    if (previewImage.dataset.objectUrl) {
      URL.revokeObjectURL(previewImage.dataset.objectUrl);
    }

    previewImage.src = "";
    delete previewImage.dataset.objectUrl;
  }

  if (previewContainer) {
    previewContainer.hidden = true;
  }

  document.dispatchEvent(
    new CustomEvent("fasal:image-removed")
  );
}

function setupImageRemoval() {
  $("removeImageBtn")?.addEventListener(
    "click",
    removeSelectedImage
  );
}

/* =========================================
   QUICK PROMPTS
========================================= */

function setupQuickPrompts() {
  document.addEventListener("click", (event) => {
    const promptButton = event.target.closest("[data-prompt]");

    if (!promptButton) return;

    const prompt = promptButton.dataset.prompt;

    if (!prompt) return;

    showSection("assistant");

    document.dispatchEvent(
      new CustomEvent("fasal:quick-prompt", {
        detail: { prompt }
      })
    );
  });
}

/* =========================================
   LANGUAGE CHANGE
========================================= */

function setupLanguageButton() {
  $("languageQuickBtn")?.addEventListener("click", () => {
    const languageSelect = $("userLanguage");

    if (!languageSelect) return;

    const currentLanguage = state.profile?.language || "en";

    languageSelect.value = currentLanguage;

    showOnboarding();

    const nameInput = $("userName");
    const roleInput = $("userRole");
    const regionInput = $("userState");

    if (nameInput) nameInput.value = state.profile?.name || "";
    if (roleInput) roleInput.value = state.profile?.role || "";
    if (regionInput) regionInput.value = state.profile?.region || "";
  });
}

/* =========================================
   PROFILE BUTTON
========================================= */

function setupProfileButton() {
  $("profileBtn")?.addEventListener("click", () => {
    showOnboarding();

    if (!state.profile) return;

    if ($("userName")) {
      $("userName").value = state.profile.name;
    }

    if ($("userRole")) {
      $("userRole").value = state.profile.role;
    }

    if ($("userState")) {
      $("userState").value = state.profile.region;
    }

    if ($("userLanguage")) {
      $("userLanguage").value = state.profile.language;
    }
  });
}

/* =========================================
   INITIALIZE APPLICATION
========================================= */

function initializeApp() {
  state.profile = loadProfile();

  setupOnboarding();
  setupNavigation();
  setupAttachments();
  setupImageRemoval();
  setupQuickPrompts();
  setupLanguageButton();
  setupProfileButton();

  if (state.profile) {
    updateGreeting();
    hideOnboarding();
  } else {
    showOnboarding();
  }

  showSection("home");

  document.dispatchEvent(
    new CustomEvent("fasal:app-ready", {
      detail: {
        profile: state.profile
      }
    })
  );

  console.info("Fasal Mitra Ultra initialized.");
}

document.addEventListener("DOMContentLoaded", initializeApp);
