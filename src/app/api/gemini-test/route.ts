
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY;

  try {
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing.");
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: "Reply with exactly: PHONEGRADE connection successful!",
    });

    return NextResponse.json({
      success: true,
      message: response.text,
    });
  } catch (error) {
    console.error("Gemini API error:", error);

    const rawMessage =
      error instanceof Error ? error.message : String(error);

    return NextResponse.json({
      success: false,
      error: rawMessage.replaceAll(apiKey || "NO_KEY", "[REDACTED]"),
    });
  }
}
