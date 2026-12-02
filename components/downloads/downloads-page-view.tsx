import Image from "next/image";
import Link from "next/link";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  downloadActionLabel,
  downloadsPageCopy,
  formatDownloadUpdatedAt,
  platformIcon,
  platformLabel,
  type AppDownload,
} from "@/lib/downloads";

type DownloadsPageViewProps = {
  year: number;
  downloads: readonly AppDownload[];
};

export function DownloadsPageView({ year, downloads }: DownloadsPageViewProps) {
  return (
    <div lang="pt-BR" className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="container mx-auto flex h-14 items-center px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
            <Image
              src="/logo-no-bg.png"
              alt=""
              width={32}
              height={32}
              className="h-8 w-auto"
            />
            Potencia
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              {downloadsPageCopy.title}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              {downloadsPageCopy.description}
            </p>
            {downloads.length === 0 ? (
              <Card className="mt-10">
                <CardContent className="py-10 text-center text-muted-foreground">
                  {downloadsPageCopy.emptyState}
                </CardContent>
              </Card>
            ) : (
              <ul className="mt-10 grid gap-6">
                {downloads.map((item) => {
                  const Icon = platformIcon(item.platform);
                  const sha256 = item.sha256?.trim();
                  return (
                    <li key={item.slug}>
                      <Card>
                        <CardHeader>
                          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-2">
                            <Icon className="size-5" aria-hidden="true" />
                          </div>
                          <CardTitle>
                            <h2>{item.title}</h2>
                          </CardTitle>
                          <CardDescription>{item.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
                            <dt className="text-muted-foreground">
                              {downloadsPageCopy.versionLabel}
                            </dt>
                            <dd>{item.version}</dd>
                            <dt className="text-muted-foreground">
                              {downloadsPageCopy.fileSizeLabel}
                            </dt>
                            <dd>{item.sizeLabel}</dd>
                            <dt className="text-muted-foreground">
                              {downloadsPageCopy.platformLabel}
                            </dt>
                            <dd className="inline-flex items-center gap-1.5">
                              <Icon
                                className="size-4 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <span>{platformLabel(item.platform)}</span>
                            </dd>
                          </dl>
                          <p className="mt-4 text-xs text-muted-foreground">
                            {downloadsPageCopy.updatedAtLabel(
                              formatDownloadUpdatedAt(item.updatedAt)
                            )}
                          </p>
                          {sha256 ? (
                            <details className="mt-3 text-xs text-muted-foreground">
                              <summary className="cursor-pointer select-none hover:text-foreground">
                                {downloadsPageCopy.sha256Label}
                              </summary>
                              <code className="mt-1.5 block break-all rounded bg-muted px-2 py-1.5 font-mono text-[11px] text-foreground">
                                {sha256}
                              </code>
                            </details>
                          ) : null}
                        </CardContent>
                        <CardFooter>
                          <Button asChild size="lg">
                            <a
                              href={`/downloads/${item.slug}`}
                              download={item.fileName}
                            >
                              <Download className="mr-2 size-4" />
                              {downloadActionLabel(item.platform)}
                            </a>
                          </Button>
                        </CardFooter>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          {downloadsPageCopy.footerRights(year)}
        </div>
      </footer>
    </div>
  );
}
