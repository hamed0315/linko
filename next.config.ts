import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // قابل انتشار روی سرویس‌های میزبانی مختلف؛ بدون وابستگی به API سرور در نسخه معرفی محصول
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
