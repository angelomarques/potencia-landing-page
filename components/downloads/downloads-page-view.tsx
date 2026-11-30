import Image from "next/image";
import Link from "next/link";
import { Download, Smartphone } from "lucide-react";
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
  appDownloads,
  downloadActionLabel,
  downloadFileName,
  downloadsPageCopy,
  platformLabel,
  type DownloadPlatform,
} from "@/lib/downloads";

type DownloadsPageViewProps = {
  year: number;
};

function PlatformIcon({ platform }: { platform: DownloadPlatform }) {
  switch (platform) {
    case "android":
      return <Smartphone className="size-5" aria-hidden="true" />;
    default: {
      const exhaustive: never = platform;
      return exhaustive;
    }
  }
}

export function DownloadsPageView({ year }: DownloadsPageViewProps) {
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
            <ul className="mt-10 grid gap-6">
              {appDownloads.map((item) => (
                <li key={item.id}>
                  <Card>
                    <CardHeader>
                      <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-2">
                        <PlatformIcon platform={item.platform} />
                      </div>
                      <CardTitle>
                        <h2>{item.name}</h2>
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
                        <dd>{item.fileSize}</dd>
                        <dt className="text-muted-foreground">
                          {downloadsPageCopy.platformLabel}
                        </dt>
                        <dd>{platformLabel(item.platform)}</dd>
                      </dl>
                    </CardContent>
                    <CardFooter>
                      <Button asChild size="lg">
                        <a
                          href={item.url}
                          download={downloadFileName(item.url)}
                        >
                          <Download className="mr-2 size-4" />
                          {downloadActionLabel(item.platform)}
                        </a>
                      </Button>
                    </CardFooter>
                  </Card>
                </li>
              ))}
            </ul>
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
