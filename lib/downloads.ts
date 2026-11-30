export type DownloadPlatform = "android";

export type AppDownload = {
  id: string;
  name: string;
  description: string;
  version: string;
  fileSize: string;
  url: string;
  platform: DownloadPlatform;
};

export const POTENCIA_DASHBOARD_APK_PATH = "/downloads/potencia-dashboard.apk";

export const POTENCIA_DASHBOARD_APK_URL =
  "https://pub-26586a5abfd04c41acdf4d8edec27840.r2.dev/potencia-dashboard/potencia-dashboard.apk";

export const downloadsPageCopy = {
  title: "Downloads",
  description: "Arquivos oficiais para instalar os aplicativos da Potencia.",
  versionLabel: "Versão",
  fileSizeLabel: "Tamanho",
  platformLabel: "Plataforma",
  footerRights: (year: number) => `© ${year} Potencia. Todos os direitos reservados.`,
} as const;

export const appDownloads: readonly AppDownload[] = [
  {
    id: "potencia-dashboard-android",
    name: "Potencia",
    description:
      "Aplicativo Android do painel Potencia Dashboard para instalação direta no celular.",
    version: "1.0.0",
    fileSize: "30.6 MB",
    url: POTENCIA_DASHBOARD_APK_PATH,
    platform: "android",
  },
];

export function platformLabel(platform: DownloadPlatform): string {
  switch (platform) {
    case "android":
      return "Android";
    default: {
      const exhaustive: never = platform;
      return exhaustive;
    }
  }
}

export function downloadActionLabel(platform: DownloadPlatform): string {
  switch (platform) {
    case "android":
      return "Baixar app Android (APK)";
    default: {
      const exhaustive: never = platform;
      return exhaustive;
    }
  }
}

export function downloadFileName(url: string): string {
  const name = url.split("/").pop();
  if (name && name.length > 0) return name;
  return "download";
}
