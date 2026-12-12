
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   MULTILINGUAL VOICE ENGINE
========================================= */

(() => {
  const $ = (id) => document.getElementById(id);

  const elements = {
    micButton: $("voiceButton"),
    speakerButton: $("speakerButton"),
    stopButton: $("stopSpeaking"),
    messageInput: $("messageInput"),
    chatForm: $("chatForm")
  };

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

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

  let recognition = null;
  let isListening = false;
  let isSpeaking = false;
  let finalTranscript = "";
  let speechGeneration = 0;

  /* =========================================
     LANGUAGE
  ========================================= */

  function getLanguage() {
    const profile = window.state?.profile || {};
    const language = profile.language || "English";

    return languageCodes[language] || "en-IN";
  }

  /* =========================================
     BUTTON STATES
  ========================================= */

  function updateMicButton() {
    if (!elements.micButton) return;

    elements.micButton.classList.toggle(
      "listening",
      isListening
    );

    elements.micButton.setAttribute(
      "aria-pressed",
      String(isListening)
    );

    elements.micButton.setAttribute(
      "aria-label",
      isListening ? "Stop listening" : "Start voice input"
    );
  }

  function updateSpeakerButton() {
    if (!elements.speakerButton) return;

    elements.speakerButton.classList.toggle(
      "speaking",
      isSpeaking
    );

    elements.speakerButton.setAttribute(
      "aria-pressed",
      String(isSpeaking)
    );
  }

  /* =========================================
     VOICE SELECTION
  ========================================= */

  function getAvailableVoice(language) {
    if (!("speechSynthesis" in window)) return null;

    const voices = window.speechSynthesis.getVoices();

    const prefix = language.split("-")[0].toLowerCase();

    return (
      voices.find(
        voice => voice.lang.toLowerCase() === language.toLowerCase()
      ) ||
      voices.find(
        voice => voice.lang.toLowerCase().startsWith(prefix)
      ) ||
      null
    );
  }

  /* =========================================
     STOP SPEECH
  ========================================= */

  function stopSpeaking() {
    speechGeneration++;

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    isSpeaking = false;
    updateSpeakerButton();
  }

  /* =========================================
     TEXT TO SPEECH
  ========================================= */

  function speak(text) {
    if (!("speechSynthesis" in window)) {
      console.warn("Text-to-speech is unavailable.");
      return;
    }

    const message = String(text || "").trim();

    if (!message) return;

    stopSpeaking();

    const generation = speechGeneration;

    const utterance = new SpeechSynthesisUtterance(message);

    const language = getLanguage();

    utterance.lang = language;
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voice = getAvailableVoice(language);

    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      if (generation !== speechGeneration) return;

      isSpeaking = true;
      updateSpeakerButton();
    };

    utterance.onend = () => {
      if (generation !== speechGeneration) return;

      isSpeaking = false;
      updateSpeakerButton();
    };

    utterance.onerror = (event) => {
      if (generation !== speechGeneration) return;

      console.warn("Speech error:", event.error);

      isSpeaking = false;
      updateSpeakerButton();
    };

    window.speechSynthesis.speak(utterance);
  }

  /* =========================================
     SPEECH RECOGNITION
  ========================================= */

  function createRecognition() {
    if (!SpeechRecognition) {
      alert(
        "Voice recognition is not supported. Try a compatible browser."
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
      finalTranscript = "";
      updateMicButton();
    };

    instance.onresult = (event) => {
      let interimTranscript = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const transcript =
          event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
        } else {
          interimTranscript += transcript;
        }
      }

      if (elements.messageInput) {
        elements.messageInput.value =
          (finalTranscript + interimTranscript).trim();
      }
    };

    instance.onerror = (event) => {
      console.error("Microphone error:", event.error);

      const messages = {
        "not-allowed": "Please allow microphone permission.",
        "service-not-allowed": "Microphone service is blocked.",
        "audio-capture": "No microphone was detected.",
        "network": "Voice recognition network error.",
        "no-speech": "No speech detected. Try again."
      };

      const message = messages[event.error];

      if (message) {
        console.warn(message);
      }
    };

    instance.onend = () => {
      isListening = false;
      updateMicButton();

      const text = finalTranscript.trim();

      if (text && elements.messageInput) {
        elements.messageInput.value = text;

        if (elements.chatForm) {
          if (typeof elements.chatForm.requestSubmit === "function") {
            elements.chatForm.requestSubmit();
          } else {
            elements.chatForm.dispatchEvent(
              new Event("submit", {
                bubbles: true,
                cancelable: true
              })
            );
          }
        }
      }

      finalTranscript = "";
      recognition = null;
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

    stopSpeaking();

    recognition = createRecognition();

    if (!recognition) return;

    try {
      recognition.start();
    } catch (error) {
      console.error("Recognition start error:", error);
      recognition = null;
      isListening = false;
      updateMicButton();
    }
  }

  /* =========================================
     ASSISTANT RESPONSE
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
     PROFILE LANGUAGE CHANGE
  ========================================= */

  document.addEventListener(
    "fasal:profile-change",
    () => {
      if (recognition && !isListening) {
        recognition.lang = getLanguage();
      }

      if (isSpeaking) {
        stopSpeaking();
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
    },

    get supported() {
      return Boolean(SpeechRecognition);
    }
  });

  console.log(
    "Fasal Mitra Ultra Voice Engine initialized."
  );

})();
