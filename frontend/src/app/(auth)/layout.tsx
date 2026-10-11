
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <header
        className="shrink-0 flex items-center px-6"
        style={{
          height: 56,
          paddingTop: "env(safe-area-inset-top, 0px)",
        }}
      >
        <Link href="/">
          <Logo />
        </Link>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="min-h-full flex items-start justify-center p-4 pb-24">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  );
}
