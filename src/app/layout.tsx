import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { SessionProvider } from "next-auth/react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "弱电工程报价系统",
  description: "弱电工程报价与管理SaaS",
};

const navItems = [
  { href: "/quotes", label: "报价管理" },
  { href: "/materials", label: "素材库" },
  { href: "/projects", label: "项目管理" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="h-full">
        <SessionProvider>
          <div className="flex h-full">
            <aside className="w-56 bg-gray-900 text-white flex flex-col">
              <div className="p-4 text-xl font-bold border-b border-gray-700">
                弱电工程报价
              </div>
              <nav className="flex-1 p-4 space-y-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="p-4 border-t border-gray-700">
                <Link
                  href="/login"
                  className="block px-4 py-2 rounded-lg hover:bg-gray-800 text-sm"
                >
                  登录
                </Link>
              </div>
            </aside>
            <main className="flex-1 bg-gray-50 overflow-auto">
              {children}
            </main>
          </div>
        </SessionProvider>
      </body>
    </html>
  );
}
