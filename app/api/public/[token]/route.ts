import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const resolved = await context.params;
  const token = resolved.token;

  const document = await prisma.document.findUnique({
    where: { signingToken: token },
  });

  if (!document) {
    return NextResponse.json(
      { error: "Invalid link" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    documentId: document.id,
  });
}
