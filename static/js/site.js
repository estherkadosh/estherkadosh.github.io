// 1- Reveal on scroll; diagrams draw their steps
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !calm) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("in");
      seen.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  reveals.forEach((el) => seen.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in"));
}

// 2- Chart and diagram tooltips: any mark with data-tip
let tip = null;
function showTip(mark, x, y) {
  if (!tip) {
    tip = document.createElement("div");
    tip.className = "chart-tip";
    tip.setAttribute("role", "status");
    document.body.append(tip);
  }
  tip.textContent = mark.dataset.tip;
  tip.hidden = false;
  const w = tip.offsetWidth;
  tip.style.left = `${Math.min(innerWidth - w - 8, Math.max(8, x - w / 2))}px`;
  tip.style.top = `${Math.max(8, y - tip.offsetHeight - 12)}px`;
}
document.addEventListener("pointermove", (e) => {  // one listener for every mark, also those a script draws later
  const mark = e.target instanceof Element && e.target.closest("[data-tip]");
  if (mark) showTip(mark, e.clientX, e.clientY);
  else if (tip && !tip.hidden) tip.hidden = true;
}, { passive: true });

// 3- (V5: no card spotlight)

// 4- Listen: the button shows only where a voice can play; the player loads on the first press
const listen = document.querySelector(".listen[hidden]");
if (listen) {
  const mp3 = listen.dataset.engine === "mp3" && document.createElement("audio").canPlayType("audio/mpeg");
  if (mp3 || "speechSynthesis" in window) {
    listen.hidden = false;
    listen.querySelector("[data-listen]").addEventListener("click", () => {
      if (mp3) {
        window.listenAudio = new Audio();
        window.listenAudio.preload = "none";
        window.listenAudio.src = listen.dataset.src;
        window.listenAudio.play().catch(() => {}); // inside the press, so phones allow it
      }
      const s = document.createElement("script");
      s.src = listen.dataset.js;
      document.head.append(s);
    }, { once: true });
  }
}

// 5- A formula or table that still scrolls sideways fades at its right edge
const sideways = document.querySelectorAll(".math, .scroll");
const fade = (el) => el.classList.toggle("fades", el.scrollWidth - el.clientWidth - el.scrollLeft > 2);
for (const el of sideways) el.addEventListener("scroll", () => fade(el), { passive: true });
let fading = 0;
const fadeAll = () => {  // all reads first, then all writes: one layout, not one per formula
  fading = 0;
  const on = [...sideways].map((el) => el.scrollWidth - el.clientWidth - el.scrollLeft > 2);
  sideways.forEach((el, i) => el.classList.toggle("fades", on[i]));
};
addEventListener("resize", () => { if (!fading) fading = requestAnimationFrame(fadeAll); });
addEventListener("load", fadeAll);

// 6- Tables a script builds get the same stacked rows below 640 px: each cell carries its column name
function stack(table) {
  const head = [...table.querySelectorAll("thead th, thead td")].map((c) => c.textContent.trim());
  if (!head.length) return;
  table.classList.add("stack");
  for (const tr of table.querySelectorAll("tbody tr")) {
    [...tr.children].forEach((c, i) => { if (!c.dataset.label && head[i]) c.dataset.label = head[i]; });
  }
}
const unstacked = document.getElementsByTagName("table");  // live list, no query per change
let queued = false;
const restack = () => { queued = false; for (const t of unstacked) if (!t.classList.contains("stack") && !t.hasAttribute("data-flat")) stack(t); };
restack();
new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(restack); } })
  .observe(document.querySelector("main") || document.body, { childList: true, subtree: true });

// 7- Old Lab anchors (/lab#x-decision-lab) open the experiment's own page
const old = location.hash.length > 1 && document.querySelector(`.xlist a[data-old="${CSS.escape(location.hash.slice(1))}"]`);
if (old) location.replace(old.href);

// 8- A link into a closed section opens it first, scrolls to the target and marks it for 2 s (V5 2.1, 7)
function reveal(hash, smooth) {
  const id = decodeURIComponent((hash || "").slice(1));
  const target = id && document.getElementById(id);
  if (!target) return;
  let opened = false;
  for (let d = target.closest("details"); d; d = d.parentElement.closest("details")) if (!d.open) { d.open = true; opened = true; }
  if (target.matches("details") && !target.open) { target.open = true; opened = true; }
  if (!opened && !smooth) return;
  target.scrollIntoView({ block: "start", behavior: smooth && !calm ? "smooth" : "auto" });
  target.classList.add("marked");
  setTimeout(() => target.classList.remove("marked"), 2000);
}
addEventListener("hashchange", () => reveal(location.hash, true));
document.addEventListener("click", (ev) => {
  const a = ev.target.closest('a[href^="#"]');
  if (a && a.getAttribute("href") === location.hash) reveal(location.hash, true);  // the same link twice
});
if (location.hash) reveal(location.hash, false);

// 9- Closed sections print open, then close again
addEventListener("beforeprint", () => document.querySelectorAll("details:not([open])").forEach((d) => { d.open = true; d.dataset.shut = ""; }));
addEventListener("afterprint", () => document.querySelectorAll("details[data-shut]").forEach((d) => { d.open = false; delete d.dataset.shut; }));
