/* Home page hero: one looped film of the library's four doors rising out of the floor (made with Blender, 8 s, 60 fps).
   The still picture is in the page (tools/web.mjs); the film fades in over it once it plays.
   Reduced motion or data saver: the still only, until the play button is pressed. */
(() => {
  const root = document.getElementById("hero"), vid = root?.querySelector("video"); if (!vid) return;
  const pp = root.querySelector(".hx-pp"), tall = matchMedia(vid.dataset.media), reduced = MC.reduced;
  let on = !reduced.matches && !navigator.connection?.saveData, seen = true;
  // The film starts at the moment the still shows, so nothing jumps.
  const load = () => { const src = tall.matches ? vid.dataset.tall : vid.dataset.wide; if (vid.dataset.now === src) return; vid.dataset.now = src; root.classList.remove("in"); vid.src = `${src}#t=.667`; };
  const run = () => { if (on && seen && !document.hidden) { load(); vid.play().catch((e) => { if (e.name === "NotAllowedError") { on = false; label(); } }); } else vid.pause(); };
  const label = () => { pp.toggleAttribute("data-paused", !on); pp.setAttribute("aria-label", MC.t(on ? "hero.pause" : "hero.play")); };
  vid.addEventListener("playing", () => root.classList.add("in"));
  vid.addEventListener("error", () => { root.classList.remove("in"); pp.hidden = true; });
  pp.addEventListener("click", () => { on = !on; label(); run(); });
  reduced.addEventListener?.("change", (e) => { if (e.matches) { on = false; label(); run(); } });
  tall.addEventListener?.("change", () => { if (vid.dataset.now) { load(); run(); } });
  new IntersectionObserver((es) => { seen = es.at(-1).intersectionRatio > .1; run(); }, { threshold: [0, .1, .2] }).observe(root);
  document.addEventListener("visibilitychange", run);
  label();
})();
