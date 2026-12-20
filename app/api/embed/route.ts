
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();

    // Validate request
    if (
      typeof body !== "object" ||
      body === null ||
      !("text" in body) ||
      typeof body.text !== "string" ||
      !body.text.trim() ||
      !("type" in body) ||
      (body.type !== "document" && body.type !== "query")
    ) {
      return NextResponse.json(
        { error: "Valid text and type are required" },
        { status: 400 }
      );
    }

    const text = body.text.trim();
    const type = body.type;

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("Gemini API key is missing");
    }

    const ai = new GoogleGenAI({ apiKey });

    // Prepare input according to embedding type
    const contents =
      type === "document"
        ? `title: none | text: ${text}`
        : `task: question answering | query: ${text}`;

    // Generate embedding
    const result = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents,
      config: {
        outputDimensionality: 768,
      },
    });

    const embedding = result.embeddings?.[0]?.values;

    if (!embedding) {
      throw new Error("Embedding was not generated");
    }

    return NextResponse.json({
      message: "Embedding generated successfully",
      type,
      dimensions: embedding.length,
      embedding,
    });

  } catch (error) {
    console.error("Embedding error:", error);

    return NextResponse.json(
      { error: "Failed to generate embedding" },
      { status: 500 }
    );
  }
}
