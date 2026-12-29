// Listen: the article read aloud. Loaded on the first press of the Listen button (site.js, section 4).
// Recorded audio when it matches the page, otherwise the browser's own voice. The paragraph being read is marked.

// 1- Small helpers
(() => {
  const bar = document.querySelector(".listen");
  const button = bar.querySelector("[data-listen]");
  const audio = window.listenAudio || null;
  const SPEEDS = [0.8, 1, 1.25, 1.5, 1.75];
  const title = document.querySelector("h1").textContent.trim();
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };
  const clock = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const words = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    const m = Math.floor(s / 60);
    return `${m} minute${m === 1 ? "" : "s"} ${s % 60} seconds`;
  };

  // 2- The player and the mini bar
  const play = el("button", { type: "button", class: "btn secondary", "data-act": "play" }, "Pause");
  const back = el("button", { type: "button", class: "btn secondary", "data-act": "back" }, "Back 15 s");
  const fwd = el("button", { type: "button", class: "btn secondary", "data-act": "fwd" }, "Forward 15 s");
  const range = el("input", { type: "range", min: "0", max: "1", step: "1", value: "0", "aria-label": "Position in the article" });
  const time = el("span", { class: "pl-time", "aria-hidden": "true" }, "0:00");
  const speed = el("select", { "aria-label": "Speed" }, ...SPEEDS.map((v) => el("option", { value: String(v) }, `${v}×`)));
  speed.value = "1";
  const close = el("button", { type: "button", class: "btn secondary", "data-act": "close" }, "Close");
  const note = el("p", { class: "pl-note" }, "Loading…");
  const player = el("section", { class: "player", id: "player", "aria-label": "Listen to this article" },
    el("div", { class: "pl-row" }, play, back, fwd, range, time, el("label", { class: "pl-speed" }, "Speed ", speed), close), note);
  const miniPlay = el("button", { type: "button", class: "btn secondary", "data-act": "play" }, "Pause");
  const miniTime = el("span", { class: "pl-time", "aria-hidden": "true" }, "0:00");
  const miniClose = el("button", { type: "button", class: "btn secondary", "data-act": "close", "aria-label": "Close the player" }, "Close");
  const mini = el("div", { class: "mini", role: "region", "aria-label": "Listening: " + title, hidden: "" },
    miniPlay, el("span", { class: "mini-title" }, title), miniTime, miniClose);
  (bar.closest(".acts") || bar).after(player);
  document.body.append(mini);
  button.setAttribute("aria-controls", "player");
  button.setAttribute("aria-expanded", "true");

  let blocks = [];
  let current = null;
  let open = true;

  // 3- Highlight the block being read
  function mark(id) {
    if (id === current) return;
    document.getElementById(current)?.classList.remove("reading");
    current = id;
    document.getElementById(id)?.classList.add("reading");
  }

  // 4- Two engines behind one interface
  const engine = audio ? recorded() : browserVoice();

  function recorded() {
    const at = (t) => {
      let id = blocks[0]?.id;
      for (const b of blocks) if (b.start <= t + 0.05) id = b.id; else break;
      return id;
    };
    audio.addEventListener("timeupdate", () => { draw(); if (open) mark(at(audio.currentTime)); }); // none after close
    audio.addEventListener("play", draw);
    audio.addEventListener("pause", draw);
    audio.addEventListener("loadedmetadata", draw);
    audio.addEventListener("ended", () => { draw(); mark(null); });
    return {
      label: "AI-generated voice",
      playing: () => !audio.paused,
      toggle: () => (audio.paused ? audio.play() : audio.pause()),
      skip: (d) => { audio.currentTime = Math.max(0, Math.min(audio.duration || 0, audio.currentTime + d)); },
      seek: (v) => { audio.currentTime = v; },
      rate: (r) => { audio.playbackRate = r; },
      stop: () => audio.pause(),
      pos: () => audio.currentTime,
      length: () => audio.duration || blocks.duration || 0,
      text: () => `${clock(audio.currentTime)} / ${clock(audio.duration || blocks.duration)}`,
      say: () => `${words(audio.currentTime)} of ${words(audio.duration || blocks.duration)}`,
    };
  }

  function browserVoice() {
    const synth = window.speechSynthesis;
    let i = 0;
    let on = false;
    let rate = 1;
    const voice = () => synth.getVoices().find((v) => /^en-GB/.test(v.lang)) || synth.getVoices().find((v) => /^en/.test(v.lang));
    function speak() {
      synth.cancel();
      if (!on || i >= blocks.length) { on = false; draw(); return; }
      const u = new SpeechSynthesisUtterance(blocks[i].text);
      u.rate = rate;
      u.lang = "en-GB";
      const v = voice();
      if (v) u.voice = v;
      u.onend = () => { if (on) { i += 1; speak(); } };
      mark(blocks[i].id);
      synth.speak(u);
      draw();
    }
    return {
      label: "Your browser's voice",
      playing: () => on,
      toggle: () => { on = !on; on ? speak() : synth.cancel(); draw(); },
      skip: (d) => { i = Math.max(0, Math.min(blocks.length - 1, i + Math.sign(d))); speak(); },
      seek: (v) => { i = Number(v); speak(); },
      rate: (r) => { rate = r; if (on) speak(); },
      stop: () => { on = false; synth.cancel(); },
      pos: () => i,
      length: () => Math.max(0, blocks.length - 1),
      text: () => `${i + 1} / ${blocks.length}`,
      say: () => `Block ${i + 1} of ${blocks.length}`,
    };
  }

  // 5- Controls
  function draw() {
    const label = engine.playing() ? "Pause" : "Play";
    play.textContent = label;
    miniPlay.textContent = label;
    range.max = String(Math.max(1, Math.floor(engine.length())));
    range.value = String(Math.floor(engine.pos()));
    range.setAttribute("aria-valuetext", engine.say());
    time.textContent = engine.text();
    miniTime.textContent = engine.text();
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = engine.playing() ? "playing" : "paused";
  }

  function shut() {
    engine.stop();
    mark(null);
    open = false;
    player.hidden = true;
    mini.hidden = true;
    document.body.classList.remove("has-mini");
    button.setAttribute("aria-expanded", "false");
    button.focus();
  }

  function reopen() {
    open = true;
    player.hidden = false;
    button.setAttribute("aria-expanded", "true");
    engine.toggle();
  }

  for (const b of [play, miniPlay]) b.addEventListener("click", () => engine.toggle());
  back.addEventListener("click", () => engine.skip(-15));
  fwd.addEventListener("click", () => engine.skip(15));
  range.addEventListener("input", () => engine.seek(Number(range.value)));
  speed.addEventListener("change", () => engine.rate(Number(speed.value)));
  for (const b of [close, miniClose]) b.addEventListener("click", shut);
  button.addEventListener("click", () => (open ? player.scrollIntoView({ block: "nearest" }) : reopen()));

  // 6- The mini bar when the player scrolls away; it never covers text (the page gains room at the bottom)
  new IntersectionObserver(([e]) => {
    const show = open && !e.isIntersecting;
    mini.hidden = !show;
    document.body.classList.toggle("has-mini", show);
  }).observe(player);

  // 7- Lock screen and media keys
  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: "See the Art in Data", album: "Listen" });
    const set = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch { /* not supported */ } };
    set("play", () => { if (!engine.playing()) engine.toggle(); });
    set("pause", () => { if (engine.playing()) engine.toggle(); });
    set("seekbackward", () => engine.skip(-15));
    set("seekforward", () => engine.skip(15));
    if (audio) set("seekto", (d) => engine.seek(d.seekTime));
  }

  // 8- The blocks: ids, start times and text
  fetch(`/audio/${bar.dataset.slug}.json`).then((r) => r.json()).then((data) => {
    blocks = data.blocks.filter((b) => document.getElementById(b.id));
    blocks.duration = data.duration;
    note.textContent = engine.label;
    if (!audio) engine.toggle();
    draw();
  }).catch(() => { note.textContent = "The text for the voice could not load."; });
})();
