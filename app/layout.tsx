import type { Metadata, Viewport } from "next";
import "./globals.css";
import MobilePwaPrompt from "@/components/MobilePwaPrompt";

export const metadata: Metadata = {
  title: "صالون ستيف للرجال VIP | STEVE GENTLEMEN'S STUDIO - حدائق القبة",
  description:
    "صالون ستيف للحلاقة الرجالية الفاخرة والعناية بالبشرة والشعر والجسم • 2 شارع أحمد عيسى، دير الملاك، حدائق القبة، القاهرة",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ستيف VIP",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;800;900;1000&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#f8fafc] text-slate-900 antialiased selection:bg-amber-500 selection:text-white font-sans">
        {children}
        <MobilePwaPrompt />
      </body>
    </html>
  );
}
