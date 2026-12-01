import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CONTENT } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { geologica } from "@/lib/font";
import "../globals.css";

export const metadata: Metadata = pageMetadata(CONTENT.ky);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ky" className={`${geologica.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
