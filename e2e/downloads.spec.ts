import { expect, test, type APIRequestContext } from "@playwright/test";
import {
  POTENCIA_DASHBOARD_APK_PATH,
  POTENCIA_DASHBOARD_APK_URL,
} from "../lib/downloads";

const STUB_ORIGIN = `http://127.0.0.1:${process.env.DOWNLOADS_STUB_PORT || 4599}`;
const STUB_POTENCIA_URL =
  "https://files.example.test/downloads/potencia-dashboard/1.0.2/potencia-dashboard.apk";
const STUB_POTENCIA_SHA256 =
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

type StubMode = "one" | "two" | "empty" | "error";

async function setStubMode(request: APIRequestContext, mode: StubMode) {
  const response = await request.post(`${STUB_ORIGIN}/__mode`, {
    data: { mode },
  });
  expect(response.ok()).toBeTruthy();
}

function expectSameUrl(actualRaw: string | undefined, expectedRaw: string) {
  expect(actualRaw).toBeTruthy();
  const actual = new URL(actualRaw ?? "");
  const expected = new URL(expectedRaw);
  expect(actual.protocol).toBe(expected.protocol);
  expect(actual.host.toLowerCase()).toBe(expected.host.toLowerCase());
  expect(actual.pathname).toBe(expected.pathname);
  expect(actual.search).toBe(expected.search);
}

