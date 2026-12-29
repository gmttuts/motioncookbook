/* Home page hero: the scene of web/hero3d.js, drawn live, so it is sharp on every screen.
   A still of the same scene (made by tools/hero-still.mjs) is in the page and shows until the scene is ready,
   and stays when there is no WebGL2. Reduced motion: the scene stands still, with all four doors up, until the play
   button is pressed. Data saver: only the still, until then. */
(() => {
  const root = document.getElementById("hero"), film = root?.querySelector(".hx-film"); if (!film) return;
  const cv = film.querySelector("canvas"), pp = root.querySelector(".hx-pp"), d = film.dataset, tall = matchMedia(d.media), reduced = MC.reduced, saver = !!navigator.connection?.saveData;
  let on = !reduced.matches && !saver, seen = true, scene = null, asked = false;
  const edge = () => { const r = document.createRange(), x = film.getBoundingClientRect().left; return Math.max(...[...root.querySelectorAll(".hx-h i")].map((e) => (r.selectNodeContents(e), r.getBoundingClientRect().right - x))); };
  const off = () => { root.classList.remove("in"); pp.hidden = true; scene?.pause(); };
  const start = () => {
    if (asked) return; asked = true;
    const v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.preload = "auto"; v.tabIndex = -1; v.className = "hx-v"; v.src = d.film; film.append(v);
    const s = window.MC_HERO3D(film, cv, { words: JSON.parse(d.words), faces: d.faces, video: v, tall: () => tall.matches, slow: off, edge }); if (!s) { v.remove(); return off(); }
    s.ready.then(() => { scene = film.scene = s; s.draw(.667, !on); root.classList.add("in"); run(); new ResizeObserver(() => { s.size(); if (!s.running) s.draw(s.clock, !on && s.clock === .667); }).observe(film); }).catch(off);
    cv.addEventListener("webglcontextlost", off);
  };
  const run = () => { if (on || !saver) start(); if (scene) on && seen && !document.hidden ? scene.play() : scene.pause(); };
  const label = () => { pp.toggleAttribute("data-paused", !on); pp.setAttribute("aria-label", MC.t(on ? "hero.pause" : "hero.play")); };
  pp.addEventListener("click", () => { on = !on; label(); run(); });
  reduced.addEventListener?.("change", (e) => { if (e.matches) { on = false; label(); run(); } });
  new IntersectionObserver((es) => { seen = es.at(-1).intersectionRatio > .1; run(); }, { threshold: [0, .1, .2] }).observe(root);
  document.addEventListener("visibilitychange", run);
  label();
})();
