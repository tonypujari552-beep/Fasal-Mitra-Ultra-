
import "dotenv/config";

import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { GoogleGenAI } from "@google/genai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL;

if (!API_KEY) {
  throw new Error("GEMINI_API_KEY is missing.");
}

if (!MODEL) {
  throw new Error("GEMINI_MODEL is missing.");
}

const ai = new GoogleGenAI({
  apiKey: API_KEY
});

app.disable("x-powered-by");

app.use(helmet({
  crossOriginResourcePolicy: {
    policy: "cross-origin"
  }
}));

app.use(express.json({
  limit: "12mb"
}));

app.use(express.static(
  path.join(__dirname, "public")
));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please try again shortly."
  }
});

app.use("/api", apiLimiter);

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    app: "Fasal Mitra Ultra",
    status: "online",
    aiConfigured: true
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, language = "English", history = [] } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Please enter a message."
      });
    }

    if (message.length > 10000) {
      return res.status(413).json({
        success: false,
        error: "Message is too long."
      });
    }

    if (!Array.isArray(history) || history.length > 12) {
      return res.status(400).json({
        success: false,
        error: "Invalid conversation history."
      });
    }

    const safeHistory = history.map(item => {
      if (
        !item ||
        !["user", "model"].includes(item.role) ||
        typeof item.text !== "string" ||
        item.text.length > 5000
      ) {
        throw new Error("Invalid conversation history.");
      }

      return {
        role: item.role,
        parts: [{ text: item.text }]
      };
    });

    const chat = ai.chats.create({
      model: MODEL,
      history: safeHistory,
      config: {
        systemInstruction: `
You are Fasal Mitra Ultra, an agricultural AI assistant.

Help farmers and students with:
- Crop cultivation
- Insects and pests
- Plant diseases
- Soil health
- Irrigation
- Weather-related farming risks
- Harvesting and crop care

Respond in the requested language: ${language}.

Rules:
- Give clear, practical and accurate answers.
- Never invent pesticide prices or product availability.
- Never claim an image diagnosis is 100% certain.
- Ask for missing crop, location or symptom details.
- Explain chemical safety and recommend local agricultural expert
  confirmation before pesticide application.
- Distinguish verified facts from estimates.
- Keep answers easy to understand.
        `,
        temperature: 0.3,
        maxOutputTokens: 2048
      }
    });

    const result = await chat.sendMessage({
      message: message.trim()
    });

    res.json({
      success: true,
      answer: result.text || "No response received."
    });

  } catch (error) {
    console.error("Chat error:", error.message);

    res.status(500).json({
      success: false,
      error: "AI service temporarily unavailable."
    });
  }
});

app.post("/api/analyze", async (req, res) => {
  try {
    const { image, mimeType, language = "English", crop = "Unknown" } = req.body;

    if (
      typeof image !== "string" ||
      !["image/jpeg", "image/png", "image/webp"].includes(mimeType)
    ) {
      return res.status(400).json({
        success: false,
        error: "Please provide a supported image."
      });
    }

    const base64 = image.replace(/^data:[^;]+;base64,/, "");

    if (
      base64.length > 10 * 1024 * 1024 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid or oversized image."
      });
    }

    const result = await ai.models.generateContent({
      model: MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `
Analyze this agricultural image.

Crop: ${String(crop).slice(0, 100)}
Language: ${String(language).slice(0, 40)}

Provide:
1. Visible observations.
2. Possible insect or disease.
3. Confidence and uncertainty.
4. Recommended next steps.
5. Prevention methods.
6. When expert inspection is necessary.

Do not invent a diagnosis or chemical recommendation.
`
            },
            {
              inlineData: {
                mimeType,
                data: base64
              }
            }
          ]
        }
      ],
      config: {
        temperature: 0.2,
        maxOutputTokens: 2048
      }
    });

    res.json({
      success: true,
      analysis: result.text || "Unable to analyze image."
    });

  } catch (error) {
    console.error("Image analysis error:", error.message);

    res.status(500).json({
      success: false,
      error: "Image analysis temporarily unavailable."
    });
  }
});

app.use((err, req, res, next) => {
  console.error("Server error:", err.message);

  res.status(err.status || 500).json({
    success: false,
    error: "Something went wrong."
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Fasal Mitra Ultra running on port ${PORT}`);
});
