(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* 1. Active nav link on scroll */
  var navLinks = $$('.nav-links a[href^="#"]');
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); }).filter(Boolean);
  function setActive() {
    var y = window.scrollY + 140, current = sections[0];
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1];
    navLinks.forEach(function (a) { a.classList.toggle("active", current && a.getAttribute("href") === "#" + current.id); });
  }
  window.addEventListener("scroll", setActive, { passive: true });
  window.addEventListener("resize", setActive);
  setActive();

  /* 2. Dark / light theme */
  var themeBtn = $("#theme-toggle-button");
  var savedTheme = store.get("theme");
  if (savedTheme === "light") root.classList.remove("dark");
  else if (savedTheme === "dark") root.classList.add("dark");
  function syncTheme() { if (themeBtn) themeBtn.setAttribute("aria-pressed", root.classList.contains("dark")); }
  syncTheme();
  if (themeBtn) themeBtn.addEventListener("click", function () {
    root.classList.toggle("dark");
    store.set("theme", root.classList.contains("dark") ? "dark" : "light");
    syncTheme();
  });

  /* 3. Portfolio filter tabs (no Bootstrap) */
  var filters = $$(".portfolio-filter");
  var items = $$(".portfolio-item");
  var ON = ["bg-linear-to-r", "from-primary", "to-secondary", "text-white", "active"];
  var OFF = ["bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300", "border", "border-slate-300", "dark:border-slate-700"];
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filters.forEach(function (b) {
        var on = b === btn;
        ON.forEach(function (c) { b.classList.toggle(c, on); });
        OFF.forEach(function (c) { b.classList.toggle(c, !on); });
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      items.forEach(function (it) {
        var show = f === "all" || it.getAttribute("data-category") === f;
        it.style.display = show ? "" : "none";
      });
    });
  });

  /* 4. Carousel */
  var track = $("#testimonials-carousel");
  var next = $("#next-testimonial"), prev = $("#prev-testimonial");
  if (track) {
    var cards = $$(".testimonial-card", track), idx = 0, timer;
    var perView = function () { var w = window.innerWidth; return w >= 1024 ? 3 : w >= 640 ? 2 : 1; };
    var maxIdx = function () { return Math.max(0, cards.length - perView()); };
    var render = function () {
      if (idx > maxIdx()) idx = maxIdx();
      /* RTL: positive translateX moves the track to show later cards */
      track.style.transform = "translateX(" + (idx * (100 / perView())) + "%)";
    };
    var go = function (d) { idx = idx + d; if (idx > maxIdx()) idx = 0; if (idx < 0) idx = maxIdx(); render(); };
    if (next) next.addEventListener("click", function () { go(1); restart(); });
    if (prev) prev.addEventListener("click", function () { go(-1); restart(); });
    var restart = function () { clearInterval(timer); timer = setInterval(function () { go(1); }, 5000); };
    track.parentElement.addEventListener("mouseenter", function () { clearInterval(timer); });
    track.parentElement.addEventListener("mouseleave", restart);
    var sx = null;
    track.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1); restart(); }
    });
    window.addEventListener("resize", render);
    render(); restart();
  }

  /* 5. Customize sidebar: colors + fonts */
  var sidebar = $("#settings-sidebar"), toggle = $("#settings-toggle"), closeBtn = $("#close-settings");
  function openSide(o) {
    sidebar.classList.toggle("translate-x-full", !o);
    sidebar.setAttribute("aria-hidden", o ? "false" : "true");
    toggle.setAttribute("aria-expanded", o ? "true" : "false");
  }
  if (toggle) toggle.addEventListener("click", function () { openSide(sidebar.classList.contains("translate-x-full")); });
  if (closeBtn) closeBtn.addEventListener("click", function () { openSide(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") openSide(false); });
  document.addEventListener("click", function (e) {
    if (sidebar && !sidebar.classList.contains("translate-x-full") && !sidebar.contains(e.target) && !toggle.contains(e.target)) openSide(false);
  });
  var PALETTE = [
    ["Indigo", "#6366f1", "#8b5cf6", "#ec4899"], ["Ocean", "#0ea5e9", "#6366f1", "#14b8a6"],
    ["Emerald", "#10b981", "#0ea5e9", "#f59e0b"], ["Rose", "#f43f5e", "#ec4899", "#8b5cf6"],
    ["Amber", "#f59e0b", "#ef4444", "#ec4899"], ["Violet", "#8b5cf6", "#6366f1", "#ec4899"],
    ["Teal", "#14b8a6", "#0ea5e9", "#8b5cf6"], ["Crimson", "#ef4444", "#f59e0b", "#8b5cf6"]
  ];
  var grid = $("#theme-colors-grid");
  function applyColors(i) {
    var p = PALETTE[i];
    root.style.setProperty("--color-primary", p[1]);
    root.style.setProperty("--color-secondary", p[2]);
    root.style.setProperty("--color-accent", p[3]);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", p[1]);
    $$("#theme-colors-grid button").forEach(function (b, k) { b.style.outline = k === i ? "3px solid " + p[1] : "none"; b.setAttribute("aria-checked", k === i); });
  }
  if (grid) {
    grid.style.display = "grid"; grid.style.gridTemplateColumns = "repeat(4,1fr)"; grid.style.gap = "0.75rem";
    PALETTE.forEach(function (p, i) {
      var b = document.createElement("button");
      b.type = "button"; b.title = p[0]; b.setAttribute("role", "radio"); b.setAttribute("aria-label", p[0]);
      b.style.cssText = "height:3rem;border-radius:.75rem;outline-offset:2px;cursor:pointer;border:0;background:linear-gradient(135deg," + p[1] + "," + p[2] + ")";
      b.addEventListener("click", function () { applyColors(i); store.set("color", i); });
      grid.appendChild(b);
    });
  }
  var fonts = $$(".font-option");
  var FONTS = { alexandria: "font-alexandria", tajawal: "font-tajawal", cairo: "font-cairo" };
  function applyFont(f) {
    Object.keys(FONTS).forEach(function (k) { document.body.classList.toggle(FONTS[k], k === f); });
    fonts.forEach(function (b) { var on = b.getAttribute("data-font") === f; b.classList.toggle("active", on); b.setAttribute("aria-checked", on); });
  }
  fonts.forEach(function (b) { b.addEventListener("click", function () { var f = b.getAttribute("data-font"); applyFont(f); store.set("font", f); }); });
  var reset = $("#reset-settings");
  if (reset) reset.addEventListener("click", function () {
    ["--color-primary", "--color-secondary", "--color-accent"].forEach(function (v) { root.style.removeProperty(v); });
    store.del("color"); store.del("font"); store.del("theme");
    root.classList.add("dark"); syncTheme(); applyFont("tajawal");
    $$("#theme-colors-grid button").forEach(function (b) { b.style.outline = "none"; });
  });
  var sc = store.get("color"); if (sc !== null && PALETTE[+sc]) applyColors(+sc);
  applyFont(store.get("font") || "tajawal");

  /* 6. Scroll to top */
  var up = $("#scroll-to-top");
  if (up) {
    var upd = function () {
      var show = window.scrollY > 400;
      up.classList.toggle("opacity-0", !show); up.classList.toggle("invisible", !show);
      up.classList.toggle("opacity-100", show); up.classList.toggle("visible", show);
    };
    window.addEventListener("scroll", upd, { passive: true }); upd();
    up.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* Custom selects + contact form */
  var selects = $$(".custom-select-wrapper");
  function closeAll(except) {
    selects.forEach(function (w) {
      if (w === except) return;
      $(".custom-options", w).classList.add("hidden");
      $("[role=combobox]", w).setAttribute("aria-expanded", "false");
    });
  }
  selects.forEach(function (w) {
    var trig = $("[role=combobox]", w), list = $(".custom-options", w), label = $(".selected-text", w);
    function toggleList() {
      var open = list.classList.contains("hidden");
      closeAll(w); list.classList.toggle("hidden", !open); trig.setAttribute("aria-expanded", open);
    }
    trig.addEventListener("click", toggleList);
    trig.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleList(); } });
    $$(".custom-option", w).forEach(function (o) {
      o.addEventListener("click", function () {
        label.textContent = o.getAttribute("data-value");
        label.classList.remove("text-slate-500", "dark:text-slate-400");
        trig.dataset.value = o.getAttribute("data-value");
        list.classList.add("hidden"); trig.setAttribute("aria-expanded", "false");
      });
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".custom-select-wrapper")) closeAll(); });

  var form = $("form[aria-label]");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var g = function (id) { var el = document.getElementById(id); return el ? el.value : ""; };
    var sel = $$("[role=combobox]", form).map(function (c) { return c.getAttribute("aria-labelledby") + ": " + (c.dataset.value || "-"); });
    var body = "الاسم: " + g("full-name") + "\nالإيميل: " + g("email") + "\nالهاتف: " + g("phone") + "\n" + sel.join("\n") + "\n\n" + g("project-details");
    var a = document.querySelector('a[href^="mailto:"]');
    var to = a ? a.getAttribute("href").replace("mailto:", "") : "";
    window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent("رسالة من الموقع") + "&body=" + encodeURIComponent(body);
  });
})();
