/* Shows prices in the visitor's own currency.
   Every price in the page is written in Singapore dollars ("S$250"); this file
   rewrites them. You change the numbers in js/config.js (currency settings), not here.

   Which currency:
   1. the visitor's own choice (the "Prices in" menu), remembered on their device
   2. otherwise their country: Cloudflare's /cdn-cgi/trace (an IP lookup done by
      our own host, no third party), with the device time zone as an instant first guess
   3. otherwise S$ (Singapore dollars)                                        */
(function () {
  "use strict";
  var C = (window.SITE_CONFIG || {}).currency;
  if (!C || !C.list) return;
  var doc = document;
  var KEY = "jb-currency";

  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  var BY_CODE = {}, BY_COUNTRY = {};
  C.list.forEach(function (c) {
    BY_CODE[c.code] = c;
    (c.countries || []).forEach(function (cc) { BY_COUNTRY[cc] = c.code; });
  });
  var SGD = BY_CODE.SGD || { code: "SGD", symbol: "S$", rate: 1, step: 1 };
  var BASE = C.basePrice || 250;

  /* Instant first guess from the device time zone (no network) */
  function guessFromZone() {
    try {
      var z = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      var hit = (C.zones || {})[z];
      if (hit) return BY_COUNTRY[hit] || "";
      var area = z.split("/")[0];
      return (C.regions || {})[area] || "";
    } catch (e) { return ""; }
  }

  var chosen = read(KEY);                       /* the visitor's own pick */
  var traced = read(KEY + "-trace");            /* country found on an earlier visit */
  var code = (chosen && BY_CODE[chosen] && chosen) || (traced && BY_CODE[traced] && traced) || guessFromZone() || C.fallback || "SGD";
  if (!BY_CODE[code]) code = "SGD";
  var cur = BY_CODE[code] || SGD;

  function group(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* S$ amount -> text in the visitor's currency */
  function convert(sgd) {
    if (cur.code === "SGD") return "S$" + group(sgd);
    var v;
    if (sgd === BASE && cur.price) v = cur.price;                      /* the headline price is set by hand */
    else {
      var step = cur.step || 1;
      v = Math.max(step, Math.round(sgd * cur.rate / step) * step);
    }
    return cur.symbol + group(v);
  }

  /* Rewrite every "S$123" in the visible text (and in text added later) */
  var RX = /(?<![A-Za-z])S\$\s?(\d[\d,]*)/g;
  function fix(text) {
    return text.replace(RX, function (m, n) { return convert(Number(n.replace(/,/g, ""))); });
  }
  var busy = false;
  function walk(root) {
    if (cur.code === "SGD" || busy) return;
    busy = true;
    try {
      var w = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          var p = n.parentNode && n.parentNode.nodeName;
          if (p === "SCRIPT" || p === "STYLE" || p === "NOSCRIPT") return NodeFilter.FILTER_REJECT;
          return /(?<![A-Za-z])S\$\d/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      });
      var list = [], n;
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (t) { var v = fix(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v; });
    } finally { busy = false; }
  }

  window.JB_MONEY = { code: cur.code, convert: convert, fix: fix, base: BASE };

  function noteText() {
    var zh = window.SITE_LANG === "zh";
    if (cur.code === "SGD") return zh ? "标准价 S$" + BASE + "，一口价。" : "One standard price: S$" + BASE + ". Nothing more, nothing less.";
    return zh
      ? "标准价 SGD " + BASE + "，已按您的货币换算为 " + convert(BASE) + "。付款前我会在 WhatsApp 确认最终金额。"
      : "One standard price: SGD " + BASE + ", shown here in your currency (" + convert(BASE) + "). I confirm the exact amount on WhatsApp before you pay.";
  }

  function build() {
    var host = doc.getElementById("currency-pick");
    if (host) {
      var zh = window.SITE_LANG === "zh";
      var label = doc.createElement("label");
      label.setAttribute("for", "currency-select");
      label.textContent = zh ? "显示货币" : "Prices in";
      var sel = doc.createElement("select");
      sel.id = "currency-select";
      C.list.forEach(function (c) {
        var o = doc.createElement("option");
        o.value = c.code; o.textContent = c.code + " (" + c.symbol.replace(/\s/g, "") + ")";
        if (c.code === cur.code) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener("change", function () { store(KEY, sel.value); location.reload(); });
      var note = doc.createElement("p");
      note.className = "cur-note";
      note.textContent = noteText();
      host.textContent = "";
      host.appendChild(label); host.appendChild(sel); host.appendChild(note);
      host.hidden = false;
    }
    walk(doc.body);
    if (cur.code !== "SGD" && window.MutationObserver) {
      new MutationObserver(function (muts) {
        if (busy) return;
        muts.forEach(function (m) {
          if (m.type === "characterData") { var v = fix(m.target.nodeValue); if (v !== m.target.nodeValue) m.target.nodeValue = v; }
          else m.addedNodes.forEach(function (a) { if (a.nodeType === 1 || a.nodeType === 3) walk(a.nodeType === 3 ? a.parentNode : a); });
        });
      }).observe(doc.body, { childList: true, subtree: true, characterData: true });
    }
  }

  /* Ask our own host which country the visitor is in (Cloudflare adds loc=XX).
     Used from the NEXT page view, so the page never jumps while someone reads. */
  function lookup() {
    if (chosen || !window.fetch) return;
    fetch("/cdn-cgi/trace", { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
      var m = /(?:^|\n)loc=([A-Z]{2})/.exec(t || "");
      if (!m) return;
      var found = BY_COUNTRY[m[1]] || C.fallback || "USD";
      store(KEY + "-trace", found);
      /* the first guess was wrong and nothing has been read yet: switch now, once */
      if (found !== cur.code && !sessionStorageGet("jb-switched")) {
        sessionStoragePut("jb-switched", "1");
        location.reload();
      }
    }).catch(function () {});
  }
  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return "1"; } }
  function sessionStoragePut(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", build); else build();
  lookup();
})();
