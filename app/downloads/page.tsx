import type { Metadata } from "next";
import { DownloadsPageView } from "@/components/downloads/downloads-page-view";
import { downloadsPageCopy } from "@/lib/downloads";

export const metadata: Metadata = {
  title: `${downloadsPageCopy.title} | Potencia`,
  description: downloadsPageCopy.description,
  robots: {
    index: false,
    follow: false,
  },
};

export default function DownloadsPage() {
  const year = new Date().getFullYear();
  return <DownloadsPageView year={year} />;
}
