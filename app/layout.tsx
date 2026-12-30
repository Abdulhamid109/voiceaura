import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  metadataBase: new URL("https://voiceaura.co.in"),

  title: {
    default: "Voiceaura | One World. One Conversation.",
    template: "%s | Voiceaura",
  },

   keywords: [
    "real-time voice translation",
    "live voice translator",
    "AI voice translation",
    "multilingual calling",
  ],

  description:
    "Break language barriers with Voiceaura. Experience real-time multilingual voice translation and seamless communication across languages.",

  openGraph: {
    type: "website",
    url: "https://voiceaura.co.in/",
    siteName: "Voiceaura",
    title: "Voiceaura | One World. One Conversation.",
    description:
      "Connect, communicate, and understand each other across languages with real-time voice translation.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Voiceaura - One World. One Conversation.",
      },
    ],
    locale: "en_IN",
  },

  twitter: {
    card: "summary_large_image",
    title: "Voiceaura | One World. One Conversation.",
    description:
      "Real-time multilingual voice translation. One World. One Conversation.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="dark min-h-full flex flex-col">{children}
        <Toaster/>
      </body>
    </html>
  );
}
