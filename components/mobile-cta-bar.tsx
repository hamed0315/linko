import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site";

export function MobileCtaBar() {
  return (
    <div className="mobile-cta-bar" dir="rtl">
      <a
        className="mcta-primary"
        href={whatsappLink("سلام، برای منوی دیجیتال QRMenu مشاوره می‌خواهم.")}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle size={16} /> مشاوره واتساپ
      </a>
      <Link className="mcta-secondary" href="/pricing/">تعرفه‌ها</Link>
    </div>
  );
}
