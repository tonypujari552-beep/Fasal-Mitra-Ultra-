
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   CAMERA & IMAGE ANALYSIS ENGINE
========================================= */

(() => {
  const $ = (id) => document.getElementById(id);

  const CONFIG = {
    API_URL: "/api/analyze",
    MAX_SIZE: 10 * 1024 * 1024,
    MAX_DIMENSION: 2048,
    JPEG_QUALITY: 0.85
  };

  const elements = {
    cameraInput: $("cameraInput"),
    galleryInput: $("galleryInput"),
    preview: $("imagePreview"),
    previewContainer: $("imagePreviewContainer"),
    removeButton: $("removeImage"),
    analyzeButton: $("analyzeImage"),
    imagePrompt: $("imagePrompt"),
    chatMessages: $("chatMessages")
  };

  let selectedImage = null;
  let isAnalyzing = false;

  /* =========================================
     VALIDATE ELEMENTS
  ========================================= */

  if (!elements.cameraInput || !elements.galleryInput) {
    console.error("Camera inputs missing from HTML.");
    return;
  }

  /* =========================================
     OPEN CAMERA
  ========================================= */

  function openCamera() {
    elements.cameraInput.click();
  }

  /* =========================================
     OPEN GALLERY
  ========================================= */

  function openGallery() {
    elements.galleryInput.click();
  }

  /* =========================================
     VALIDATE IMAGE
  ========================================= */

  function validateImage(file) {
    if (!file) return false;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return false;
    }

    if (file.size > CONFIG.MAX_SIZE) {
      alert("Image must be smaller than 10 MB.");
      return false;
    }

    return true;
  }

  /* =========================================
     IMAGE COMPRESSION
  ========================================= */

  async function compressImage(file) {
    const imageURL = URL.createObjectURL(file);

    try {
      const image = new Image();

      image.src = imageURL;

      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });

      const scale = Math.min(
        1,
        CONFIG.MAX_DIMENSION / Math.max(
          image.width,
          image.height
        )
      );

      const canvas = document.createElement("canvas");

      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Image processing unavailable.");
      }

      context.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const blob = await new Promise(resolve => {
        canvas.toBlob(
          resolve,
          "image/jpeg",
          CONFIG.JPEG_QUALITY
        );
      });

      if (!blob) {
        throw new Error("Image compression failed.");
      }

      return new File(
        [blob],
        "fasal-mitra-crop.jpg",
        { type: "image/jpeg" }
      );

    } finally {
      URL.revokeObjectURL(imageURL);
    }
  }

  /* =========================================
     IMAGE PREVIEW
  ========================================= */

  function showPreview(file) {
    if (!elements.preview || !elements.previewContainer) {
      return;
    }

    if (elements.preview.dataset.objectUrl) {
      URL.revokeObjectURL(
        elements.preview.dataset.objectUrl
      );
    }

    const previewURL = URL.createObjectURL(file);

    elements.preview.src = previewURL;
    elements.preview.dataset.objectUrl = previewURL;

    elements.previewContainer.hidden = false;

    if (elements.analyzeButton) {
      elements.analyzeButton.disabled = false;
    }
  }

  /* =========================================
     SELECT IMAGE
  ========================================= */

  async function handleImageSelection(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!validateImage(file)) return;

    try {
      selectedImage = await compressImage(file);
      showPreview(selectedImage);
    } catch (error) {
      console.error(error);
      alert("Unable to process this image. Try another photo.");
    }
  }

  elements.cameraInput.addEventListener(
    "change",
    handleImageSelection
  );

  elements.galleryInput.addEventListener(
    "change",
    handleImageSelection
  );

  /* =========================================
     REMOVE IMAGE
  ========================================= */

  function removeImage() {
    selectedImage = null;

    if (elements.preview) {
      elements.preview.removeAttribute("src");

      if (elements.preview.dataset.objectUrl) {
        URL.revokeObjectURL(
          elements.preview.dataset.objectUrl
        );

        delete elements.preview.dataset.objectUrl;
      }
    }

    if (elements.previewContainer) {
      elements.previewContainer.hidden = true;
    }

    if (elements.analyzeButton) {
      elements.analyzeButton.disabled = true;
    }
  }

  elements.removeButton?.addEventListener(
    "click",
    removeImage
  );

  /* =========================================
     IMAGE TO BASE64
  ========================================= */

  function imageToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = reader.result;

        if (typeof result !== "string") {
          reject(new Error("Image conversion failed."));
          return;
        }

        resolve(result.split(",")[1]);
      };

      reader.onerror = () => {
        reject(new Error("Unable to read image."));
      };

      reader.readAsDataURL(file);
    });
  }

  /* =========================================
     AI IMAGE ANALYSIS
  ========================================= */

  async function analyzeImage() {
    if (!selectedImage || isAnalyzing) return;

    isAnalyzing = true;

    if (elements.analyzeButton) {
      elements.analyzeButton.disabled = true;
      elements.analyzeButton.textContent = "Analyzing...";
    }

    let typing = null;

    try {
      const base64 = await imageToBase64(selectedImage);

      const profile = window.state?.profile || {};

      const payload = {
        image: base64,
        mimeType: "image/jpeg",
        prompt: elements.imagePrompt?.value?.trim() || "",
        language: profile.language || "English",
        profile: {
          role: profile.role || "",
          region: profile.region || profile.state || ""
        }
      };

      typing = addTypingIndicator();

      const response = await fetch(CONFIG.API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Image analysis failed."
        );
      }

      const result =
        data.analysis ||
        data.answer ||
        data.result;

      if (typeof result !== "string" || !result.trim()) {
        throw new Error("AI returned an empty analysis.");
      }

      typing?.remove();

      addAssistantMessage(result);

      document.dispatchEvent(
        new CustomEvent("fasal:image-analyzed", {
          detail: { analysis: result }
        })
      );

      removeImage();

    } catch (error) {
      typing?.remove();

      console.error("Image analysis error:", error);

      addAssistantMessage(
        "Image analysis failed: " + error.message
      );

    } finally {
      isAnalyzing = false;

      if (elements.analyzeButton) {
        elements.analyzeButton.disabled = !selectedImage;
        elements.analyzeButton.textContent = "Analyze Image";
      }
    }
  }

  /* =========================================
     CHAT HELPERS
  ========================================= */

  function addTypingIndicator() {
    if (!elements.chatMessages) return null;

    const indicator = document.createElement("div");

    indicator.className = "message message-typing";

    for (let i = 0; i < 3; i++) {
      indicator.appendChild(
        document.createElement("span")
      );
    }

    elements.chatMessages.appendChild(indicator);

    return indicator;
  }

  function addAssistantMessage(message) {
    if (!elements.chatMessages) return;

    const wrapper = document.createElement("div");
    wrapper.className = "message message-assistant";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = message;

    wrapper.appendChild(bubble);
    elements.chatMessages.appendChild(wrapper);

    elements.chatMessages.scrollTop =
      elements.chatMessages.scrollHeight;
  }

  /* =========================================
     ANALYZE BUTTON
  ========================================= */

  elements.analyzeButton?.addEventListener(
    "click",
    analyzeImage
  );

  /* =========================================
     GLOBAL CAMERA CONTROLS
  ========================================= */

  window.FasalCamera = Object.freeze({
    openCamera,
    openGallery,
    removeImage,
    analyzeImage,
    get hasImage() {
      return Boolean(selectedImage);
    }
  });

  console.log("Fasal Mitra Ultra Camera initialized.");

})();
