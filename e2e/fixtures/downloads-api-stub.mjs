import http from "node:http";

const HOST = "127.0.0.1";
const PORT = Number(process.env.DOWNLOADS_STUB_PORT || 4599);

const POTENCIA_ANDROID = {
  slug: "potencia-dashboard",
  title: "Potencia",
  description:
    "Aplicativo Android do painel Potencia Dashboard para instalação direta no celular.",
  platform: "android",
  version: "1.0.2",
  fileName: "potencia-dashboard.apk",
  sizeBytes: 33_764_147,
  sizeLabel: "33.8 MB",
  contentType: "application/vnd.android.package-archive",
  url: "https://files.example.test/downloads/potencia-dashboard/1.0.2/potencia-dashboard.apk",
  sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  updatedAt: "2026-12-02T15:30:00.000Z",
};

const POTENCIA_DESKTOP = {
  slug: "potencia-desktop",
  title: "Potencia Desktop",
  description:
    "Instalador Windows do painel Potencia para uso no computador.",
  platform: "windows",
  version: "2.1.0",
  fileName: "potencia-desktop-2.1.0.exe",
  sizeBytes: 54_525_952,
  sizeLabel: "54.5 MB",
  contentType: "application/octet-stream",
  url: "https://files.example.test/downloads/potencia-desktop/2.1.0/potencia-desktop-2.1.0.exe",
  sha256: null,
  updatedAt: "2026-12-02T16:00:00.000Z",
};

const VALID_MODES = new Set(["one", "two", "empty", "error"]);
let currentMode = "one";

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${HOST}:${PORT}`);

  if (req.method === "GET" && url.pathname === "/__health") {
    sendJson(res, 200, { ok: true, mode: currentMode });
    return;
  }

  if (req.method === "POST" && url.pathname === "/__mode") {
    try {
      const body = await readJsonBody(req);
      const nextMode =
        typeof body === "object" && body !== null ? body.mode : undefined;
      if (typeof nextMode !== "string" || !VALID_MODES.has(nextMode)) {
        sendJson(res, 400, { error: "invalid mode" });
        return;
      }
      currentMode = nextMode;
      sendJson(res, 200, { ok: true, mode: currentMode });
    } catch {
      sendJson(res, 400, { error: "invalid json" });
    }
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/downloads/public") {
    switch (currentMode) {
      case "one":
        sendJson(res, 200, { downloads: [POTENCIA_ANDROID] });
        return;
      case "two":
        sendJson(res, 200, { downloads: [POTENCIA_ANDROID, POTENCIA_DESKTOP] });
        return;
      case "empty":
        sendJson(res, 200, { downloads: [] });
        return;
      case "error":
        sendJson(res, 500, { error: "simulated upstream error" });
        return;
      default:
        sendJson(res, 500, { error: "unknown mode" });
        return;
    }
  }

  sendJson(res, 404, { error: "not found" });
});

server.listen(PORT, HOST, () => {
  console.log(`downloads-api-stub listening on http://${HOST}:${PORT}`);
});

function shutdown() {
  server.closeAllConnections();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 200).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
