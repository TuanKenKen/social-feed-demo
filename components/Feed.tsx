"use client";

import { collection, query, orderBy } from "firebase/firestore";
import { useCollection } from "react-firebase-hooks/firestore";
import { db } from "@/lib/firebase";
import Post from "./Post";
import { Post as PostType } from "@/types/Post";

export default function Feed() {
  // Listen to Firestore collection in real-time
  const [postsSnapshot, loading, error] = useCollection(
    query(collection(db, "posts"), orderBy("createdAt", "desc"))
  );

  if (loading)
    return <p className="text-center mt-10 text-gray-500">Loading feed...</p>;
  if (error)
    return (
      <p className="text-center text-red-500">
        Error loading posts: {error.message}
      </p>
    );

  const posts: PostType[] =
    postsSnapshot?.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<PostType, "id">),
    })) || [];

  return (
    <div className="flex flex-col items-center py-8">
      {posts.length === 0 ? (
        <p className="text-gray-600">No posts yet. Add one in Firestore!</p>
      ) : (
        posts.map((post) => <Post key={post.id} post={post} />)
      )}
    </div>
  );
}
