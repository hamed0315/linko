
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, ArrowRight, Plus, X, Upload, Image as ImageIcon } from "lucide-react";
import { uploadImage } from "@/lib/api/upload";
import { RichEditor } from "./rich-editor";
import {
  adminCreatePost,
  adminUpdatePost,
  adminGetPost,
  adminListCategories,
} from "@/lib/api/blog";
import type { BlogCategory, PostInput } from "@/lib/api/blog";

interface Props {
  postId?: string;
}

const EMPTY: PostInput = {
  slug: "",
  title: "",
  excerpt: "",
  content: "",
  cover_image: "",
  category_id: "",
  tags: [],
  status: "draft",
  read_time: 5,
  seo_title: "",
  seo_description: "",
  author_name: "تیم QRMenu",
};

export function BlogForm({ postId }: Props) {
  const router = useRouter();
  const isEdit = !!postId;

  const [form, setForm] = useState<PostInput>(EMPTY);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    adminListCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (!postId) return;
    adminGetPost(postId)
      .then((p) => {
        setForm({
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt || "",
          content: p.content || "",
          cover_image: p.cover_image || "",
          category_id: p.category_id || "",
          tags: p.tags || [],
          status: p.status,
          read_time: p.read_time,
          seo_title: p.seo_title || "",
          seo_description: p.seo_description || "",
          author_name: p.author_name || "تیم QRMenu",
        });
      })
      .catch((e) => setError(e.message || "خطا در بارگذاری"))
      .finally(() => setLoading(false));
  }, [postId]);

  function update<K extends keyof PostInput>(key: K, value: PostInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function generateSlug(text: string) {
    return text
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\u0600-\u06FF\w-]/g, "")
      .toLowerCase();
  }

  function handleTitleChange(v: string) {
    update("title", v);
    if (!isEdit && (!form.slug || form.slug === generateSlug(form.title))) {
      update("slug", generateSlug(v));
    }
  }

  function addTag() {
    const t = tagInput.trim();
    if (!t || form.tags.includes(t)) return;
    update("tags", [...form.tags, t]);
    setTagInput("");
  }

  function removeTag(t: string) {
    update(
      "tags",
      form.tags.filter((x) => x !== t)
    );
  }

  async function handleUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const result = await uploadImage(file, "cover");
      update("cover_image", result.url);
    } catch (e: any) {
      setError(e.message || "خطا در آپلود");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.slug || !form.content) {
      setError("عنوان، slug و محتوا اجباری هستند");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (isEdit) {
        await adminUpdatePost(postId!, form);
      } else {
        await adminCreatePost(form);
      }
      router.push("/admin/blog");
    } catch (e: any) {
      setError(e.message || "خطا در ذخیره");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" dir="rtl">
      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold mb-2">عنوان مقاله *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="منو QR دیجیتال چیست؟"
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">
              Slug (آدرس) *
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => update("slug", e.target.value)}
              dir="ltr"
              placeholder="menu-qr-chist"
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm font-mono focus:outline-none focus:border-[#10B981]"
            />
            <p className="text-[10px] text-muted-foreground mt-1.5">
              آدرس: qr-menus.ir/blog/{form.slug || "..."}
            </p>
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">
              خلاصه (Excerpt)
            </label>
            <textarea
              value={form.excerpt}
              onChange={(e) => update("excerpt", e.target.value)}
              rows={3}
              placeholder="توضیح کوتاه که در لیست بلاگ نمایش داده می‌شود"
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-[#10B981] resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">
              محتوا *
            </label>
            <RichEditor
              value={form.content}
              onChange={(html) => update("content", html)}
            />
          </div>
        </div>

        <aside className="space-y-5">
          <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
            <h3 className="text-sm font-bold">انتشار</h3>

            <div>
              <label className="block text-xs font-bold mb-2">وضعیت</label>
              <select
                value={form.status}
                onChange={(e) => update("status", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:border-[#10B981]"
              >
                <option value="draft">پیش‌نویس</option>
                <option value="published">منتشر شده</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#10B981] text-white font-bold hover:bg-[#0EA371] transition disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isEdit ? "ذخیره تغییرات" : "ایجاد مقاله"}
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
            <h3 className="text-sm font-bold">دسته‌بندی</h3>
            <select
              value={form.category_id}
              onChange={(e) => update("category_id", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:border-[#10B981]"
            >
              <option value="">— بدون دسته —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
            <h3 className="text-sm font-bold">تنظیمات</h3>

            <div>
              <label className="block text-xs font-bold mb-2">
                زمان مطالعه (دقیقه)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.read_time}
                onChange={(e) =>
                  update("read_time", parseInt(e.target.value) || 5)
                }
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-2">نویسنده</label>
              <input
                type="text"
                value={form.author_name}
                onChange={(e) => update("author_name", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-2">
                تصویر کاور
              </label>

              {form.cover_image ? (
                <div className="relative rounded-lg overflow-hidden border border-border">
                  <img
                    src={form.cover_image}
                    alt="cover"
                    className="w-full h-32 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-white/20 text-white text-xs font-bold hover:bg-white/30"
                    >
                      تغییر
                    </button>
                    <button
                      type="button"
                      onClick={() => update("cover_image", "")}
                      className="px-3 py-1.5 rounded-lg bg-red-500/80 text-white text-xs font-bold hover:bg-red-500"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full h-32 rounded-lg border-2 border-dashed border-border hover:border-[#10B981]/50 transition flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-[#10B981]"
                >
                  {uploading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      <span className="text-xs font-bold">آپلود تصویر</span>
                      <span className="text-[10px] opacity-60">
                        PNG, JPG — حداکثر ۵ مگابایت
                      </span>
                    </>
                  )}
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file);
                  e.target.value = "";
                }}
              />

              {form.cover_image && (
                <input
                  type="text"
                  value={form.cover_image}
                  onChange={(e) => update("cover_image", e.target.value)}
                  dir="ltr"
                  className="mt-2 w-full px-3 py-1.5 rounded-lg border border-border bg-background text-[10px] font-mono focus:outline-none focus:border-[#10B981]"
                />
              )}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card space-y-3">
            <h3 className="text-sm font-bold">برچسب‌ها</h3>

            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="افزودن..."
                className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-xs focus:outline-none focus:border-[#10B981]"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-3 rounded-lg bg-muted hover:bg-muted/80 transition"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {form.tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#10B981]/10 text-[#10B981] text-[10px] font-bold"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      className="hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
            <h3 className="text-sm font-bold">SEO</h3>

            <div>
              <label className="block text-xs font-bold mb-2">
                عنوان SEO
              </label>
              <input
                type="text"
                value={form.seo_title}
                onChange={(e) => update("seo_title", e.target.value)}
                maxLength={60}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs focus:outline-none focus:border-[#10B981]"
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                {form.seo_title.length}/60
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold mb-2">
                توضیحات SEO
              </label>
              <textarea
                value={form.seo_description}
                onChange={(e) => update("seo_description", e.target.value)}
                rows={3}
                maxLength={160}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-xs focus:outline-none focus:border-[#10B981] resize-none"
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                {form.seo_description.length}/160
              </p>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
