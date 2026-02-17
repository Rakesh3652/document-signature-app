import { prisma } from "../../../lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { notFound } from "next/navigation";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey123";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const documentId = resolvedParams.id;

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return notFound();

  let userId;

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    userId = decoded.userId;
  } catch {
    return notFound();
  }

  const document = await prisma.document.findUnique({
    where: { id: documentId },
  });

  if (!document || document.ownerId !== userId) {
    return notFound();
  }

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold mb-6">
        {document.title}
      </h1>

      <iframe
        src={`/api/documents/file/${document.fileUrl}`}
        className="w-full h-[600px] border"
      />
      <div className="mt-6">
  <a
    href={`/dashboard/${documentId}/sign`}
    className="bg-black text-white px-4 py-2 rounded"
  >
    Add Signature
  </a>
</div>

    </div>

    
  );
}
