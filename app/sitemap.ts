import type { MetadataRoute } from "next";

const PRODUCTION_ORIGIN = "https://www.potenciaapps.com.br";

const INDEXABLE_PATHS = ["/", "/ai-content"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return INDEXABLE_PATHS.map((path) => ({
    url: new URL(path, PRODUCTION_ORIGIN).toString(),
  }));
}