test.describe("Unlisted downloads page", () => {
  test.describe.configure({ mode: "serial" });

  test.afterAll(async ({ request }) => {
    await setStubMode(request, "one");
  });

  test("is Portuguese, noindex, renders stub item, and is absent from public navigation", async ({
    page,
    request,
  }) => {
    await setStubMode(request, "one");

    const response = await page.goto("/downloads");
    expect(response?.headers()["x-robots-tag"] ?? "").toMatch(/noindex/i);

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(
      page.getByRole("heading", { level: 1, name: "Downloads" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Potencia" })
    ).toBeVisible();
    await expect(page.getByText("1.0.2")).toBeVisible();
    await expect(page.getByText("33.8 MB")).toBeVisible();
    await expect(page.getByText("Android", { exact: true })).toBeVisible();
    await expect(page.getByText("Atualizado em 02/12/2026")).toBeVisible();

    const shaDetails = page.locator("details", { hasText: "SHA-256" });
    await expect(shaDetails).toBeVisible();
    await expect(shaDetails).not.toHaveAttribute("open", "");
    await shaDetails.locator("summary").click();
    await expect(shaDetails).toHaveAttribute("open", "");
    await expect(shaDetails.locator("code")).toHaveText(STUB_POTENCIA_SHA256);

    const downloadLink = page.getByRole("link", {
      name: "Baixar app Android (APK)",
    });
    await expect(downloadLink).toHaveAttribute(
      "href",
      "/downloads/potencia-dashboard"
    );
    await expect(downloadLink).toHaveAttribute(
      "download",
      "potencia-dashboard.apk"
    );

    const robots = page.locator('meta[name="robots"]');
    await expect(robots).toHaveAttribute("content", /noindex/);
    await expect(robots).toHaveAttribute("content", /nofollow/);

    for (const route of ["/", "/ai-content"]) {
      await page.goto(route);
      const routeRobots = page.locator('meta[name="robots"]');
      const robotsCount = await routeRobots.count();
      for (let index = 0; index < robotsCount; index += 1) {
        await expect(routeRobots.nth(index)).not.toHaveAttribute(
          "content",
          /noindex/
        );
      }
      const hrefs = await page
        .locator("a")
        .evaluateAll((anchors) =>
          anchors.map((anchor) => anchor.getAttribute("href"))
        );
      expect(hrefs.filter((href) => href?.includes("/downloads"))).toEqual([]);
    }
  });

  test("renders multiple items across platforms", async ({ page, request }) => {
    await setStubMode(request, "two");

    await page.goto("/downloads");

    await expect(
      page.getByRole("heading", { level: 2, name: "Potencia", exact: true })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "Potencia Desktop",
        exact: true,
      })
    ).toBeVisible();

    await expect(page.getByText("1.0.2")).toBeVisible();
    await expect(page.getByText("33.8 MB")).toBeVisible();
    await expect(page.getByText("Android", { exact: true })).toBeVisible();

    await expect(page.getByText("2.1.0")).toBeVisible();
    await expect(page.getByText("54.5 MB")).toBeVisible();
    await expect(page.getByText("Windows", { exact: true })).toBeVisible();

    await expect(
      page.getByRole("link", { name: "Baixar app Android (APK)" })
    ).toHaveAttribute("href", "/downloads/potencia-dashboard");
    await expect(
      page.getByRole("link", { name: "Baixar para Windows" })
    ).toHaveAttribute("href", "/downloads/potencia-desktop");
  });

  test("renders Portuguese empty state when API returns an empty list", async ({
    page,
    request,
  }) => {
    await setStubMode(request, "empty");

    await page.goto("/downloads");

    await expect(
      page.getByText("Nenhum download disponível no momento.")
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Potencia" })
    ).toHaveCount(0);
  });

  test("falls back to legacy Potencia APK entry when API fails", async ({
    page,
    request,
  }) => {
    await setStubMode(request, "error");

    await page.goto("/downloads");

    await expect(
      page.getByRole("heading", { level: 2, name: "Potencia" })
    ).toBeVisible();
    await expect(page.getByText("1.0.1")).toBeVisible();
    await expect(page.getByText("32.2 MB")).toBeVisible();
    await expect(page.getByText("Android", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Baixar app Android (APK)" })
    ).toHaveAttribute("href", "/downloads/potencia-dashboard");
  });

  test("slug and legacy .apk paths redirect 307 to the stub URL with noindex", async ({
    request,
  }) => {
    await setStubMode(request, "one");

    for (const path of [
      "/downloads/potencia-dashboard",
      POTENCIA_DASHBOARD_APK_PATH,
    ]) {
      const response = await request.fetch(path, { maxRedirects: 0 });
      expect(response.status()).toBe(307);
      expectSameUrl(response.headers()["location"], STUB_POTENCIA_URL);
      expect(response.headers()["x-robots-tag"] ?? "").toMatch(/noindex/i);
    }
  });

  test("unknown, unpublished, and invalid slugs return 404 with noindex", async ({
    request,
  }) => {
    await setStubMode(request, "one");

    for (const path of [
      "/downloads/nao-existe",
      "/downloads/nao-existe.apk",
      "/downloads/INVALID_SLUG",
    ]) {
      const response = await request.fetch(path, { maxRedirects: 0 });
      expect(response.status()).toBe(404);
      expect(response.headers()["x-robots-tag"] ?? "").toMatch(/noindex/i);
    }

    await setStubMode(request, "empty");
    const unpublished = await request.fetch("/downloads/potencia-dashboard", {
      maxRedirects: 0,
    });
    expect(unpublished.status()).toBe(404);
    expect(unpublished.headers()["x-robots-tag"] ?? "").toMatch(/noindex/i);
  });

  test("API failure redirects potencia-dashboard to legacy R2 URL and 404s unknown slugs", async ({
    request,
  }) => {
    await setStubMode(request, "error");

    for (const path of [
      "/downloads/potencia-dashboard",
      POTENCIA_DASHBOARD_APK_PATH,
    ]) {
      const response = await request.fetch(path, { maxRedirects: 0 });
      expect(response.status()).toBe(307);
      expectSameUrl(response.headers()["location"], POTENCIA_DASHBOARD_APK_URL);
      expect(response.headers()["x-robots-tag"] ?? "").toMatch(/noindex/i);
    }

    const unknown = await request.fetch("/downloads/nao-existe", {
      maxRedirects: 0,
    });
    expect(unknown.status()).toBe(404);
    expect(unknown.headers()["x-robots-tag"] ?? "").toMatch(/noindex/i);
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
});
