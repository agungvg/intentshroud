import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { join } from "node:path";
createServer(async (q, s) => { try { const f = join("web", q.url === "/" || q.url === "/favicon.ico" ? "index.html" : q.url);
  s.writeHead(200, { "Content-Type": f.endsWith(".html") ? "text/html" : "text/plain" }); s.end(await readFile(f));
} catch { s.writeHead(404); s.end("not found"); } }).listen(4174, () => console.log("demo http://127.0.0.1:4174"));
