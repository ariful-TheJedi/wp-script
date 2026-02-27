const fs = require("fs");
const http = require("http");
const path = require("path");

const ROOT = process.cwd();

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  const fileContents = fs.readFileSync(filePath, "utf8");
  const values = {};

  fileContents.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      return;
    }

    const splitIndex = trimmed.indexOf("=");
    if (splitIndex === -1) {
      return;
    }

    const key = trimmed.slice(0, splitIndex).trim();
    let value = trimmed.slice(splitIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    values[key] = value;
  });

  return values;
}

const envFileValues = readEnvFile(path.resolve(ROOT, ".env"));
const parsedPort = Number(process.env.PORT || envFileValues.PORT || 4173);
const PORT = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 4173;

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".php": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
};

function toAbsoluteSafePath(urlPath) {
  const pathname = decodeURIComponent(urlPath.split("?")[0]);
  const target = pathname === "/" ? "/preview.html" : pathname;
  const absolute = path.normalize(path.join(ROOT, target));
  if (!absolute.startsWith(ROOT)) {
    return null;
  }
  return absolute;
}

const server = http.createServer((req, res) => {
  const absolutePath = toAbsoluteSafePath(req.url || "/");
  if (!absolutePath) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.readFile(absolutePath, (error, content) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const extension = path.extname(absolutePath).toLowerCase();
    const contentType = MIME_TYPES[extension] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-store",
    });
    res.end(content);
  });
});

server.on("error", (error) => {
  if (error && error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Stop the existing process or change PORT in .env.`
    );
    process.exit(1);
  }

  throw error;
});

server.listen(PORT, () => {
  console.log(`Preview server running at http://localhost:${PORT}`);
});
