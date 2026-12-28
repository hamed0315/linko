
"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, Check, Coffee, Pizza, UtensilsCrossed } from "lucide-react";
import { whatsappLink } from "@/lib/site";

type TplId = "cafe" | "restaurant" | "fastfood";

const templates = [
  { id: "cafe" as TplId, name: "کافه", icon: Coffee, en: "CAFE DIGITAL MENU", title: "منوی دیجیتال کافه با حس دنج و لوکس", desc: "مناسب کافه‌های تخصصی نمایش قهوه، کیک و نوشیدنی با تصویر، قیمت و تغییر آنی بدون چاپ مجدد." },
  { id: "restaurant" as TplId, name: "رستوران", icon: UtensilsCrossed, en: "RESTAURANT QR MENU", title: "منوی دیجیتال رستوران، اصیل و خوانا", desc: "مناسب رستوران‌های سنتی و مدرن دسته‌بندی پیش‌غذا، غذای اصلی و نوشیدنی با QR اختصاصی هر میز." },
  { id: "fastfood" as TplId, name: "فست‌فود", icon: Pizza, en: "FAST FOOD QR MENU", title: "منوی دیجیتال فست‌فود، جوان‌پسند و پرانرژی", desc: "مناسب پیتزا، برگر و سوخاری کارت‌های اشتهابرانگیز با تغییر سریع قیمت و موجودی آیتم‌ها." },
];

export function Templates() {
  const [active, setActive] = useState<TplId>("cafe");
  const selected = templates.find((t) => t.id === active)!;

  return (
    <section className="section templates-section" id="templates">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker">نمونه منوی دیجیتال و منو QR</span>
          <h2>
            هر کسب‌وکار<br />
            <em>سبک اختصاصی خودش را دارد</em>
          </h2>
          <p>
            منوی دیجیتال شما با هویت برندتان طراحی می‌شود با دامنه اختصاصی،
            QR اختصاصی هر میز و پنل تغییر آنی قیمت — همه با پرداخت یک‌باره.
          </p>
        </div>

        <div className="template-explorer">
          <div className="template-sidebar">
            <div className="template-switcher" role="tablist" aria-label="انتخاب سبک منوی دیجیتال">
              {templates.map(({ id, name, icon: Icon }) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={active === id}
                  className={active === id ? "template-tab active" : "template-tab"}
                  onClick={() => setActive(id)}
                  key={id}
                >
                  <Icon size={18} />
                  {name}
                  <span>{active === id ? "انتخاب‌شده" : ""}</span>
                </button>
              ))}
            </div>

            <div className="template-description">
              <span className="demo-label">{selected.en}</span>
              <h3>{selected.title}</h3>
              <p>{selected.desc}</p>
              <ul>
                <li><Check size={15} /> طراحی هماهنگ با رنگ و لوگوی برند شما</li>
                <li><Check size={15} /> دامنه اختصاصی به نام کافه یا رستوران</li>
                <li><Check size={15} /> QR اختصاصی هر میز + پنل تغییر آنی قیمت</li>
                <li><Check size={15} /> بدون اپلیکیشن برای مشتری و بدون اشتراک ماهانه</li>
              </ul>
              <a
                className="text-link"
                href={whatsappLink(`سلام، برای طراحی منوی دیجیتال ${selected.name} با سبک اختصاصی و پرداخت یک‌باره مشاوره می‌خواهم.`)}
                target="_blank"
                rel="noreferrer"
              >
                درخواست طراحی این سبک <ArrowLeft size={17} />
              </a>
            </div>
          </div>

          <div className="menu-preview template-showcase-preview tpl-plain">
            <div className="tpl-plain-frame">
              <Image
                src="/images/templates-showcase.webp"
                alt={`نمونه منوی دیجیتال ${selected.name} با منو QR`}
                width={1600}
                height={900}
                className="tpl-plain-img"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
