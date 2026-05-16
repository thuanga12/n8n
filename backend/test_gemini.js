import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  console.log("Key length:", process.env.GEMINI_API_KEY?.length);
  try {
    // Note: The library might not have a direct listModels method on genAI
    // but we can try to find how it's done or just try a standard model name.
    console.log("Testing with gemini-1.5-flash...");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Hi");
    console.log("Success!");
  } catch (error) {
    console.error("Error:", error.message);
  }
}

listModels();
