
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Eye,
  Calendar,
  Share2,
  ChevronLeft,
  ChevronDown,
  BookOpen,
  Sparkles,
  Copy,
  Check,
  Send,
  List,
  Tag,
} from "lucide-react";
import type { BlogPost } from "@/lib/api/blog";

interface Heading {
  id: string;
  text: string;
  level: number;
}

interface Props {
  post: BlogPost;
  related: BlogPost[];
  processedContent: string;
  headings: Heading[];
}

export function BlogPostView({ post, related, processedContent, headings }: Props) {
  const [copied, setCopied] = useState(false);
  const [tocMobileOpen, setTocMobileOpen] = useState(false);

  const handleCopy = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatNum = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

  const formatDate = (s?: string) => {
    if (!s) return "";
    try {
      const d = new Date(s);
      return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(d);
    } catch {
      return s.slice(0, 10);
    }
  };

  return (
    <div dir="rtl" className="bg-[#0A0908] text-[#F5F1EC]">
      <article className="pb-16 pt-12 md:pt-16">
        <div className="container max-w-6xl">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_260px] gap-10 items-start">
            <div className="min-w-0 w-full">
              {headings.length > 0 && (
                <div className="lg:hidden mb-6 rounded-2xl border border-white/[0.08] bg-[#151210] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setTocMobileOpen(!tocMobileOpen)}
                    className="w-full flex items-center justify-between p-4 text-sm font-black text-[#F5F1EC]"
                  >
                    <span className="flex items-center gap-2">
                      <List className="w-4 h-4 text-[#10B981]" />
                      در این مطلب می‌خوانید
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#10B981] transition-transform ${
                        tocMobileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {tocMobileOpen && (
                    <nav className="px-4 pb-4 space-y-2 border-t border-white/[0.06] pt-3">
                      {headings.map((item) => (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          onClick={() => setTocMobileOpen(false)}
                          className={`block text-xs leading-relaxed text-[#A39A8E] hover:text-[#10B981] transition pr-3 border-r-2 border-transparent hover:border-[#10B981] ${
                            item.level === 3 ? "pr-6 text-[11px]" : "font-bold"
                          }`}
                        >
                          {item.text}
                        </a>
                      ))}
                    </nav>
                  )}
                </div>
              )}

              <nav className="flex items-center gap-2 text-xs text-[#7A7268] flex-wrap">
                <Link href="/" className="hover:text-[#F5F1EC] transition">خانه</Link>
                <ChevronLeft className="w-3 h-3" />
                <Link href="/blog" className="hover:text-[#F5F1EC] transition">وبلاگ</Link>
                {post.category_name && (
                  <>
                    <ChevronLeft className="w-3 h-3" />
                    <Link
                      href={`/blog?category=${post.category_slug}`}
                      className="text-[#10B981] font-bold hover:underline"
                    >
                      {post.category_name}
                    </Link>
                  </>
                )}
              </nav>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 text-3xl md:text-4xl font-black leading-tight"
              >
                {post.title}
              </motion.h1>

              {post.excerpt && (
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="mt-5 text-base md:text-lg text-[#A39A8E] leading-relaxed"
                >
                  {post.excerpt}
                </motion.p>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#7A7268]"
              >
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#10B981]" />
                  {post.author_name}
                </span>
                {post.published_at && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(post.published_at)}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {formatNum(post.read_time)} دقیقه مطالعه
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" />
                  {formatNum(post.views)} بازدید
                </span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8 p-6 md:p-10 rounded-3xl border border-white/[0.08] bg-[#151210]"
              >
                {post.cover_image && (
                  <div className="mb-8 rounded-2xl overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="block w-full h-auto"
                    />
                  </div>
                )}

                <div
                  className="blog-content"
                  dangerouslySetInnerHTML={{ __html: processedContent }}
                />
              </motion.div>

              {post.tags && post.tags.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#7A7268] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    برچسب‌ها:
                  </span>
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/blog?tag=${encodeURIComponent(tag)}`}
                      className="inline-flex items-center px-3 py-1 rounded-full bg-[#151210] border border-white/[0.08] text-xs text-[#A39A8E] hover:text-[#10B981] hover:border-[#10B981]/30 transition"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              )}

              <div className="mt-6 p-5 rounded-2xl border border-white/[0.08] bg-[#151210] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm text-[#A39A8E]">
                  <Share2 className="w-4 h-4 text-[#10B981]" />
                  این مقاله را به اشتراک بگذارید
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0A0908] border border-white/[0.08] text-xs font-bold hover:border-[#10B981]/30 transition"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                        کپی شد
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        کپی لینک
                      </>
                    )}
                  </button>
                  <a
                    href={`https://t.me/share/url?url=${encodeURIComponent(
                      typeof window !== "undefined" ? window.location.href : ""
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="تلگرام"
                    className="w-9 h-9 rounded-full bg-[#0A0908] border border-white/[0.08] flex items-center justify-center hover:border-[#10B981]/30 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {headings.length > 0 && (
              <aside className="hidden lg:block">
                <div className="sticky top-24">
                  <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#151210]">
                    <h3 className="text-sm font-black mb-4 flex items-center gap-2 text-[#F5F1EC] pb-3 border-b border-white/[0.06]">
                      <List className="w-4 h-4 text-[#10B981]" />
                      در این مطلب می‌خوانید
                    </h3>
                    <nav className="space-y-2 max-h-[65vh] overflow-y-auto pl-1 pr-1">
                      {headings.map((item) => (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          className={`block text-xs leading-relaxed text-[#A39A8E] hover:text-[#10B981] transition border-r-2 border-transparent hover:border-[#10B981] pr-3 ${
                            item.level === 3 ? "pr-6 text-[11px]" : "font-bold"
                          }`}
                        >
                          {item.text}
                        </a>
                      ))}
                    </nav>
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="py-16 border-t border-white/[0.06]">
          <div className="container max-w-5xl">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl md:text-3xl font-black">مقالات مرتبط</h2>
              <Link href="/blog" className="text-sm text-[#10B981] font-bold inline-flex items-center gap-1 hover:gap-2 transition-all">
                همه مقالات
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-5">
              {related.map((rp, i) => (
                <motion.div
                  key={rp.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link href={`/blog/${rp.slug}`} className="group block p-6 rounded-2xl border border-white/[0.08] bg-[#151210] hover:border-[#10B981]/30 transition h-full">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-[#10B981]/10 text-[#10B981] text-[10px] font-bold">
                      {rp.category_name}
                    </span>
                    <h3 className="mt-4 text-base font-bold leading-snug group-hover:text-[#10B981] transition line-clamp-2">
                      {rp.title}
                    </h3>
                    <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#7A7268]">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatNum(rp.read_time)} دقیقه
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {formatNum(rp.views)}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="relative py-20 overflow-hidden border-t border-white/[0.06]">
        <div className="relative container max-w-2xl text-center">
          <Sparkles className="w-10 h-10 text-[#10B981] mx-auto" />
          <h2 className="mt-6 text-3xl md:text-4xl font-black leading-tight">
            منوی QR کافه‌تان را
            <br />
            <span className="text-[#10B981]">امروز بسازید</span>
          </h2>
          <p className="mt-4 text-[#A39A8E] leading-relaxed">
            ۷ روز تست کامل رایگان، بدون پرداخت.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#10B981] text-white font-bold hover:bg-[#0EA371] transition shadow-lg shadow-[#10B981]/30"
          >
            شروع ۷ روز رایگان
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
