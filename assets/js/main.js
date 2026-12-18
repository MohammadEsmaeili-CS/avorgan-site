(function () {
  "use strict";

  var data = window.AVORGAN_DATA || { categories: [], contact: {} };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // ---------- Product tabs & cards ----------
  var tabsWrap = document.getElementById("category-tabs");
  var grid = document.getElementById("product-grid");

  function bindGlow(card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  }

  function renderProducts(categoryId) {
    grid.innerHTML = "";
    var cat = data.categories.find(function (c) { return c.id === categoryId; });
    if (!cat) return;

    cat.items.forEach(function (item, i) {
      var card = el("article", "product-card");
      card.style.animationDelay = (i * 70) + "ms";

      var head = el("div", "product-head");
      head.appendChild(el("span", "product-latin", item.name));
      head.appendChild(el("h3", "product-name", item.nameFa));
      card.appendChild(head);

      card.appendChild(el("p", "product-summary", item.summary));

      var list = el("ul", "product-features");
      item.features.forEach(function (f) { list.appendChild(el("li", null, f)); });
      card.appendChild(list);

      if (!reduce) bindGlow(card);
      grid.appendChild(card);
    });
  }

  function renderTabs() {
    tabsWrap.innerHTML = "";
    data.categories.forEach(function (cat, i) {
      var btn = el("button", "tab", cat.titleFa);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
      btn.addEventListener("click", function () {
        Array.prototype.forEach.call(tabsWrap.children, function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderProducts(cat.id);
      });
      if (i === 0) btn.classList.add("is-active");
      tabsWrap.appendChild(btn);
    });
    if (data.categories.length) renderProducts(data.categories[0].id);
  }

  function phoneIcon() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "contact-icon");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.6");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    return svg;
  }

  // ---------- Contact links ----------
  var contactWrap = document.getElementById("contact-links");
  var links = [
    { key: "instagram", label: "اینستاگرام" },
    { key: "telegram", label: "تلگرام" },
    { key: "email", label: "ایمیل", prefix: "mailto:" }
  ];
  links.forEach(function (l) {
    var value = data.contact && data.contact[l.key];
    if (!value) return;
    var a = el("a", "contact-link", l.label);
    a.href = (l.prefix || "") + value;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    contactWrap.appendChild(a);
  });
  var phones = (data.contact && data.contact.phones) || [];
  if (phones.length) {
    var label = el("p", "contact-label", "تماس تلفنی");
    label.setAttribute("aria-hidden", "true");
    contactWrap.appendChild(label);
  }
  phones.forEach(function (ph) {
    var a = el("a", "contact-link contact-phone");
    a.appendChild(phoneIcon());
    a.appendChild(el("span", "contact-text", ph.display));
    a.href = "tel:" + ph.tel;
    a.dir = "ltr";
    a.style.unicodeBidi = "isolate";
    a.setAttribute("aria-label", ph.label + ": " + ph.display);
    contactWrap.appendChild(a);
  });
  if (!contactWrap.children.length) {
    contactWrap.appendChild(el("p", "contact-soon", "به‌زودی · لینک‌های تماس در حال آماده‌سازی است"));
  }

  // ---------- Footer year ----------
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // ---------- Header state ----------
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 20); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Scroll reveal ----------
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (n) { io.observe(n); });
  } else {
    revealEls.forEach(function (n) { n.classList.add("is-in"); });
  }

  // ---------- Parallax (data-depth) ----------
  var depthEls = Array.prototype.slice.call(document.querySelectorAll("[data-depth]"));
  var ticking = false;
  function parallax() {
    var vh = window.innerHeight;
    depthEls.forEach(function (node) {
      var depth = parseFloat(node.dataset.depth) || 0;
      var r = node.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var center = (r.top + r.height / 2) - vh / 2;
      node.style.transform = "translate3d(0," + (center * depth * -0.12).toFixed(1) + "px,0)";
    });
    ticking = false;
  }
  if (!reduce && depthEls.length) {
    window.addEventListener("scroll", function () {
      if (!ticking) { requestAnimationFrame(parallax); ticking = true; }
    }, { passive: true });
    parallax();
  }

  // Lookbook image: gentle zoom-out as it enters view
  var lookImg = document.querySelector(".lookbook-media img");
  if (lookImg && !reduce && "IntersectionObserver" in window) {
    var lio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { lookImg.style.transform = "scale(1)"; lio.disconnect(); }
      });
    }, { threshold: 0.2 });
    lio.observe(lookImg);
  }

  // ---------- Theme & font switcher (removable) ----------
  var root = document.documentElement;
  var KEY = "avorgan-style";
  var prefs = { theme: "noir", font: "vazir" };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (saved.theme) prefs.theme = saved.theme;
    if (saved.font) prefs.font = saved.font;
  } catch (e) { /* storage blocked: keep defaults */ }

  function applyPrefs() {
    if (prefs.theme === "noir") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", prefs.theme);
    if (prefs.font === "vazir") root.removeAttribute("data-font"); else root.setAttribute("data-font", prefs.font);
    document.querySelectorAll("#theme-switch [data-group]").forEach(function (group) {
      var key = group.dataset.group;
      group.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", b.dataset.value === prefs[key] ? "true" : "false");
      });
    });
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  var sw = document.getElementById("theme-switch");
  if (sw) {
    var toggle = sw.querySelector(".ts-toggle");
    var panel = document.getElementById("ts-panel");
    toggle.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    sw.querySelectorAll("[data-group] button").forEach(function (b) {
      b.addEventListener("click", function () {
        prefs[b.parentElement.dataset.group] = b.dataset.value;
        applyPrefs();
      });
    });
    document.addEventListener("click", function (e) {
      if (!sw.contains(e.target) && !panel.hidden) {
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }
  applyPrefs();

  // ---------- Welcome intro: once per session, skippable ----------
  var intro = document.getElementById("intro");
  if (intro) {
    var seen = false;
    try { seen = sessionStorage.getItem("avorgan-intro") === "1"; } catch (e) {}
    if (seen || reduce) {
      root.classList.add("no-intro");
    } else {
      try { sessionStorage.setItem("avorgan-intro", "1"); } catch (e) {}
      var skip = function () {
        intro.classList.add("is-skipped");
        intro.removeEventListener("click", skip);
        document.removeEventListener("keydown", onKey);
      };
      var onKey = function (e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") skip(); };
      intro.addEventListener("click", skip);
      intro.style.pointerEvents = "auto";
      document.addEventListener("keydown", onKey);
      intro.addEventListener("animationend", function (e) {
        if (e.animationName === "introOut") {
          intro.style.display = "none";
          document.removeEventListener("keydown", onKey);
        }
      });
    }
  }

  renderTabs();
})();
