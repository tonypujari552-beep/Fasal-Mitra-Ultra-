
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   VOICE ENGINE
========================================= */

(() => {
  const $ = (id) => document.getElementById(id);

  const elements = {
    micButton: $("voiceButton"),
    speakerButton: $("speakerButton"),
    stopButton: $("stopSpeaking"),
    messageInput: $("messageInput")
  };

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  let recognition = null;
  let isListening = false;
  let isSpeaking = false;

  const languageCodes = {
    English: "en-IN",
    Hindi: "hi-IN",
    Kannada: "kn-IN",
    Telugu: "te-IN",
    Tamil: "ta-IN",
    Marathi: "mr-IN",
    Bengali: "bn-IN",
    Gujarati: "gu-IN",
    Punjabi: "pa-IN",
    Malayalam: "ml-IN",
    Odia: "or-IN",
    Urdu: "ur-IN",
    Japanese: "ja-JP"
  };

  /* =========================================
     LANGUAGE
  ========================================= */

  function getLanguage() {
    const profile = window.state?.profile || {};
    const language = profile.language || "English";

    return languageCodes[language] || "en-IN";
  }

  /* =========================================
     BUTTON STATE
  ========================================= */

  function updateMicButton() {
    if (!elements.micButton) return;

    elements.micButton.classList.toggle(
      "listening",
      isListening
    );

    elements.micButton.setAttribute(
      "aria-label",
      isListening ? "Stop listening" : "Start voice input"
    );
  }

  /* =========================================
     SPEECH RECOGNITION
  ========================================= */

  function createRecognition() {
    if (!SpeechRecognition) {
      alert(
        "Voice recognition is not supported in this browser."
      );
      return null;
    }

    const instance = new SpeechRecognition();

    instance.lang = getLanguage();
    instance.continuous = false;
    instance.interimResults = true;
    instance.maxAlternatives = 1;

    instance.onstart = () => {
      isListening = true;
      updateMicButton();
    };

    instance.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const transcript =
          event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalText += transcript;
        } else {
          interimText += transcript;
        }
      }

      if (elements.messageInput) {
        elements.messageInput.value =
          finalText || interimText;
      }

      if (finalText.trim()) {
        elements.messageInput.value = finalText.trim();

        const form = $("chatForm");

        if (form) {
          form.requestSubmit();
        }
      }
    };

    instance.onerror = (event) => {
      console.error("Voice recognition:", event.error);

      if (
        event.error !== "no-speech" &&
        event.error !== "aborted"
      ) {
        console.warn("Voice input could not be completed.");
      }
    };

    instance.onend = () => {
      isListening = false;
      updateMicButton();
    };

    return instance;
  }

  /* =========================================
     START / STOP LISTENING
  ========================================= */

  function toggleListening() {
    if (isListening) {
      recognition?.stop();
      return;
    }

    window.speechSynthesis?.cancel();

    recognition = createRecognition();

    if (!recognition) return;

    try {
      recognition.start();
    } catch (error) {
      console.error("Microphone error:", error);
    }
  }

  /* =========================================
     TEXT TO SPEECH
  ========================================= */

  function speak(text) {
    if (!("speechSynthesis" in window)) {
      console.warn("Text-to-speech not supported.");
      return;
    }

    const message = String(text || "").trim();

    if (!message) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      message
    );

    utterance.lang = getLanguage();
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      isSpeaking = true;
      updateSpeakerButton();
    };

    utterance.onend = () => {
      isSpeaking = false;
      updateSpeakerButton();
    };

    utterance.onerror = () => {
      isSpeaking = false;
      updateSpeakerButton();
    };

    window.speechSynthesis.speak(utterance);
  }

  /* =========================================
     STOP SPEAKING
  ========================================= */

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    isSpeaking = false;
    updateSpeakerButton();
  }

  /* =========================================
     SPEAKER BUTTON
  ========================================= */

  function updateSpeakerButton() {
    if (!elements.speakerButton) return;

    elements.speakerButton.classList.toggle(
      "speaking",
      isSpeaking
    );
  }

  /* =========================================
     ASSISTANT MESSAGE LISTENER
  ========================================= */

  document.addEventListener(
    "fasal:assistant-response",
    (event) => {
      const answer = event.detail?.answer;

      if (answer) {
        speak(answer);
      }
    }
  );

  /* =========================================
     BUTTON EVENTS
  ========================================= */

  elements.micButton?.addEventListener(
    "click",
    toggleListening
  );

  elements.stopButton?.addEventListener(
    "click",
    stopSpeaking
  );

  elements.speakerButton?.addEventListener(
    "click",
    () => {
      if (isSpeaking) {
        stopSpeaking();
      }
    }
  );

  /* =========================================
     PROFILE LANGUAGE UPDATE
  ========================================= */

  document.addEventListener(
    "fasal:profile-change",
    () => {
      if (recognition && !isListening) {
        recognition.lang = getLanguage();
      }
    }
  );

  /* =========================================
     PUBLIC API
  ========================================= */

  window.FasalVoice = Object.freeze({
    speak,
    stopSpeaking,
    toggleListening,

    get isListening() {
      return isListening;
    },

    get isSpeaking() {
      return isSpeaking;
    }
  });

  console.log("Fasal Mitra Ultra Voice initialized.");

})();
