
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   AI ASSISTANT ENGINE
========================================= */

(() => {
  const $ = (id) => document.getElementById(id);

  const API_URL = "/api/chat";
  const STORAGE_KEY = "fasal_mitra_chat_v1";
  const MAX_HISTORY = 30;

  const chatMessages = $("chatMessages");
  const chatForm = $("chatForm");
  const messageInput = $("messageInput");
  const sendBtn = $("sendBtn");
  const quickPrompts = $("quickPrompts");

  if (!chatMessages || !chatForm || !messageInput) {
    console.error("Fasal Mitra: Assistant HTML elements missing.");
    return;
  }

  let history = loadHistory();
  let isBusy = false;

  /* =========================================
     STORAGE
  ========================================= */

  function loadHistory() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(history.slice(-MAX_HISTORY))
      );
    } catch (error) {
      console.warn("Chat history could not be saved:", error);
    }
  }

  /* =========================================
     USER PROFILE
  ========================================= */

  function getProfile() {
    const profile = window.state?.profile || {};

    return {
      name: profile.name || "",
      role: profile.role || "",
      language: profile.language || "English",
      state: profile.region || profile.state || ""
    };
  }

  function getLanguage() {
    return getProfile().language || "English";
  }

  /* =========================================
     MESSAGE UI
  ========================================= */

  function addMessage(role, content, options = {}) {
    const wrapper = document.createElement("div");

    wrapper.className = `message message-${role}`;

    if (options.typing) {
      wrapper.classList.add("message-typing");
      wrapper.innerHTML = `
        <span></span>
        <span></span>
        <span></span>
      `;

      chatMessages.appendChild(wrapper);
      scrollToBottom();

      return wrapper;
    }

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    // Safe text rendering: prevents HTML injection.
    bubble.textContent = content;

    wrapper.appendChild(bubble);
    chatMessages.appendChild(wrapper);

    scrollToBottom();

    return wrapper;
  }

  function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function showTyping() {
    return addMessage("assistant", "", { typing: true });
  }

  function removeTyping(element) {
    element?.remove();
  }

  /* =========================================
     BUTTON STATE
  ========================================= */

  function setBusy(value) {
    isBusy = value;

    if (sendBtn) {
      sendBtn.disabled = value;
    }

    messageInput.disabled = value;
  }

  /* =========================================
     API CONNECTION
  ========================================= */

  async function requestAI(message) {
    const profile = getProfile();

    const payload = {
      message,
      language: profile.language,
      profile: {
        name: profile.name,
        role: profile.role,
        region: profile.state
      },
      history: history.slice(-10).map(item => ({
        role: item.role,
        content: item.content
      }))
    };

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      45000
    );

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "AI service unavailable."
        );
      }

      const answer =
        data.answer ||
        data.reply ||
        data.response ||
        data.text;

      if (typeof answer !== "string" || !answer.trim()) {
        throw new Error("AI returned an empty response.");
      }

      return answer.trim();

    } finally {
      clearTimeout(timeout);
    }
  }

  /* =========================================
     SEND MESSAGE
  ========================================= */

  async function sendMessage(text) {
    const message = String(text || "").trim();

    if (!message || isBusy) return;

    setBusy(true);

    addMessage("user", message);

    history.push({
      role: "user",
      content: message,
      timestamp: Date.now()
    });

    saveHistory();

    messageInput.value = "";

    const typing = showTyping();

    try {
      const answer = await requestAI(message);

      removeTyping(typing);

      addMessage("assistant", answer);

      history.push({
        role: "assistant",
        content: answer,
        timestamp: Date.now()
      });

      history = history.slice(-MAX_HISTORY);

      saveHistory();

    } catch (error) {
      removeTyping(typing);

      console.error("Fasal Mitra AI Error:", error);

      const errorMessage =
        error.name === "AbortError"
          ? "The response took too long. Please try again."
          : error.message || "Something went wrong. Please try again.";

      addMessage(
        "assistant",
        `Sorry! ${errorMessage}`
      );

    } finally {
      setBusy(false);
      messageInput.focus();
    }
  }

  /* =========================================
     FORM SUBMISSION
  ========================================= */

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(messageInput.value);
  });

  /* =========================================
     ENTER TO SEND
  ========================================= */

  messageInput.addEventListener("keydown", (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.isComposing
    ) {
      event.preventDefault();
      chatForm.requestSubmit();
    }
  });

  /* =========================================
     AUTO RESIZE
  ========================================= */

  messageInput.addEventListener("input", () => {
    messageInput.style.height = "auto";

    messageInput.style.height =
      Math.min(messageInput.scrollHeight, 130) + "px";
  });

  /* =========================================
     QUICK PROMPTS
  ========================================= */

  if (quickPrompts) {
    quickPrompts.addEventListener("click", (event) => {
      const button = event.target.closest(
        "[data-prompt]"
      );

      if (!button) return;

      const prompt = button.dataset.prompt;

      if (prompt) {
        sendMessage(prompt);
      }
    });
  }

  /* =========================================
     CLEAR CHAT
  ========================================= */

  function clearChat() {
    if (isBusy) return;

    history = [];

    localStorage.removeItem(STORAGE_KEY);

    chatMessages.replaceChildren();

    const welcome = document.createElement("div");
    welcome.className = "assistant-welcome";

    const heading = document.createElement("h3");
    heading.textContent = "Hello! I'm Fasal Mitra.";

    const description = document.createElement("p");
    description.textContent =
      "Ask me anything about farming, crops, insects and plant diseases.";

    welcome.append(heading, description);
    chatMessages.appendChild(welcome);
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest(
      "[data-clear-chat]"
    );

    if (button) clearChat();
  });

  /* =========================================
     APP EVENTS
  ========================================= */

  document.addEventListener("fasal:quick-prompt", (event) => {
    const prompt = event.detail?.prompt;

    if (prompt) sendMessage(prompt);
  });

  document.addEventListener("fasal:profile-change", () => {
    console.log("Fasal Mitra: User profile updated.");
  });

  /* =========================================
     RESTORE CHAT
  ========================================= */

  function restoreChat() {
    if (history.length > 0) {
      chatMessages.replaceChildren();

      history.forEach(item => {
        if (
          item &&
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
        ) {
          addMessage(item.role, item.content);
        }
      });
    }
  }

  restoreChat();

  console.log("Fasal Mitra Ultra Assistant initialized.");

})();
