// /types/Post.ts
export interface Post {
  id: string;
  user: string;
  content: string;
  imageURL?: string;
  createdAt: string; // or use Firebase Timestamp if needed
  likes?: number;
}
