
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   USER ONBOARDING ENGINE
========================================= */

(() => {
  const STORAGE_KEY = "fasal_mitra_profile_v1";

  const $ = (id) => document.getElementById(id);

  const STATES = [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal"
  ];

  const LANGUAGES = [
    ["auto", "Auto Detect"],
    ["hinglish", "Hinglish"],
    ["en", "English"],
    ["hi", "Hindi"],
    ["kn", "Kannada"],
    ["te", "Telugu"],
    ["ta", "Tamil"],
    ["mr", "Marathi"],
    ["bn", "Bengali"],
    ["gu", "Gujarati"],
    ["pa", "Punjabi"],
    ["ml", "Malayalam"],
    ["or", "Odia"],
    ["ur", "Urdu"],
    ["ja", "Japanese"]
  ];

  let profile = null;

  function saveProfile(data) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
      );
      profile = data;
      return true;
    } catch (error) {
      console.error("Profile save failed:", error);
      return false;
    }
  }

  function getProfile() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;

      const parsed = JSON.parse(saved);

      if (
        !parsed ||
        typeof parsed.name !== "string" ||
        !["farmer", "student"].includes(parsed.role)
      ) {
        return null;
      }

      return parsed;
    } catch (error) {
      return null;
    }
  }

  function showWelcome(data) {
    const welcome = $("personal-welcome");

    if (!welcome) return;

    const messages = {
      hinglish: `Namaste ${data.name}! Fasal Mitra Ultra mein aapka swagat hai. 🌱`,
      en: `Welcome, ${data.name}! Let's grow smarter together. 🌱`,
      hi: `नमस्ते ${data.name}! फसल मित्र में आपका स्वागत है। 🌱`,
      kn: `ನಮಸ್ಕಾರ ${data.name}! ಫಸಲ್ ಮಿತ್ರಕ್ಕೆ ಸ್ವಾಗತ. 🌱`
    };

    const language = data.language === "auto"
      ? (window.FasalLanguage?.get() || "en")
      : data.language;

    welcome.textContent =
      messages[language] || messages.en;

    welcome.hidden = false;
  }

  function openApp(data) {
    const onboarding = $("onboarding-screen");
    const app = $("main-app");

    if (onboarding) onboarding.hidden = true;
    if (app) app.hidden = false;

    showWelcome(data);

    window.dispatchEvent(
      new CustomEvent("fasal-profile-ready", {
        detail: { ...data }
      })
    );
  }

  function populateOptions() {
    const stateSelect = $("user-state");
    const languageSelect = $("user-language");

    if (stateSelect) {
      stateSelect.innerHTML =
        '<option value="">Select your state</option>';

      STATES.forEach(state => {
        const option = document.createElement("option");
        option.value = state;
        option.textContent = state;
        stateSelect.appendChild(option);
      });
    }

    if (languageSelect) {
      languageSelect.innerHTML = "";

      LANGUAGES.forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        languageSelect.appendChild(option);
      });

      languageSelect.value = "auto";
    }
  }

  function initialize() {
    populateOptions();

    const existingProfile = getProfile();

    if (existingProfile) {
      profile = existingProfile;

      if (window.FasalLanguage) {
        window.FasalLanguage.set(existingProfile.language);
      }

      openApp(existingProfile);
      return;
    }

    const onboarding = $("onboarding-screen");
    const app = $("main-app");

    if (onboarding) onboarding.hidden = false;
    if (app) app.hidden = true;

    const form = $("onboarding-form");

    if (!form) {
      console.error("Onboarding form not found");
      return;
    }

    form.addEventListener("submit", event => {
      event.preventDefault();

      const name = $("user-name")?.value.trim();
      const role = document.querySelector(
        'input[name="user-role"]:checked'
      )?.value;

      const state = $("user-state")?.value;
      const language = $("user-language")?.value || "auto";

      if (!name || !role || !state) {
        alert("Please complete all required fields.");
        return;
      }

      const data = {
        name: name.slice(0, 40),
        role,
        state,
        language,
        createdAt: new Date().toISOString()
      };

      if (!saveProfile(data)) {
        alert("Could not save your profile. Please try again.");
        return;
      }

      if (window.FasalLanguage) {
        window.FasalLanguage.set(language);
      }

      openApp(data);
    });
  }

  window.FasalOnboarding = {
    getProfile,
    reset: () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
        profile = null;
        location.reload();
      } catch (error) {
        console.error("Could not reset profile:", error);
      }
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }

})();
