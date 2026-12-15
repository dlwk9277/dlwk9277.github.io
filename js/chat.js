/* jieAI, the AI chat box on the setup guide (/connect-domain/). Notes: ~/ops/chatbot/jieAI.md
   Sends the question, the question before it and the current step; nothing is stored in the browser.
   The helper only accepts requests from https://jiebuilds.com (and the test preview).
   Everything it sends back is shown as plain text, never as HTML. */
(function () {
  "use strict";
  var API = "https://chat.jiebuilds.com/webhook/setup-guide-stream";
  var LIMIT = 300;            /* the helper cuts longer messages */
  var WAIT = 60000;           /* web-search answers can take 20 s or more */
  var doc = document;
  if (!window.fetch || !window.HTMLDialogElement) return;
  var zh = window.SITE_LANG === "zh";
  var say = function (en, cn) { return zh ? cn : en; };

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function web(url) {         /* only ordinary https addresses */
    try { var u = new URL(url, "https://jiebuilds.com/"); return u.protocol === "https:" ? u : null; } catch (e) { return null; }
  }

  var LOGO = "/assets/jieai.svg?v=20261208e";
  function logo(size) {          /* decoration: the name is always written next to it */
    var i = el("img", "chat-logo");
    i.src = LOGO; i.alt = ""; i.width = size; i.height = size;
    return i;
  }

  /* ---------- The button and the box ---------- */
  var open = el("button", "chat-open", say("Ask jieAI", "问 jieAI"));
  open.type = "button";
  open.prepend(logo(28));
  open.setAttribute("aria-haspopup", "dialog");

  var box = el("dialog", "chat");
  box.setAttribute("aria-labelledby", "chat-title");
  var head = el("div", "chat-head");
  var title = el("h2", "", "jieAI"); title.id = "chat-title";
  title.prepend(logo(32));
  title.append(el("small", "", say("AI assistant", "AI 助手")));
  var close = el("button", "chat-close", say("Close", "关闭")); close.type = "button";
  head.append(title, close);

  var log = el("div", "chat-log");
  log.setAttribute("role", "log");
  log.setAttribute("aria-label", say("Conversation", "对话内容"));
  log.tabIndex = 0;
  function bot(cls) {            /* every reply says who is talking, and that it is AI */
    var m = el("div", "chat-msg chat-them" + (cls ? " " + cls : ""));
    var who = el("p", "chat-who", say("jieAI · AI", "jieAI · AI 回答"));
    who.prepend(logo(24));
    m.append(who);
    return m;
  }
  var hello = bot();
  hello.append(el("p", "", say("Hi! I’m jieAI, an AI assistant. Ask me about the setup steps.", "您好！我是 jieAI，一个 AI 助手。关于设置步骤，有什么想问的？")));
  log.append(hello);

  var form = el("form", "chat-form");
  var warn = el("p", "chat-warn", say(
    "jieAI is an AI and can be wrong. Chats are logged and may be read by Google. Don’t type passwords or personal details. ",
    "jieAI 是 AI，回答可能出错。对话会被记录，Google 可能会读取。请不要输入密码或个人资料。"));
  warn.id = "chat-warn";
  var more = el("a", "", say("Privacy", "隐私声明（英文）")); more.href = "/privacy.html#chat";
  warn.append(more);
  var label = el("label", "chat-label", say("Your question", "您的问题")); label.htmlFor = "chat-input";
  var row = el("div", "chat-row");
  var input = el("input"); input.id = "chat-input"; input.type = "text"; input.maxLength = LIMIT;
  input.autocomplete = "off"; input.enterKeyHint = "send";
  input.setAttribute("aria-describedby", "chat-warn");
  var send = el("button", "chat-send", say("Send", "发送")); send.type = "submit";
  row.append(input, send);
  form.append(warn, label, row);
  box.append(head, log, form);
  doc.body.append(open, box);

  open.addEventListener("click", function () { box.showModal(); input.focus(); });
  close.addEventListener("click", function () { box.close(); });
  box.addEventListener("click", function (e) { if (e.target === box) box.close(); });   /* tap outside */

  /* ---------- Showing messages ---------- */
  function add(node) {
    log.append(node);
    /* show the start of a long answer, not its end */
    log.scrollTop += node.getBoundingClientRect().top - log.getBoundingClientRect().top - 8;
    return node;
  }
  function whatsapp(question) {
    var a = el("a", "chat-wa", say("Ask Jie on WhatsApp", "WhatsApp 问杰"));
    var text = say("Hi Jie, I have a question about the setup guide: ", "您好杰，我对设置指南有个问题：") + question;
    a.href = "https://wa.me/6592778104?text=" + encodeURIComponent(text);
    a.target = "_blank"; a.rel = "noopener";
    return a;
  }
  function source(s) {
    var url = web(s.url);
    var lines = Array.isArray(s.lines) ? s.lines : [];
    var name = String(s.title || (url && url.hostname) || say("Source", "来源"));
    /* a web result: just a link */
    if (!lines.length && !s.image) {
      if (!url) return el("p", "chat-src", name);
      var a = el("a", "chat-src", name); a.href = url.href; a.target = "_blank"; a.rel = "noopener noreferrer";
      return a;
    }
    var d = el("details", "chat-src");
    d.append(el("summary", "", name));
    lines.forEach(function (line) { d.append(el("p", "", String(line))); });
    var pic = s.image && web(s.image.src);
    if (pic && pic.hostname === "jiebuilds.com") {
      var img = el("img"); img.loading = "lazy"; img.src = pic.href; img.alt = String(s.image.alt || ""); img.width = 1280; img.height = 692;
      var full = el("a"); full.href = pic.href; full.target = "_blank"; full.rel = "noopener"; full.append(img);
      d.append(full);
    }
    if (url) {
      var go = el("a", "chat-go", say("Open in the guide", "在指南里打开")); go.href = url.href;
      if (url.hostname === "jiebuilds.com" && url.pathname === "/connect-domain/" && url.hash) {
        /* already on the guide: jump there without reloading */
        go.addEventListener("click", function (e) {
          e.preventDefault(); box.close();
          if (location.hash === url.hash) location.hash = "";
          location.hash = url.hash;
        });
      } else { go.target = "_blank"; go.rel = "noopener"; }
      d.append(go);
    }
    return d;
  }
  function finish(m, p, data, question) {   /* after the last piece: tag, sources, WhatsApp link */
    if (data.status === "web") m.insertBefore(el("p", "chat-tag", say("From a web search: check it before relying on it.", "来自网络搜索：请先核实。")), p);
    (Array.isArray(data.sources) ? data.sources : []).slice(0, 4).forEach(function (s) { if (s) m.append(source(s)); });
    if (data.status === "not_covered" || data.status === "private") m.append(whatsapp(question));
  }
  function problem(text, question) {
    var m = bot("chat-problem");
    m.append(el("p", "", text), whatsapp(question));
    add(m);
  }

  /* ---------- Sending ---------- */
  var busy = false;
  /* the last answered question, so follow-ups ("what's their website?") make sense.
     Held only here in memory: gone on reload. */
  var previous = "";
  function currentStep() {   /* only while someone is following the 30 steps */
    var now = doc.getElementById("g-now");
    var n = doc.documentElement.getAttribute("data-guide") === "self" && now ? Number(now.textContent) : 0;
    return n >= 1 && n <= 30 ? n : 0;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var question = input.value.trim().slice(0, LIMIT);
    if (busy || !question) { input.focus(); return; }
    busy = true; send.disabled = true; input.value = "";
    add(el("p", "chat-msg chat-me", question));
    var wait = bot("chat-wait");
    wait.append(el("p", "", say("Looking it up… this can take 20 seconds or more.", "正在查找……可能需要 20 秒或更久。")));
    add(wait);

    var body = { message: question };
    if (currentStep()) body.step = currentStep();
    if (zh) body.lang = "zh";
    if (previous) body.previous = previous;
    var stop = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (stop) stop.abort(); }, WAIT);

    var m = null, p = null, text = "", fin = null;
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "omit", signal: stop && stop.signal })
      .then(function (r) {
        if (!r.ok || !r.body) throw new Error("no stream");
        var reader = r.body.getReader(), dec = new TextDecoder(), buf = "";
        function event(line) {
          if (line.indexOf("data: ") !== 0) return;
          var o; try { o = JSON.parse(line.slice(6)); } catch (e) { return; }
          if (o.t) {
            text += String(o.t);
            if (!m) { wait.remove(); m = bot(); p = el("p"); m.append(p); add(m); }   /* first piece: swap the wait note for the reply */
            p.textContent = text;
          } else if (o.done) { fin = o; }
        }
        function pump() {
          return reader.read().then(function (r) {
            if (r.done) return;
            buf += dec.decode(r.value, { stream: true });
            var k;
            while ((k = buf.indexOf("\n\n")) >= 0) { event(buf.slice(0, k)); buf = buf.slice(k + 2); }
            return fin ? undefined : pump();
          });
        }
        return pump();
      })
      .then(function () {
        if (!fin) throw new Error("no done event");
        wait.remove();
        /* never repeat a question jieAI marked private, or one that got no answer */
        var answered = fin.status !== "unavailable" && !!text;
        previous = answered && fin.status !== "private" ? question : "";
        if (answered) finish(m, p, fin, question);
        else { if (m) m.remove(); problem(say("jieAI is busy right now. Please try again later.", "jieAI 现在很忙，请稍后再试。"), question); }
      })
      .catch(function () {
        wait.remove();
        if (m) m.remove();
        previous = "";
        problem(say("I couldn’t reach jieAI. Check your internet and try again.", "无法连接 jieAI，请检查网络后再试。"), question);
      })
      .then(function () { clearTimeout(timer); busy = false; send.disabled = false; });
  });

  /* ---------- Don't cover a button: hide while one is in the bottom corner ---------- */
  if ("IntersectionObserver" in window) {
    var under = new Set(), watcher, later;
    var watch = function () {
      if (watcher) watcher.disconnect();
      under.clear();
      var top = Math.max(0, window.innerHeight - 80), left = Math.max(0, window.innerWidth - 200);
      watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.isIntersecting ? under.add(en.target) : under.delete(en.target); });
        open.classList.toggle("is-covering", under.size > 0);
      }, { rootMargin: "-" + top + "px 0px 0px -" + left + "px" });
      doc.querySelectorAll(".btn, .g-stuck, .g-chapters button, .site-footer a").forEach(function (n) { watcher.observe(n); });
    };
    watch();
    window.addEventListener("resize", function () { clearTimeout(later); later = setTimeout(watch, 200); });
  }
})();
