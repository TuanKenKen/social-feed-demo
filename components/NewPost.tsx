"use client";

import { useState, useEffect } from "react";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function NewPost() {
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewURL, setPreviewURL] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Clean up preview blob URL when file changes/unmounts
  useEffect(() => {
    return () => {
      if (previewURL) URL.revokeObjectURL(previewURL);
    };
  }, [previewURL]);

  // Show preview of selected image
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (previewURL) URL.revokeObjectURL(previewURL);
    setPreviewURL(file ? URL.createObjectURL(file) : null);
  };

  const handlePost = async () => {
    if (!content.trim() && !imageFile) return;

    setLoading(true);
    try {
      let imageURL: string | null = null;

      // Try image upload, but don't break if Storage isn't available
      if (imageFile) {
        try {
          const imageRef = ref(storage, `posts/${Date.now()}_${imageFile.name}`);
          await uploadBytes(imageRef, imageFile);
          imageURL = await getDownloadURL(imageRef);
        } catch (err) {
          console.warn("Image upload skipped (Storage not enabled or error):", err);
          imageURL = null; // continue as text-only
        }
      }

      // Save post to Firestore
       const docRef = await addDoc(collection(db, "posts"), {
        user: "guest", // replace with real auth later
        content,
        imageURL,      // null if no image
        createdAt: new Date().toISOString(),
        likes: 0,
      });

      // Optional demo coordinates (District 1)
      const lat = 10.776889;
      const lng = 106.700806;

      // Also write to PostgreSQL/PostGIS
      const resp = await fetch("/api/pg/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: docRef.id,    // reuse Firestore id
          username: "guest",
          content,
          imageURL,         // camelCase var; API maps to image_url
          lat,
          lng,
        }),
      });

      if (!resp.ok) {
        const t = await resp.text().catch(() => "");
        console.warn("PG ingest failed:", resp.status, t);
      }

      // Reset form
      setContent("");
      setImageFile(null);
      if (previewURL) URL.revokeObjectURL(previewURL);
      setPreviewURL(null);
    } catch (error) {
      console.error("Error adding post:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border rounded-2xl shadow-sm p-4 mb-6 max-w-md w-full">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share your food experience..."
        className="w-full border border-gray-300 rounded-lg p-2 mb-3 focus:ring focus:ring-blue-100"
      />

      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="mb-3"
      />

      {previewURL && (
        <img
          src={previewURL}
          alt="Preview"
          className="w-full h-60 object-cover rounded-xl mb-3"
        />
      )}

      <button
        onClick={handlePost}
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-400"
      >
        {loading ? "Posting..." : "Post"}
      </button>
    </div>
  );
}
