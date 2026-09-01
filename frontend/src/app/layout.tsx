import React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sentrix | Beyond .env",
  description: "The zero-trust secrets manager for modern developer infrastructure.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){try{var t=localStorage.getItem("theme");var s=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;var d=t==="dark"||((t===null||t==="system")&&s);document.documentElement.classList.toggle("dark",!!d)}catch(e){}})();`,
                    }}
                />
            </head>
            <body suppressHydrationWarning className={`${inter.className} min-h-screen bg-white dark:bg-[#0a0a0a] text-zinc-900 dark:text-zinc-100 antialiased`}>
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    );
}
