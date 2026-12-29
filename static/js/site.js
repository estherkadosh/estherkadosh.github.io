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
for (const mark of document.querySelectorAll("[data-tip]")) {
  mark.addEventListener("pointermove", (e) => showTip(mark, e.clientX, e.clientY));
  mark.addEventListener("pointerleave", () => { if (tip) tip.hidden = true; });
}

// 3- Card spotlight follows the pointer
if (!calm) {
  for (const card of document.querySelectorAll(".exhibit, .essay-card")) {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  }
}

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
