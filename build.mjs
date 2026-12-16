import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { render } from "./src/page.mjs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const read = (name) =>
  JSON.parse(readFileSync("src/" + name + ".json", "utf8"));
const projects = read("projects");
const profile = read("profile");
profile.site = new URL(
  (process.env.SITE_URL || profile.site).replace(/\/?$/, "/"),
).href;
const ids = new Set(),
  slugs = new Set();
for (const { id, slug } of projects) {
  if (
    !/^[a-z][a-z0-9-]*$/.test(id) ||
    !/^[a-z][a-z0-9-]*$/.test(slug) ||
    ids.has(id) ||
    slugs.has(slug)
  )
    throw Error("Invalid project id or slug: " + id);
  ids.add(id);
  slugs.add(slug);
}
mkdirSync("dist", { recursive: true });
cpSync("public", "dist", { recursive: true });
const urls = [];
for (const project of [null, ...projects]) {
  const path = project ? "projects/" + project.slug + "/" : "";
  mkdirSync("dist/" + path, { recursive: true });
  writeFileSync(
    "dist/" + path + "index.html",
    render(profile, projects, project),
  );
  urls.push(profile.site + path);
}
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>\n`,
);
writeFileSync("dist/.nojekyll", "");
console.log("Built " + urls.length + " static pages for " + profile.site);
