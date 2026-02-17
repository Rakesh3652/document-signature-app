"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const router = useRouter();

  const handleUpload = async () => {
    if (!file) return alert("Select PDF");

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/documents/upload", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      router.refresh();
    } else {
      alert("Upload failed");
    }
  };

  return (
    <div className="mb-6">
      <input
        type="file"
        accept="application/pdf"
        onChange={(e) =>
          setFile(e.target.files ? e.target.files[0] : null)
        }
      />
      <button
        onClick={handleUpload}
        className="ml-4 bg-black text-white px-4 py-2 rounded"
      >
        Upload
      </button>
    </div>
  );
}
