import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { PDFDocument } from "pdf-lib";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const { documentId, signature } = await req.json();

    // Get document
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    const originalPath = path.join(
      process.cwd(),
      "uploads",
      document.fileUrl
    );

    const pdfBytes = await fs.readFile(originalPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);

    const pages = pdfDoc.getPages();
    const firstPage = pages[0];

    // Convert base64 to image
    const base64Data = signature.split(",")[1];
    const signatureImageBytes = Buffer.from(base64Data, "base64");

    const pngImage = await pdfDoc.embedPng(signatureImageBytes);

    const { width, height } = firstPage.getSize();

    firstPage.drawImage(pngImage, {
      x: width - 200,
      y: 50,
      width: 150,
      height: 50,
    });

    const signedPdfBytes = await pdfDoc.save();

    const signedFileName = `signed-${document.fileUrl}`;
    const signedPath = path.join(
      process.cwd(),
      "uploads",
      signedFileName
    );

    await fs.writeFile(signedPath, signedPdfBytes);

    // Update document
    await prisma.document.update({
      where: { id: documentId },
      data: {
        fileUrl: signedFileName,
        status: "SIGNED",
      },
    });

    await prisma.signature.create({
      data: {
        documentId,
        signerEmail: "owner@local",
      },
    });

    return NextResponse.json({ message: "Signed successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Signing failed" },
      { status: 500 }
    );
  }
}
