
import { NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";
import { getData } from "pdf-parse/worker";
import { GoogleGenAI } from "@google/genai";
import { randomUUID } from "node:crypto";

import { chunkText } from "../../../lib/chunkText";
import { chroma } from "../../../lib/chroma";

PDFParse.setWorker(getData());

export async function POST(req: Request) {
  let parser: PDFParse | undefined;

  try {
    // 1. Receive uploaded form data
    const formData = await req.formData();

    // 2. Get PDF file
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a PDF file" },
        { status: 400 }
      );
    }

    // 3. Validate file extension
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Only PDF files are allowed" },
        { status: 400 }
      );
    }

    // 4. Validate file size
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 10 MB" },
        { status: 413 }
      );
    }

    // 5. Convert file into bytes
    const bytes = new Uint8Array(
      await file.arrayBuffer()
    );

    // 6. Verify PDF signature
    const signature = new TextDecoder().decode(
      bytes.slice(0, 5)
    );

    if (signature !== "%PDF-") {
      return NextResponse.json(
        { error: "Invalid PDF file" },
        { status: 400 }
      );
    }

    // 7. Initialize PDF parser
    parser = new PDFParse({
      data: bytes,
    });

    // 8. Extract PDF text
    const result = await parser.getText();

    const extractedText = result.text.trim();

    if (!extractedText) {
      return NextResponse.json(
        { error: "No readable text found in this PDF" },
        { status: 422 }
      );
    }

    // 9. Split extracted text into chunks
    const chunks = chunkText(extractedText);

    console.log("Total chunks:", chunks.length);

    // 10. Get Gemini API key
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("Gemini API key is missing");
    }

    // 11. Initialize Gemini
    const ai = new GoogleGenAI({
      apiKey,
    });

    // 12. Generate embedding for every chunk
    const embeddings: number[][] = [];

    for (const chunk of chunks) {
      const response = await ai.models.embedContent({
        model: "gemini-embedding-2",
        contents: `title: ${file.name} | text: ${chunk}`,
        config: {
          outputDimensionality: 768,
        },
      });

      const embedding = response.embeddings?.[0]?.values;

      if (!embedding || embedding.length !== 768) {
        throw new Error("Invalid embedding generated");
      }

      embeddings.push(embedding);
    }

    console.log("Total embeddings:", embeddings.length);

    // 13. Get or create ChromaDB collection
    const collection = await chroma.getOrCreateCollection({
      name: "pdf_documents",
    });

    // 14. Generate unique document ID
    const documentId = randomUUID();

    // 15. Generate unique IDs for chunks
    const ids = chunks.map(
      (_, index) => `${documentId}_chunk_${index}`
    );

    // 16. Prepare metadata
    const metadatas = chunks.map((_, index) => ({
      documentId,
      source: file.name,
      chunkIndex: index,
      totalChunks: chunks.length,
      embeddingModel: "gemini-embedding-2",
    }));

    // 17. Store chunks and embeddings in ChromaDB
    await collection.add({
      ids,
      documents: chunks,
      embeddings,
      metadatas,
    });

    console.log("Documents stored in ChromaDB");

    // 18. Get collection record count
    const totalRecords = await collection.count();

    // 19. Return response
    return NextResponse.json({
      message: "PDF processed and stored successfully",
      documentId,
      fileName: file.name,
      totalChunks: chunks.length,
      totalEmbeddings: embeddings.length,
      totalRecords,
    });

  } catch (error) {
    console.error("PDF processing error:", error);

    return NextResponse.json(
      { error: "Failed to process and store PDF" },
      { status: 500 }
    );

  } finally {
    await parser?.destroy();
  }
}
