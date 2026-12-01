import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bela Homes & Innovations — Verified Real Estate Marketplace",
  description:
    "Mobile-first verified rentals and homes for sale across Lagos and Abuja with exact GPS directions, shareable links, and staff verification.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#090A0B" },
  ],
};

const SKIN_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('bela_next_skin_v1');if(s==='black'||s==='"black"'){document.documentElement.setAttribute('data-skin','black');}else{document.documentElement.setAttribute('data-skin','white');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-skin="white" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKIN_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-page text-ink text-[16px] leading-[1.5] font-sans">
        {children}
      </body>
    </html>
  );
}
