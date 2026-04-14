import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_SITE_NAME || "My Blog",
  description: "A blog powered by SEOZilla and Next.js",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="border-b bg-white">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-6">
            <a href="/" className="font-bold text-lg">
              {process.env.NEXT_PUBLIC_SITE_NAME || "My Blog"}
            </a>
            <nav>
              <a href="/blog" className="text-gray-600 hover:text-gray-900">
                Blog
              </a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
