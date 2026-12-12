
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   CHAT INTEGRATION ENGINE
========================================= */

(() => {
  const API_URL = "/api/chat";
  const STORAGE_KEY = "fasal_mitra_chat_v1";
  const MAX_HISTORY = 30;

  const $ = (id) => document.getElementById(id);

  let messages = [];
  let isBusy = false;

  /* =========================================
     LOAD HISTORY
  ========================================= */

  function loadHistory() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      messages = Array.isArray(saved)
        ? saved
            .filter(item =>
              item &&
              ["user", "assistant"].includes(item.role) &&
              typeof item.text === "string"
            )
            .slice(-MAX_HISTORY)
        : [];
    } catch (error) {
      console.warn("Could not load chat history:", error);
      messages = [];
    }
  }

  /* =========================================
     SAVE HISTORY
  ========================================= */

  function saveHistory() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(messages.slice(-MAX_HISTORY))
      );
    } catch (error) {
      console.warn("Chat history could not be saved.");
    }
  }

  /* =========================================
     RENDER MESSAGE
  ========================================= */

  function renderMessage(role, text) {
    const container = $("chat-messages");
    if (!container) return;

    const message = document.createElement("div");

    message.className =
      role === "user" ? "user-message" : "ai-message";

    message.textContent = text;

    container.appendChild(message);

    const scrollContainer = $("chatMessages");

    if (scrollContainer) {
      scrollContainer.scrollTop =
        scrollContainer.scrollHeight;
    }
  }

  /* =========================================
     ADD MESSAGE
  ========================================= */

  function addMessage(role, text) {
    messages.push({
      role,
      text,
      time: Date.now()
    });

    messages = messages.slice(-MAX_HISTORY);

    saveHistory();
    renderMessage(role, text);
  }

  /* =========================================
     TYPING INDICATOR
  ========================================= */

  function showTyping(show) {
    const indicator = $("typing-indicator");

    if (indicator) {
      indicator.hidden = !show;
    }
  }

  /* =========================================
     LANGUAGE
  ========================================= */

  function getLanguage() {
    return (
      window.FasalLanguage?.get?.() ||
      $("language-select")?.value ||
      "auto"
    );
  }

  /* =========================================
     AI REQUEST
  ========================================= */

  async function ask(question) {
    if (isBusy) return;

    const userQuestion = String(question || "").trim();

    if (!userQuestion) return;

    if (userQuestion.length > 5000) {
      console.warn("Message is too long.");
      return;
    }

    isBusy = true;

    const historyBeforeQuestion = messages
      .slice(-10)
      .map(({ role, text }) => ({ role, text }));

    addMessage("user", userQuestion);

    const button = $("send-button");

    if (button) {
      button.disabled = true;
    }

    showTyping(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userQuestion,
          language: getLanguage(),
          history: historyBeforeQuestion
        })
      });

      let result;

      try {
        result = await response.json();
      } catch {
        throw new Error("Invalid server response.");
      }

      if (!response.ok) {
        throw new Error(
          result?.error ||
          result?.message ||
          `AI request failed (${response.status})`
        );
      }

      const answer =
        result?.answer ||
        result?.response ||
        result?.text;

      if (
        typeof answer !== "string" ||
        !answer.trim()
      ) {
        throw new Error("AI returned an empty response.");
      }

      addMessage("assistant", answer);

      /* Trigger voice engine */

      document.dispatchEvent(
        new CustomEvent("fasal:assistant-response", {
          detail: {
            answer
          }
        })
      );

    } catch (error) {
      console.error("Fasal Mitra chat error:", error);

      addMessage(
        "assistant",
        "Sorry, I could not connect to the AI service. Please check your internet connection and try again."
      );

    } finally {
      isBusy = false;

      showTyping(false);

      if (button) {
        button.disabled = false;
      }
    }
  }

  /* =========================================
     CLEAR CHAT
  ========================================= */

  function clearChat() {
    if (isBusy) return;

    messages = [];

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("Could not clear saved history.");
    }

    const container = $("chat-messages");

    if (container) {
      container.replaceChildren();
    }

    window.FasalVoice?.stopSpeaking?.();
  }

  /* =========================================
     INITIALIZE
  ========================================= */

  function initialize() {
    loadHistory();

    const container = $("chat-messages");

    if (container) {
      container.replaceChildren();

      messages.forEach(item => {
        renderMessage(item.role, item.text);
      });
    }

    /* CHAT FORM */

    const form = $("chatForm");
    const input = $("messageInput");

    form?.addEventListener("submit", event => {
      event.preventDefault();

      if (!input) return;

      const question = input.value.trim();

      if (!question || isBusy) return;

      input.value = "";

      ask(question);
    });

    /* CLEAR BUTTON */

    $("clear-chat")?.addEventListener(
      "click",
      clearChat
    );

    /* VOICE RESULT */

    document.addEventListener(
      "fasal-voice-result",
      event => {
        const text = event.detail?.text;

        if (text) {
          ask(text);
        }
      }
    );
  }

  /* =========================================
     PUBLIC API
  ========================================= */

  window.FasalChat = Object.freeze({
    ask,

    clear: clearChat,

    getHistory() {
      return [...messages];
    },

    get isBusy() {
      return isBusy;
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initialize,
      { once: true }
    );
  } else {
    initialize();
  }

  console.log("Fasal Mitra Ultra Chat initialized.");

})();
