import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
const read = (path) => readFileSync(path, "utf8");
const projects = JSON.parse(read("src/projects.json"));
const home = read("dist/index.html");
const paths = [
  "index.html",
  ...projects.map((p) => "projects/" + p.slug + "/index.html"),
];

test("all project links resolve to a complete HTML case study", () => {
  for (const p of projects) {
    const link = "projects/" + p.slug + "/index.html";
    const page = read("dist/" + link);
    assert.ok(home.includes('href="' + link + '"'));
    assert.ok(home.includes('id="' + p.id + '"'));
    assert.ok(page.includes("<h1>" + p.name + "</h1>"));
    assert.match(page, /<article\b[^>]*>[\s\S]*?<h1>[^<]+<\/h1>[\s\S]*?<h2>/);
    assert.ok(page.includes("projects/" + p.slug + '/"'));
    assert.ok(page.includes('id="' + p.id + '"'));
    if (p.diagram) assert.ok(page.includes(p.diagram.file));
    assert.ok(page.includes('href="../../index.html#work"'));
  }
});
test("built pages are self-contained and have sharing metadata", () => {
  for (const file of paths) {
    const html = read("dist/" + file);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.ok(
      html.includes('name="description"') &&
        html.includes('property="og:image"'),
    );
    assert.doesNotMatch(
      html,
      /source_material|messy_screenshots|Architecture preview/,
    );
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (/^(https?:|mailto:)/.test(url)) continue;
      if (url.startsWith("#")) assert.ok(ids.includes(url.slice(1)), url);
      else
        assert.ok(
          existsSync(join("dist", dirname(file), url.split("#")[0])),
          file + " → " + url,
        );
    }
    for (const [tag] of html.matchAll(/<img [^>]*>/g))
      assert.match(tag, /alt="/);
  }
  for (const name of [
    "assets/share.png",
    "media/lingua.gif",
    "media/agent-pair.webp",
    "media/agent-gpt.webp",
  ]) {
    assert.ok(existsSync("dist/" + name));
  }
});
test("profile and tool data match the rendered catalogue", () => {
  const data = JSON.parse(home.match(/id="data">([^<]+)<\/script>/)[1]);
  assert.equal(data.projects.length, projects.length);
  assert.ok(data.profile.graduation.includes("2027"));
  assert.equal(data.projects.filter((p) => p.tags.includes("RAG")).length, 2);
  assert.ok(data.profile.skills["Backend & data"].includes("pgvector"));
  assert.equal((home.match(/class="project"/g) || []).length, 3);
  for (const p of projects)
    assert.ok(p.images.length && p.icon && p.tags.length);
});
test("browser bundles parse and use no third-party scripts", () => {
  for (const f of readdirSync("dist/assets").filter((s) => s.endsWith(".js")))
    new Function(read("dist/assets/" + f));
  assert.doesNotMatch(home, /<script[^>]+src="https?:/);
});
