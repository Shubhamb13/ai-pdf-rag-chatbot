
import { NextResponse } from "next/server";
import { chroma } from "../../../lib/chroma";

export async function POST() {
  try {
    // Create collection or get existing collection
    const collection = await chroma.getOrCreateCollection({
      name: "pdf_documents",
    });

    // Check how many records are stored
    const count = await collection.count();

    return NextResponse.json({
      message: "Collection created successfully",
      collectionName: collection.name,
      totalDocuments: count,
    });

  } catch (error) {
    console.error("Collection error:", error);

    return NextResponse.json(
      { error: "Failed to create collection" },
      { status: 500 }
    );
  }
}
