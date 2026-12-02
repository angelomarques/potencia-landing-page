import axios from "axios";
import {
  Globe,
  Laptop,
  Monitor,
  Package,
  Smartphone,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export type DownloadPlatform =
  | "android"
  | "ios"
  | "windows"
  | "macos"
  | "linux"
  | "web"
  | "other";

export type AppDownload = {
  slug: string;
  title: string;
  description: string;
  platform: DownloadPlatform;
  version: string;
  fileName: string;
  sizeBytes?: number;
  sizeLabel: string;
  contentType?: string;
  url: string;
  sha256?: string | null;
  updatedAt: string;
};

export type DownloadsSource = "api" | "fallback";

export type FetchDownloadsResult = {
  downloads: AppDownload[];
  source: DownloadsSource;
};

export type FindDownloadResult = {
  download: AppDownload | null;
  source: DownloadsSource;
};

export const POTENCIA_DASHBOARD_SLUG = "potencia-dashboard";
export const POTENCIA_DASHBOARD_APK_PATH = "/downloads/potencia-dashboard.apk";
export const POTENCIA_DASHBOARD_APK_URL =
  "https://pub-26586a5abfd04c41acdf4d8edec27840.r2.dev/potencia-dashboard/potencia-dashboard.apk";

export const DEFAULT_DOWNLOADS_API_URL =
  "https://dashboard.potenciaapps.com.br/api/downloads/public";

const DOWNLOADS_API_TIMEOUT_MS = 4_000;
const DEFAULT_DOWNLOADS_API_CACHE_MS = 30_000;

const VALID_PLATFORMS: ReadonlySet<string> = new Set<DownloadPlatform>([
  "android",
  "ios",
  "windows",
  "macos",
  "linux",
  "web",
  "other",
]);

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,62}$/;
const OPTIONAL_EXTENSION_REGEX = /\.[A-Za-z0-9]{1,16}$/;

export const downloadsPageCopy = {
  title: "Downloads",
  description: "Arquivos oficiais para instalar os aplicativos da Potencia.",
  versionLabel: "Versão",
  fileSizeLabel: "Tamanho",
  platformLabel: "Plataforma",
  sha256Label: "SHA-256",
  emptyState: "Nenhum download disponível no momento.",
  updatedAtLabel: (formattedDate: string) => `Atualizado em ${formattedDate}`,
  footerRights: (year: number) =>
    `© ${year} Potencia. Todos os direitos reservados.`,
} as const;

export const FALLBACK_DOWNLOADS: readonly AppDownload[] = [
  {
    slug: POTENCIA_DASHBOARD_SLUG,
    title: "Potencia",
    description:
      "Aplicativo Android do painel Potencia Dashboard para instalação direta no celular.",
    platform: "android",
    version: "1.0.1",
    fileName: "potencia-dashboard.apk",
    sizeBytes: 32_176_031,
    sizeLabel: "30.7 MB",
    contentType: "application/vnd.android.package-archive",
    url: POTENCIA_DASHBOARD_APK_URL,
    sha256: null,
    updatedAt: "2026-12-01T21:10:00.000Z",
  },
];

type CacheEntry = {
  result: FetchDownloadsResult;
  expiresAt: number;
};

const downloadsCache = new Map<string, CacheEntry>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isDownloadPlatform(value: unknown): value is DownloadPlatform {
  return typeof value === "string" && VALID_PLATFORMS.has(value);
}

export function isValidDownloadSlug(value: string): boolean {
  return SLUG_REGEX.test(value);
}

export function normalizeDownloadSlug(rawParam: string): string | null {
  if (!rawParam || rawParam.trim() !== rawParam) {
    return null;
  }
  const stripped = rawParam.replace(OPTIONAL_EXTENSION_REGEX, "");
  if (!isValidDownloadSlug(stripped)) {
    return null;
  }
  return stripped;
}

function isSafeFileName(value: unknown): value is string {
  if (!isNonEmptyString(value)) return false;
  if (value.length > 120) return false;
  if (value.includes("/") || value.includes("\\") || value.includes("..")) {
    return false;
  }
  return true;
}

