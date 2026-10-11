
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostView } from "@/components/blog/blog-post-view";
import type { BlogPost } from "@/lib/api/blog";

const API = process.env.API_URL_SERVER || "http://127.0.0.1:8080/api/v1";
const SITE = "https://qr-menus.ir";

async function getPost(slug: string): Promise<BlogPost | null> {
  try {
    const res = await fetch(`${API}/public/blog/posts/${slug}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getRelated(currentSlug: string): Promise<BlogPost[]> {
  try {
    const res = await fetch(`${API}/public/blog/posts?limit=6`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const posts: BlogPost[] = await res.json();
    return (posts || []).filter((p) => p.slug !== currentSlug).slice(0, 3);
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return { title: "مقاله پیدا نشد" };

  const title = post.seo_title || post.title;
  const description = post.seo_description || post.excerpt || "";
  const url = `${SITE}/blog/${post.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      siteName: "QRMenu",
      locale: "fa_IR",
      images: post.cover_image ? [{ url: post.cover_image }] : [],
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.cover_image ? [post.cover_image] : [],
    },
  };
}

// پردازش HTML: افزودن id به هدینگ‌ها + استخراج فهرست
function processContent(html: string) {
  const headings: Array<{ id: string; text: string; level: number }> = [];
  let counter = 0;

  const processed = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_m, level, attrs, inner) => {
      const id = `section-${counter++}`;
      const cleanAttrs = String(attrs).replace(/\sid="[^"]*"/gi, "");
      const text = String(inner).replace(/<[^>]+>/g, "").trim();
      headings.push({ id, text, level: parseInt(level) });
      return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
    }
  );

  return { processed, headings };
}

function extractFAQ(html: string): Array<{ question: string; answer: string }> {
  const faqs: Array<{ question: string; answer: string }> = [];
  const faqStart = html.search(/<h2[^>]*>\s*سوالات متداول\s*<\/h2>/i);
  if (faqStart === -1) return faqs;

  const afterFAQ = html.slice(faqStart);
  const nextH2Match = afterFAQ.slice(30).search(/<h2[^>]*>/i);
  const faqSection = nextH2Match > 0 ? afterFAQ.slice(0, nextH2Match + 30) : afterFAQ;

  const regex = /<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(faqSection)) !== null) {
    const question = m[1].replace(/<[^>]+>/g, "").trim();
    const answer = m[2].replace(/<[^>]+>/g, "").trim();
    if (question && answer) faqs.push({ question, answer });
  }
  return faqs;
}

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const related = await getRelated(post.slug);
  const { processed, headings } = processContent(post.content || "");
  const faqs = extractFAQ(post.content || "");

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    image: post.cover_image || undefined,
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    author: { "@type": "Organization", name: "QRMenu", url: SITE },
    publisher: {
      "@type": "Organization",
      name: "QRMenu",
      logo: { "@type": "ImageObject", url: `${SITE}/icon-512.png` },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE}/blog/${post.slug}`,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE },
      { "@type": "ListItem", position: 2, name: "وبلاگ", item: `${SITE}/blog` },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `${SITE}/blog/${post.slug}`,
      },
    ],
  };

  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <BlogPostView
        post={post}
        related={related}
        processedContent={processed}
        headings={headings}
      />
    </>
  );
}
