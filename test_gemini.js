require("dotenv").config({ path: "./server/.env" });
const { GoogleGenAI } = require("@google/genai");

console.log("Testing with API Key:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.slice(0, 10) + "..." : "NONE");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function testGemini() {
  const models = ["gemini-3.8-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
  for (const m of models) {
    try {
      console.log(`Trying model: ${m}...`);
      const response = await ai.models.generateContent({
        model: m,
        contents: "Respond with JSON only: {\"status\": \"ok\", \"model\": \"" + m + "\"}",
        config: {
          responseMimeType: "application/json",
        },
      });
      console.log(`SUCCESS with ${m}:`, response.text);
      return;
    } catch (e) {
      console.error(`FAILED with ${m}:`, e.message);
    }
  }
}

testGemini();
