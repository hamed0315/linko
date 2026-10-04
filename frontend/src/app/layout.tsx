
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { SWRProvider } from "@/components/providers/swr-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Linko — پلتفرم هوشمند کسب‌وکارهای خدماتی",
    template: "%s | Linko",
  },
  description: "منوی دیجیتال، رزرو، و مدیریت هوشمند برای کافه، رستوران، سالن و مطب.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SWRProvider>
            <AuthProvider>{children}</AuthProvider>
          </SWRProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
