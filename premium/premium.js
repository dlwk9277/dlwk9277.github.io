/* Premium page: language switch, WhatsApp links, the film loop, the floating button.
   If this file fails to load, the page still reads in English and the buttons still work. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var cfg = window.PREMIUM_CONFIG || { whatsappNumber: "6592778104", whatsappMessages: { en: "", zh: "" } };
  var zhTitle = "高端网站：定制视频与 3D | Jie Builds";
  var zhDesc = "为您的公司定制开场视频和可互动的 3D 场景。适合新加坡的建筑、电梯及其他高价值行业公司。S$3,000 起。";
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

  /* ---------- the film: still picture when motion is off or data saver is on; paused when off screen ---------- */
  var film = doc.getElementById("film");
  if (film) {
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var lean = navigator.connection && navigator.connection.saveData;
    if (calm || lean) {
      film.removeAttribute("autoplay"); film.pause();
    } else {
      film.muted = true;
      var go = film.play && film.play(); if (go && go.catch) go.catch(function () {});
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            if (en.isIntersecting) { var p = film.play(); if (p && p.catch) p.catch(function () {}); }
            else film.pause();
          });
        }, { threshold: 0.05 }).observe(film);
      }
    }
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
