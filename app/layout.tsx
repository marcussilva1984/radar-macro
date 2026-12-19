import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "./components/Nav";
import { Ticker } from "./components/Ticker";
import { getTickerItems } from "@/lib/liveQuotes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Radar Macro",
  description: "Timeline de eventos macro/geopolítica vs. fluxo de ativos",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const tickerItems = await getTickerItems().catch(() => []);

  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-text">
        <Ticker items={tickerItems} />
        <Nav />
        <div className="page-content flex-1">{children}</div>
      </body>
    </html>
  );
}
