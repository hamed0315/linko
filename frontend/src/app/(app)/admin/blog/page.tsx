
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  Eye,
  Clock,
  CheckCircle2,
  FileEdit,
} from "lucide-react";
import { getAccessToken } from "@/lib/api/client";
import { adminListPosts, adminDeletePost } from "@/lib/api/blog";
import type { BlogPost } from "@/lib/api/blog";

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await adminListPosts();
      setPosts(data || []);
    } catch (e: any) {
      setError(e.message || "خطا در بارگذاری");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!getAccessToken()) return;
    load();
  }, []);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`حذف مقاله "${title}"؟`)) return;
    setDeleting(id);
    try {
      await adminDeletePost(id);
      setPosts((p) => p.filter((x) => x.id !== id));
    } catch (e: any) {
      alert("خطا: " + (e.message || ""));
    } finally {
      setDeleting(null);
    }
  }

  const formatDate = (s: string) => {
    try {
      return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(new Date(s));
    } catch {
      return s?.slice(0, 10) || "";
    }
  };

  return (
    <div dir="rtl">
      <div className="mb-8 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold mb-1">مدیریت وبلاگ</h1>
          <p className="text-sm text-muted-foreground">
            مقالات وبلاگ را ایجاد، ویرایش یا حذف کنید
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted transition text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            بروزرسانی
          </button>
          <Link
            href="/admin/blog/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10B981] text-white font-bold hover:bg-[#0EA371] transition text-sm"
          >
            <Plus className="w-4 h-4" />
            مقاله جدید
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-2xl">
          <FileEdit className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-6">هنوز مقاله‌ای ثبت نشده</p>
          <Link
            href="/admin/blog/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#10B981] text-white font-bold hover:bg-[#0EA371] transition"
          >
            <Plus className="w-4 h-4" />
            ایجاد اولین مقاله
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div
              key={post.id}
              className="p-5 rounded-2xl border border-border bg-card hover:border-[#10B981]/30 transition"
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        post.status === "published"
                          ? "bg-green-500/10 text-green-500"
                          : "bg-yellow-500/10 text-yellow-500"
                      }`}
                    >
                      {post.status === "published" ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          منتشر شده
                        </>
                      ) : (
                        <>
                          <FileEdit className="w-3 h-3" />
                          پیش‌نویس
                        </>
                      )}
                    </span>
                    {post.category_name && (
                      <span className="px-2.5 py-1 rounded-full bg-[#10B981]/10 text-[#10B981] text-[10px] font-bold">
                        {post.category_name}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold leading-snug mb-1">
                    {post.title}
                  </h3>

                  <p className="text-xs text-muted-foreground line-clamp-1 mb-3">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.read_time} دقیقه
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {post.views.toLocaleString("fa-IR")} بازدید
                    </span>
                    <span>{formatDate(post.updated_at)}</span>
                    <span className="font-mono text-[10px] opacity-60">
                      /{post.slug}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="w-9 h-9 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition"
                    title="مشاهده"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/admin/blog/${post.id}/edit`}
                    className="w-9 h-9 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition"
                    title="ویرایش"
                  >
                    <Edit className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(post.id, post.title)}
                    disabled={deleting === post.id}
                    className="w-9 h-9 rounded-lg border border-red-500/20 text-red-500 flex items-center justify-center hover:bg-red-500/10 transition disabled:opacity-50"
                    title="حذف"
                  >
                    {deleting === post.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
