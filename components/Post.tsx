"use client";
import Image from "next/image";
import {Post as PostType} from "@/types/Post";

interface PostProps {
  post: PostType;
}

export default function Post({ post }: PostProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-4 mb-4 hover:shadow-md transition">
      {/* User name */}
      <div className="flex items-center mb-2">
        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-700 font-semibold mr-3">
          {post.user.charAt(0).toUpperCase()}
        </div>
        <p className="font-semibold">@{post.user}</p>
      </div>

      {/* Post content */}
      <p className="text-gray-800 mb-3 whitespace-pre-line">{post.content}</p>

      {/* Optional image */}
      {post.imageURL && (
        <div className="relative w-full h-64 mb-3">
          <Image
            src={post.imageURL}
            alt="Post image"
            fill
            className="object-cover rounded-xl"
          />
        </div>
      )}

      {/* Footer (likes + timestamp) */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <p>
          {new Date(post.createdAt).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
        <p>❤️ {post.likes ?? 0}</p>
      </div>
    </div>
  );
}
