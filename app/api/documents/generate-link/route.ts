import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
  try {
    const { documentId } = await req.json();

    const token = uuidv4();

    const document = await prisma.document.update({
      where: { id: documentId },
      data: {
        signingToken: token,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      link: `${process.env.NEXT_PUBLIC_BASE_URL}/sign/${token}`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate link" },
      { status: 500 }
    );
  }
}
