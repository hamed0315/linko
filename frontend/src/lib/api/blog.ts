
import { apiFetch } from "./client";

export interface BlogCategory {
  id: string;
  slug: string;
  name: string;
  description?: string;
  sort_order: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content?: string;
  cover_image?: string;
  category_id?: string;
  category_slug?: string;
  category_name?: string;
  tags: string[];
  status: string;
  views: number;
  read_time: number;
  seo_title?: string;
  seo_description?: string;
  author_name: string;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export function getPosts(params?: {
  limit?: number;
  offset?: number;
  category?: string;
}) {
  const q = new URLSearchParams();
  if (params?.limit) q.set("limit", String(params.limit));
  if (params?.offset) q.set("offset", String(params.offset));
  if (params?.category) q.set("category", params.category);
  const qs = q.toString();
  return apiFetch<BlogPost[]>(`/public/blog/posts${qs ? `?${qs}` : ""}`);
}

export function getPost(slug: string) {
  return apiFetch<BlogPost>(`/public/blog/posts/${slug}`);
}

export function getCategories() {
  return apiFetch<BlogCategory[]>("/public/blog/categories");
}

export function getPopularPosts() {
  return apiFetch<BlogPost[]>("/public/blog/popular");
}

// ═══ Admin APIs ═══

export interface PostInput {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string;
  category_id: string;
  tags: string[];
  status: string;
  read_time: number;
  seo_title: string;
  seo_description: string;
  author_name: string;
}

export function adminListPosts() {
  return apiFetch<BlogPost[]>("/admin/blog/posts");
}

export function adminGetPost(id: string) {
  return apiFetch<BlogPost>(`/admin/blog/posts/${id}`);
}

export function adminCreatePost(input: PostInput) {
  return apiFetch<{ id: string; success: boolean }>("/admin/blog/posts", {
    method: "POST",
    body: input,
  });
}

export function adminUpdatePost(id: string, input: PostInput) {
  return apiFetch<{ success: boolean }>(`/admin/blog/posts/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export function adminDeletePost(id: string) {
  return apiFetch<{ success: boolean }>(`/admin/blog/posts/${id}`, {
    method: "DELETE",
  });
}

export function adminListCategories() {
  return apiFetch<BlogCategory[]>("/admin/blog/categories");
}
