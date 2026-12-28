
import Link from "next/link";
import { ArrowUpLeft, QrCode, Send } from "lucide-react";
import { whatsappLink } from "@/lib/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <span className="brand-mark"><QrCode size={22} /></span>
            <span className="brand-copy">
              <strong>QRMENU</strong>
              <small>منوی دیجیتال، بدون هزینه اشتراک ماهانه</small>
            </span>
          </Link>
          <p>
            طراحی اختصاصی منوی دیجیتال و منو QR برای کافه، رستوران و فست‌فود
            پرداخت یک‌باره، دامنه اختصاصی برند و پنل تغییر آنی قیمت.
          </p>
        </div>

        <div className="footer-links">
          <b>دسترسی سریع</b>
          <Link href="/#benefits">مزیت‌ها</Link>
          <Link href="/#templates">منوی دیجیتال قالب‌ها</Link>
          <Link href="/qr-menu-cafe/">منوی QR کافه</Link>
          <Link href="/qr-menu-restaurant/">منوی QR رستوران</Link>
          <Link href="/qr-menu-fastfood/">منوی QR فست‌فود</Link>
          <Link href="/#work">نمونه‌کار پیتزا پاز</Link>
          <Link href="/pricing/">تعرفه و قیمت کامل</Link>
          <Link href="/#faq">سوالات متداول</Link>
        </div>

        <div className="footer-links">
          <b>ارتباط با ما</b>
          <a href={whatsappLink("سلام، درباره طراحی منوی دیجیتال QRMenu سؤال داشتم.")} target="_blank" rel="noreferrer">
            واتساپ <ArrowUpLeft size={13} />
          </a>
          <a href="https://t.me/Hamed_hasouedi" target="_blank" rel="noreferrer">
            تلگرام <Send size={13} />
          </a>
          
          <span>پاسخ‌گویی در واتساپ و تلگرام</span>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} QRMenu. تمام حقوق محفوظ است.</span>
        <span>پرداخت یک‌باره · بدون هزینه اشتراک ماهانه هاست و سرور</span>
      </div>
    </footer>
  );
}
