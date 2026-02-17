import { prisma } from "../../lib/prisma";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import UploadForm from "./UploadForm";
import GenerateLinkButton from "./GenerateLinkButton";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey123";

export default async function Dashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return <div>Unauthorized</div>;

  const decoded: any = jwt.verify(token, JWT_SECRET);
  const userId = decoded.userId;

  const documents = await prisma.document.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
  });

  const signedCount = documents.filter(d => d.status === "SIGNED").length;
  const pendingCount = documents.filter(d => d.status === "PENDING").length;
  const draftCount = documents.filter(d => d.status === "DRAFT").length;

  return (
    <div className="min-h-screen p-10">
      <div className="max-w-6xl mx-auto">

        <h1 className="text-4xl font-bold mb-8">
          Dashboard
        </h1>

        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-gray-500">Signed</h2>
            <p className="text-3xl font-bold text-green-600">
              {signedCount}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-gray-500">Pending</h2>
            <p className="text-3xl font-bold text-yellow-600">
              {pendingCount}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-gray-500">Draft</h2>
            <p className="text-3xl font-bold text-gray-600">
              {draftCount}
            </p>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-white p-6 rounded-xl shadow-md mb-10">
          <UploadForm />
        </div>

        {/* Documents */}
        <div className="space-y-6">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition"
            >
              <div className="flex justify-between items-center mb-3">
                <a
                  href={`/dashboard/${doc.id}`}
                  className="text-lg font-semibold text-blue-600 hover:underline"
                >
                  {doc.title}
                </a>

                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    doc.status === "SIGNED"
                      ? "bg-green-100 text-green-700"
                      : doc.status === "PENDING"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {doc.status}
                </span>
              </div>

              <GenerateLinkButton documentId={doc.id} />
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
