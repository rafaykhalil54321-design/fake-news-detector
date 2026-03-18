"use server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function checkNewsValidity(newsText) {
  const apiKey = process.env.GEMINI_API_KEY; 

  if (!apiKey) {
    return "System Error: API Key missing.";
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `Professional Fact-Check: Analyze the following news for authenticity: "${newsText}". Provide a concise verdict (Real, Fake, or Unverified) and reasoning in professional English.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("GOOGLE API ERROR:", error);
    throw new Error("API Request Failed: " + error.message);
  }
}