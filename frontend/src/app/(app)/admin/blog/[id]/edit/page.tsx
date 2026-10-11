
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BlogForm } from "@/components/admin/blog-form";

export default function EditPostPage() {
  const params = useParams();
  const id = params?.id as string;

  return (
    <div dir="rtl">
      <div className="mb-8">
        <Link
          href="/admin/blog"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition mb-4"
        >
          <ArrowRight className="w-4 h-4" />
          بازگشت به لیست
        </Link>
        <h1 className="text-2xl font-bold mb-1">ویرایش مقاله</h1>
        <p className="text-sm text-muted-foreground">
          تغییرات را اعمال کنید
        </p>
      </div>

      <BlogForm postId={id} />
    </div>
  );
}
