"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function PublicSignPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDocument() {
      const resolvedParams = await params;
      const token = resolvedParams.token;

      const res = await fetch(`/api/public/${token}`);
      const data = await res.json();

      if (data.documentId) {
        setDocumentId(data.documentId);
      } else {
        alert("Invalid signing link");
      }

      setLoading(false);
    }

    loadDocument();
  }, [params]);

  const startDrawing = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);

    canvas.onmousemove = (event) => {
      ctx.lineTo(event.offsetX, event.offsetY);
      ctx.stroke();
    };
  };

  const stopDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.onmousemove = null;
  };

  const handleSign = async () => {
    if (!canvasRef.current || !documentId) return;

    const signature = canvasRef.current.toDataURL("image/png");

    await fetch("/api/public/sign", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        documentId,
        signature,
      }),
    });

    alert("Document signed successfully!");
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl">Loading document...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-10 bg-gray-50">
      <h1 className="text-3xl font-bold mb-6">
        Sign Document
      </h1>

      <canvas
        ref={canvasRef}
        width={500}
        height={200}
        className="border bg-white"
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
      />

      <button
        onClick={handleSign}
        className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
      >
        Sign Document
      </button>
    </div>
  );
}
