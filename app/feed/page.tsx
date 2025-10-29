import Feed from "@/components/Feed";
import NewPost from "@/components/NewPost";

export default function FeedPage() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <h1 className="text-2xl font-bold text-center pt-6 mb-4 text-gray-800 dark:text-gray-200">
        🍽️ Food Social Feed
      </h1>
      <NewPost />
      <Feed />
    </main>
  );
}
