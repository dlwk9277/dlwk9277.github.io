/* Site behaviour. You normally don't need to edit this file:
   change your settings in js/config.js instead. */
(function () {
  "use strict";

  var C = window.SITE_CONFIG || {};
  var doc = document;
  var ZH = window.SITE_LANG === "zh";
  doc.documentElement.classList.add("js");

  /* ---------- Helpers ---------- */
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function icon(id, cls) {
    var svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon" + (cls ? " " + cls : ""));
    svg.setAttribute("aria-hidden", "true");
    var use = doc.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#" + id);
    svg.appendChild(use);
    return svg;
  }
  /* Prices: accepts 1500, "1500", "1,500" or "S$1500" */
  function money(n) {
    var v = Number(String(n).replace(/[^\d.]/g, ""));
    return isFinite(v) && String(n).trim() !== "" ? v.toLocaleString("en-SG") : String(n);
  }
  /* WhatsApp number from config; if it's missing, keep the number already in the HTML links */
  var staticWa = doc.querySelector('a[href^="https://wa.me/"]');
  var FALLBACK_NUM = staticWa ? staticWa.getAttribute("href").replace(/^https:\/\/wa\.me\/(\d+).*$/, "$1") : "";
  var WA_NUM = String(C.whatsappNumber || "").replace(/\D/g, "") || FALLBACK_NUM;
  if (!String(C.whatsappNumber || "").replace(/\D/g, "")) console.warn("config.js: whatsappNumber is empty, using the number in the HTML.");
  function prettyNumber(d) {
    return d.length === 10 && d.indexOf("65") === 0 ? "+65 " + d.slice(2, 6) + " " + d.slice(6) : "+" + d;
  }
  function waLink(message) {
    var num = WA_NUM;
    return "https://wa.me/" + num + (message ? "?text=" + encodeURIComponent(message) : "");
  }

  /* ---------- WhatsApp links (data-wa="hero" etc.) ---------- */
  var msgs = C.whatsappMessages || {};
  doc.querySelectorAll("[data-wa]").forEach(function (a) {
    var key = a.getAttribute("data-wa");
    /* a page can give its own message: data-wa-msg (English) and data-wa-msg-zh (Chinese) */
    var own = (window.SITE_LANG === "zh" && a.getAttribute("data-wa-msg-zh")) || a.getAttribute("data-wa-msg");
    a.href = waLink(own || msgs[key] || msgs.general || "");
  });
  /* Visible phone number text */
  doc.querySelectorAll("[data-wa-number]").forEach(function (n) { n.textContent = prettyNumber(WA_NUM); });

  /* ---------- Sale calendar (config: saleEvents) ----------
     Picks today's sale in Singapore time. No sale today = full prices. */
  function sgToday() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Singapore", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) {
      var d = new Date(Date.now() + 8 * 3600 * 1000);
      return d.toISOString().slice(0, 10);
    }
  }
  function niceDate(iso) {
    var m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var p = iso.split("-");
    return ZH ? Number(p[1]) + "月" + Number(p[2]) + "日" : Number(p[2]) + " " + m[Number(p[1]) - 1];
  }
  var today = sgToday();
  var SALE = (C.saleEvents || []).filter(function (e) { return e && e.from <= today && today <= e.to; })[0] || null;
  var daysLeft = SALE ? Math.round((Date.parse(SALE.to) - Date.parse(today)) / 864e5) : 0;
  /* Price right now: the sale price during a sale, otherwise the original. */
  function num(v) { return Number(String(v).replace(/[^\d.]/g, "")); }
  function onSale(p) { return !!(SALE && p.oldPrice && p.oldPrice > p.price); }
  function nowPrice(p) { return SALE || !p.oldPrice ? p.price : p.oldPrice; }
  /* Today's price in words, for the intake form's message (js/start.js) */
  window.SITE_QUOTE = function () {
    var p = (C.packages || [])[0];
    if (!p) return "";
    return "S$" + money(nowPrice(p)) + (onSale(p) ? " (" + SALE.name + ", usual S$" + money(p.oldPrice) + ")" : "") + ", seen " + today;
  };

  var calc = C.calculator, pkgs = C.packages || [];
  /* Price shown in the hero, straight from config (packages[0]) */
  if (pkgs.length) doc.querySelectorAll("[data-price]").forEach(function (n) { n.textContent = "S$" + money(nowPrice(pkgs[0])) + (ZH ? " 起" : ""); });

  /* ---------- Floating sale banner (stays at the top while you scroll) ----------
     During a sale: name and price. Between sales: the next sale and its start date. */
  var bar = doc.getElementById("sale-bar");
  var NEXT = SALE ? null : (C.saleEvents || []).filter(function (e) { return e && e.from > today; })
    .sort(function (a, b) { return a.from < b.from ? -1 : 1; })[0] || null;
  if (bar && (SALE || NEXT) && pkgs.length) {
    var first = pkgs[0], was = first.oldPrice;
    var price = ZH ? "S$" + money(first.price) + " 起" + (was ? "（原价 S$" + money(was) + "）" : "")
      : "from S$" + money(first.price) + (was ? " (usual S$" + money(was) + ")" : "");
    var text;
    if (SALE) {
      var ends = ZH ? (daysLeft === 0 ? "今天结束" : daysLeft === 1 ? "明天结束" : daysLeft <= 7 ? "还剩 " + daysLeft + " 天" : "至 " + niceDate(SALE.to))
        : daysLeft === 0 ? "ends today" : daysLeft === 1 ? "ends tomorrow" : daysLeft <= 7 ? daysLeft + " days left" : "until " + niceDate(SALE.to);
      text = SALE.name + (ZH ? "：" : ": ") + price + " · " + ends;
    } else {
      text = ZH ? NEXT.name + " " + niceDate(NEXT.from) + "开始：" + price : NEXT.name + " starts " + niceDate(NEXT.from) + ": " + price;
    }
    bar.querySelector("[data-sale-text]").textContent = text;
    bar.hidden = false;
  }

  /* ---------- Refer a friend (config: referral): second strip under the sale banner ---------- */
  var REF = C.referral && num(C.referral.amount) ? num(C.referral.amount) : 0;
  if (bar && REF) {
    var rb = el("a", "refer-bar");
    rb.href = doc.getElementById("referral") ? "#referral" : "/#referral";
    rb.appendChild(el("span", null, ZH ? "推荐朋友：双方各得 S$" + money(REF) : "Refer a friend: you both get S$" + money(REF)));
    rb.appendChild(el("u", null, ZH ? "条款" : "Terms"));
    bar.parentNode.insertBefore(rb, bar.nextSibling);
  }
  /* A link to #referral opens that question */
  function openReferral() {
    var d = location.hash === "#referral" && doc.getElementById("referral");
    if (!d) return;
    d.open = true;
    setTimeout(function () { d.scrollIntoView(); }, 450);
  }
  window.addEventListener("hashchange", openReferral);
  doc.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('a[href$="#referral"]')) setTimeout(openReferral, 0); });
  openReferral();

  /* ---------- "See your price" (config: packages, calculator) ----------
     One package, one question (what happens after launch), then the price.
     Nothing is picked for the visitor. */
  var pgBox = doc.getElementById("price-guide");
  if (calc && pgBox && pkgs.length) priceGuide(pgBox);

  function priceGuide(box) {
    var pack = pkgs[0], plans = calc.plans || [];
    var ROUND = money(calc.extraRoundPrice || 0);
    var EDIT = money((C.hosting || {}).extraEditPrice || 50);
    var MOTION_ON = doc.documentElement.classList.contains("motion");

    /* A config text in the page's language: L(o, "label") reads o.labelZh in Chinese */
    function L(o, key) { return (ZH && o[key + "Zh"]) || o[key] || ""; }
    function S(v) { return "S$" + money(v); }
    var perMonth = ZH ? "/月" : "/mo";
    var T = ZH ? {
      from: "网站", usual: "原价",
      after: "上线后由谁打理？",
      editNote: "选托管或全面维护，额外修改每次 S$" + EDIT + "。",
      free: "免费",
      saleUntil: function (n, d) { return n + "，至 " + d; },
      monthly: "每月费用", noMonthly: "没有每月费用。",
      send: "获取免费设计预览",
      confirm: "填一份简短表格，大约 5 分钟。开工前，我会在 WhatsApp 上确认最终价格。",
      incl: "包含内容",
      when: "资料齐全后 3 个工作天上线。",
      extra: "需要更多页面、第二个计算器或第二种语言？在 WhatsApp 上报价。",
      refer: "朋友推荐？再减 S$" + money(REF) + "。请在表格里写上朋友的名字。",
      change: "修改答案"
    } : {
      from: "Websites from", usual: "usual",
      after: "After launch, who looks after it?",
      editNote: "Extra edits are S$" + EDIT + " each on Hosting or Full care.",
      free: "Free",
      saleUntil: function (n, d) { return n + ", until " + d; },
      monthly: "Monthly", noMonthly: "No monthly fee.",
      send: "Get my free preview",
      confirm: "A short form, about 5 minutes. I confirm the final price on WhatsApp before any work starts.",
      incl: "What's included",
      when: "Live in 3 working days after I get all the necessary info.",
      extra: "More pages, a second calculator or a second language? Quoted on WhatsApp.",
      refer: "Referred by a friend? Take another S$" + money(REF) + " off. Add their name in the form.",
      change: "Change answer"
    };

    var picked = null, movedAt = -1000;

    /* "Websites from [today's price]", above the question */
    var fromEl = doc.getElementById("price-from");
    if (fromEl) {
      fromEl.textContent = "";
      fromEl.appendChild(doc.createTextNode(T.from + " "));
      fromEl.appendChild(el("b", null, S(nowPrice(pack)) + (ZH ? " 起" : "")));
      if (onSale(pack)) {
        fromEl.appendChild(doc.createTextNode(" "));
        var fw = el("span", "pg-was", T.usual + " ");
        fw.appendChild(el("s", null, S(pack.oldPrice)));
        fromEl.appendChild(fw);
      }
      fromEl.hidden = false;
    }

    function heading(text) { var h = el("h3", "pg-q", text); h.tabIndex = -1; return h; }

    /* The question: each answer is a button that shows the price */
    var ask = el("div", "pg-step"); ask.setAttribute("data-step", "after");
    var askH = heading(T.after);
    var group = el("div", "pg-options"); group.setAttribute("role", "group"); group.setAttribute("aria-labelledby", "pg-after"); askH.id = "pg-after";
    var cards = plans.map(function (pl) {
      var b = el("button", "pg-option"); b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.appendChild(el("b", null, L(pl, "label")));
      b.appendChild(el("span", "pg-line", L(pl, "hint")));
      b.appendChild(el("span", "pg-price", num(pl.monthly) ? S(pl.monthly) + perMonth : T.free));
      b.addEventListener("click", function () { picked = pl; show("result", 1); });
      group.appendChild(b);
      return { pl: pl, b: b };
    });
    ask.appendChild(askH); ask.appendChild(group); ask.appendChild(el("p", "pg-note", T.editNote));

    /* The result */
    var res = el("div", "pg-step"); res.setAttribute("data-step", "result"); res.hidden = true;
    var quote = el("div", "pg-quote");
    var change = el("button", "pg-change", T.change); change.type = "button";
    change.addEventListener("click", function () { show("after", -1); });
    res.appendChild(quote); res.appendChild(change);
    var resH;

    function buildResult() {
      var monthly = num(picked.monthly);
      quote.textContent = "";
      resH = heading(pack.name); resH.setAttribute("aria-describedby", "pg-total"); quote.appendChild(resH);

      var pr = el("p", "pg-total"); pr.id = "pg-total";
      pr.appendChild(el("span", "pg-amount", S(nowPrice(pack))));
      if (onSale(pack)) {
        var sale = el("span", "pg-sale");
        var was = el("span", "pg-was", T.usual + " ");
        was.appendChild(el("s", null, S(pack.oldPrice)));
        sale.appendChild(was);
        sale.appendChild(el("span", null, T.saleUntil(SALE.name, niceDate(SALE.to))));
        pr.appendChild(sale);
      }
      quote.appendChild(pr);

      var mo = el("div", "pg-monthly");
      var line = el("p"); line.appendChild(el("span", null, T.monthly)); line.appendChild(el("b", null, monthly ? S(monthly) + perMonth : T.free));
      mo.appendChild(line);
      mo.appendChild(el("small", null, monthly ? L(picked, "label") + (ZH ? "：" : ": ") + L(picked, "hint") : L(picked, "label") + (ZH ? "：" : ": ") + T.noMonthly));
      quote.appendChild(mo);

      var go = el("a", "btn btn-big btn-ink pg-send", T.send);   /* the form already knows the answer above */
      go.href = "/start/?plan=" + encodeURIComponent(picked.id);
      quote.appendChild(go);
      quote.appendChild(el("p", "pg-fine", T.confirm));

      quote.appendChild(el("h4", null, T.incl));
      var ul = el("ul", "pg-incl");
      (calc.included || []).forEach(function (i) {
        var li = el("li"); li.appendChild(icon("i-check"));
        li.appendChild(el("span", null, L(i, "text").replace("{pages}", calc.maxPages || 6).replace("{rounds}", ROUND)));
        ul.appendChild(li);
      });
      quote.appendChild(ul);
      quote.appendChild(el("p", "pg-when", T.when));
      quote.appendChild(el("p", "pg-fine", T.extra));
      if (REF) quote.appendChild(el("p", "pg-refer", T.refer));
    }

    /* Show one step. dir: 1 forward, -1 back (moves focus and keeps the step in view) */
    function show(id, dir) {
      cards.forEach(function (c) { c.b.setAttribute("aria-pressed", picked === c.pl ? "true" : "false"); });
      if (id === "result") buildResult();
      var step = id === "result" ? res : ask;
      [ask, res].forEach(function (s) { s.hidden = s !== step; s.classList.remove("is-fwd", "is-back"); });
      movedAt = performance.now();
      if (MOTION_ON) { void step.offsetWidth; step.classList.add(dir > 0 ? "is-fwd" : "is-back"); }
      (id === "result" ? resH : askH).focus({ preventScroll: true });
      keepInView(step);
    }
    /* Put the step just under the sticky header, if it isn't all visible */
    function keepInView(step) {
      var head = doc.querySelector(".top"), off = (head ? head.offsetHeight : 0) + 4;
      var r = box.getBoundingClientRect();
      if (r.top >= off && step.getBoundingClientRect().bottom <= window.innerHeight) return;
      window.scrollTo({ top: Math.max(0, window.scrollY + r.top - off), behavior: MOTION_ON ? "smooth" : "auto" });
    }

    /* A double tap must not press whatever appears next (say, the WhatsApp button): ignore taps
       for a moment after each move. Keyboard presses (e.detail 0) are never held back. */
    box.addEventListener("click", function (e) {
      if (e.detail && performance.now() - movedAt < 350) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    box.textContent = "";
    box.appendChild(ask); box.appendChild(res);
  }

  /* ---------- Drag to compare ---------- */
  doc.querySelectorAll("[data-compare]").forEach(function (box) {
    var range = box.querySelector(".cmp-range");
    function setPos(v) {
      v = Math.max(0, Math.min(100, v));
      box.style.setProperty("--pos", v + "%");
      if (range) range.value = String(Math.round(v));
    }
    function fromX(x) { var r = box.getBoundingClientRect(); setPos((x - r.left) / r.width * 100); }
    /* Mouse: drag anywhere. Touch: only once the finger moves sideways,
       so starting a scroll on the phone doesn't jump the line. */
    var dragging = false, startX = 0, isTouch = false;
    box.addEventListener("pointerdown", function (e) {
      dragging = true; startX = e.clientX; isTouch = e.pointerType !== "mouse";
      if (!isTouch) { box.setPointerCapture(e.pointerId); box.dataset.touched = "1"; fromX(e.clientX); }
    });
    box.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      if (isTouch && Math.abs(e.clientX - startX) < 6 && !box.dataset.touched) return;
      box.dataset.touched = "1"; fromX(e.clientX);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { box.addEventListener(t, function () { dragging = false; }); });
    if (range) range.addEventListener("input", function () { box.dataset.touched = "1"; setPos(Number(range.value)); });
    /* One gentle sweep the first time it's on screen, so people see it moves.
       Stops the moment they touch it. */
    if (doc.documentElement.classList.contains("motion") && "IntersectionObserver" in window) {
      var nudged = false;
      var nudgeObs = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting || nudged || box.dataset.touched) return;
        nudged = true; nudgeObs.disconnect();
        var path = [[50, 14, 900], [14, 86, 1300], [86, 50, 800]], seg = 0, t0 = null;
        function ease(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
        function step(t) {
          if (box.dataset.touched) return;
          if (t0 === null) t0 = t;
          var p = path[seg], k = Math.min(1, (t - t0) / p[2]);
          setPos(p[0] + (p[1] - p[0]) * ease(k));
          if (k < 1) requestAnimationFrame(step);
          else if (++seg < path.length) { t0 = null; requestAnimationFrame(step); }
        }
        setTimeout(function () { requestAnimationFrame(step); }, 500);
      }, { threshold: 0.7 });
      nudgeObs.observe(box);
    }
  });

  /* ---------- Portfolio (hidden when empty) ---------- */
  var projects = (C.projects || []).filter(function (p) { return p && p.name; });
  var work = doc.getElementById("work");
  var workList = doc.getElementById("work-list");
  if (work && workList && projects.length) {
    projects.forEach(function (p) {
      var card = el(p.url ? "a" : "div", "work-card");
      if (p.url) { card.href = p.url; card.target = "_blank"; card.rel = "noopener"; }
      if (p.image) {
        var img = el("img");
        img.src = p.image;
        img.alt = (window.SITE_LANG === "zh" ? p.name + " 网站截图" : "Screenshot of the " + p.name + " website");
        img.loading = "lazy";
        img.decoding = "async";
        img.width = 800;
        img.height = 600;
        card.appendChild(img);
      }
      card.appendChild(el("h3", null, p.name));
      var zhLang = window.SITE_LANG === "zh";
      var kind = zhLang && p.typeZh ? p.typeZh : p.type;
      if (kind) card.appendChild(el("p", null, kind));
      if (p.url) card.appendChild(el("span", "btn-link", (zhLang ? p.ctaZh : p.cta) || (zhLang ? "访问网站" : "Visit website")));
      workList.appendChild(card);
    });
    work.hidden = false;
  }

  /* ---------- Instagram (hidden when no handle) ---------- */
  var handle = String(C.instagramHandle || "").replace(/^@/, "").trim();
  doc.querySelectorAll("[data-instagram]").forEach(function (li) {
    if (!handle) return;
    var link = li.querySelector("a");
    link.href = "https://www.instagram.com/" + encodeURIComponent(handle) + "/";
    li.hidden = false;
  });

  /* ---------- Year ---------- */
  doc.querySelectorAll("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ---------- Meta Pixel (only loads with a real ID) ---------- */
  var pixelId = String(C.metaPixelId || "").trim();
  /* never on /start/: its WhatsApp link carries the client's answers */
  var pixelOn = /^\d{6,20}$/.test(pixelId) && doc.body.getAttribute("data-page") !== "start";
  if (pixelOn) {
    /* Standard Meta Pixel base code */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq("init", pixelId);
    window.fbq("track", "PageView");
  }
  /* Cookie notice in the footer only shows while the Pixel is actually on */
  doc.querySelectorAll("[data-pixel-notice]").forEach(function (n) { n.hidden = !pixelOn; });
  /* "Contact" event on every WhatsApp tap (works for buttons added later too) */
  function trackContact(e) {
    if (e.type === "auxclick" && e.button !== 1) return;  /* middle-click only */
    var a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (a && pixelOn && typeof window.fbq === "function") window.fbq("track", "Contact");
  }
  doc.addEventListener("click", trackContact);
  doc.addEventListener("auxclick", trackContact);

  /* ---------- Header background on scroll ---------- */
  var header = doc.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  requestAnimationFrame(onScroll);   /* after first paint: reading scrollY at load forced an early layout */

  /* ---------- Floating WhatsApp: hide over the price and the contact buttons ---------- */
  var float = doc.querySelector(".wa-float");
  if (float && "IntersectionObserver" in window) {
    var visible = new Set();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.isIntersecting ? visible.add(en.target) : visible.delete(en.target); });
      float.classList.toggle("is-hidden", visible.size > 0);
    }, { threshold: 0.4 });
    doc.querySelectorAll(".contact-copy .btn, .site-footer, .pg").forEach(function (n) { io.observe(n); });

    /* Never sit on top of a call-to-action: watch the bottom right corner,
       where the button floats, and hide it while another button is there. */
    var under = new Set(), strip;
    function watchStrip() {
      if (strip) strip.disconnect();
      under.clear();
      var top = Math.max(0, window.innerHeight - 100), left = Math.max(0, window.innerWidth - 90);
      strip = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.isIntersecting ? under.add(en.target) : under.delete(en.target); });
        float.classList.toggle("is-covering", under.size > 0);
      }, { rootMargin: "-" + top + "px 0px 0px -" + left + "px" });
      doc.querySelectorAll(".btn").forEach(function (n) { strip.observe(n); });
    }
    watchStrip();
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(watchStrip, 200); });
  }


  /* =====================================================================
     MOTION
     Runs only when <html> has the "motion" class (set in the <head> of
     index.html; never for visitors who asked for reduced motion).
     Everything here moves with transform/opacity only, and anything that
     loops is paused while it's off screen, so scrolling stays smooth.
     ===================================================================== */
  var html = doc.documentElement;
  var MOTION = html.classList.contains("motion");

  if (MOTION) {
    /* 1. Split headings into words, so each word can slide up from a mask.
          The words stay real text, so screen readers and Google read them normally. */
    doc.querySelectorAll("[data-split]").forEach(function (node) {
      var n = 0;
      (function walk(parent) {
        Array.prototype.slice.call(parent.childNodes).forEach(function (c) {
          if (c.nodeType === 1) { walk(c); return; }
          if (c.nodeType !== 3) return;
          var frag = doc.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(" ")); return; }
            var w = el("span", "w"), wi = el("span", "wi", part);
            wi.style.setProperty("--i", n++);
            w.appendChild(wi);
            frag.appendChild(w);
          });
          parent.replaceChild(frag, c);
        });
      })(node);
      node.classList.add("is-split");
    });

    /* 2. Reveal things as they scroll into view. Items that arrive together
          (a row of cards, a list) come in one after another. */
    function onReveal(entries, obs) {
      var k = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        obs.unobserve(t);
        if (t.hasAttribute("data-reveal")) t.style.setProperty("--d", Math.min(k++ * 0.09, 0.45) + "s");
        t.classList.add("is-in");
        setTimeout(function () { t.classList.add("is-settled"); }, 1500);
      });
    }
    var revealObs = new IntersectionObserver(onReveal, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    /* Things at the very bottom of the page can't scroll any higher, so they
       reveal as soon as any part of them shows. */
    var edgeObs = new IntersectionObserver(onReveal, { threshold: 0 });
    doc.querySelectorAll("[data-reveal], [data-split]").forEach(function (n) {
      (n.classList.contains("footer-giant") ? edgeObs : revealObs).observe(n);
    });

    /* 3. Pause the hero's drifting glows while the hero is off screen. */
    var loopObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle("is-paused", !en.isIntersecting); });
    });
    doc.querySelectorAll(".hero").forEach(function (n) { loopObs.observe(n); });

    /* 4. "More enquiries" highlight: it sweeps in at the start, then follows
          your scroll. Scroll down and the highlight wipes away; scroll back
          up and it returns. Only the highlight's width changes, once a frame. */
    var mark = doc.querySelector("[data-mark]");
    var title = mark && mark.closest(".hero-title");
    if (mark && title) {
      var live = false, queued = false;
      var setMark = function () {
        queued = false;
        var k = Math.max(0, Math.min(1, 1 - window.scrollY / (window.innerHeight * 0.45)));
        mark.style.setProperty("--m", k.toFixed(3));
      };
      window.addEventListener("scroll", function () {
        if (live && !queued) { queued = true; requestAnimationFrame(setMark); }
      }, { passive: true });
      /* wait until the first sweep has finished, then hand over to the scroll */
      setTimeout(function () { mark.classList.add("is-live"); live = true; setMark(); }, 2400);
    }
  }

    /* "Try it yourself": Google has no pre-filled Gemini link, so the button copies the question and opens Gemini.
       The Google AI Mode link carries the question in its address (Chinese visitors get the Chinese question). */
    doc.querySelectorAll("[data-ask]").forEach(function (b) {
      var zh = window.SITE_LANG === "zh" && b.getAttribute("data-ask-zh");
      var q = zh || b.getAttribute("data-ask");
      var link = b.parentNode.querySelector("[data-ask-link]");
      if (link) link.setAttribute("href", "https://www.google.com/search?udm=50&q=" + encodeURIComponent(q));
      b.addEventListener("click", function () {
        var note = doc.querySelector(".geo-note");
        var shown = function () { if (note) note.hidden = false; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(q).then(shown, shown); else shown();
        window.open("https://gemini.google.com/app", "_blank", "noopener");
      });
    });

    /* "How it works" becomes one pinned section: the phone sits in the middle and turns once per step.
       The plain list stays in the page (Google, AI readers, screen readers, no JavaScript, reduced motion,
       data saver and weak phones all just get the list). The 3D file loads only when the section is near. */
    (function () {
      var sec = doc.getElementById("how");
      var items = sec ? [].slice.call(sec.querySelectorAll(".how-steps li")) : [];
      if (items.length < 2) return;
      var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      var con = navigator.connection || {};
      var lite = con.saveData || /(^|-)2g$/.test(con.effectiveType || "");
      var weak = navigator.deviceMemory && navigator.deviceMemory <= 2;
      var glOk = false;
      try { var cv = doc.createElement("canvas"); glOk = !!(cv.getContext("webgl2") || cv.getContext("webgl")); } catch (e) {}
      var cfg = (window.SITE_CONFIG && window.SITE_CONFIG.story3d) || { phone: true, desktop: true };
      var small = window.innerWidth < 820;
      if ((small && cfg.phone === false) || (!small && cfg.desktop === false)) return;
      if (calm || lite || weak || !glOk || window.innerHeight < 520 || !("IntersectionObserver" in window)) return;

      var started = false;
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting && !started) { started = true; io.disconnect(); load(); }
      }, { rootMargin: "900px 0px" });
      io.observe(sec);

      function load() {
        var sc = doc.createElement("script");
        sc.src = "js/story3d.js?v=20261215e"; sc.async = true; sc.onload = build;
        doc.head.appendChild(sc);
      }
      function mk(tag, cls) { var n = doc.createElement(tag); if (cls) n.className = cls; return n; }
      function build() {
        if (!window.JBStory) return;
        var r = sec.getBoundingClientRect();
        if (r.top < 0) return;                       /* never reshape the page above a reader */
        var texts = items.map(function (li) { return { t: li.querySelector("b").textContent, d: li.querySelector("span").textContent }; });
        var stage = mk("div", "story-stage");
        var canvas = mk("div", "story-canvas"); canvas.setAttribute("aria-hidden", "true");
        canvas.appendChild(mk("div", "story-circle"));
        var gl = mk("div", "story-gl"); canvas.appendChild(gl); stage.appendChild(canvas);
        var copy = mk("div", "story-copy"); copy.setAttribute("aria-hidden", "true"); stage.appendChild(copy);
        var dots = mk("ol", "story-dots"), btns = [];
        function goStep(i) {
          var top = sec.getBoundingClientRect().top + window.scrollY, pin = sec.offsetHeight - window.innerHeight;
          window.scrollTo({ top: top + ((i + 0.5) / texts.length) * pin, behavior: "smooth" });
        }
        texts.forEach(function (x, i) {
          var li = mk("li"), b = mk("button"); b.type = "button"; b.setAttribute("aria-label", x.t);
          b.addEventListener("click", function () { goStep(i); });
          li.appendChild(b); dots.appendChild(li); btns.push(b);
        });
        stage.appendChild(dots);
        var cur = -1;
        function setStep(i) {
          if (i === cur) return; cur = i;
          copy.innerHTML = ""; var h = mk("h3"), p = mk("p"); h.textContent = texts[i].t; p.textContent = texts[i].d;
          copy.appendChild(h); copy.appendChild(p);
          btns.forEach(function (b, k) { b.className = k === i ? "on" : ""; if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
        }
        setStep(0);
        sec.style.setProperty("--n", texts.length);
        sec.appendChild(stage); sec.classList.add("is-story");
        window.JBStory.mount(gl, {
          section: sec, lang: window.SITE_LANG === "zh" ? "zh" : "en", imgSrc: "assets/work/onestop-cooling.webp",
          onStep: setStep, onReady: function () { stage.classList.add("is-ready"); }
        });
      }
    })();

  window.__siteReady = true;
})();
