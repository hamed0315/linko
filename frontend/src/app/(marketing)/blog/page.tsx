
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Eye,
  TrendingUp,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { getPosts, getCategories, getPopularPosts } from "@/lib/api/blog";
import type { BlogPost, BlogCategory } from "@/lib/api/blog";

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [popular, setPopular] = useState<BlogPost[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getPosts({ limit: 50 }), getCategories(), getPopularPosts()])
      .then(([p, c, pop]) => {
        setPosts(p || []);
        setCategories(c || []);
        setPopular(pop || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const featuredPosts = posts.slice(0, 3);
  const featured = featuredPosts[currentSlide];

  useEffect(() => {
    if (featuredPosts.length < 2) return;
    const timer = setInterval(() => {
      setCurrentSlide((c) => (c + 1) % featuredPosts.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [featuredPosts.length]);

  const filteredPosts =
    activeCategory === "all"
      ? posts
      : posts.filter((p) => p.category_slug === activeCategory);

  const formatNum = (n: number) =>
    new Intl.NumberFormat("fa-IR").format(n);

  const catList = [
    { slug: "all", name: "همه" },
    ...categories.map((c) => ({ slug: c.slug, name: c.name })),
  ];

  return (
    <div dir="rtl" className="bg-[#0A0908] text-[#F5F1EC]">
      <section className="relative py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#10B981] opacity-[0.06] blur-3xl" />
        </div>

        <div className="relative container max-w-3xl text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#10B981]/10 text-[#10B981] text-xs font-bold border border-[#10B981]/20"
          >
            <BookOpen className="w-3.5 h-3.5" />
            وبلاگ QRMenu
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-4xl md:text-5xl font-black leading-tight"
          >
            راهنمای
            <span className="text-[#10B981]"> کافه‌داری دیجیتال</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-[#A39A8E] leading-relaxed"
          >
            مقالات کاربردی درباره منو دیجیتال، طراحی منو، و رشد کافه
          </motion.p>
        </div>
      </section>

      {featured && (
        <section className="pb-16">
          <div className="container max-w-5xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="relative rounded-3xl overflow-hidden border border-white/[0.08] bg-[#151210]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="grid md:grid-cols-2 gap-0"
                >
                  <div className="relative aspect-video md:aspect-auto md:min-h-[340px] bg-[#1F1A17] flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#10B981]/10 to-transparent" />
                    <BookOpen className="relative w-16 h-16 text-[#10B981]/30" />
                  </div>

                  <div className="p-8 md:p-10 flex flex-col justify-center">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="px-3 py-1 rounded-full bg-[#10B981]/10 text-[#10B981] font-bold">
                        {featured.category_name}
                      </span>
                      <span className="text-[#7A7268] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatNum(featured.read_time)} دقیقه
                      </span>
                    </div>

                    <h2 className="mt-5 text-2xl md:text-3xl font-black leading-snug">
                      {featured.title}
                    </h2>

                    <p className="mt-4 text-sm text-[#A39A8E] leading-relaxed">
                      {featured.excerpt}
                    </p>

                    <div className="mt-6 flex items-center justify-between">
                      <Link
                        href={`/blog/${featured.slug}`}
                        className="inline-flex items-center gap-2 text-[#10B981] font-bold text-sm hover:gap-3 transition-all"
                      >
                        ادامه مطلب
                        <ArrowLeft className="w-4 h-4" />
                      </Link>

                      <span className="text-xs text-[#7A7268] flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {formatNum(featured.views)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {featuredPosts.length > 1 && (
                <>
                  <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6 flex gap-2">
                    {featuredPosts.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentSlide(i)}
                        aria-label={`اسلاید ${i + 1}`}
                      >
                        <span
                          className={`block rounded-full transition-all ${
                            i === currentSlide
                              ? "w-6 h-1.5 bg-[#10B981]"
                              : "w-1.5 h-1.5 bg-white/20 hover:bg-white/40"
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <div className="hidden md:flex absolute top-1/2 -translate-y-1/2 left-6 gap-2">
                    <button
                      onClick={() =>
                        setCurrentSlide(
                          (c) =>
                            (c - 1 + featuredPosts.length) %
                            featuredPosts.length
                        )
                      }
                      aria-label="قبلی"
                      className="w-10 h-10 rounded-full bg-[#0A0908]/80 backdrop-blur border border-white/10 flex items-center justify-center hover:bg-[#0A0908] transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        setCurrentSlide((c) => (c + 1) % featuredPosts.length)
                      }
                      aria-label="بعدی"
                      className="w-10 h-10 rounded-full bg-[#0A0908]/80 backdrop-blur border border-white/10 flex items-center justify-center hover:bg-[#0A0908] transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </section>
      )}

      <section className="pb-8">
        <div className="container max-w-5xl">
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:justify-center">
            {catList.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setActiveCategory(cat.slug)}
                className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-bold transition ${
                  activeCategory === cat.slug
                    ? "bg-[#10B981] text-white"
                    : "bg-[#151210] border border-white/[0.08] text-[#A39A8E] hover:border-[#10B981]/30"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container max-w-6xl">
          <div className="grid lg:grid-cols-[1fr_320px] gap-10">
            <div>
              {loading ? (
                <div className="text-center py-20 text-[#7A7268]">
                  در حال بارگذاری...
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="text-center py-20 text-[#7A7268]">
                  مقاله‌ای در این دسته موجود نیست.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-5">
                  <AnimatePresence mode="popLayout">
                    {filteredPosts.map((post, i) => (
                      <motion.article
                        key={post.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <Link
                          href={`/blog/${post.slug}`}
                          className="group block rounded-2xl border border-white/[0.08] bg-[#151210] hover:border-[#10B981]/30 transition h-full overflow-hidden"
                        >
                          {post.cover_image && (
                            <div className="relative aspect-[16/9] overflow-hidden bg-[#1F1A17]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={post.cover_image}
                                alt={post.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                          )}

                          <div className="p-6">
                          <div className="flex items-center gap-2 text-xs mb-4">
                            <span className="px-2.5 py-1 rounded-full bg-[#10B981]/10 text-[#10B981] font-bold text-[10px]">
                              {post.category_name}
                            </span>
                            <span className="text-[#7A7268] flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatNum(post.read_time)} دقیقه
                            </span>
                          </div>

                          <h3 className="text-lg font-bold leading-snug group-hover:text-[#10B981] transition line-clamp-2">
                            {post.title}
                          </h3>

                          <p className="mt-3 text-sm text-[#A39A8E] leading-relaxed line-clamp-2">
                            {post.excerpt}
                          </p>

                          <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#7A7268]">
                            <span>{post.published_at?.slice(0, 10)}</span>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {formatNum(post.views)}
                            </span>
                          </div>
                          </div>
                        </Link>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <aside className="space-y-6">
              <div className="p-6 rounded-2xl border border-white/[0.08] bg-[#151210]">
                <h3 className="text-sm font-bold flex items-center gap-2 mb-5">
                  <TrendingUp className="w-4 h-4 text-[#10B981]" />
                  پربازدیدترین‌ها
                </h3>

                <div className="space-y-4">
                  {popular.map((post, i) => (
                    <Link
                      key={post.id}
                      href={`/blog/${post.slug}`}
                      className="group flex gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#10B981]/10 flex items-center justify-center shrink-0 text-[#10B981] font-black text-xs">
                        {i + 1}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold leading-snug group-hover:text-[#10B981] transition line-clamp-2">
                          {post.title}
                        </h4>
                        <span className="mt-1 text-[10px] text-[#7A7268] flex items-center gap-1">
                          <Eye className="w-2.5 h-2.5" />
                          {formatNum(post.views)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-[#10B981]/30 bg-gradient-to-br from-[#10B981]/10 to-transparent">
                <h3 className="text-sm font-bold">
                  منوی QR کافه‌تان را بسازید
                </h3>
                <p className="mt-2 text-xs text-[#A39A8E] leading-relaxed">
                  ۷ روز رایگان، بدون پرداخت. همین امروز شروع کنید.
                </p>
                <Link
                  href="/register"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981] hover:gap-2.5 transition-all"
                >
                  شروع رایگان
                  <ArrowLeft className="w-3 h-3" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
