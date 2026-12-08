/* Setup guide (/connect-domain/): one step at a time, each with a real screenshot.
   The words and pictures are in the page itself (made by ~/sites/video/connect-guide/gen-page.js).
   Runs after i18n.js and site.js. Without JavaScript every step is listed, one under another. */
(function () {
  "use strict";
  var doc = document, list = doc.getElementById("g-steps");
  if (!list) return;
  var zh = window.SITE_LANG === "zh";
  var say = function (en, cn) { return zh ? cn : en; };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var $ = function (id) { return doc.getElementById(id); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private window */ } }
  };

  /* ---------- Chinese: pictures and video (the words are swapped by i18n.js) ---------- */
  if (zh) {
    $$("img[data-zh-src]", list).forEach(function (n) { n.src = n.getAttribute("data-zh-src"); });
    $$("[data-zh-href]", list).forEach(function (n) { n.href = n.getAttribute("data-zh-href"); });
    $$("[data-zh-label]").forEach(function (n) { n.label = n.getAttribute("data-zh-label"); });
    $$(".g-video video").forEach(function (video) {
      video.poster = video.getAttribute("data-zh-poster");
      video.src = video.getAttribute("data-zh-src");   // setting src (not load()) swaps language without downloading the film
      video.setAttribute("aria-label", video.getAttribute("data-zh-aria"));
    });
  }
  $$("[data-time]").forEach(function (b) {
    var video = b.closest(".g-video").querySelector("video");
    b.addEventListener("click", function () {
      var at = Number(b.getAttribute(zh ? "data-time-zh" : "data-time"));
      var go = function () { video.currentTime = at; video.play(); };
      if (video.readyState) go(); else { video.addEventListener("loadedmetadata", go, { once: true }); video.load(); }
      video.scrollIntoView({ block: "nearest" });
    });
  });

  /* ---------- Which guide? "Set up yourself" or "Receive your website" ---------- */
  function choose() {
    var h = location.hash, which = h === "#receive" ? "receive" : /^#(yourself|steps|google|step-\d+)$/.test(h) ? "self" : "ask";
    doc.documentElement.setAttribute("data-guide", which);
    $$("[data-choose]").forEach(function (a) {
      if (a.getAttribute("data-choose") === which) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  function reveal() {   // the target was hidden when the browser tried to jump to it
    var to = /^#(yourself|steps|google|receive)$/.test(location.hash) && $(location.hash.slice(1));
    if (to) to.scrollIntoView({ block: "start" });
  }
  choose();
  window.addEventListener("hashchange", function () { choose(); reveal(); });
  $$("[data-choose]").forEach(function (a) {
    a.addEventListener("click", function () { if (location.hash === a.hash) reveal(); });
  });

  /* ---------- The visitor's username and domain ---------- */
  function cleanUser(s) { return String(s || "").trim().toLowerCase().replace(/^@/, "").replace(/\.github\.io.*$/, "").replace(/[^a-z0-9-]/g, "").slice(0, 39); }
  function cleanDomain(s) {
    s = String(s || "").trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/^www\./, "").split(/[\/?#\s]/)[0];
    return /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(s) ? s : "";
  }
  var clean = { user: cleanUser, domain: cleanDomain };
  var empty = { user: "yourname", domain: "yourbusiness.com" };
  var mine = { user: cleanUser(store.get("guide-user")), domain: cleanDomain(store.get("guide-domain")) };
  function value(k) { return mine[k] || empty[k]; }
  function fill() {
    $$("[data-var]").forEach(function (n) { n.textContent = value(n.getAttribute("data-var")); });
    $$("[data-tpl]").forEach(function (n) {
      n.textContent = n.getAttribute("data-tpl").replace(/\{(user|domain)\}/g, function (m, k) { return value(k); });
      var ready = !!mine[n.getAttribute("data-needs")], b = n.parentNode.querySelector(".g-copy");
      b.disabled = !ready;
      b.title = ready ? "" : say("Type yours in the box first", "请先在输入栏填写");
    });
  }
  $$("[data-field]").forEach(function (input) {
    var k = input.getAttribute("data-field");
    input.value = mine[k];
    input.addEventListener("input", function () {
      mine[k] = clean[k](input.value);
      store.set("guide-" + k, mine[k]);
      $$('[data-field="' + k + '"]').forEach(function (other) { if (other !== input) other.value = mine[k]; });
      fill();
    });
  });

  /* ---------- Copy buttons ---------- */
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var a = doc.createElement("textarea");
      a.value = text; a.style.position = "fixed"; a.style.opacity = "0";
      doc.body.appendChild(a); a.select();
      var done = doc.execCommand("copy");
      a.remove(); done ? ok() : no();
    });
  }
  $$(".g-copy").forEach(function (b) {
    var label = b.querySelector("span"), code = b.parentNode.querySelector("code"), back;
    b.setAttribute("aria-label", say("Copy ", "复制 ") + b.parentNode.querySelector(".g-chip-l").textContent);
    b.addEventListener("click", function () {
      var tell = function (s) { label.textContent = s; b.removeAttribute("aria-label"); clearTimeout(back); back = setTimeout(function () { label.textContent = say("Copy", "复制"); }, 1800); };
      copy(code.textContent).then(function () { tell(say("Copied", "已复制")); }, function () { tell(say("Select it by hand", "请手动选取")); });
    });
  });

  /* ---------- Pictures: close-up of the button, or the whole screen ---------- */
  var small = window.innerWidth < 900;
  var shots = $$(".g-shot", list);
  function zoom(fig, on) {
    var b = fig.querySelector(".g-zoom");
    fig.classList.toggle("is-zoom", on);
    b.textContent = on ? say("Show whole screen", "看整个画面") : say("Zoom in", "放大按钮处");
  }
  shots.forEach(function (fig) {
    fig.getAttribute("data-focus").split(",").forEach(function (v, k) { fig.style.setProperty("--" + "xywh".charAt(k), v); });
    fig.querySelector(".g-zoom").hidden = false;
    zoom(fig, small);
    var toggle = function () { zoom(fig, !fig.classList.contains("is-zoom")); };
    fig.querySelector(".g-zoom").addEventListener("click", toggle);
    fig.querySelector(".g-view").addEventListener("click", toggle);
  });

  /* ---------- One step at a time ---------- */
  var steps = $$(".g-step", list), n = steps.length, at = 0, all = store.get("guide-all") === "1";
  var bar = $("g-bar"), jump = $("g-jump"), done = $("g-done"), allButton = $("g-all");
  var heads = $$(".g-parthead", list).map(function (h) { return h.textContent; });
  function preload(i) {
    var img = steps[i] && steps[i].querySelector("img");
    if (img) img.loading = "eager";
  }
  function show(i, move) {
    at = Math.max(0, Math.min(n - 1, i));
    steps.forEach(function (s, k) { s.classList.toggle("is-current", k === at); });
    $("g-now").textContent = at + 1;
    $("g-partname").textContent = heads[Number(steps[at].getAttribute("data-part"))];
    jump.value = String(at + 1);
    $("g-progress").style.transform = "scaleX(" + ((at + 1) / n) + ")";
    done.hidden = true;
    store.set("guide-step", String(at + 1));
    if (!all) { preload(at); preload(at + 1); }
    if (move) {
      (all ? steps[at] : bar).scrollIntoView({ block: "start" });
      steps[at].querySelector(".g-title").focus({ preventScroll: true });
    }
  }
  function mode() {
    list.classList.toggle("one", !all);
    bar.classList.toggle("all", all);
    done.hidden = true;
    allButton.setAttribute("aria-pressed", String(all));
    allButton.textContent = all ? say("One step at a time", "一次看一步") : say("Show all steps", "显示全部步骤");
    $$(".g-nav", list).forEach(function (v) { v.hidden = all; });
  }
  steps.forEach(function (s, i) {
    var prev = s.querySelector(".g-prev");
    prev.disabled = i === 0;
    prev.addEventListener("click", function () { show(i - 1, true); });
    s.querySelector(".g-fwd").addEventListener("click", function () {
      if (i < n - 1) return show(i + 1, true);
      done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: "center" });
    });
  });

  fill();
  list.classList.add("ready");
  bar.hidden = false;
  mode();
  var linked = /^#step-(\d+)$/.exec(location.hash);
  show((linked ? Number(linked[1]) : Number(store.get("guide-step")) || 1) - 1, !!linked);
  reveal();

  jump.addEventListener("change", function () { show(Number(jump.value) - 1, true); });
  allButton.addEventListener("click", function () { all = !all; store.set("guide-all", all ? "1" : "0"); mode(); show(at, all); });
  var begin = doc.querySelector("[data-start-guide]");
  if (begin) begin.addEventListener("click", function (e) { e.preventDefault(); history.replaceState(null, "", "#yourself"); choose(); show(0, true); });
  window.addEventListener("hashchange", function () { var m = /^#step-(\d+)$/.exec(location.hash); if (m) show(Number(m[1]) - 1, true); });
})();
