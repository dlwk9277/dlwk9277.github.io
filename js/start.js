/* The intake form at /start/: one question per screen, then "Check your answers",
   then a WhatsApp message. Nothing is sent to a server; answers are saved in the
   visitor's own browser so a refresh doesn't lose them.
   To change a question, edit QUESTIONS below (English and Chinese side by side).
   Hosting plans and prices come from js/config.js. */
(function () {
  "use strict";

  var C = window.SITE_CONFIG || {};
  var doc = document;
  var ZH = window.SITE_LANG === "zh";
  var box = doc.getElementById("intake");
  if (!box) return;

  var NUMBER = String(C.whatsappNumber || "").replace(/\D/g, "") || "6592778104";
  var KEY = "jie-intake-v1";
  var TITLE = "NEW SITE INTAKE";

  /* ---------- The questions, in order ----------
     msg is the label used in the WhatsApp message (always English, so every
     intake reads the same for Jie). max is the character limit. */
  var PLANS = ((C.calculator || {}).plans || []).map(function (p) {
    var monthly = Number(p.monthly) || 0;
    return {
      id: p.id,
      en: p.label, zh: p.labelZh || p.label,
      hintEn: p.hint, hintZh: p.hintZh || p.hint,
      priceEn: monthly ? "S$" + monthly + "/mo" : "Free", priceZh: monthly ? "S$" + monthly + "/月" : "免费",
      msg: p.label + (monthly ? " (S$" + monthly + "/month)" : " (free)")
    };
  });
  PLANS.push({ id: "unsure", en: "Not sure yet", zh: "还不确定", hintEn: "We'll talk about it.", hintZh: "我们再商量。", priceEn: "", priceZh: "", msg: "Not sure yet" });

  var QUESTIONS = [
    { id: "name", type: "text", required: true, max: 80, msg: "Name",
      en: "What's your name?", zh: "您怎么称呼？",
      hintEn: "Fill this in so I can build your free design preview. It takes about 5 minutes, and your answers are saved on this device as you go.",
      hintZh: "填好这份表格，我就能为您制作免费设计预览。大约需要 5 分钟，回答会随时保存在这台设备上。",
      errEn: "Please type your name, so I know who I'm talking to.", errZh: "请输入您的姓名，让我知道怎么称呼您。",
      autocomplete: "name", capitalize: "words" },
    { id: "business", type: "text", required: true, max: 120, msg: "Business name",
      en: "What's your business called?", zh: "您的公司或店名是什么？",
      errEn: "Please type your business name.", errZh: "请输入您的公司或店名。",
      autocomplete: "organization", capitalize: "words" },
    { id: "what", type: "area", required: true, max: 600, msg: "What the business does",
      en: "What does your business do?", zh: "您的生意是做什么的？",
      hintEn: "A sentence or two is enough.", hintZh: "一两句话就够了。",
      errEn: "Please tell me what your business does. A few words is fine.", errZh: "请告诉我您的生意是做什么的，几个字也可以。" },
    { id: "services", type: "area", max: 2000, msg: "Services",
      en: "What services do you offer?", zh: "您提供哪些服务？",
      hintEn: "One per line.", hintZh: "每行一项。" },
    { id: "prices", type: "prices", max: 2000, msg: "Prices",
      en: "What do you charge for each service?", zh: "每项服务收费多少？",
      hintEn: "One per line, or tick the box to send a photo instead.", hintZh: "每行一项；也可以勾选下面，改为发照片。",
      photoEn: "I will send a photo of my price list in the WhatsApp chat", photoZh: "我会在 WhatsApp 对话里发价目表照片" },
    { id: "logo", type: "radio", msg: "Logo",
      en: "Do you have a logo?", zh: "您有 logo 吗？",
      options: [
        { id: "yes", en: "Yes", zh: "有", msg: "Yes" },
        { id: "no", en: "No", zh: "没有", msg: "No" }
      ],
      promise: { key: "sendLogo", when: function () { return answers.logo === "yes"; },
        en: "I will send my logo in the WhatsApp chat", zh: "我会在 WhatsApp 对话里发送 logo",
        yesEn: "I'll send it in the chat", yesZh: "我会在对话里发送", msg: "I'll send it in this chat" } },
    { id: "photos", type: "promise", required: true, msg: "Photos",
      en: "Photos for your website", zh: "网站要用的照片",
      hintEn: "Your work, team and shop. You send them in the WhatsApp chat after this form.", hintZh: "作品、团队和店面的照片。填完表格后在 WhatsApp 对话里发送。",
      promise: { key: "sendPhotos", when: function () { return true; },
        en: "I will send photos of my work (and my team and shop, if I have them) in the WhatsApp chat", zh: "我会在 WhatsApp 对话里发送作品照片（如有，也发团队和店面照片）",
        yesEn: "I'll send them in the chat", yesZh: "我会在对话里发送", msg: "I'll send them in this chat" } },
    { id: "extras", type: "checks", msg: "Wants",
      en: "Do you want any of these?", zh: "您需要以下功能吗？",
      hintEn: "Tick any you want.", hintZh: "可多选。",
      options: [
        { id: "calculator", en: "Quote calculator", zh: "报价计算器", msg: "Quote calculator" },
        { id: "booking", en: "Booking form", zh: "预约表单", msg: "Booking form" },
        { id: "whatsapp", en: "WhatsApp button", zh: "WhatsApp 按钮", msg: "WhatsApp button" },
        { id: "reviews", en: "Google reviews section", zh: "谷歌评价区", msg: "Google reviews section" }
      ] },
    { id: "likes", type: "area", max: 600, msg: "Websites I like",
      en: "Any websites you like?", zh: "有喜欢的网站吗？",
      hintEn: "Paste links or names, one per line.", hintZh: "贴上链接或名称，每行一个。" },
    { id: "other", type: "area", max: 2000, msg: "Anything else",
      en: "Anything else you want on the site?", zh: "网站上还想放什么？" },
    { id: "reach", type: "text", max: 150, msg: "Best way to reach me",
      en: "What's the best way to reach you?", zh: "怎样联系您最方便？",
      hintEn: "WhatsApp, call or email, and a good time.", hintZh: "WhatsApp、电话或电邮，以及方便的时间。",
      autocomplete: "off" },
    { id: "plan", type: "radio", msg: "After launch",
      en: "After launch, who looks after your website?", zh: "上线后由谁打理网站？",
      options: PLANS }
  ];

  var T = ZH ? {
    count: function (n, t) { return "第 " + n + " 题，共 " + t + " 题"; },
    full: "这个框已经写满了。其余内容请直接在 WhatsApp 对话里发送。",
    tick: "请先勾选方框再继续。", remindReview: "别忘了在对话里发送：", remindDone: "最后提醒，请在对话里发送：",
    itemLogo: "您的 logo", itemPhotos: "作品、团队和店面的照片", itemPrices: "价目表照片", price: "您在网站上看到的价格：",
    progress: "进度", next: "下一步", save: "保存并核对", back: "返回", skip: "跳过",
    review: "核对您的回答", reviewHint: "有需要修改的，按“修改”。", edit: "修改", editOf: "修改：", empty: "未填写",
    send: "用 WhatsApp 发送", copy: "复制信息", copied: "已复制。请贴到与杰的 WhatsApp 对话中：",
    copyFail: "无法自动复制。信息已选中，请长按复制。",
    doneTitle: "快完成了。",
    doneText: "请在 WhatsApp 对话中同时发送您的照片（logo、团队、作品、店面）。资料齐全后我才能开始制作。",
    doneNoLogo: "请在 WhatsApp 对话中同时发送您的照片（团队、作品、店面）。资料齐全后我才能开始制作。",
    doneHow: "在 WhatsApp 里按“发送”。如果 WhatsApp 没有打开，请再按一次下面的按钮，或复制信息。",
    open: "打开 WhatsApp", yourMsg: "您的信息", long: "信息较长。如果 WhatsApp 里显示不完整，请复制信息再贴上。",
    toReview: "返回我的回答", reset: "重新填写", resetSure: "再按一次清除所有回答"
  } : {
    count: function (n, t) { return n + " of " + t; },
    full: "This box is full, so some text may be missing. Send the rest in the WhatsApp chat.",
    tick: "Please tick the box to continue.", remindReview: "Don't forget to send these in the chat:", remindDone: "Last reminder, send these in the chat:",
    itemLogo: "Your logo", itemPhotos: "Photos of your work, team and shop", itemPrices: "The photo of your price list", price: "Price you saw on the website: ",
    progress: "Progress", next: "Next", save: "Save and check answers", back: "Back", skip: "Skip",
    review: "Check your answers", reviewHint: "Tap Edit to change anything.", edit: "Edit", editOf: "Edit: ", empty: "Not answered",
    send: "Send on WhatsApp", copy: "Copy message", copied: "Copied. Paste it into your WhatsApp chat with Jie: ",
    copyFail: "Couldn't copy by itself. The message is selected: press and hold to copy it.",
    doneTitle: "Almost done.",
    doneText: "In the WhatsApp chat, also send your photos (logo, team, work, shop). I can't start building until I have everything.",
    doneNoLogo: "In the WhatsApp chat, also send your photos (team, work, shop). I can't start building until I have everything.",
    doneHow: "Press send in WhatsApp. If WhatsApp didn't open, tap the button below again, or copy the message.",
    open: "Open WhatsApp", yourMsg: "Your message", long: "This is a long message. If it looks cut off in WhatsApp, copy it and paste it there.",
    toReview: "Back to my answers", reset: "Start over", resetSure: "Tap again to clear all answers"
  };

  /* A question's or option's text in the page's language: L(q) or L(q, "hint") */
  function L(o, key) { return o[key ? key + (ZH ? "Zh" : "En") : (ZH ? "zh" : "en")] || ""; }
  function question(id) { return QUESTIONS.filter(function (q) { return q.id === id; })[0]; }

  var REF = Number((C.referral || {}).amount) || 0;
  if (REF) QUESTIONS.forEach(function (q) {
    if (q.id === "other") { q.hintEn = "Referred by a friend? Add their name here."; q.hintZh = "朋友推荐？请在这里写上朋友的名字。"; }
  });

  var TOTAL = QUESTIONS.length;   /* the hosting question is the last one */
  var REVIEW = TOTAL, DONE = TOTAL + 1;

  /* ---------- Saved answers (storage can be blocked: the form still works) ---------- */
  function blank() {
    var a = { pricePhoto: false, sendLogo: false, sendPhotos: false, fromPrice: false, quote: "" };
    QUESTIONS.forEach(function (q) { a[q.id] = q.type === "checks" ? [] : ""; });
    return a;
  }
  var answers = blank();
  var savedStep = 0;
  try {
    var saved = JSON.parse(window.localStorage.getItem(KEY) || "null");
    if (saved && saved.a) {
      QUESTIONS.forEach(function (q) {
        var v = saved.a[q.id];
        if (q.type === "checks") { if (Array.isArray(v)) answers[q.id] = v.filter(function (x) { return option(q, x); }); }
        else if (typeof v === "string") answers[q.id] = q.options ? (option(q, v) ? v : "") : v;
      });
      answers.pricePhoto = saved.a.pricePhoto === true;
      answers.fromPrice = saved.a.fromPrice === true;
      answers.sendLogo = saved.a.sendLogo === true;
      answers.sendPhotos = saved.a.sendPhotos === true;
      if (typeof saved.a.quote === "string") answers.quote = saved.a.quote;
      savedStep = Number(saved.step) || 0;
    }
  } catch (e) {}
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify({ a: answers, step: current })); } catch (e) {}
  }
  function option(q, id) { return (q.options || []).filter(function (o) { return o.id === id; })[0]; }
  /* Came from "See your price": hosting is already answered, so it isn't asked again
     (it can still be changed on "Check your answers") */
  /* A "I will send..." box that applies to this answer and isn't ticked yet */
  function unmet(q) { return !!q.promise && q.promise.when() && !answers[q.promise.key]; }
  function incomplete(q) { return unmet(q) || (!!q.required && !answerText(q)); }
  function total() { return answers.fromPrice && answers.plan ? TOTAL - 1 : TOTAL; }

  /* ---------- Helpers ---------- */
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function icon(id) {
    var svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon"); svg.setAttribute("aria-hidden", "true");
    var use = doc.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#" + id);
    svg.appendChild(use);
    return svg;
  }
  function button(cls, text, onClick) {
    var b = el("button", cls, text); b.type = "button";
    if (onClick) b.addEventListener("click", onClick);
    return b;
  }

  /* Typed text, tidied: one kind of line break, no stray spaces, no half emoji
     (half an emoji would stop the WhatsApp link from being built) */
  function clean(v) {
    return String(v || "")
      .replace(/\r\n?|\u2028|\u2029/g, "\n")
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, function (m) { return m.length === 2 ? m : ""; })
      .replace(/[ \t]+$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  /* Lists (services, prices, links): one item per line, no blank lines */
  function lines(v) { return clean(v).replace(/\n{2,}/g, "\n"); }

  /* One answer as text. forMessage: English labels for the WhatsApp message */
  function answerText(q, forMessage) {
    var name = function (o) { return forMessage ? o.msg : L(o); };
    var v = answers[q.id];
    var pr = q.promise, sent = pr && pr.when() && answers[pr.key];
    var yes = sent ? (forMessage ? pr.msg : L(pr, "yes")) : "";
    if (q.type === "promise") return yes;
    if (q.type === "radio") {
      var o = option(q, v);
      if (!o) return "";
      return name(o) + (yes ? (ZH && !forMessage ? "（" + yes + "）" : " (" + yes + ")") : "");
    }
    if (q.type === "checks") return q.options.filter(function (o) { return v.indexOf(o.id) > -1; }).map(name).join(", ");
    if (q.type === "prices") {
      var parts = [lines(v)];
      if (answers.pricePhoto) parts.push(forMessage ? "(I'll send a photo of my price list)" : L(q, "photo"));
      return parts.filter(Boolean).join("\n");
    }
    return q.id === "services" || q.id === "likes" ? lines(v) : clean(v);
  }

  /* The WhatsApp message: title, then one labelled line (or block) per answer.
     Empty answers are left out. */
  function buildMessage() {
    var out = [TITLE, ""];
    QUESTIONS.forEach(function (q) {
      var text = answerText(q, true);
      if (!text) return;
      if (text.indexOf("\n") > -1 || q.id === "services" || q.id === "prices") out.push("", q.msg + ":", text, "");
      else out.push(q.msg + ": " + text);
    });
    if (answers.quote) out.push("Price on website: " + answers.quote);
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  /* wa.me turns emoji into "\uFFFD" when it forwards the message (checked Nov 2026), so a
     message with emoji goes straight to the address wa.me forwards to. */
  var EMOJI;
  try { EMOJI = new RegExp("\\p{Extended_Pictographic}|[\\u{1F000}-\\u{1FAFF}]|\\u20E3", "u"); }
  catch (e) { EMOJI = /[\uD83C-\uD83E][\uDC00-\uDFFF]|[\u2600-\u27BF]/; }
  function waUrl(message) {
    var text = encodeURIComponent(message);
    return EMOJI.test(message)
      ? "https://api.whatsapp.com/send?phone=" + NUMBER + "&text=" + text
      : "https://wa.me/" + NUMBER + "?text=" + text;
  }

  function missingBefore(step) {
    for (var i = 0; i < Math.min(step, TOTAL); i++) {
      if (incomplete(QUESTIONS[i])) return i;
    }
    return -1;
  }

  /* ---------- Page furniture ---------- */
  var progress = el("div", "st-progress");
  var count = el("p", "st-count"); count.id = "st-count";
  var bar = el("div", "st-bar"); bar.setAttribute("role", "progressbar"); bar.setAttribute("aria-label", T.progress);
  bar.setAttribute("aria-valuemin", "1");
  var fill = el("i"); bar.appendChild(fill);
  progress.appendChild(count); progress.appendChild(bar);
  var stage = el("div");
  box.appendChild(progress); box.appendChild(stage);

  var current = 0;
  var movedAt = -1000;

  /* ---------- Moving between screens ----------
     Each screen is a browser history entry, so the phone's own back button goes
     to the previous question instead of leaving the page. depth counts how many
     entries of ours are behind this one; edit marks a visit from the review. */
  function state() { var s = window.history.state; return s && typeof s.step === "number" ? s : { step: current, depth: 0 }; }
  function go(step, opts) {
    opts = opts || {};
    var s = state();
    var next = { step: step, depth: opts.replace ? s.depth : s.depth + 1, edit: !!opts.edit };
    try { window.history[opts.replace ? "replaceState" : "pushState"](next, ""); } catch (e) {}
    render(step, opts.dir || 1, next.edit, true);
  }
  /* In-page Back: use the browser's history when we have it */
  function goBack() {
    var s = state();
    if (s.depth > 0) window.history.back();
    else go(s.edit ? REVIEW : current === REVIEW ? total() - 1 : Math.max(0, current - 1), { replace: true, dir: -1 });
  }
  window.addEventListener("popstate", function (e) {
    var s = e.state;
    if (!s || typeof s.step !== "number") return;
    render(s.step, s.step < current ? -1 : 1, !!s.edit, true);
  });

  var kept = null;   /* a complete answer as it was before "Edit" */
  function render(step, dir, editing, moved) {
    if (kept && incomplete(question(kept.id))) {   /* left half-changed: put it back */
      answers[kept.id] = kept.value;
      if (kept.key) answers[kept.key] = kept.tick;
    }
    kept = null;
    step = Math.max(0, Math.min(DONE, step));
    var miss = missingBefore(step);
    if (miss > -1 && !editing) {   /* never past an unanswered required question */
      step = miss;
      try { window.history.replaceState({ step: step, depth: state().depth }, ""); } catch (e) {}
    }
    current = step;
    movedAt = performance.now();
    save();

    progress.hidden = step === DONE;
    var all = total(), shown = Math.min(step + 1, all);
    bar.setAttribute("aria-valuemax", String(all));
    count.textContent = step === REVIEW ? "" : T.count(shown, all);
    count.hidden = step === REVIEW;
    bar.setAttribute("aria-valuenow", String(shown));
    bar.setAttribute("aria-valuetext", step === REVIEW ? T.review : T.count(shown, all));
    fill.style.transform = "scaleX(" + (step >= REVIEW ? 1 : shown / all) + ")";

    var view = step === REVIEW ? reviewScreen() : step === DONE ? doneScreen() : questionScreen(step, editing);
    view.node.classList.add("st-step");
    if (moved) view.node.classList.add(dir > 0 ? "is-fwd" : "is-back");
    stage.textContent = "";
    stage.appendChild(view.node);

    /* Put the question at the top, then focus: the text box if there is one (the
       phone keeps its keyboard up), otherwise the heading. On first load, only
       focus on computers, so no keyboard jumps up uninvited. */
    if (moved) {
      window.scrollTo({ top: 0, behavior: "auto" });
      view.focus.focus({ preventScroll: true });
    } else if (view.focus.tagName !== "H2" && window.matchMedia && matchMedia("(pointer: fine)").matches) {
      view.focus.focus({ preventScroll: true });
    }
  }

  function heading(text) { var h = el("h2", "st-q", text); h.tabIndex = -1; h.id = "st-q"; return h; }

  /* ---------- A question ---------- */
  function questionScreen(i, editing) {
    var q = QUESTIONS[i];
    if (editing && (q.required || q.promise) && !incomplete(q)) {
      var key = q.promise && q.promise.key;
      kept = { id: q.id, value: answers[q.id], key: key, tick: key ? answers[key] : false };
    }
    var form = el("form"); form.noValidate = true; form.setAttribute("data-q", q.id);
    var h = heading(L(q));
    h.setAttribute("aria-describedby", "st-count");
    form.appendChild(h);
    var hint = L(q, "hint");
    if (hint) { var p = el("p", "st-hint", hint); p.id = "st-hint"; form.appendChild(p); }

    var input = null, error = el("p", "st-error"); error.id = "st-error"; error.setAttribute("role", "alert");
    var skip = null, tick = null, tickWrap = null;
    var full = el("p", "st-full"); full.setAttribute("role", "status");
    function changed() {
      var isFull = !!input && input.value.length >= q.max;
      if (full.textContent !== (isFull ? T.full : "")) full.textContent = isFull ? T.full : "";
      if (input && input.getAttribute("aria-invalid") && answerText(q)) { input.removeAttribute("aria-invalid"); error.textContent = ""; }
      if (tick) {
        tickWrap.hidden = !q.promise.when();
        if (!unmet(q)) { tick.removeAttribute("aria-invalid"); error.textContent = ""; }
      }
      /* Skip only shows while the answer is empty, so it can never throw away typing */
      if (skip) skip.style.visibility = answerText(q) ? "hidden" : "";
      save();
    }

    if (q.type === "text" || q.type === "area" || q.type === "prices") {
      var services = q.type === "prices" ? answerText(question("services")) : "";
      if (services) {
        var ref = el("p", "st-ref");
        ref.appendChild(el("b", null, ZH ? "您的服务" : "Your services"));
        ref.appendChild(el("span", null, services));
        form.appendChild(ref);
      }
      var wrap = el("div", "st-field");
      input = el(q.type === "text" ? "input" : "textarea", "st-input");
      if (q.type === "text") { input.type = "text"; input.setAttribute("enterkeyhint", editing ? "done" : "next"); }
      else input.rows = 4;
      input.id = "st-input"; input.name = q.id; input.maxLength = q.max;
      if (q.autocomplete) input.setAttribute("autocomplete", q.autocomplete);
      if (q.capitalize) input.setAttribute("autocapitalize", q.capitalize);
      input.setAttribute("aria-labelledby", "st-q");
      input.setAttribute("aria-describedby", "st-count " + (hint ? "st-hint " : "") + "st-error");
      if (q.required) input.setAttribute("aria-required", "true");
      input.value = answers[q.id];
      input.addEventListener("input", function () { answers[q.id] = input.value; changed(); });
      wrap.appendChild(input); wrap.appendChild(full); wrap.appendChild(error);
      form.appendChild(wrap);
    }

    if (q.type === "prices") {
      var one = el("div", "st-choices");
      one.appendChild(choice("checkbox", "pricePhoto", "yes", L(q, "photo"), "", "", answers.pricePhoto, function (c) { answers.pricePhoto = c.checked; changed(); }));
      form.appendChild(one);
    }

    var first = null;
    if (q.type === "radio" || q.type === "checks") {
      var set = el("fieldset", "st-choices");
      set.setAttribute("aria-labelledby", "st-q");
      if (hint) set.setAttribute("aria-describedby", "st-hint");
      q.options.forEach(function (o) {
        var radio = q.type === "radio";
        var on = radio ? answers[q.id] === o.id : answers[q.id].indexOf(o.id) > -1;
        var c = choice(radio ? "radio" : "checkbox", q.id, o.id, L(o), L(o, "hint"), L(o, "price"), on, function (n) {
          if (radio) answers[q.id] = o.id;
          else answers[q.id] = q.options.map(function (x) { return x.id; }).filter(function (id) {
            return id === o.id ? n.checked : answers[q.id].indexOf(id) > -1;
          });
          changed();
        });
        if (!first) first = c.querySelector("input");
        set.appendChild(c);
      });
      form.appendChild(set);
    }

    if (q.promise) {
      tickWrap = el("div");
      var box1 = el("div", "st-choices");
      var c1 = choice("checkbox", q.promise.key, "yes", L(q.promise), "", "", answers[q.promise.key], function (c) { answers[q.promise.key] = c.checked; changed(); });
      tick = c1.querySelector("input");
      tick.setAttribute("aria-required", "true");
      tick.setAttribute("aria-describedby", "st-error");
      box1.appendChild(c1); tickWrap.appendChild(box1); tickWrap.appendChild(error);
      form.appendChild(tickWrap);
    }

    var actions = el("div", "st-actions");
    var next = el("button", "btn btn-big st-next", editing ? T.save : T.next); next.type = "submit";
    actions.appendChild(next);
    var row = el("div", "st-row");
    if (i > 0) row.appendChild(button("st-link st-back", T.back, goBack));
    if (!q.required) {
      skip = button("st-link st-skip", T.skip, function () { advance(editing); });
      row.appendChild(skip);
    }
    if (row.childNodes.length) actions.appendChild(row);
    form.appendChild(actions);
    changed();

    function advance(edit) {
      if (!edit) return go(i + 1 < total() ? i + 1 : REVIEW);
      /* came from "Check your answers": go straight back there */
      if (state().depth > 0) window.history.back();
      else go(REVIEW, { replace: true });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (unmet(q)) {
        error.textContent = T.tick;
        tick.setAttribute("aria-invalid", "true");
        tick.focus();
        return;
      }
      if (q.required && !answerText(q)) {
        error.textContent = L(q, "err");
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return;
      }
      advance(editing);
    });
    /* Enter moves on, except in multi-line boxes. While typing Chinese, Enter
       only confirms the characters. */
    form.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
      var t = e.target;
      if (t.tagName === "BUTTON") { if (e.repeat) e.preventDefault(); return; }
      if (t.tagName === "TEXTAREA" && !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      if (!e.repeat) next.click();
    });

    return { node: form, focus: input || h, first: first };
  }

  function choice(type, name, value, label, sub, price, checked, onChange) {
    var wrap = el("label", "st-choice");
    var input = el("input"); input.type = type; input.name = name; input.value = value; input.checked = checked;
    input.addEventListener("change", function () { onChange(input); });
    var card = el("span", "st-card");
    var mark = el("span", "st-mark"); mark.setAttribute("aria-hidden", "true"); mark.appendChild(icon("i-check"));
    var text = el("span", "st-text");
    text.appendChild(el("b", null, label));
    if (sub) { text.appendChild(el("small", null, sub)); card.classList.add("has-sub"); }
    card.appendChild(mark); card.appendChild(text);
    if (price) card.appendChild(el("span", "st-price", price));
    wrap.appendChild(input); wrap.appendChild(card);
    return wrap;
  }

  /* ---------- Copying ---------- */
  function copyText(text) {
    function old() {
      var t = el("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
      doc.body.appendChild(t);
      var back = doc.activeElement;
      t.focus({ preventScroll: true }); t.select(); t.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = doc.execCommand("copy"); } catch (e) {}
      doc.body.removeChild(t);
      if (back && back.focus) back.focus({ preventScroll: true });
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return old(); });
    }
    return Promise.resolve(old());
  }

  /* The message box, shown on the last screen and after copying */
  function messageBlock(message) {
    var wrap = el("div");
    wrap.appendChild(el("h3", "st-msg-title", T.yourMsg));
    var pre = el("pre", "st-msg", message); pre.tabIndex = 0;
    wrap.appendChild(pre);
    return { node: wrap, pre: pre };
  }
  function copyButton(message, status, showMessage) {
    return button("btn btn-big btn-dark st-copy", T.copy, function () {
      var pre = showMessage();
      copyText(message).then(function (ok) {
        if (ok) { status.textContent = T.copied + "+" + NUMBER.slice(0, 2) + " " + NUMBER.slice(2, 6) + " " + NUMBER.slice(6); return; }
        var range = doc.createRange(); range.selectNodeContents(pre);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
        status.textContent = T.copyFail;
      });
    });
  }
  function waAnchor(label, message) {
    var a = el("a", "btn btn-big st-wa");
    a.href = waUrl(message); a.target = "_blank"; a.rel = "noopener";
    a.appendChild(icon("i-wa")); a.appendChild(el("span", null, label));
    return a;
  }
  function resetButton() {
    var armed = 0, timer;
    var b = button("st-link st-reset", T.reset, function (e) {
      if (!armed) {
        armed = performance.now(); b.textContent = T.resetSure;
        timer = setTimeout(function () { armed = 0; b.textContent = T.reset; }, 4000);
        return;
      }
      if (e.detail > 1 || performance.now() - armed < 500) return;   /* a double tap isn't a yes */
      clearTimeout(timer);
      answers = blank();
      var depth = state().depth;
      if (depth > 0) { current = 0; save(); window.history.go(-depth); }
      else go(0, { replace: true, dir: -1 });
    });
    return b;
  }

  /* What they promised to send in the chat */
  function reminder(lead, intro) {
    var wrap = el("div", "st-note");
    if (intro) wrap.appendChild(el("p", "st-done-text", intro));
    wrap.appendChild(el("p", null, lead));
    var ul = el("ul");
    if (answers.logo === "yes") ul.appendChild(el("li", null, T.itemLogo));
    ul.appendChild(el("li", null, T.itemPhotos));
    if (answers.pricePhoto) ul.appendChild(el("li", null, T.itemPrices));
    wrap.appendChild(ul);
    return wrap;
  }

  /* ---------- Check your answers ---------- */
  function reviewScreen() {
    var node = el("div"); node.setAttribute("data-q", "review");
    var h = heading(T.review);
    node.appendChild(h);
    node.appendChild(el("p", "st-hint", T.reviewHint));

    var list = el("dl", "st-list");
    QUESTIONS.forEach(function (q, i) {
      var item = el("div", "st-item"); item.setAttribute("data-item", q.id);
      item.appendChild(el("dt", null, L(q)));
      var text = answerText(q);
      item.appendChild(el("dd", text ? null : "st-empty", text || T.empty));
      var cell = el("dd", "st-edit");
      var edit = button("st-link", T.edit, function () { go(i, { edit: true, dir: -1 }); });
      edit.setAttribute("aria-label", T.editOf + L(q));
      cell.appendChild(edit); item.appendChild(cell);
      list.appendChild(item);
    });
    node.appendChild(list);
    if (answers.quote) node.appendChild(el("p", "st-small st-quote", T.price + answers.quote));

    var message = buildMessage();
    var send = el("div", "st-send");
    send.appendChild(reminder(T.remindReview));
    var wa = waAnchor(T.send, message);
    wa.addEventListener("click", function (e) {
      if (e.defaultPrevented) return;
      /* let the link open WhatsApp first, then show what to do next */
      setTimeout(function () { go(DONE); }, 80);
    });
    send.appendChild(wa);
    var status = el("p", "st-status"); status.setAttribute("role", "status");
    var shown = null;
    send.appendChild(copyButton(message, status, function () {
      if (!shown) { shown = messageBlock(message); send.appendChild(shown.node); }
      return shown.pre;
    }));
    send.appendChild(status);
    if (waUrl(message).length > 4000) send.appendChild(el("p", "st-small", T.long));
    node.appendChild(send);

    var end = el("div", "st-end");
    end.appendChild(button("st-link st-back", T.back, goBack));
    end.appendChild(resetButton());
    node.appendChild(end);
    return { node: node, focus: h };
  }

  /* ---------- After "Send on WhatsApp" ---------- */
  function doneScreen() {
    var node = el("div"); node.setAttribute("data-q", "done");
    var h = heading(T.doneTitle);
    node.appendChild(h);
    var message = buildMessage();
    var send = el("div", "st-send");
    send.appendChild(reminder(T.remindDone, answers.logo === "no" ? T.doneNoLogo : T.doneText));
    send.appendChild(el("p", "st-small", T.doneHow));
    send.appendChild(waAnchor(T.open, message));
    var status = el("p", "st-status"); status.setAttribute("role", "status");
    var shown = messageBlock(message);
    send.appendChild(copyButton(message, status, function () { return shown.pre; }));
    send.appendChild(status);
    if (waUrl(message).length > 4000) send.appendChild(el("p", "st-small", T.long));
    send.appendChild(shown.node);
    node.appendChild(send);

    var end = el("div", "st-end");
    end.appendChild(button("st-link st-back", T.toReview, function () {
      if (state().depth > 0) window.history.back(); else go(REVIEW, { replace: true, dir: -1 });
    }));
    end.appendChild(resetButton());
    node.appendChild(end);
    return { node: node, focus: h };
  }

  /* A double tap must not also press what appears next (Next, Skip or Send):
     ignore taps for a moment after each move. Keyboard presses aren't held back. */
  box.addEventListener("click", function (e) {
    if (e.detail && performance.now() - movedAt < 350) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* Chinese page: the home link's spoken name */
  if (ZH) doc.querySelectorAll("[data-zh-label]").forEach(function (n) { n.setAttribute("aria-label", n.getAttribute("data-zh-label")); });

  /* Arriving from "See your price" (/start/?plan=self): keep that answer and the price shown */
  var picked = /[?&]plan=([a-z]+)\b/.exec(location.search);
  if (picked && picked[1] !== "unsure" && option(question("plan"), picked[1])) {
    answers.plan = picked[1];
    answers.fromPrice = true;
    answers.quote = window.SITE_QUOTE ? window.SITE_QUOTE() : "";
    if (savedStep >= TOTAL - 1) savedStep = REVIEW;
    try { window.history.replaceState(null, "", location.pathname); } catch (e) {}
  }

  /* Start where they left off (a refresh keeps its place) */
  var s = window.history.state;
  var start = s && typeof s.step === "number" ? s.step : savedStep;
  var depth = s && typeof s.depth === "number" ? s.depth : 0;
  var editing = !!(s && s.edit);
  try { window.history.replaceState({ step: start, depth: depth, edit: editing }, ""); } catch (e) {}
  current = start;
  render(start, 1, editing, false);
})();
