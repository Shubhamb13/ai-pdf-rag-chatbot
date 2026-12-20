
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { chroma } from "../../../lib/chroma";

export async function POST(req: Request) {
  try {
    // 1. Read incoming question
    const body: unknown = await req.json();

    // 2. Validate question
    if (
      typeof body !== "object" ||
      body === null ||
      !("question" in body) ||
      typeof body.question !== "string" ||
      !body.question.trim()
    ) {
      return NextResponse.json(
        { error: "A valid question is required" },
        { status: 400 }
      );
    }

    const question = body.question.trim();

    // 3. Get Gemini API key
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("Gemini API key is missing");
    }

    // 4. Initialize Gemini
    const ai = new GoogleGenAI({ apiKey });

    // 5. Generate query embedding
    const embeddingResult = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: `task: question answering | query: ${question}`,
      config: {
        outputDimensionality: 768,
      },
    });

    const queryEmbedding =
      embeddingResult.embeddings?.[0]?.values;

    if (!queryEmbedding || queryEmbedding.length !== 768) {
      throw new Error("Failed to generate query embedding");
    }

    // 6. Get ChromaDB collection
    const collection = await chroma.getCollection({
      name: "pdf_documents",
    });

    // 7. Check whether documents exist
    const totalDocuments = await collection.count();

    if (totalDocuments === 0) {
      return NextResponse.json(
        { error: "No documents found in the database" },
        { status: 404 }
      );
    }

    // 8. Search for similar embeddings
   const results = await collection.query({
  queryEmbeddings: [queryEmbedding],
  nResults: Math.min(3, totalDocuments),
  include: ["documents", "metadatas", "distances"],
});

    // 9. Extract matching results
    const ids = results.ids[0] ?? [];
    const documents = results.documents?.[0] ?? [];
    const metadatas = results.metadatas?.[0] ?? [];
    const distances = results.distances?.[0] ?? [];

    const matches = ids.map((id, index) => ({
      id,
      content: documents[index],
      metadata: metadatas[index],
      distance: distances[index],
    }));

    // 10. Return retrieved chunks
    return NextResponse.json({
      message: "Relevant documents retrieved successfully",
      question,
      totalMatches: matches.length,
      matches,
    });

} catch (error) {
  console.error("Retrieval error:", error);

  return NextResponse.json(
    {
      error: "Failed to retrieve documents",
      details:
        error instanceof Error
          ? error.message
          : String(error),
    },
    { status: 500 }
  );
}
}