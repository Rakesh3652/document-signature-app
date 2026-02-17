"use client";

import { useState } from "react";

export default function GenerateLinkButton({
  documentId,
}: {
  documentId: string;
}) {
  const [loading, setLoading] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setCopied(false);

    const res = await fetch("/api/documents/generate-link", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ documentId }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.link) {
      setLink(data.link);
    }
  };

  const handleCopy = async () => {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
  };

  return (
    <div className="mt-3 space-y-2">
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
      >
        {loading ? "Generating..." : "Generate Signing Link"}
      </button>

      {link && (
        <div className="bg-gray-100 p-3 rounded-lg flex justify-between items-center">
          <span className="text-sm break-all">{link}</span>

          <button
            onClick={handleCopy}
            className="ml-3 bg-black text-white px-3 py-1 rounded"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      )}
    </div>
  );
}
