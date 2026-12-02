/* Premium page: language switch, WhatsApp links, the film loop, the floating button.
   If this file fails to load, the page still reads in English and the buttons still work. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var cfg = window.PREMIUM_CONFIG || { whatsappNumber: "6592778104", whatsappMessages: { en: "", zh: "" } };
  var zhTitle = "高端网站：定制视频与 3D | Jie Builds";
  var zhDesc = "为您的公司定制开场视频和可互动的 3D 场景。适合新加坡的建筑、电梯及其他高价值行业公司。S$2,000 起。";
  var enTitle = doc.title;
  var descTag = doc.querySelector('meta[name="description"]');
  var enDesc = descTag ? descTag.getAttribute("content") : "";
  var lang = "en";

  /* ---------- language ---------- */
  function saved() { try { return localStorage.getItem("lang"); } catch (e) { return null; } }
  function remember(v) { try { localStorage.setItem("lang", v); } catch (e) {} }

  var nodes = [].slice.call(doc.querySelectorAll("[data-zh]"));
  nodes.forEach(function (n) { n.setAttribute("data-en", n.textContent); });
  var labelled = [].slice.call(doc.querySelectorAll("[data-zh-label]"));
  labelled.forEach(function (n) { n.setAttribute("data-en-label", n.getAttribute("aria-label")); });
  var alts = [].slice.call(doc.querySelectorAll("[data-zh-alt]"));
  alts.forEach(function (n) { n.setAttribute("data-en-alt", n.getAttribute("alt")); });

  function setWa() {
    var msg = (cfg.whatsappMessages || {})[lang] || "";
    var href = "https://wa.me/" + cfg.whatsappNumber + (msg ? "?text=" + encodeURIComponent(msg) : "");
    [].forEach.call(doc.querySelectorAll("[data-wa]"), function (a) { a.setAttribute("href", href); });
  }

  function apply(to) {
    lang = to === "zh" ? "zh" : "en";
    root.lang = lang === "zh" ? "zh-SG" : "en-SG";
    nodes.forEach(function (n) { n.textContent = n.getAttribute(lang === "zh" ? "data-zh" : "data-en"); });
    labelled.forEach(function (n) { n.setAttribute("aria-label", n.getAttribute(lang === "zh" ? "data-zh-label" : "data-en-label")); });
    alts.forEach(function (n) { n.setAttribute("alt", n.getAttribute(lang === "zh" ? "data-zh-alt" : "data-en-alt")); });
    doc.title = lang === "zh" ? zhTitle : enTitle;
    if (descTag) descTag.setAttribute("content", lang === "zh" ? zhDesc : enDesc);
    [].forEach.call(doc.querySelectorAll("[data-lang]"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    setWa();
  }

  var q = /[?&]lang=(zh|en)\b/.exec(location.search);
  var start = q ? q[1] : saved() === "zh" ? "zh" : "en";
  if (q) remember(start);
  apply(start);
  doc.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-lang]");
    if (!b) return;
    apply(b.getAttribute("data-lang"));
    remember(lang);
  });

  /* ---------- the film: loops the whole time. Still picture only when "reduce motion" or data saver is on.
     If the phone refuses to play video (iPhone Low Power Mode), the same loop is drawn from frames. ---------- */
  var film = doc.getElementById("film"), wrap = doc.getElementById("film-wrap");
  var FPS = 15, SIZE = 480, canvasOn = false;

  function decode(blob) {
    if (window.createImageBitmap) return createImageBitmap(blob);
    return new Promise(function (yes, no) {
      var img = new Image(), url = URL.createObjectURL(blob);
      img.onload = function () { URL.revokeObjectURL(url); yes(img); };
      img.onerror = no; img.src = url;
    });
  }

  function frameFilm() {
    if (canvasOn) return; canvasOn = true;
    fetch("/premium/video/loop-frames.bin")
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (buf) {
        var head = new DataView(buf), n = head.getUint32(0, true), at = 4 + 4 * n, list = [], i, size;
        for (i = 0; i < n; i++) { size = head.getUint32(4 + 4 * i, true); list.push(new Blob([new Uint8Array(buf, at, size)], { type: "image/webp" })); at += size; }
        var canvas = doc.createElement("canvas"); canvas.width = SIZE; canvas.height = SIZE;
        var g = canvas.getContext("2d"), got = {}, asked = {}, shown = -1, t0 = performance.now(), AHEAD = 8;
        function need(k) {
          k = k % n;
          if (asked[k]) return;
          asked[k] = decode(list[k]).then(function (b) { got[k] = b; });
        }
        function tick(now) {
          var idx = Math.floor(((now - t0) / 1000) * FPS) % n, k;
          for (k = 0; k < AHEAD; k++) need(idx + k);
          if (got[idx] && idx !== shown) {
            g.drawImage(got[idx], 0, 0, SIZE, SIZE); shown = idx;
            for (k in got) { var d = (idx - +k + n) % n; if (d > 3 && d < n - AHEAD - 1) { if (got[k].close) got[k].close(); delete got[k]; delete asked[k]; } }
          }
          requestAnimationFrame(tick);
        }
        need(0);
        asked[0].then(function () { wrap.replaceChild(canvas, film); requestAnimationFrame(tick); });
      })
      .catch(function () { canvasOn = false; });
  }

  if (film) {
    /* The film plays for everyone, also with "Reduce motion" or data saver on (Jie's rule: it always loops).
       It is a slow, dark, gentle loop; the text animation on the first screen still respects "Reduce motion". */
    var going = false;
    film.muted = true; film.loop = true;
    film.addEventListener("playing", function () { going = true; });
    var tryPlay = function () { var p = film.play(); if (p && p.catch) p.catch(function () { if (!going) frameFilm(); }); };
    tryPlay();
    /* if the system pauses it (power saving), start it again; if it never starts, draw the frames */
    film.addEventListener("pause", function () { if (!canvasOn) setTimeout(function () { if (film.paused && !canvasOn) tryPlay(); }, 400); });
    doc.addEventListener("visibilitychange", function () { if (!doc.hidden && !canvasOn && film.paused) tryPlay(); });
    setTimeout(function () { if (!going && !canvasOn) frameFilm(); }, 1800);
  }

  /* ---------- floating WhatsApp button: shows once the first screen's button has scrolled away ---------- */
  var fl = doc.getElementById("float"), cta = doc.getElementById("hero-cta");
  if (fl && cta && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      var hidden = !es[0].isIntersecting && es[0].boundingClientRect.top < 0;
      fl.classList.toggle("on", hidden);
    }, { threshold: 0 }).observe(cta);
  }
})();
