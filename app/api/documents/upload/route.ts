import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { writeFile } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey123";

export async function POST(req: Request) {
  try {
    const token = req.headers.get("cookie")?.split("token=")[1];

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded: any = jwt.verify(token, JWT_SECRET);
    const userId = decoded.userId;

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF allowed" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueName = `${uuidv4()}.pdf`;
    const filePath = path.join(process.cwd(), "uploads", uniqueName);

    await writeFile(filePath, buffer);

    const document = await prisma.document.create({
      data: {
        title: file.name,
        fileUrl: uniqueName,
        ownerId: userId,
      },
    });

    return NextResponse.json(document, { status: 201 });
 } catch (error) {
  console.error("UPLOAD ERROR:", error);
  return NextResponse.json(
    { error: "Upload failed", details: String(error) },
    { status: 500 }
  );
}
}
