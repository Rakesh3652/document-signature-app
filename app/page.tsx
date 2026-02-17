import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 text-white">

      <div className="text-center max-w-xl">

        <h1 className="text-5xl font-bold mb-6">
          Sign Documents Digitally
        </h1>

        <p className="text-lg mb-8">
          Upload, share, and securely sign PDFs online —
          built with enterprise-level security.
        </p>

        <div className="flex justify-center gap-4">
          <Link
            href="/register"
            className="bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold"
          >
            Get Started
          </Link>

          <Link
            href="/login"
            className="border border-white px-6 py-3 rounded-lg"
          >
            Login
          </Link>
        </div>

      </div>
    </div>
  );
}
