
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is missing in .env");
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export async function getAIResponse(message, history = []) {
  const validHistory = Array.isArray(history)
    ? history
        .filter(item =>
          ["user", "model"].includes(item.role) &&
          typeof item.text === "string"
        )
        .slice(-10)
    : [];

  const contents = [
    ...validHistory.map(item => ({
      role: item.role,
      parts: [{ text: item.text.slice(0, 3000) }]
    })),
    {
      role: "user",
      parts: [{ text: message }]
    }
  ];

  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents
  });

  return response.text || "No response received.";
}
