import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const types = {
  ".html": "text/html",
  ".xml": "application/xml",
  ".css": "text/css",
  ".js": "text/javascript",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
};
const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  try {
    const { pathname } = new URL(req.url, "http://127.0.0.1");
    const path = decodeURIComponent(pathname);
    const file = resolve(
      root,
      "." + path + (path.endsWith("/") ? "index.html" : ""),
    );
    if (!file.startsWith(resolve(root) + sep) || !statSync(file).isFile())
      throw Error();
    res.setHeader(
      "Content-Type",
      types[extname(file)] || "application/octet-stream",
    );
    createReadStream(file)
      .on("error", () => res.destroy())
      .pipe(res);
  } catch {
    res.writeHead(404).end("Page not found");
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Local preview at http://127.0.0.1:" + port + "/"),
);
