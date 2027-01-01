// Questions about this article: quiz feedback, answer audio, and passage search over the page's own paragraphs.
// tokens(), passages() and search() mirror tools/questions.py; tools/check_questions.py compares the two on every page.

// 1- Setup
(() => {
  const panel = document.getElementById("questions");
  if (!panel) return;

  // 2- Quiz: one sentence on why and a link, no score kept
  for (const set of panel.querySelectorAll(".quiz")) {
    const right = Number(set.dataset.right);
    const fb = set.querySelector(".quiz-fb");
    const why = set.querySelector(".quiz-why");
    const answer = set.querySelectorAll(".quiz-opt span")[right].textContent;
    const reason = [...why.childNodes].filter((n) => !n.classList?.contains("quiz-right"));
    set.addEventListener("change", (e) => {
      const chosen = Number(e.target.value);
      for (const label of set.querySelectorAll(".quiz-opt")) {
        const v = Number(label.querySelector("input").value);
        label.classList.toggle("is-right", v === right);
        label.classList.toggle("is-wrong", v === chosen && v !== right);
      }
      fb.replaceChildren(document.createTextNode(chosen === right ? "Right." : `Not quite: the answer is “${answer}”.`), ...reason.map((n) => n.cloneNode(true)));
    });
  }

  // 3- Answer audio: one clip at a time
  let clip = null;
  let playing = null;
  const labels = new Map(); // no DOM writes before the first click
  const reset = (b) => { if (b) b.textContent = labels.get(b); };
  for (const b of panel.querySelectorAll(".qa-play")) {
    labels.set(b, b.textContent);
    b.addEventListener("click", () => {
      if (playing === b && clip && !clip.paused) { clip.pause(); reset(b); playing = null; return; }
      if (clip) { clip.pause(); reset(playing); }
      clip = new Audio(b.dataset.src);
      clip.addEventListener("ended", () => { reset(b); playing = null; });
      clip.play().catch(() => reset(b));
      playing = b;
      b.textContent = "Pause";
    });
  }

  // 4- Passage search: BM25 over the paragraphs that carry a narration id
  const STOP = new Set(`a an the and or but if of to in on at by for with from as is are was were be been being it its this that these those
there here what which who whom whose when where why how do does did done can could should would will shall may might must not no
yes i you we they he she them his her our your their my me us than then so such into about over under after before between more
most less least very also only just any all each every some other another one get gets got has have had instead much`.split(/\s+/));
  const PASSAGE = "p, li, aside, figure.quote, div.metric, div.tile, blockquote";
  const K1 = 1.2;
  const B = 0.75;

  function tokens(text) {
    const t = text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "");
    const out = [];
    for (let w of t.match(/[a-z0-9]+/g) || []) {
      if (STOP.has(w)) continue;
      if (w.length > 4 && w.endsWith("ies")) w = w.slice(0, -3) + "y";
      else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
      out.push(w);
    }
    return out;
  }

  function textOf(el) {
    const parts = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) parts.push(walk.currentNode.nodeValue);
    return parts.join(" ").replace(/\s+/g, " ").trim();
  }

  function passages() {
    const out = [];
    for (const el of document.querySelectorAll('article [id^="b-"]')) {
      if (!el.matches(PASSAGE) || el.closest(".qa")) continue;
      let p = el.parentElement;
      let nested = false;
      while (p) { if ((p.id || "").startsWith("b-") && p.matches(PASSAGE)) { nested = true; break; } p = p.parentElement; }
      if (!nested) out.push({ id: el.id, text: textOf(el) });
    }
    return out;
  }

  function search(question, ps, k = 3) {
    const docs = ps.map((p) => tokens(p.text));
    if (!docs.length) return [];
    const n = docs.length;
    const avg = docs.reduce((s, d) => s + d.length, 0) / n;
    const df = new Map();
    for (const d of docs) for (const w of new Set(d)) df.set(w, (df.get(w) || 0) + 1);
    const q = [...new Set(tokens(question))];
    const scores = docs.map((d) => {
      const tf = new Map();
      for (const w of d) tf.set(w, (tf.get(w) || 0) + 1);
      let s = 0;
      for (const w of q) {
        const f = tf.get(w) || 0;
        if (!f) continue;
        const idf = Math.log(1 + (n - df.get(w) + 0.5) / (df.get(w) + 0.5));
        s += idf * f * (K1 + 1) / (f + K1 * (1 - B + B * d.length / avg));
      }
      return s;
    });
    return scores.map((s, i) => [i, s]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, k)
      .filter(([, s]) => s > 0).map(([i, s]) => [ps[i].id, Math.round(s * 1e4) / 1e4]);
  }
  window.questionsSearch = (q) => search(q, passages()); // for tools/check_questions.py

  // 5- The box: passages, or the service's answer when one is configured
  const form = panel.querySelector(".ask");
  const box = form.querySelector("textarea");
  const count = form.querySelector(".ask-count");
  const out = panel.querySelector(".ask-out");
  const min = Number(form.dataset.min);
  const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); n.append(...kids); return n; };
  const shown = (node) => node.matches(".metric, .tile") // a tile: value · label · note
    ? [...node.querySelectorAll("*")].filter((c) => !c.children.length && c.textContent.trim()).map((c) => c.textContent.trim()).join(" · ") : textOf(node);
  const snippet = (id) => { const t = shown(document.getElementById(id)); return t.length > 220 ? t.slice(0, 217).replace(/\s+\S*$/, "") + "…" : t; };

  box.addEventListener("input", () => { count.textContent = `${box.value.length} / 300`; });

  function showPassages(q) {
    const hits = search(q, passages());
    if (!hits.length || hits[0][1] < min) { out.replaceChildren(el("p", {}, form.dataset.none)); return; }
    const keep = hits.filter(([, s]) => s >= hits[0][1] / 2);
    out.replaceChildren(el("h4", {}, "Closest passages in this article"),
      el("ol", { class: "ask-hits" }, ...keep.map(([id]) => el("li", {}, el("a", { href: `#${id}` }, snippet(id))))));
  }

  async function askService(q) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch(`${form.dataset.ask}/ask`, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: document.querySelector(".listen")?.dataset.slug, question: q }), signal: ctrl.signal });
      const data = await r.json();
      if (!r.ok || data.kind === "passages") return showPassages(q);
      if (data.kind === "none") { out.replaceChildren(el("p", {}, data.text)); return; }
      out.replaceChildren(el("h4", {}, "Answer from this article"), el("p", { class: "ask-answer" }, ...data.sentences.flatMap((s) => [
        s.text + " ", ...s.ids.map((id, i) => el("a", { href: `#${id}`, class: "ask-cite", "aria-label": `Passage ${i + 1} for this sentence` }, `[${i + 1}]`)), " "])),
      el("p", { class: "ask-note" }, "Written by a language model from the linked passages."));
    } catch {
      showPassages(q);
    } finally {
      clearTimeout(timer);
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = box.value.trim().slice(0, 300);
    if (!q) return;
    if (form.dataset.ask) { out.replaceChildren(el("p", {}, "Reading the article…")); askService(q); } else showPassages(q);
  });
})();
