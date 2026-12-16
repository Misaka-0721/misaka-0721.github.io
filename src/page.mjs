import { esc, story, picture } from "./stories.mjs";

function homePage(profile, projects) {
  const cards =
    "<h2>Selected projects</h2>" +
    projects
      .slice(0, 3)
      .map(
        (p) => `<a class="project" href="#${p.id}">
  ${picture(p, p.images[0], "", false)}<div><strong>${esc(p.name)}</strong><span class="dates">${p.date}</span><p>${esc(p.summary)}</p>
    <span class="keywords">${p.tags.slice(0, 3).join(" · ")}</span></div></a>`,
      )
      .join("");
  return `<div class="hero">
<section class="left" id="explore">
<div class="pad intro"><h1>Hi, I’m <em>Cody.</em></h1><p>${esc(profile.intro)}</p></div>
<div class="row pad graphbar"><h2>Explore tools</h2><div class="actions"><button id="reset">↺ Reset</button></div></div>
<div id="view" role="group" tabindex="-1" aria-label="Tool graph"><div id="world"><svg aria-hidden="true"></svg></div></div>
<div class="trace pad"><div class="row"><code id="call"></code><button id="inspect" aria-expanded="false">JSON +</button></div><p id="hint">Choose a tool to explore.</p><pre hidden></pre></div>
</section>
<aside id="output" tabindex="-1"><div class="row"><small>Tool result</small><button hidden id="restore">← Projects</button><div id="payload"></div></div><div id="content" aria-live="polite">${cards}</div><a class="again" href="#view">↑ Explore another tool</a></aside>
</div>
`;
}

function directory(projects) {
  return `<section class="row" id="work" tabindex="-1"><h2>All projects</h2><a href="#top">Back to top ↑</a></section>
 <div id="indexLinks" role="navigation" aria-label="Jump to project">
 ${projects.map((p) => `<a href="#${p.id}"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path d="${p.icon}"/></svg>${esc(p.short)}</a>`).join("")}
 </div>`;
}

export function render(profile, projects, p) {
  const root = p ? "../../" : "";
  const home = p ? root + "index.html" : "";
  const title = p
    ? p.name + " · Cody Ren"
    : "Cody Ren · Software engineering & applied AI";
  const desc = p
    ? p.summary + " " + p.lead
    : profile.intro +
      " Explore six projects in retrieval, AI agents and software engineering.";
  const url = profile.site + (p ? "projects/" + p.slug + "/" : "");
  const data = JSON.stringify({
    profile,
    projects: projects.map(
      ({ images, diagram, extra, note, stats, ...rest }) => rest,
    ),
  }).replaceAll("<", "\\u003c");
  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${p ? "article" : "website"}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${profile.site}assets/share.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Cody Ren · Software engineering and applied AI">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${root}assets/styles.css">
<link rel="stylesheet" href="${root}assets/layout.css">
<script src="${root}assets/theme.js"></script>
<script defer src="${root}assets/media.js"></script>
${p ? "" : '<script defer src="assets/explorer.js"></script>'}
</head>
<body data-root="${root}">
<a class="skip" href="${p ? "#" + p.id : "#work"}">Skip to ${p ? "case study" : "projects"}</a>
<header id="top"><a class="brand" href="${home}#top"><svg viewBox="0 0 32 32"><path d="M7 7H23Q30 7 30 16T22 25H9Q2 25 2 16T9 7" stroke="currentColor" stroke-width="3.5" fill="none"/><circle cx="9" cy="7" r="6" fill="var(--accent)"/><circle cx="22" cy="25" r="5" fill="currentColor"/></svg>Cody Ren</a>
<nav><a href="${profile.github}">GitHub ↗</a><a href="${profile.linkedin}">LinkedIn ↗</a><button id="theme" aria-label="Switch colour theme">☼</button><a class="primary" href="${home}#work">View all projects ↘</a></nav></header>

<main>
${p ? "" : homePage(profile, projects)}
<div class="detail">
${p ? "" : directory(projects)}
<div id="stories">${p ? story(p, projects.indexOf(p), true) : projects.map((item, i) => story(item, i)).join("\n")}</div>
<footer><a href="mailto:${profile.email}">Email ↗</a><a href="${profile.github}">GitHub ↗</a><a href="${profile.linkedin}">LinkedIn ↗</a><a href="#top">Back to top ↑</a></footer>
</div></main>
<dialog aria-label="Media preview"><div class="row"><span></span><button id="scale" hidden>Zoom in</button><button id="close">Close ×</button></div><img alt=""></dialog>
${p ? "" : '<script type="application/json" id="data">' + data + "</script>"}
</body></html>`;
}
