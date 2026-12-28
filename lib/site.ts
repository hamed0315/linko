
export const siteConfig = {
  name: "QRMenu",
  url: "https://qr-menus.ir",
  description:
    "طراحی اختصاصی منوی دیجیتال و منو QR برای کافه، رستوران و فست‌فود؛ پرداخت یک‌باره، بدون هزینه اشتراک ماهانه هاست و سرور، دامنه اختصاصی به نام برند و پنل تغییر آنی قیمت.",
  whatsappNumber: "989056208202",
};

export function whatsappLink(message: string) {
  const number = siteConfig.whatsappNumber;
  const text = encodeURIComponent(message);
  return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`;
}
