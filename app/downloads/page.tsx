import type { Metadata } from "next";
import { DownloadsPageView } from "@/components/downloads/downloads-page-view";
import { downloadsPageCopy, fetchDownloads } from "@/lib/downloads";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${downloadsPageCopy.title} | Potencia`,
  description: downloadsPageCopy.description,
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DownloadsPage() {
  const year = new Date().getFullYear();
  const { downloads } = await fetchDownloads();
  return <DownloadsPageView year={year} downloads={downloads} />;
}
