import { readFileSync } from "node:fs";

export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const size = (file) => {
  const bytes = readFileSync("public/media/" + file + ".webp");
  const type = bytes.toString("ascii", 12, 16);
  if (type === "VP8L") {
    const bits = bytes.readUInt32LE(21);
    return [1 + (bits & 16383), 1 + ((bits >>> 14) & 16383)];
  }
  if (type === "VP8X")
    return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  throw Error("Expected lossless WebP for " + file);
};

export function picture(p, image, root, lazy = true) {
  const { file, alt } = image;
  const [w, h] = size(file);
  return `<span class="shot ${file === "legal-citations" ? "excerpt" : ""}" style="--tint:${p.tint}">
    <img src="${root}media/${file}.webp" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async" ${lazy ? 'loading="lazy"' : ""}>
  </span>`;
}

function architecture(p, root) {
  if (!p.diagram) return "";
  const { file, width, height, alt, title, description } = p.diagram;
  return `<details id="${p.id}-diagram" open class="arch system-view">
    <summary><span>ARCHITECTURE</span><strong>${title}</strong></summary>
    <p>${description}</p>
    <button class="zoom" aria-label="Enlarge ${alt}"><img loading="lazy" width="${width}" height="${height}" src="${root}media/${file}" alt="${alt}"></button>
    <button class="demo" data-enlarge>Enlarge diagram ↗</button>
  </details>`;
}

function figure(p, image, index, root, standalone) {
  const demos = index
    ? ""
    : p.id === "toilet"
      ? `<div class="clip">
    <button data-clip="gpt" aria-pressed="false">▶ GPT</button>
    <button data-clip="pair" aria-pressed="false">▶ Gemini + Claude</button></div>`
      : p.id === "lingua"
        ? '<button class="demo" data-lingua>Play feature demo ↗</button>'
        : "";
  return `<figure>
    <button class="zoom" aria-label="Enlarge ${esc(image.alt)}">${picture(p, image, root, !standalone || index !== 0)}</button>
    <figcaption>${esc(image.alt)}</figcaption>${demos}
  </figure>`;
}

export function story(p, index, standalone = false) {
  const root = standalone ? "../../" : "";
  const heading = standalone ? "h1" : "h2";
  const subheading = standalone ? "h2" : "h3";
  const sectionTitle = (text) => `<${subheading}>${esc(text)}</${subheading}>`;
  const links = [
    p.url && `<a href="${p.url}">Watch live ↗</a>`,
    p.repo && `<a href="${p.repo}">Repository ↗</a>`,
  ]
    .filter(Boolean)
    .join(" ");
  const sections = [
    `${sectionTitle(p.id === "lingua" ? "Development" : "My contribution")}
      <p>${esc(p.body)}</p><div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>${links}`,
    `${sectionTitle(p.heading)}<p>${esc(p.note)}</p>`,
  ];
  if (p.id === "legal")
    sections.push(`${sectionTitle("Tracing an answer to its sources")}
    <p>In this example, the system links a question about a supermarket accident to sections of the Civil Liability Act 2002 (NSW) and relevant judgments. The source list pairs each excerpt with a link to the original text.</p>
    <button class="primary" data-enlarge>View full answer and sources ↗</button>`);
  if (p.extra)
    sections.push(`${sectionTitle(p.extra[0])}<p>${esc(p.extra[1])}</p>`);

  const rows = p.images
    .map((image, i) => {
      const parts =
        i === p.images.length - 1
          ? sections.slice(i)
          : sections.slice(i, i + 1);
      return `<div class="case">
      <div>${figure(p, image, i, root, standalone)}</div>
      <div>${parts.map((s) => `<section>${s}</section>`).join("")}</div>
    </div>${i === 0 ? architecture(p, root) : ""}`;
    })
    .join("\n");
  const page = `projects/${p.slug}/index.html`;
  const status = p.repo
    ? "Public repository"
    : p.id === "ame"
      ? "Working prototype"
      : "Private source";
  return `<article id="${p.id}" tabindex="-1">
    <div class="story-meta">
      <small><span class="ordinal">${String(index + 1).padStart(2, "0")}</span>${p.date} · ${p.type} · ${status}</small>
      <div class="sharing">
        ${standalone ? "" : `<a class="permalink" href="${page}">Project page ↗</a>`}
        <button class="copy-link" data-page="${standalone ? "index.html" : page}" aria-label="Copy link to ${esc(p.name)}">Copy link</button>
      </div>
    </div>
    <${heading}>${esc(p.name)}</${heading}>
    <p class="lead">${esc(p.lead)}</p>
    ${metrics(p)}
    ${rows}
    ${p.id === "research" ? atlasResults(sectionTitle) : ""}
    <div class="row"><a href="${standalone ? "../../index.html#work" : "#explore"}">← ${standalone ? "All projects" : "Return to graph"}</a><a href="#top">Back to top ↑</a></div>
  </article>`;
}

const atlasResults = (sectionTitle) => `<section class="case experiment"><div>${sectionTitle("Why did keyword search miss 12 of 20 queries?")}
<p>The original search required all terms to appear in a single chunk. A passage missing one term never reached the ranker. Switching to OR gave every query at least one candidate.</p>
<p class="scope">Higher nDCG@10 means more relevant papers ranked near the top. Each query searched one of 12 topic clusters, with 19–63 candidate papers. Mean times exclude model loading and answer generation. Runs took place at different times.</p></div>
<table><caption>Abstracts only, reranking off</caption>
<thead><tr><th scope="col">Retrieval</th><th scope="col">Empty results</th><th scope="col">nDCG@10</th><th scope="col">Mean time</th></tr></thead>
<tbody><tr><th scope="row">Keyword · AND</th><td>12 / 20</td><td>0.1866</td><td>644 ms</td></tr>
<tr><th scope="row">Keyword · OR</th><td>0 / 20</td><td>0.7621</td><td>883 ms</td></tr>
<tr><th scope="row">Dense</th><td>0 / 20</td><td>0.8954</td><td>877 ms</td></tr></tbody></table></section>`;
function metrics(p) {
  if (!p.stats) return "";
  return (
    '<dl class="metrics">' +
    p.stats
      .map(
        ([value, label]) =>
          "<div><dt>" + label + "</dt><dd>" + value + "</dd></div>",
      )
      .join("") +
    "</dl>"
  );
}
