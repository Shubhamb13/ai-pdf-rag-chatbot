
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { randomUUID } from "node:crypto";
import { chroma } from "../../../lib/chroma";

export async function POST(req: Request) {
  try {
    // 1. Read request body
    const body: unknown = await req.json();

    // 2. Validate text
    if (
      typeof body !== "object" ||
      body === null ||
      !("text" in body) ||
      typeof body.text !== "string" ||
      !body.text.trim()
    ) {
      return NextResponse.json(
        { error: "Valid text is required" },
        { status: 400 }
      );
    }

    const text = body.text.trim();

    // 3. Get Gemini API key
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("Gemini API key is missing");
    }

    // 4. Initialize Gemini
    const ai = new GoogleGenAI({ apiKey });

    // 5. Generate embedding
    const result = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: `title: none | text: ${text}`,
      config: {
        outputDimensionality: 768,
      },
    });

    const embedding = result.embeddings?.[0]?.values;

    if (!embedding || embedding.length !== 768) {
      throw new Error("Invalid embedding generated");
    }

    // 6. Get or create collection
    const collection = await chroma.getOrCreateCollection({
      name: "pdf_documents",
    });

    // 7. Generate unique document ID
    const id = randomUUID();

    // 8. Store document and embedding
    await collection.add({
      ids: [id],
      embeddings: [embedding],
      documents: [text],
      metadatas: [
        {
          source: "manual-test",
          embeddingModel: "gemini-embedding-2",
        },
      ],
    });

    // 9. Get total records
    const totalDocuments = await collection.count();

    return NextResponse.json({
      message: "Document stored successfully",
      id,
      collectionName: collection.name,
      dimensions: embedding.length,
      totalDocuments,
    });

  } catch (error) {
    console.error("Document storage error:", error);

    return NextResponse.json(
      { error: "Failed to store document" },
      { status: 500 }
    );
  }
}
