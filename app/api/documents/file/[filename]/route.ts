import { NextResponse } from "next/server";
import path from "path";
import { readFile } from "fs/promises";

export async function GET(
  req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const resolvedParams = await context.params;
    const filename = resolvedParams.filename;

    const filePath = path.join(
      process.cwd(),
      "uploads",
      filename
    );

    const fileBuffer = await readFile(filePath);

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": "application/pdf",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "File not found" },
      { status: 404 }
    );
  }
}
