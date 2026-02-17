"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";

export default function SignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");

    const resolvedParams = await params;
    const documentId = resolvedParams.id;

    await fetch("/api/documents/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId,
        signature: dataUrl,
      }),
    });

    router.push(`/dashboard/${documentId}`);
  };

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

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold mb-6">
        Draw Your Signature
      </h1>

      <canvas
        ref={canvasRef}
        width={500}
        height={200}
        className="border"
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
      />

      <div className="mt-4">
        <button
          onClick={handleSave}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Save Signature
        </button>
      </div>
    </div>
  );
}
