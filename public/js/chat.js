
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

  function loadHistory() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      messages = Array.isArray(saved)
        ? saved.slice(-MAX_HISTORY)
        : [];
    } catch {
      messages = [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(messages.slice(-MAX_HISTORY))
      );
    } catch (error) {
      console.warn("Chat history could not be saved");
    }
  }

  function addMessage(role, text) {
    messages.push({ role, text, time: Date.now() });

    messages = messages.slice(-MAX_HISTORY);
    saveHistory();

    renderMessage(role, text);
  }

  function renderMessage(role, text) {
    const container = $("chat-messages");
    if (!container) return;

    const message = document.createElement("div");

    message.className =
      role === "user" ? "user-message" : "ai-message";

    message.textContent = text;

    container.appendChild(message);
    container.scrollTop = container.scrollHeight;
  }

  function showTyping(show) {
    const indicator = $("typing-indicator");

    if (indicator) {
      indicator.hidden = !show;
    }
  }

  async function ask(question) {
    if (isBusy || !question.trim()) return;

    isBusy = true;
    addMessage("user", question);

    const button = $("send-button");
    if (button) button.disabled = true;

    showTyping(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: question,
          language: window.FasalLanguage?.get() || "auto",
          history: messages
            .slice(-10)
            .map(({ role, text }) => ({ role, text }))
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "AI service unavailable"
        );
      }

      const answer =
        result.answer ||
        result.response ||
        result.text;

      if (typeof answer !== "string" || !answer.trim()) {
        throw new Error("Empty AI response");
      }

      addMessage("assistant", answer);

    } catch (error) {
      console.error("Chat error:", error);

      addMessage(
        "assistant",
        "Sorry, AI service is temporarily unavailable. Please try again."
      );

    } finally {
      isBusy = false;
      showTyping(false);

      if (button) button.disabled = false;
    }
  }

  function clearChat() {
    messages = [];

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}

    const container = $("chat-messages");

    if (container) {
      container.replaceChildren();
    }
  }

  function initialize() {
    loadHistory();

    const container = $("chat-messages");

    if (container) {
      messages.forEach(item => {
        renderMessage(item.role, item.text);
      });
    }

    const form = $("chat-form");
    const input = $("user-input");

    form?.addEventListener("submit", event => {
      event.preventDefault();

      if (!input) return;

      const question = input.value.trim();

      if (!question) return;

      input.value = "";
      ask(question);
    });

    $("clear-chat")?.addEventListener(
      "click",
      clearChat
    );

    window.addEventListener(
      "fasal-language-changed",
      () => {
        // New messages will use the updated language.
      }
    );

    window.addEventListener(
      "fasal-voice-result",
      event => {
        if (event.detail?.text) {
          ask(event.detail.text);
        }
      }
    );
  }

  window.FasalChat = {
    ask,
    clear: clearChat,
    getHistory: () => [...messages]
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
