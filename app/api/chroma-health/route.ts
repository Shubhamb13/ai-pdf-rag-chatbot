import { NextResponse } from "next/server";
import { chroma } from "@/lib/chroma";

export async function GET() {
  try {
    const heartbeat = await chroma.heartbeat();

    return NextResponse.json({
      message: "ChromaDB connected successfully",
      heartbeat,
    });
  } catch (error) {
    console.error("ChromaDB connection error:", error);

    return NextResponse.json(
      { error: "ChromaDB connection failed" },
      { status: 503 }
    );
  }
}