function isHttpUrl(value: unknown): value is string {
  if (!isNonEmptyString(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function isValidIsoDate(value: unknown): value is string {
  return isNonEmptyString(value) && !Number.isNaN(Date.parse(value));
}

function parseAppDownload(value: unknown): AppDownload | null {
  if (!isRecord(value)) return null;

  const {
    slug,
    title,
    description,
    platform,
    version,
    fileName,
    sizeBytes,
    sizeLabel,
    contentType,
    url,
    sha256,
    updatedAt,
  } = value;

  if (typeof slug !== "string" || !isValidDownloadSlug(slug)) return null;
  if (!isNonEmptyString(title)) return null;
  if (typeof description !== "string") return null;
  if (!isDownloadPlatform(platform)) return null;
  if (!isNonEmptyString(version)) return null;
  if (!isSafeFileName(fileName)) return null;
  if (!isNonEmptyString(sizeLabel)) return null;
  if (!isHttpUrl(url)) return null;
  if (!isValidIsoDate(updatedAt)) return null;

  if (
    sizeBytes !== undefined &&
    (typeof sizeBytes !== "number" ||
      !Number.isFinite(sizeBytes) ||
      sizeBytes < 0)
  ) {
    return null;
  }

  if (contentType !== undefined && typeof contentType !== "string") {
    return null;
  }

  if (sha256 !== undefined && sha256 !== null && typeof sha256 !== "string") {
    return null;
  }

  return {
    slug,
    title,
    description,
    platform,
    version,
    fileName,
    ...(sizeBytes !== undefined ? { sizeBytes } : {}),
    sizeLabel,
    ...(contentType !== undefined ? { contentType } : {}),
    url,
    sha256: sha256 ?? null,
    updatedAt,
  };
}

function parsePublicDownloadsResponse(value: unknown): AppDownload[] | null {
  if (!isRecord(value)) return null;
  if (!Array.isArray(value.downloads)) return null;

  const parsed: AppDownload[] = [];
  for (const item of value.downloads) {
    const download = parseAppDownload(item);
    if (!download) return null;
    parsed.push(download);
  }
  return parsed;
}

function getDownloadsApiUrl(): string {
  const configured = process.env.DOWNLOADS_API_URL?.trim();
  return configured && configured.length > 0
    ? configured
    : DEFAULT_DOWNLOADS_API_URL;
}

function getDownloadsCacheTtlMs(): number {
  const raw = process.env.DOWNLOADS_API_CACHE_MS;
  if (raw === undefined || raw.trim() === "") {
    return DEFAULT_DOWNLOADS_API_CACHE_MS;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return DEFAULT_DOWNLOADS_API_CACHE_MS;
  }
  return parsed;
}

function createFallbackResult(): FetchDownloadsResult {
  return {
    downloads: FALLBACK_DOWNLOADS.map((item) => ({ ...item })),
    source: "fallback",
  };
}

export async function fetchDownloads(): Promise<FetchDownloadsResult> {
  const apiUrl = getDownloadsApiUrl();
  const cacheTtlMs = getDownloadsCacheTtlMs();
  const now = Date.now();

  if (cacheTtlMs > 0) {
    const cached = downloadsCache.get(apiUrl);
    if (cached && now < cached.expiresAt) {
      return {
        downloads: cached.result.downloads.map((item) => ({ ...item })),
        source: cached.result.source,
      };
    }
  } else {
    downloadsCache.delete(apiUrl);
  }

  try {
    const response = await axios.get<unknown>(apiUrl, {
      timeout: DOWNLOADS_API_TIMEOUT_MS,
      headers: {
        Accept: "application/json",
      },
    });

    const parsed = parsePublicDownloadsResponse(response.data);
    if (!parsed) {
      return createFallbackResult();
    }

    const result: FetchDownloadsResult = {
      downloads: parsed,
      source: "api",
    };

    if (cacheTtlMs > 0) {
      downloadsCache.set(apiUrl, {
        result,
        expiresAt: Date.now() + cacheTtlMs,
      });
    }

    return {
      downloads: result.downloads.map((item) => ({ ...item })),
      source: result.source,
    };
  } catch {
    return createFallbackResult();
  }
}

export async function findDownloadBySlug(
  rawSlugOrFile: string
): Promise<FindDownloadResult> {
  const slug = normalizeDownloadSlug(rawSlugOrFile);
  if (!slug) {
    return { download: null, source: "api" };
  }

  const { downloads, source } = await fetchDownloads();
  const match = downloads.find((item) => item.slug === slug) ?? null;
  return { download: match, source };
}

export function platformLabel(platform: DownloadPlatform): string {
  switch (platform) {
    case "android":
      return "Android";
    case "ios":
      return "iOS";
    case "windows":
      return "Windows";
    case "macos":
      return "macOS";
    case "linux":
      return "Linux";
    case "web":
      return "Web";
    case "other":
      return "Outro";
    default: {
      const exhaustive: never = platform;
      return exhaustive;
    }
  }
}

export function platformIcon(platform: DownloadPlatform): LucideIcon {
  switch (platform) {
    case "android":
      return Smartphone;
    case "ios":
      return Smartphone;
    case "windows":
      return Monitor;
    case "macos":
      return Laptop;
    case "linux":
      return Terminal;
    case "web":
      return Globe;
    case "other":
      return Package;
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
    case "ios":
      return "Baixar para iOS";
    case "windows":
      return "Baixar para Windows";
    case "macos":
      return "Baixar para macOS";
    case "linux":
      return "Baixar para Linux";
    case "web":
      return "Baixar para Web";
    case "other":
      return "Baixar arquivo";
    default: {
      const exhaustive: never = platform;
      return exhaustive;
    }
  }
}

export function formatDownloadUpdatedAt(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(parsed);
}
