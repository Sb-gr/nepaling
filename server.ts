import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy initialize and check key safety as instructed
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      console.warn("WARNING: GEMINI_API_KEY is not configured correctly in environment variables or is the placeholder value.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use raw and json body parsing
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // API Route: Enhance & Translate report text
  app.post("/api/gemini/improve-and-translate", async (req, res) => {
    try {
      const { text, languages, options } = req.body;
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Missing 'text' parameter." });
      }

      const client = getAi();
      const languagesList = Array.isArray(languages) && languages.length > 0 ? languages : ["Nepali"];

      // Setup detailed rules
      const systemInstruction = 
        "You are 'Nepaling', an elite multilingual report optimizer and linguist who corrects spelling, improves sentence flow, clarifies ambiguities, " +
        "and translates flawlessly between English, Nepali, Hindi, Sanskrit, Tamil, Telugu, Urdu, Kannada, Malayalam, Bengali, Korean, Japanese, French, Spanish, German, Chinese, Arabic, and other global languages while maintaining absolute original facts and meaning.";

      let prompt = `You are a professional editor. Enhance the following raw text report:
"""
${text}
"""

Instructions to apply for refining/rewriting:
`;

      if (options?.correctGrammar) {
        prompt += "- CORRECT GRAMMAR: Fix grammar, punctuation, capitalization, and formatting errors.\n";
      }
      if (options?.fixSpelling) {
        prompt += "- FIX SPELLING: Repair spelling errors. In Nepali script or English transliterations, correct phonetic anomalies and render words properly.\n";
      }
      if (options?.improveClarity) {
        prompt += "- IMPROVE CLARITY: Simplify complicated phrasing, choose clearer synonyms, and make sentences instantly comprehensible.\n";
      }
      if (options?.improveProfessionalism) {
        prompt += "- PROFESSIONALISM: Upgrade voice and tone to be professional, formal, persuasive, and authoritative. Avoid casual language or colloquialisms.\n";
      }
      if (options?.improveSentenceStructure) {
        prompt += "- SENTENCE STRUCTURE: Create natural transitions, align subjects/verbs clearly, improve syntax flow, and ensure sentence variety.\n";
      }
      if (options?.humanizeText) {
        prompt += "- HUMANIZE TEXT: Eliminate obvious AI clichés, repetitive linguistic loops, and uniform phrase lengths. Use active voice and natural pacing.\n";
      }
      if (options?.keepOriginalMeaning) {
        prompt += "- KEEP ORIGINAL MEANING: Under no circumstances alter crucial information, semantic direction, numbers, dates, or core claims of the user.\n";
      }

      prompt += `
Additionally, translate this IMPROVED text into the following requested languages: ${languagesList.join(", ")}.

Ensure that the response is formulated in STRICT JSON format with exactly the following keys:
- "improvedText": The enhanced, grammatically correct and polished text in its original language.
- "translations": An array of translation objects, where each object contains:
  1. "language": (string) The target language specified.
  2. "translatedText": (string) The translation of the "improvedText" into that target language. Only output the translated text.

Strict schema to match:
{
  "improvedText": "refined original text string",
  "translations": [
    {
      "language": "target language name",
      "translatedText": "translated text string"
    }
  ]
}
`;

      const aiResponse = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.1, // low temperature to keep spelling fixes precise and reduce hallucination
        },
      });

      const responseText = aiResponse.text || "";
      let responseObj;
      try {
        responseObj = JSON.parse(responseText.trim());
      } catch (jsonErr) {
        console.error("Failed to parse JSON schema from model response:", responseText);
        responseObj = {
          improvedText: responseText,
          translations: languagesList.map(lang => ({ language: lang, translatedText: `Translation error or empty output for ${lang}` }))
        };
      }

      return res.json(responseObj);
    } catch (error: any) {
      console.error("Error inside improve-and-translate API:", error);
      return res.status(500).json({ 
        error: error.message || "An error occurred while communicating with the AI model." 
      });
    }
  });

  // Client-side Vite static handling or Dev Server Mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static production assets active on dist/.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is booted and actively listening on port ${PORT}`);
  });
}

startServer();
