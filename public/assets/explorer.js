(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const { projects, profile } = JSON.parse($("#data").textContent);
  const get = (id) => projects.find((p) => p.id === id);
  function shot(p) {
    const image = document
      .getElementById(p.id)
      .querySelector(".shot")
      .cloneNode(true);
    image.querySelector("img").loading = "eager";
    return image.outerHTML;
  }
  const view = $("#view"),
    world = $("#world"),
    wires = $("#world svg"),
    content = $("#content");
  const motion = () =>
    matchMedia("(prefers-reduced-motion:reduce)").matches
      ? "instant"
      : "smooth";
  const icons = {
    home: "M5 7h14q3 0 3 3v7q0 3-3 3H5q-3 0-3-3v-7q0-3 3-3ZM12 7V3M10 3h4M8 12v3M16 12v3",
    projects: "M2 7V5h7l3 3h10v12H2ZM2 11h20",
    about: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21c0-9 16-9 16 0",
    contact: "M2 5h20v14H2ZM2 6l10 8L22 6",
  };
  for (const p of projects) icons[p.id] = p.icon;
  const tools = {
    home: {
      label: "You",
      fn: "Start here",
      next: ["projects", "about", "contact"],
    },
    projects: {
      label: "My projects",
      fn: "list_projects()",
      next: projects.map((p) => p.id),
    },
    about: {
      label: "About me",
      fn: "get_profile()",
      next: ["projects", "contact"],
    },
    contact: {
      label: "Contact",
      fn: "get_contact()",
      next: ["projects", "about"],
    },
  };
  for (const p of projects)
    tools[p.id] = {
      label: p.short,
      fn: "get_project()",
      next: ["projects", "about", "contact"],
    };
  let current = "home",
    selected = "projects";
  const trail = [];
  function remember() {
    if (trail.at(-1) !== current) trail.push(current);
  }
  function backLabel(id) {
    if (id === "home") return "Start";
    return tools[id]?.label || "Back";
  }
  function requestFor(id) {
    return {
      tool: tools[id].fn.split("(")[0],
      arguments: get(id) ? { id } : {},
    };
  }
  function showRequest(id) {
    const data = requestFor(id);
    const json =
      '{ "tool": ' +
      JSON.stringify(data.tool) +
      ',\n  "arguments": ' +
      JSON.stringify(data.arguments) +
      " }";
    const code = document.createElement("code");
    for (const part of json.split(/("(?:[^"\\]|\\.)*"\s*:?)/g)) {
      if (!part.startsWith('"')) {
        code.append(part);
        continue;
      }
      const token = document.createElement("span");
      token.className = part.endsWith(":") ? "key" : "value";
      token.textContent = part;
      code.append(token);
    }
    $("#payload").replaceChildren(code);
  }
  function output(id, animate) {
    selected = id;
    const p = get(id);
    let result;
    $("#restore").hidden = !trail.length;
    $("#restore").textContent = "← " + backLabel(trail.at(-1));
    if (id === "projects") {
      const preview = current === "home";
      const shown = preview ? projects.slice(0, 3) : projects;
      result = shown.map(({ id, name, date, summary, tags }) => ({
        id,
        name,
        date,
        summary,
        tags,
      }));
      content.innerHTML =
        (preview ? "<h2>Selected projects</h2>" : "<h2>All projects</h2>") +
        shown
          .map(
            (p) =>
              `<a class="project" href="#${p.id}">${shot(p)}<div><strong>${p.name}</strong><span class="dates">${p.date}</span><p>${p.summary}</p><span class="keywords">${p.tags.slice(0, 3).join(" · ")}</span></div></a>`,
          )
          .join("");
      if (preview) {
        content.insertAdjacentHTML(
          "beforeend",
          '<button class="biglink" id="showMore">Show all ' +
            projects.length +
            " projects <span>list_projects() →</span></button>",
        );
        $("#showMore").onclick = () => select("projects");
      }
    } else if (id === "contact") {
      result = {
        location: "Sydney, Australia",
        email: profile.email,
        linkedin: profile.linkedin,
        github: profile.github,
        openTo: [
          "Graduate roles",
          "Junior software engineering roles",
          "Internships",
          "Research opportunities",
        ],
      };
      content.innerHTML = `<h2>Get in touch</h2>
 <div class="location">${result.location} · Open to opportunities across Australia</div>
 <p class="info">I’m open to graduate and junior software engineering roles, internships and research opportunities.</p>
 <p class="info">If your team works on search, AI agents or data systems, I’d love to hear what you’re building.</p>
 <a class="mail" href="mailto:${result.email}">${result.email} ↗</a>
 <section class="notes" aria-label="Profiles">
 <a class="biglink" href="${result.linkedin}">LinkedIn <span>Cody Ren ↗</span></a>
 <a class="biglink" href="${result.github}">GitHub <span>Misaka-0721 ↗</span></a></section>`;
    } else if (id === "about") {
      const { name, university, degree, majors, graduation, skills } = profile;
      result = {
        name,
        university,
        degree,
        majors,
        graduation,
        skills,
        interests: [
          "Software engineering",
          "Applied AI",
          "RAG",
          "AI agents",
          "Intelligent data systems",
        ],
      };
      content.innerHTML = `<h2>About me</h2>
 <div class="location">${university} · ${graduation}</div>
 <p class="info profile-info">I’m Baiwei Ren, but most people call me Cody. I’m studying for a ${degree}, majoring in ${majors.join(" and ")}.</p>
 <p class="info profile-info">In two industry capstones with Vecton AI, I built retrieval pipelines for legal and academic research assistants. I tested how well keyword and semantic search could find the right papers and legal passages.</p>
 <p class="info profile-info">I like building things I’d use myself and experimenting with ideas that sound a little ridiculous at first. Sometimes that means a better text editor. Sometimes it means a public toilet for AI agents.</p>
 <p class="info profile-info">Lately, I’ve been especially curious about AI agents, and I’m keen to keep experimenting with them in my personal projects.</p>
 <section class="notes"><h3>Technical experience</h3>
 <dl class="skills">${Object.entries(skills)
   .map(
     ([area, items]) =>
       `<div><dt>${area}</dt><dd>${items.join(" · ")}</dd></div>`,
   )
   .join("")}</dl></section>
 <button class="primary" id="connect">Get in touch →</button>`;
      $("#connect").onclick = () => select("contact");
    } else {
      result = {
        id: p.id,
        name: p.name,
        date: p.date,
        summary: p.summary,
        contribution: p.body,
      };
      content.innerHTML = `<h2>${p.name}</h2><div class="dates">${p.date}</div><button class="preview" style="width:100%" aria-label="Enlarge screenshot">${shot(p)}</button><p class="info">${p.summary}</p><div class="tags">${p.tags.map((t) => "<span>" + t + "</span>").join("")}</div><a class="primary" href="#${id}">Full case study ↓</a>`;
      $(".preview").onclick = () => $("#" + id + " .zoom").click();
    }
    $("#call").textContent =
      current === "home"
        ? "Ready"
        : p
          ? 'get_project("' + id + '")'
          : tools[id].fn;
    $("#hint").textContent =
      current === "home"
        ? "Choose a tool or open a featured project."
        : id === "projects"
          ? projects.length +
            " projects returned. Select a tool or a case study."
          : "Result returned. Choose your next tool.";
    $("pre").textContent = JSON.stringify(
      current === "home"
        ? {
            available_tools: tools.home.next.map((key) => tools[key].fn),
            featured: result.map((p) => p.id),
          }
        : { ...requestFor(id), result },
      null,
      2,
    );
    if (animate) {
      content.classList.remove("appear");
      void content.offsetWidth;
      content.classList.add("appear");
    }
  }
  let rounds = 0,
    pending,
    scrollTimer,
    edgeMap = new Map();
  function clearStatus() {
    world.classList.remove("sending");
    $("#output").removeAttribute("aria-busy");
    $("#output small").textContent = "Tool result";
    $("#payload").replaceChildren();
  }
  function clearRoute() {
    world.querySelector(".linked-return")?.remove();
    world.querySelector(".linked-path")?.classList.remove("linked-path");
    const node = world.querySelector(".linked-node");
    if (node) {
      node.classList.remove("linked-node");
      if (node.dataset.tool === "projects")
        node.querySelector("code").textContent = tools.projects.fn;
    }
    content.querySelector(".linked-card")?.classList.remove("linked-card");
  }
  function previewRoute(card) {
    clearRoute();
    if (!card || pending) return;
    const id = card.hash?.slice(1) || "projects";
    const target = current === "home" ? "projects" : id;
    const pair = edgeMap.get(target);
    if (!pair) return;
    const colour = get(id)
      ? getComputedStyle(document.getElementById(id)).getPropertyValue("--ink")
      : "var(--accent)";
    world.style.setProperty("--route", colour);
    card.style.setProperty("--route", colour);
    card.classList.add("linked-card");
    pair.edge.classList.add("linked-path");
    const back = document.createElementNS(wires.namespaceURI, "path");
    back.setAttribute("class", "wire linked-return");
    back.setAttribute("d", pair.ret);
    wires.append(back);
    pair.node.classList.add("linked-node");
    if (target !== id)
      pair.node.querySelector("code").textContent = "↳ " + tools[id].label;
  }
  const routeTarget = (el) => el?.closest?.(".project,#showMore");
  for (const event of ["pointerover", "pointerout", "focusin", "focusout"]) {
    content.addEventListener(event, (e) => {
      if (e.pointerType === "touch") return;
      const card = routeTarget(e.target);
      if (!card || card === routeTarget(e.relatedTarget)) return;
      if (event === "pointerover" || event === "focusin") previewRoute(card);
      else if (card.classList.contains("linked-card")) clearRoute();
    });
  }
  function cancel() {
    clearRoute();
    pending = null;
    clearStatus();
    clearTimeout(scrollTimer);
    world.querySelectorAll(".incoming,.pulse").forEach((n) => n.remove());
  }
  function slideToHistory({ picked, fromX, fromY, y: oldMid }, x, y, width) {
    // Carry the original button around the decision node, then hand off to the result.
    picked.removeAttribute("data-tool");
    picked.inert = true;
    picked.classList.remove("branch");
    picked.classList.add("traveller");
    world.append(picked);
    const arc = fromY > oldMid ? 1 : -1;
    const clearance = picked.offsetHeight / 2 + 6;
    const liftHeight = Math.min(94, y - clearance);
    const ratio = width / picked.offsetWidth;
    const frames = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24,
        lift = Math.sin(t * Math.PI);
      const dx = (x - fromX) * t;
      const base = fromY + (y - fromY) * t;
      const room =
        arc < 0 ? base - clearance : Math.max(y + liftHeight, fromY) - base;
      const dy = base - fromY + arc * lift * Math.min(liftHeight, room);
      return {
        translate: dx + "px " + dy + "px",
        scale: 1 - t * (1 - ratio) * 0.8,
        opacity: Math.min(1, (1 - t) * 6),
      };
    });
    const flight = picked.animate(frames, {
      duration: 490,
      easing: "cubic-bezier(.3,.05,.21,1)",
      fill: "forwards",
    });
    flight.onfinish = () => picked.remove();
  }
  function draw(animate = false, previous) {
    clearRoute();
    const w = view.clientWidth;
    if (!w) return;
    const ids = tools[current].next,
      small = w < 510,
      active = current !== "home";
    const margin = Math.max(25, w * 0.064);
    const width = active
      ? Math.min(200, w * (small ? 0.335 : 0.369))
      : Math.min(212, Math.floor((w - 64) / 2));
    const rootW = active
      ? Math.min(115, w * (small ? 0.15 : 0.176))
      : Math.min(width, small ? 120 : 169);
    const stageW = Math.min(177, w * (small ? 0.241 : 0.258)),
      centre = w * 0.027 + stageW / 2;
    const x0 = active
        ? centre + stageW / 2 + w * 0.068 + rootW / 2
        : Math.max(rootW / 2 + 10, w * 0.224),
      x1 = w - width / 2 - (active ? margin : Math.max(30, w * 0.115));
    const compact = innerWidth <= 820;
    const dy = compact ? (small ? 62 : 78) : ids.length > 5 ? 86 : 93;
    const mid = (dy * Math.max(3, ids.length)) / 2 + (compact ? 5 : 12),
      h = 2 * mid + (compact ? 38 : 48);
    world.style.transitionDelay =
      animate && previous?.y > mid ? "140ms" : "0ms";
    world.style.height = h + "px";
    world.replaceChildren(wires);
    wires.replaceChildren();
    edgeMap.clear();
    function line(d, cls = "") {
      const p = document.createElementNS(wires.namespaceURI, "path");
      p.setAttribute("d", d);
      p.setAttribute("class", "wire " + cls);
      wires.append(p);
      return p;
    }
    function node(id, x, y, len, cls) {
      const root = id === "home",
        fixed = root || cls.includes("context"),
        n = document.createElement(fixed ? "div" : "button");
      n.className = "node " + cls;
      n.dataset.tool = id;
      n.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + len + "px";
      const fn = root
        ? current === "home"
          ? "Start here"
          : "Next move"
        : tools[id].fn;
      n.innerHTML =
        '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="' +
        (icons[id] || icons.projects) +
        '"/></svg><span>' +
        tools[id].label +
        "<code>" +
        fn +
        "</code></span>";
      if (!fixed) n.onclick = () => select(id);
      world.append(n);
      return n;
    }
    const left = x0 + rootW / 2,
      end = x1 - width / 2,
      outX = x1 + width / 2,
      rail = outX + (w - outX) * 0.61;
    const start = left,
      bend = (start + end) / 2;
    if (active) {
      const tip = x0 - rootW / 2 - 6;
      line(
        "M" +
          (centre + stageW / 2) +
          " " +
          mid +
          " H" +
          tip +
          " m-5 -4 l5 4 -5 4",
        "history",
      );
      const stage = node(
        current,
        centre,
        mid,
        stageW,
        "context " + (stageW < 150 ? "tight" : ""),
      );
      stage.querySelector("code").textContent = "Returned ✓";
      if (animate && motion() !== "instant") {
        if (previous?.picked) {
          stage.classList.add("arriving");
          slideToHistory(previous, centre, mid, stageW);
        } else
          stage.animate(
            [
              { opacity: 0, translate: "30px 0" },
              { opacity: 1, translate: "0 0" },
            ],
            { duration: 300 },
          );
        world.animate(
          [{ backgroundPosition: "95px 0" }, { backgroundPosition: "0 0" }],
          { duration: 380, easing: "ease-out" },
        );
      }
    }
    const you = node(
      "home",
      x0,
      mid,
      rootW,
      "you" + (active ? " tight linked" : "") + (animate ? " received" : ""),
    );
    if (previous && motion() !== "instant") {
      you.animate(
        [
          { translate: previous.x - x0 + "px " + (previous.y - mid) + "px" },
          { translate: "0 0" },
        ],
        { duration: 260, easing: "ease-out" },
      );
    }
    ids.forEach((id, i) => {
      const y = mid + (i - (ids.length - 1) / 2) * dy;
      const d =
        "M" +
        start +
        " " +
        mid +
        " C" +
        bend +
        " " +
        mid +
        " " +
        bend +
        " " +
        y +
        " " +
        end +
        " " +
        y;
      const ret =
        "M" +
        outX +
        " " +
        y +
        " H" +
        (rail - 12) +
        " q12 0 12 12 V" +
        (h - 31) +
        " q0 12 -12 12 H" +
        (x0 + 12) +
        " q-12 0 -12 -12 V" +
        (mid + 40);
      const hot = id === selected;
      let edge = line(d, hot ? "sel" : "");
      line(
        "M" + outX + " " + y + " H" + (rail - 12) + " q12 0 12 12",
        "return",
      );
      if (animate && motion() !== "instant") edge.classList.add("fresh");

      const n = node(
        id,
        x1,
        y,
        width,
        (hot ? "on " : "") +
          (animate ? "branch " : "") +
          (width < 156 ? "compact" : ""),
      );
      edgeMap.set(id, { edge, ret, node: n });
      n.style.setProperty("--lag", 155 + i * 32 + "ms");
      n.onfocus = n.onmouseenter = () => {
        if (pending) return;
        const card =
          id === "projects"
            ? $("#showMore")
            : content.querySelector('a.project[href="#' + id + '"]');
        if (card) previewRoute(card);
        else {
          clearRoute();
          edge.classList.add("sel");
        }
      };
      n.onblur = n.onmouseleave = () => {
        if (n.classList.contains("linked-node")) clearRoute();
        edge.classList.toggle("sel", !pending && hot);
      };
    });
    const first = mid - ((ids.length - 1) * dy) / 2;
    line(
      "M" +
        rail +
        " " +
        (first + 12) +
        " V" +
        (h - 31) +
        " q0 12 -12 12 H" +
        (x0 + 12) +
        " q-12 0 -12 -12 V" +
        (mid + 40),
      "return",
    );
    line("M" + (x0 - 5) + " " + (mid + 47) + " l5 -8 5 8", "sel");
    const label = document.createElement("span");
    label.className = "looplabel";
    label.style.top = h - 29 + "px";
    label.style.bottom = "auto";
    label.style.left = (rail + x0) / 2 + "px";
    label.setAttribute("role", "status");
    label.textContent = rounds
      ? "✓ Round " + rounds + " complete"
      : "↩ Return result";
    world.append(label);
    if (!pending && matchMedia("(hover: hover)").matches)
      previewRoute(content.querySelector(".project:hover,#showMore:hover"));
  }
  function select(id) {
    cancel();
    const pair = edgeMap.get(id),
      moving = motion() !== "instant" && pair;
    const keyboard = document.activeElement?.matches(":focus-visible");
    const root = world.querySelector(".you");
    const picked = world.querySelector('button[data-tool="' + id + '"]');
    const previous = {
      x: root.offsetLeft,
      y: root.offsetTop,
      picked,
      fromX: picked?.offsetLeft,
      fromY: picked?.offsetTop,
    };
    const settle = () => {
      pending = null;
      clearStatus();
      saveEntry();
      remember();
      current = id;
      rounds++;
      output(id, true);
      draw(true, previous);
      pushEntry("tool/" + id);
      if (keyboard) $("#output").focus({ preventScroll: true });
      if (innerWidth <= 820)
        scrollTimer = setTimeout(
          () =>
            $("#output").scrollIntoView({ block: "start", behavior: motion() }),
          motion() === "instant" ? 0 : 650,
        );
    };
    if (!moving) {
      settle();
      return;
    }
    const outward = 180,
      returning = 450;
    const panel = $("#output");
    panel.style.setProperty("--duration", outward + returning + "ms");
    panel.setAttribute("aria-busy", "true");
    $("#output small").textContent = "Sending JSON request…";
    showRequest(id);
    world.classList.add("sending");
    $(".looplabel").textContent = "↩ Returning result";
    const forward = pair.edge.cloneNode();
    forward.setAttribute("class", "wire pulse");
    forward.setAttribute("pathLength", 1);
    forward.style.animationDuration = outward + "ms";
    wires.append(forward);
    const back = forward.cloneNode();
    back.setAttribute("d", pair.ret);
    back.setAttribute("class", "wire incoming");
    back.style.animationDuration = returning + "ms";
    back.style.animationDelay = outward + "ms";
    wires.append(back);
    world
      .querySelectorAll("button.node")
      .forEach((n) => n.classList.toggle("on", n.dataset.tool === id));
    // Commit both views on the same frame. Ignore superseded calls.
    pending = settle;
    const finish = () => {
      if (pending === settle) settle();
    };
    const animation = back.getAnimations()[0];
    if (animation) animation.finished.then(finish, finish);
    else finish();
  }
  $("#restore").onclick = () => {
    if (!trail.length) return;
    cancel();
    saveEntry();
    current = trail.pop();
    output(current === "home" ? "projects" : current, true);
    draw();
    pushEntry(current === "home" ? "top" : "tool/" + current);
    if (innerWidth <= 820)
      $("#output").scrollIntoView({ block: "start", behavior: motion() });
  };
  $("#reset").onclick = () => {
    saveEntry();
    cancel();
    trail.length = 0;
    rounds = 0;
    current = "home";
    output("projects", true);
    draw();
    $("pre").hidden = true;
    $("#inspect").textContent = "JSON +";
    $("#inspect").setAttribute("aria-expanded", "false");
    pushEntry("top");
  };
  $("#inspect").onclick = () => {
    const pre = $("pre");
    pre.hidden = !pre.hidden;
    $("#inspect").textContent = pre.hidden ? "JSON +" : "JSON −";
    $("#inspect").setAttribute("aria-expanded", !pre.hidden);
  };

  // Browser history restores the panel and graph together, even when two
  // entries point at the same section from different tools.
  history.scrollRestoration = "manual";
  function snapshot() {
    return { current, rounds, trail: [...trail], inspect: !$("pre").hidden };
  }
  function saveEntry() {
    history.replaceState({ ...snapshot(), y: scrollY }, "");
  }
  function pushEntry(anchor) {
    history.pushState(snapshot(), "", "#" + anchor);
  }
  function renderEntry(state) {
    cancel();
    const anchor = location.hash.slice(1) || "top";
    const tool = anchor.startsWith("tool/") ? anchor.slice(5) : "";
    const destination = get(anchor)?.id;
    const initial = destination || (Object.hasOwn(tools, tool) ? tool : "home");
    current = state?.current || initial;
    rounds = state?.rounds ?? (initial === "home" ? 0 : 1);
    trail.splice(
      0,
      trail.length,
      ...(state?.trail ?? (current === "home" ? [] : ["home"])),
    );
    $("pre").hidden = !state?.inspect;
    $("#inspect").textContent = state?.inspect ? "JSON −" : "JSON +";
    $("#inspect").setAttribute("aria-expanded", String(!!state?.inspect));
    output(current === "home" ? "projects" : current, false);
    draw();
    if (typeof state?.y === "number")
      scrollTo({ top: state.y, behavior: "instant" });
    else
      (
        document.getElementById(anchor) ||
        $(tool && innerWidth <= 820 ? "#output" : "#top")
      ).scrollIntoView({ behavior: "instant" });
  }
  function jump(id) {
    const target = document.getElementById(id);
    if (!target) return;
    cancel();
    saveEntry();
    if (get(id) && id !== current) {
      remember();
      current = id;
      output(id, false);
      draw();
    }
    if (location.hash !== "#" + id) pushEntry(id);
    if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: motion() });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    jump(a.hash.slice(1));
  });
  window.addEventListener("popstate", (e) => renderEntry(e.state));
  let last = 0;
  new ResizeObserver(() => {
    if (last === view.clientWidth) return;
    last = view.clientWidth;
    if (pending) pending();
    else draw();
  }).observe(view);
  renderEntry(history.state);
  history.replaceState(snapshot(), "");
})();
