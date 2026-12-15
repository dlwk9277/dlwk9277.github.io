/* WhatsApp button: the one version. Paste, do not rewrite. See README.md.
   Every <a data-wa> gets the right chat link, in the page's current language.

   Setup (once, before this file):  window.WA_CONFIG = { phone: "6591234567", messages: { en: "Hi ...", zh: "你好 ..." } };
   Language switch: call  Wa.refresh("zh")  (or set <html lang>).
   Link format is api.whatsapp.com/send, not wa.me: wa.me turns emoji and some symbols into "?" when it redirects. */
(function () {
  var C = window.WA_CONFIG || {};
  function digits(s) { return String(s || "").replace(/\D+/g, ""); }
  function lang() {
    var l = (document.documentElement.getAttribute("data-lang") || document.documentElement.lang || "en").toLowerCase();
    return l.indexOf("zh") === 0 ? "zh" : "en";
  }
  function url(l) {
    var m = (C.messages && (C.messages[l] || C.messages.en)) || "";
    return "https://api.whatsapp.com/send?phone=" + digits(C.phone) + (m ? "&text=" + encodeURIComponent(m) : "");
  }
  function refresh(l) {
    var u = url(l || lang());
    var links = document.querySelectorAll("a[data-wa]");
    for (var i = 0; i < links.length; i++) {
      links[i].href = u;
      links[i].target = "_blank";
      links[i].rel = "noopener";
    }
    return u;
  }
  /* optional: hide the floating button while a bigger WhatsApp button is on screen (phones only) */
  function hideWhileVisible(selector) {
    var f = document.querySelector(".wa-float"), els = document.querySelectorAll(selector);
    if (!f || !els.length || !("IntersectionObserver" in window)) return;
    var mq = window.matchMedia("(max-width: 859px)"), on = new Set();
    function apply() { f.classList.toggle("wa-hide", mq.matches && on.size > 0); }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.intersectionRatio > 0.7) on.add(e.target); else on.delete(e.target); });
      apply();
    }, { threshold: [0, 0.7, 1] });
    els.forEach(function (e) { io.observe(e); });
    if (mq.addEventListener) mq.addEventListener("change", apply);
  }
  window.Wa = { url: url, refresh: refresh, hideWhileVisible: hideWhileVisible };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { refresh(); });
  else refresh();
})();
