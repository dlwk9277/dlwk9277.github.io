/* =====================================================================
   SITE SETTINGS — edit this file to change your details.
   ---------------------------------------------------------------------
   Rules for editing safely:
   - Keep the quotes "" around text.
   - Keep the commas at the end of each line inside { } and [ ].
   - Save the file, then push to GitHub (see README.md step 6).
   ===================================================================== */

window.SITE_CONFIG = {

  /* ---------- WhatsApp -------------------------------------------------
     Country code + number, digits only. No "+", no spaces.
     This updates every WhatsApp button and the number shown on the page.
     If you CHANGE your number, also replace 6592778104 / +65 9277 8104 in:
       - index.html  (the links' fallback addresses, and "telephone" +
                      "url" in the JSON-LD block near the top)
       - start/index.html (the intake form's links)
       - privacy.html (fallback link)
       - 404.html     (its WhatsApp link)
     Tip: use your editor's "Find and replace" for 6592778104.        */
  whatsappNumber: "6592778104",

  /* Pre-filled messages. Each WhatsApp button uses one of these.
     Write them normally; the site handles the link encoding for you.  */
  whatsappMessages: {
    general:  "Hi Jie, I saw your website. I'm interested in a website for my business.",
    hero:     "Hi Jie, I saw your website. I'm interested in a website for my business.",
    packages: "Hi Jie, I saw your packages. Can you help me choose the right one for my business?",
    contact:  "Hi Jie, I saw your website. I'd like to chat about a website for my business.",
    floating: "Hi Jie, I saw your website. I'm interested in a website for my business.",
    preview:  "Hi Jie, I'd like a free design preview for my business.",
    tools:    "Hi Jie, I'd like a quote for a tool for my business. What I need: "
  },

  /* ---------- Instagram -------------------------------------------------
     Your handle WITHOUT the @, e.g. "darrenlee.web".
     Leave as "" and the Instagram link stays hidden.                   */
  instagramHandle: "jiebuilds",

  /* ---------- Meta Pixel ------------------------------------------------
     Paste your Pixel ID (a long number, e.g. "123456789012345").
     While it says "YOUR_PIXEL_ID" the pixel does NOT load.             */
  metaPixelId: "YOUR_PIXEL_ID",

  /* ---------- REFER A FRIEND --------------------------------------------
     amount: S$ off for the friend, and the same S$ sent to the referrer.
     Stacks with any sale. 0 hides the banner strip and the calculator note.
     The terms are in the FAQ (index.html and the aircon / plumber pages):
     update them there if the amount or rules change.                    */
  referral: { amount: 100 },

  /* ---------- SALE CALENDAR ---------------------------------------------
     The discount is shown as the current Singapore sale, picked by date
     automatically (Singapore time). No need to edit the site each time.
     - name: shown on the site, e.g. "Christmas sale"
     - from / to: first and last day, written "YYYY-MM-DD"
     Add next year's sales before the list runs out.
     The banner floats at the top of the page. On any day with NO sale it names
     the next sale and its start date, and the site shows and charges the full
     original prices (oldPrice), so the original price stays a real price.
     Lunar dates (Chinese New Year, Hari Raya, Deepavali) move every year:
     check them on mom.gov.sg ("public holidays").                       */
  saleEvents: [
    /* Big events run about a month, small events one week. Days between sales are full price
       (oldPrice): quote and charge that price then, so the "was" price stays real. */
    { name: "Black Friday sale",     from: "2026-11-24", to: "2026-11-30" },
    { name: "Christmas sale",        from: "2026-12-01", to: "2026-12-31" },
    { name: "Chinese New Year sale", from: "2027-01-08", to: "2027-02-07" },  /* CNY 6-7 Feb 2027 */
    { name: "Hari Raya sale",        from: "2027-02-11", to: "2027-03-11" },  /* Hari Raya Puasa 10 Mar 2027 */
    { name: "Easter sale",           from: "2027-03-22", to: "2027-03-28" },  /* Good Friday 26 Mar 2027 */
    { name: "Labour Day sale",       from: "2027-04-26", to: "2027-05-02" },
    { name: "Vesak Day sale",        from: "2027-05-17", to: "2027-05-23" },
    { name: "Great Singapore Sale",  from: "2027-06-01", to: "2027-06-30" },
    { name: "National Day sale",     from: "2027-08-01", to: "2027-08-31" },
    { name: "9.9 sale",              from: "2027-09-03", to: "2027-09-09" },
    { name: "Mid-Autumn sale",       from: "2027-09-13", to: "2027-09-19" },  /* Mid-Autumn 15 Sep 2027 */
    { name: "10.10 sale",            from: "2027-10-04", to: "2027-10-10" },
    { name: "Deepavali sale",        from: "2027-10-23", to: "2027-10-29" },  /* check: about 28 Oct 2027 */
    { name: "11.11 sale",            from: "2027-11-05", to: "2027-11-11" },
    { name: "Black Friday sale",     from: "2027-11-22", to: "2027-11-28" },
    { name: "Christmas sale",        from: "2027-12-01", to: "2027-12-31" }
  ],


  /* ---------- THE PACKAGE + "SEE YOUR PRICE" --------------
     One package: a static website. The sale banner, "Websites from" and the
     price result all use it.
     - price: the price during a sale. oldPrice: the full price (no sale).
       Prices are plain numbers in S$ (no "S$", no commas).
     - If you change a price or a promise, also update the text copies listed
       in README.md section 4 (FAQ, search descriptions, share image).      */
  packages: [
    { id: "web", name: "Website", price: 500, oldPrice: 700 }
  ],

  /* The visitor answers one question (what happens after launch) and sees the
     price. Every text has an English field and a Chinese field ending in "Zh". */
  calculator: {
    extraRoundPrice: 100,     /* 2 change rounds are included; the price of one more */

    /* The question: after launch. monthly = S$ per month. */
    plans: [
      { id: "self", label: "Self-host", labelZh: "自行托管", monthly: 0,
        hint: "You host it with my setup guide.", hintZh: "按我的设置指南自行托管。" },
      { id: "hosting", label: "Hosting", labelZh: "托管", monthly: 50,
        hint: "Hosting, SSL and basic backups. No edits included.", hintZh: "托管、SSL 和基本备份。不含修改。" },
      { id: "care", label: "Full care", labelZh: "全面维护", monthly: 150,
        hint: "Hosting, updates, support and 2 edits a month.", hintZh: "托管、更新、支持，每月 2 次修改。" }
    ],

    /* The result's "What's included" list. {pages} {rounds} are filled in by the site. */
    maxPages: 6,
    included: [
      { text: "Up to {pages} pages",                            textZh: "最多 {pages} 页" },
      { text: "1 quote calculator",                             textZh: "1 个报价计算器" },
      { text: "Booking form that sends to WhatsApp",            textZh: "发送到 WhatsApp 的预约表单" },
      { text: "Photo gallery, Google Maps and Google SEO",      textZh: "照片库、谷歌地图和谷歌搜索优化" },
      { text: "2 change rounds (an extra round is S${rounds})", textZh: "2 轮修改（额外一轮 S${rounds}）" }
    ],

    /* First line of the WhatsApp message the visitor sends you */
    greeting: "Hi Jie, I used the price guide on your website.",
    greetingZh: "您好杰，我用了您网站上的价格指南。"
  },

  /* Monthly plans, for reference (the calculator reads calculator.plans above; the FAQ text in
     index.html and js/i18n.js repeats these numbers). Replaces the old Care Plan. */
  hosting: {
    hostingPerMonth: 50,          /* hosting, SSL, basic backups, no edits */
    fullCarePerMonth: 150,        /* hosting, SSL, backups, updates, support, 2 edits a month */
    editsIncludedInFullCare: 2,
    extraEditPrice: 50            /* on either plan */
  },

  /* ---------- PORTFOLIO (your real projects) ----------------------------
     Leave empty [] and the "Recent work" section stays hidden.
     To add a project, copy this example, remove the // at the start of
     each line, and fill it in. Put the screenshot in /assets/work/.

     {
       name: "Example Aircon Co.",
       type: "Aircon servicing · Website + quote calculator",
       image: "assets/work/example-aircon.jpg",
       url: "https://example.com"
     },
  */
  projects: [
    // type/cta: English. typeZh/ctaZh: Chinese. Say "Free preview" until the owner has paid; OneStop is live on its own domain.
    {
      name: "OneStop Cooling",
      type: "Aircon servicing, Sengkang. Live website with a price calculator.",
      typeZh: "盛港冷气保养。含价格计算器的已上线网站。",
      cta: "Visit the site",
      ctaZh: "访问网站",
      image: "assets/work/onestop-cooling.webp",
      url: "https://onestopcooling.online/"
    }
  ]
};
