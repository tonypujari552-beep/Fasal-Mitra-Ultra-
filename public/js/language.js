
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   MULTILINGUAL LANGUAGE ENGINE
========================================= */

(() => {
  const STORAGE_KEY = "fasal_mitra_language";

  const LANGUAGES = {
    auto: "Auto Detect",
    hinglish: "Hinglish",
    en: "English",
    hi: "हिन्दी",
    kn: "ಕನ್ನಡ",
    te: "తెలుగు",
    ta: "தமிழ்",
    mr: "मराठी",
    bn: "বাংলা",
    gu: "ગુજરાતી",
    pa: "ਪੰਜਾਬੀ",
    ml: "മലയാളം",
    or: "ଓଡ଼ିଆ",
    ur: "اردو",
    ja: "日本語"
  };

  const TRANSLATIONS = {
    en: {
      welcome: "Welcome to Fasal Mitra",
      assistant: "AI Farming Assistant",
      ask: "Ask Fasal Mitra",
      placeholder: "Ask anything about farming...",
      weather: "Weather",
      forecast: "3-Day Forecast",
      insects: "Insects",
      diseases: "Crop Diseases",
      send: "Send",
      camera: "Camera",
      gallery: "Gallery",
      loading: "Thinking...",
      location: "Your farm location",
      advice: "Farming Advice"
    },

    hinglish: {
      welcome: "Fasal Mitra mein aapka swagat hai",
      assistant: "AI Farming Assistant",
      ask: "Fasal Mitra se poochho",
      placeholder: "Farming ke baare mein kuch bhi poochho...",
      weather: "Mausam",
      forecast: "3 Din ka Forecast",
      insects: "Keede",
      diseases: "Fasal ki Bimariyan",
      send: "Bhejo",
      camera: "Camera",
      gallery: "Gallery",
      loading: "Soch raha hai...",
      location: "Aapke farm ki location",
      advice: "Kheti ki Salah"
    },

    hi: {
      welcome: "फसल मित्र में आपका स्वागत है",
      assistant: "AI कृषि सहायक",
      ask: "फसल मित्र से पूछें",
      placeholder: "खेती के बारे में कुछ भी पूछें...",
      weather: "मौसम",
      forecast: "3 दिन का पूर्वानुमान",
      insects: "कीट",
      diseases: "फसल की बीमारियां",
      send: "भेजें",
      camera: "कैमरा",
      gallery: "गैलरी",
      loading: "सोच रहा है...",
      location: "आपके खेत का स्थान",
      advice: "खेती की सलाह"
    },

    kn: {
      welcome: "ಫಸಲ್ ಮಿತ್ರಕ್ಕೆ ಸ್ವಾಗತ",
      assistant: "AI ಕೃಷಿ ಸಹಾಯಕ",
      ask: "ಫಸಲ್ ಮಿತ್ರನನ್ನು ಕೇಳಿ",
      placeholder: "ಕೃಷಿಯ ಬಗ್ಗೆ ಏನು ಬೇಕಾದರೂ ಕೇಳಿ...",
      weather: "ಹವಾಮಾನ",
      forecast: "3 ದಿನಗಳ ಮುನ್ಸೂಚನೆ",
      insects: "ಕೀಟಗಳು",
      diseases: "ಬೆಳೆ ರೋಗಗಳು",
      send: "ಕಳುಹಿಸಿ",
      camera: "ಕ್ಯಾಮೆರಾ",
      gallery: "ಗ್ಯಾಲರಿ",
      loading: "ಯೋಚಿಸುತ್ತಿದೆ...",
      location: "ನಿಮ್ಮ ಹೊಲದ ಸ್ಥಳ",
      advice: "ಕೃಷಿ ಸಲಹೆ"
    }
  };

  let currentLanguage = "en";

  function detectLanguage() {
    const browserLanguage =
      navigator.language ||
      navigator.userLanguage ||
      "en";

    const code = browserLanguage
      .toLowerCase()
      .split("-")[0];

    return Object.keys(LANGUAGES).includes(code)
      ? code
      : "en";
  }

  function getTranslation(key) {
    const dictionary =
      TRANSLATIONS[currentLanguage] ||
      TRANSLATIONS.en;

    return dictionary[key] ||
      TRANSLATIONS.en[key] ||
      key;
  }

  function translatePage() {
    document.documentElement.lang =
      currentLanguage;

    document.querySelectorAll("[data-i18n]")
      .forEach(element => {
        const key = element.dataset.i18n;
        element.textContent = getTranslation(key);
      });

    document.querySelectorAll("[data-i18n-placeholder]")
      .forEach(element => {
        const key = element.dataset.i18nPlaceholder;
        element.placeholder = getTranslation(key);
      });

    window.dispatchEvent(
      new CustomEvent("fasal-language-changed", {
        detail: {
          language: currentLanguage,
          dictionary: TRANSLATIONS[currentLanguage] ||
            TRANSLATIONS.en
        }
      })
    );
  }

  function setLanguage(language) {
    if (language === "auto") {
      currentLanguage = detectLanguage();
    } else if (LANGUAGES[language]) {
      currentLanguage = language;
    } else {
      currentLanguage = "en";
    }

    try {
      localStorage.setItem(
        STORAGE_KEY,
        language
      );
    } catch (error) {
      console.warn("Language preference unavailable");
    }

    translatePage();

    return currentLanguage;
  }

  function initialize() {
    let savedLanguage = "auto";

    try {
      savedLanguage =
        localStorage.getItem(STORAGE_KEY) || "auto";
    } catch (error) {
      console.warn("Cannot read saved language");
    }

    const selector = document.getElementById(
      "language-select"
    );

    if (selector) {
      selector.value = savedLanguage;

      selector.addEventListener("change", event => {
        setLanguage(event.target.value);
      });
    }

    setLanguage(savedLanguage);
  }

  window.FasalLanguage = {
    languages: LANGUAGES,
    set: setLanguage,
    get: () => currentLanguage,
    translate: getTranslation,
    detect: detectLanguage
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
