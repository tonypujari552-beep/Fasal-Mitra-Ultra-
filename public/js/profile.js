
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   USER PROFILE & ONBOARDING
========================================= */

(() => {
  const STORAGE_KEY = "fasal_mitra_profile_v1";

  const $ = (id) => document.getElementById(id);

  const elements = {
    onboarding: $("onboarding"),
    app: $("mainApp"),
    name: $("userName"),
    role: $("userRole"),
    language: $("userLanguage"),
    region: $("userRegion"),
    startButton: $("startApp"),
    editButton: $("editProfile"),
    welcome: $("welcomeMessage")
  };

  const languages = [
    "English",
    "Hindi",
    "Kannada",
    "Telugu",
    "Tamil",
    "Marathi",
    "Bengali",
    "Gujarati",
    "Punjabi",
    "Malayalam",
    "Odia",
    "Urdu",
    "Japanese"
  ];

  const states = [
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
    "West Bengal",
    "Delhi",
    "Jammu and Kashmir",
    "Ladakh"
  ];

  let profile = loadProfile();

  /* =========================================
     LOAD PROFILE
  ========================================= */

  function loadProfile() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "null"
      );

      if (
        saved &&
        typeof saved === "object" &&
        ["Farmer", "Student"].includes(saved.role) &&
        typeof saved.name === "string" &&
        typeof saved.language === "string" &&
        typeof saved.region === "string"
      ) {
        return saved;
      }
    } catch (error) {
      console.warn("Profile loading failed:", error);
    }

    return null;
  }

  /* =========================================
     SAVE PROFILE
  ========================================= */

  function saveProfile(data) {
    profile = {
      name: data.name.trim(),
      role: data.role,
      language: data.language,
      region: data.region,
      updatedAt: Date.now()
    };

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(profile)
      );
    } catch (error) {
      console.error("Profile save failed:", error);
      alert("Unable to save your profile.");
      return false;
    }

    window.state = window.state || {};
    window.state.profile = profile;

    document.dispatchEvent(
      new CustomEvent("fasal:profile-change", {
        detail: { profile }
      })
    );

    return true;
  }

  /* =========================================
     WELCOME MESSAGE
  ========================================= */

  function getWelcome(name, language) {
    const greetings = {
      English: `Welcome, ${name}!`,
      Hindi: `स्वागत है, ${name}!`,
      Kannada: `ಸ್ವಾಗತ, ${name}!`,
      Telugu: `స్వాగతం, ${name}!`,
      Tamil: `வரவேற்கிறோம், ${name}!`,
      Marathi: `स्वागत आहे, ${name}!`,
      Bengali: `স্বাগতম, ${name}!`,
      Gujarati: `સ્વાગત છે, ${name}!`,
      Punjabi: `ਜੀ ਆਇਆਂ ਨੂੰ, ${name}!`,
      Malayalam: `സ്വാഗതം, ${name}!`,
      Odia: `ସ୍ୱାଗତ, ${name}!`,
      Urdu: `خوش آمدید، ${name}!`,
      Japanese: `ようこそ、${name}さん！`
    };

    return greetings[language] || greetings.English;
  }

  /* =========================================
     DISPLAY PROFILE
  ========================================= */

  function showProfile() {
    if (!profile) return;

    window.state = window.state || {};
    window.state.profile = profile;

    if (elements.onboarding) {
      elements.onboarding.hidden = true;
    }

    if (elements.app) {
      elements.app.hidden = false;
    }

    if (elements.welcome) {
      elements.welcome.textContent = getWelcome(
        profile.name,
        profile.language
      );
    }

    document.dispatchEvent(
      new CustomEvent("fasal:profile-ready", {
        detail: { profile }
      })
    );
  }

  /* =========================================
     POPULATE SELECT OPTIONS
  ========================================= */

  function populateSelect(select, items) {
    if (!select) return;

    const fragment = document.createDocumentFragment();

    items.forEach(item => {
      const option = document.createElement("option");

      option.value = item;
      option.textContent = item;

      fragment.appendChild(option);
    });

    select.replaceChildren(fragment);
  }

  populateSelect(elements.language, languages);
  populateSelect(elements.region, states);

  /* =========================================
     READ FORM
  ========================================= */

  function getFormData() {
    return {
      name: elements.name?.value.trim() || "",
      role: elements.role?.value || "",
      language: elements.language?.value || "English",
      region: elements.region?.value || ""
    };
  }

  /* =========================================
     VALIDATE FORM
  ========================================= */

  function validateProfile(data) {
    if (data.name.length < 2) {
      alert("Please enter your name.");
      return false;
    }

    if (data.name.length > 60) {
      alert("Name must be under 60 characters.");
      return false;
    }

    if (!["Farmer", "Student"].includes(data.role)) {
      alert("Please select Farmer or Student.");
      return false;
    }

    if (!languages.includes(data.language)) {
      alert("Please select a valid language.");
      return false;
    }

    if (!states.includes(data.region)) {
      alert("Please select your state.");
      return false;
    }

    return true;
  }

  /* =========================================
     START APPLICATION
  ========================================= */

  function startApp() {
    const data = getFormData();

    if (!validateProfile(data)) return;

    if (saveProfile(data)) {
      showProfile();
    }
  }

  elements.startButton?.addEventListener(
    "click",
    startApp
  );

  /* =========================================
     EDIT PROFILE
  ========================================= */

  function editProfile() {
    if (!elements.onboarding) return;

    elements.onboarding.hidden = false;

    if (elements.app) {
      elements.app.hidden = true;
    }

    if (profile) {
      if (elements.name) {
        elements.name.value = profile.name;
      }

      if (elements.role) {
        elements.role.value = profile.role;
      }

      if (elements.language) {
        elements.language.value = profile.language;
      }

      if (elements.region) {
        elements.region.value = profile.region;
      }
    }
  }

  elements.editButton?.addEventListener(
    "click",
    editProfile
  );

  /* =========================================
     INITIALIZE
  ========================================= */

  if (profile) {
    showProfile();
  } else {
    window.state = window.state || {};
    window.state.profile = null;

    if (elements.onboarding) {
      elements.onboarding.hidden = false;
    }

    if (elements.app) {
      elements.app.hidden = true;
    }
  }

  /* =========================================
     PUBLIC API
  ========================================= */

  window.FasalProfile = Object.freeze({
    get() {
      return profile ? { ...profile } : null;
    },

    edit: editProfile,

    update(data) {
      if (!data || typeof data !== "object") {
        return false;
      }

      const updated = {
        ...profile,
        ...data
      };

      if (!validateProfile(updated)) {
        return false;
      }

      if (saveProfile(updated)) {
        showProfile();
        return true;
      }

      return false;
    }
  });

  console.log("Fasal Mitra Ultra Profile initialized.");

})();
