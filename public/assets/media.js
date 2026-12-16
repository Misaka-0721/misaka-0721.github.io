(() => {
  const $ = (selector) => document.querySelector(selector);
  const root = document.body.dataset.root;
  const modal = $("dialog");
  const image = $("dialog img");
  const scale = $("#scale");

  function show(src, alt, mode = "") {
    modal.className = mode;
    scale.hidden = !modal.classList.contains("diagram");
    scale.textContent = "Zoom in";
    image.src = src;
    image.alt = alt;
    $("dialog span").textContent = alt;
    modal.showModal();
    modal.scrollTo(0, 0);
  }
  function zoomDiagram() {
    if (scale.hidden) return;
    scale.textContent = modal.classList.toggle("large")
      ? "Fit width"
      : "Zoom in";
    modal.scrollTo(0, 0);
  }
  scale.onclick = image.onclick = zoomDiagram;
  $("#close").onclick = () => modal.close();
  modal.onclose = () => image.removeAttribute("src");

  document.querySelectorAll(".zoom").forEach((button) => {
    const img = button.querySelector("img");
    const mode = button.closest(".arch")
      ? "diagram coloured"
      : img.closest(".excerpt")
        ? "tall"
        : "";
    button.onclick = () => show(img.src, img.alt, mode);
  });
  document.querySelectorAll("[data-enlarge]").forEach((button) => {
    button.onclick = () =>
      button.closest(".case, .arch").querySelector(".zoom").click();
  });
  const demo = $("[data-lingua]");
  if (demo)
    demo.onclick = () =>
      show(root + "media/lingua.gif", "LinguaPad · Feature demo");

  const stall = $("#toilet figure");
  if (stall) {
    const poster = stall.querySelector("img");
    const still = poster.src;
    const caption = stall.querySelector("figcaption");
    const initial = caption.textContent;
    const clips = { gpt: "GPT", pair: "Gemini + Claude" };
    const controls = stall.querySelectorAll("[data-clip]");
    function play(id) {
      poster.closest(".shot").classList.toggle("playing", !!id);
      poster.src = id ? root + "media/agent-" + id + ".webp" : still;
      poster.alt = caption.textContent = id
        ? clips[id] + " · Recorded demo"
        : initial;
      for (const button of controls) {
        const playing = id === button.dataset.clip;
        button.setAttribute("aria-pressed", playing);
        button.textContent =
          (playing ? "■ Stop " : "▶ ") + clips[button.dataset.clip];
      }
    }
    controls.forEach(
      (button) =>
        (button.onclick = () =>
          play(
            button.getAttribute("aria-pressed") === "true"
              ? null
              : button.dataset.clip,
          )),
    );
  }

  // Keep production paths relative to the host, including repository subpaths.
  for (const button of document.querySelectorAll(".copy-link")) {
    const url = new URL(button.dataset.page, location.href);
    if (url.protocol !== "file:")
      url.pathname = url.pathname.replace(/index\.html$/, "");
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(url.href);
        button.textContent = "Copied ✓";
        setTimeout(() => (button.textContent = "Copy link"), 1700);
      } catch {
        window.prompt("Copy this project link", url.href);
      }
    };
  }
})();
