import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Geist,
  Geist_Mono,
  Noto_Sans_Devanagari,
  Noto_Sans_Malayalam,
} from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
});

const notoMalayalam = Noto_Sans_Malayalam({
  variable: "--font-noto-malayalam",
  subsets: ["malayalam"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.christmastown.xyz"),
  title: "Christmas Town: The Thirteenth Bell",
  description:
    "Some Christmas nights never end. A cinematic seven-chapter psychological horror game set in an isolated winter village three minutes before midnight.",
  alternates: {
    canonical: "https://www.christmastown.xyz/",
  },
  openGraph: {
    title: "Christmas Town: The Thirteenth Bell",
    description:
      "Some Christmas nights never end. Step into a frozen village repeating the same Christmas Eve before the thirteenth bell.",
    url: "https://www.christmastown.xyz/",
    siteName: "Christmas Town: The Thirteenth Bell",
    type: "website",
    images: [
      {
        url: "/scenes/chapter-07/clock-tower-entrance.webp",
        width: 1672,
        height: 941,
        alt: "Christmas Town Clock Tower glowing in the winter fog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Christmas Town: The Thirteenth Bell",
    description:
      "Some Christmas nights never end. A cinematic seven-chapter psychological horror experience powered by Sarvam AI.",
    images: ["/scenes/chapter-07/clock-tower-entrance.webp"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${cormorant.variable} ${notoDevanagari.variable} ${notoMalayalam.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#07090d] text-zinc-100 font-sans selection:bg-red-950 selection:text-red-100">
        {children}
      </body>
    </html>
  );
}
