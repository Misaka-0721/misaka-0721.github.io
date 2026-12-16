(() => {
  const html = document.documentElement;
  try {
    html.classList.toggle("light", localStorage.getItem("theme") === "light");
  } catch {}
  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector("#theme");
    function refresh() {
      const light = html.classList.contains("light");
      button.textContent = light ? "☾" : "☼";
      button.setAttribute(
        "aria-label",
        light ? "Use dark theme" : "Use light theme",
      );
    }
    button.onclick = () => {
      const light = html.classList.toggle("light");
      try {
        localStorage.setItem("theme", light ? "light" : "dark");
      } catch {}
      refresh();
    };
    refresh();
  });
})();
