// Runs before the page draws, so the chosen background never flashes.
// Black is the default. To make white the default, change "dark" below to "light".
(() => {
  let theme = "dark";
  try { theme = localStorage.getItem("background") || theme; } catch {}
  document.documentElement.dataset.theme = theme;
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".theme")) return;
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("background", next); } catch {}
    document.dispatchEvent(new Event("themechange"));
  });
})();
