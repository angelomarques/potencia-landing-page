import { expect, test } from "@playwright/test";
import {
  POTENCIA_DASHBOARD_APK_PATH,
  POTENCIA_DASHBOARD_APK_URL,
} from "../lib/downloads";

test.describe("Unlisted downloads page", () => {
  test("is Portuguese, noindex, and absent from public navigation", async ({
    page,
  }) => {
    const response = await page.goto("/downloads");
    expect(response?.headers()["x-robots-tag"] ?? "").toMatch(/noindex/i);

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(
      page.getByRole("heading", { level: 1, name: "Downloads" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Potencia" })
    ).toBeVisible();
    await expect(page.getByText("1.0.0")).toBeVisible();
    await expect(page.getByText("Android", { exact: true })).toBeVisible();

    const downloadLink = page.getByRole("link", {
      name: "Baixar app Android (APK)",
    });
    await expect(downloadLink).toHaveAttribute("href", POTENCIA_DASHBOARD_APK_PATH);
    await expect(page.getByText("30.6 MB")).toBeVisible();

    const robots = page.locator('meta[name="robots"]');
    await expect(robots).toHaveAttribute("content", /noindex/);
    await expect(robots).toHaveAttribute("content", /nofollow/);

    for (const route of ["/", "/ai-content"]) {
      await page.goto(route);
      const robots = page.locator('meta[name="robots"]');
      const robotsCount = await robots.count();
      for (let index = 0; index < robotsCount; index += 1) {
        await expect(robots.nth(index)).not.toHaveAttribute("content", /noindex/);
      }
      const hrefs = await page.locator("a").evaluateAll((anchors) =>
        anchors.map((anchor) => anchor.getAttribute("href"))
      );
      expect(hrefs.filter((href) => href?.includes("/downloads"))).toEqual([]);
    }
  });

  test("sitemap omits downloads and robots.txt does not disallow the path", async ({
    request,
  }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    const body = await sitemap.text();
    expect(body).not.toContain("/downloads");
    expect(body).toContain("https://www.potenciaapps.com.br/ai-content");
    expect(body).toContain("https://www.potenciaapps.com.br/");

    const robots = await request.get("/robots.txt");
    if (robots.ok()) {
      expect((await robots.text()).toLowerCase()).not.toContain(
        "disallow: /downloads"
      );
    } else {
      expect(robots.status()).toBe(404);
    }
  });

  test("apk path redirects to object storage and stays noindex", async ({
    request,
  }) => {
    const response = await request.fetch(POTENCIA_DASHBOARD_APK_PATH, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(307);
    const location = response.headers()["location"];
    expect(location).toBeTruthy();
    const actual = new URL(location ?? "");
    const expected = new URL(POTENCIA_DASHBOARD_APK_URL);
    expect(actual.protocol).toBe(expected.protocol);
    expect(actual.host.toLowerCase()).toBe(expected.host.toLowerCase());
    expect(actual.pathname).toBe(expected.pathname);
    expect(actual.search).toBe(expected.search);
    expect(response.headers()["x-robots-tag"] ?? "").toMatch(/noindex/i);
  });
});
