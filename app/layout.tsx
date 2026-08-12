import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-context";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MotionProvider } from "@/components/motion-provider";
import { ViewTransitionGuard } from "@/components/view-transition-guard";
import { getSiteUrl } from "@/lib/site-url";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Sentinel — Security Cameras & Surveillance",
    template: "%s — Sentinel Security",
  },
  description:
    "IP cameras, dome & bullet units, NVRs and accessories to protect your property. Pay in store, loyalty discounts apply.",
  openGraph: {
    type: "website",
    siteName: "Sentinel Security",
    title: "Sentinel — Security Cameras & Surveillance",
    description:
      "IP cameras, dome & bullet units, NVRs and accessories to protect your property. Pay in store, loyalty discounts apply.",
  },
  twitter: {
    card: "summary",
    title: "Sentinel — Security Cameras & Surveillance",
    description:
      "IP cameras, dome & bullet units, NVRs and accessories to protect your property. Pay in store, loyalty discounts apply.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <MotionProvider>
          <CartProvider>
            <ViewTransitionGuard />
            <a
              href="#main"
              className="skip-link"
            >
              Skip to content
            </a>
            <Header />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
          </CartProvider>
        </MotionProvider>
      </body>
    </html>
  );
}