import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import { FORCED_LOCALE_HEADER } from "@/lib/regional/forced-locale";
import { resolveCountryCode } from "@/lib/regional/resolve-country";
import { resolveVisitorPresentation } from "@/lib/regional/visitor-presentation";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://potencia.angelomarques.com"),
  icons: {
    icon: "/logo.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerList = await headers();
  const countryCode = resolveCountryCode(headerList);
  const { locale: visitorLocale } = resolveVisitorPresentation(countryCode);
  const locale =
    headerList.get(FORCED_LOCALE_HEADER) === "pt-BR" ? "pt-BR" : visitorLocale;

  return (
    <html lang={locale} className={inter.variable}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
