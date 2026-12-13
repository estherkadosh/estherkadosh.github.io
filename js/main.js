(function () {
  "use strict";

  var C = window.SITE_CONTENT;
  var L = window.SITE_LINKS;
  var root = document.documentElement;

  function get(obj, path) {
    return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function tagList(tags) {
    var ul = el("ul", "tags");
    tags.forEach(function (t) { ul.appendChild(el("li", null, t)); });
    return ul;
  }

  function externalLink(a, href, t) {
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    var hint = el("span", "visually-hidden", " " + t.ui.newTab);
    a.appendChild(hint);
  }

  function render(lang) {
    var t = C[lang];

    root.lang = lang;
    root.dir = lang === "he" ? "rtl" : "ltr";
    document.title = t.meta.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t.meta.description);

    document.querySelectorAll("[data-t]").forEach(function (n) {
      n.textContent = get(t, n.getAttribute("data-t"));
    });
    document.querySelectorAll("[data-t-aria]").forEach(function (n) {
      n.setAttribute("aria-label", get(t, n.getAttribute("data-t-aria")));
    });
    document.querySelectorAll("[data-t-alt]").forEach(function (n) {
      n.alt = get(t, n.getAttribute("data-t-alt"));
    });

    // Links (same in both languages)
    document.querySelectorAll("[data-link]").forEach(function (a) {
      var kind = a.getAttribute("data-link");
      a.textContent = "";
      a.dir = "ltr";
      if (kind === "email") {
        a.href = "mailto:" + L.email;
        a.textContent = L.email;
      } else if (kind === "github-short") {
        a.textContent = L.github.replace(/^https:\/\//, "");
        externalLink(a, L.github, t);
      } else {
        a.textContent = kind === "github" ? "GitHub" : "LinkedIn";
        externalLink(a, L[kind], t);
      }
    });

    // Hero roles
    var roles = document.getElementById("roles");
    roles.textContent = "";
    t.hero.roles.forEach(function (r) {
      var li = el("li");
      li.appendChild(el("strong", null, r.role));
      li.appendChild(el("span", "org", " · " + r.org));
      roles.appendChild(li);
    });

    // About
    var about = document.getElementById("about-body");
    about.textContent = "";
    t.about.paragraphs.forEach(function (p) { about.appendChild(el("p", null, p)); });

    // Teaching
    var tl = document.getElementById("teaching-list");
    tl.textContent = "";
    t.teaching.items.forEach(function (item) {
      var row = el("article", "row");
      var side = el("div", "row-side");
      side.appendChild(el("h3", "row-title", item.title));
      side.appendChild(el("p", "meta", item.org));
      side.appendChild(el("p", "meta", item.dates));
      var main = el("div", "row-main");
      main.appendChild(el("p", null, item.text));
      if (item.tags && item.tags.length) main.appendChild(tagList(item.tags));
      row.appendChild(side);
      row.appendChild(main);
      tl.appendChild(row);
    });

    // Projects
    var pl = document.getElementById("project-list");
    pl.textContent = "";
    t.projects.items.forEach(function (p, i) {
      var li = el("li", "project");
      var h = el("h3", "project-title");
      h.appendChild(el("span", "num", String(i + 1).padStart(2, "0")));
      var name = el("span", "project-name", p.name);
      name.dir = "ltr";
      h.appendChild(name);
      li.appendChild(h);
      li.appendChild(el("p", null, p.text));
      li.appendChild(tagList(p.tags));
      var a = el("a", "repo-link");
      a.appendChild(document.createTextNode(t.ui.repoLink + " "));
      var arrow = el("span", "arrow", "↗");
      arrow.setAttribute("aria-hidden", "true");
      a.appendChild(arrow);
      externalLink(a, p.url, t);
      a.setAttribute("aria-label", t.ui.repoLink + ": " + p.name + " " + t.ui.newTab);
      var lp = el("p", "repo");
      lp.appendChild(a);
      li.appendChild(lp);
      pl.appendChild(li);
    });

    // Skills
    var sl = document.getElementById("skill-list");
    sl.textContent = "";
    t.skills.rows.forEach(function (r) {
      var div = el("div", "skill-row");
      div.appendChild(el("dt", null, r.label));
      var dd = el("dd");
      dd.appendChild(tagList(r.values));
      div.appendChild(dd);
      sl.appendChild(div);
    });

    // Toggle state
    document.querySelectorAll(".lang-toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
  }

  function setLang(lang) {
    try { localStorage.setItem("lang", lang); } catch (e) {}
    render(lang);
  }

  document.querySelectorAll(".lang-toggle button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });

  document.getElementById("year").textContent = String(new Date().getFullYear());
  render(root.lang === "he" ? "he" : "en");
})();
