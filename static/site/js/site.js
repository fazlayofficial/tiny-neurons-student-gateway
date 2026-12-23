(() => {
  const button = document.querySelector(".menu");
  const nav = document.getElementById("nav");
  const set = (open) => {
    button.setAttribute("aria-expanded", open);
    nav.classList.toggle("open", open);
  };
  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      set(false);
      button.focus();
    }
  });

  // Links from a university or the university check fill in what we already know.
  const known = new URLSearchParams(location.search);
  const fill = (name, value) => { const input = document.querySelector(`main form [name="${name}"]`); if (input && value && !input.value) input.value = value.slice(0, 120); };
  for (const name of ["level", "subject", "budget"]) fill(name, known.get(name));
  if (known.get("university")) fill("message", `I am interested in ${known.get("university")}.`);

  // The 3D scene loads last. Text and links work without it.
  const hero = document.querySelector("[data-scene]");
  if (!hero) return;
  const slow = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""));
  if (slow) return;
  const load = () => import(new URL(hero.dataset.scene, document.baseURI).href).then((m) => m.start(hero)).catch(() => {});
  const later = () => ("requestIdleCallback" in window ? requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 200));
  if (document.readyState === "complete") later();
  else addEventListener("load", later);
})();
