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
    contact:  "Hi Jie, I saw your website. I'd like to chat about a website for my business.",
    floating: "Hi Jie, I saw your website. I'm interested in a website for my business.",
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

  /* ---------- "HOW IT WORKS" FLIPPING PHONE ----------------------------------
     The pinned 3D section where the phone turns once per step (js/story3d.js).
     true = on, false = everyone just sees the plain 4-step list. If it lags on
     phones, set phone: false. It is also skipped automatically for reduced
     motion, data saver, slow connections, weak phones and browsers without WebGL. */
  story3d: { phone: true, desktop: true },

  /* ---------- REFER A FRIEND --------------------------------------------
     amount: S$ off for the friend, and the same S$ sent to the referrer.
     Stacks with any sale. 0 hides the banner strip and the calculator note.
     The terms are in the FAQ (index.html and the aircon / plumber pages):
     update them there if the amount or rules change.                    */
  referral: { amount: 30 },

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
  saleEvents: [],  /* none since 2026-12-10: flat S$250 all year. To bring sales back: add { name, from, to } here AND an oldPrice to the package */



  /* ---------- CURRENCY (prices shown in the visitor's own money) ----------
     Everything in the site is written in Singapore dollars (S$). js/currency.js
     rewrites it for visitors in other countries.
     - basePrice: the standard website price in S$. Each currency's "price" is what
       that same website costs there (set by hand, clean numbers).
     - rate: 1 S$ in that currency. Other amounts (S$50 a month etc.) use rate, rounded to "step".
       These rates are rough and fixed: check them now and then.
     - countries: two-letter codes that get this currency. Anyone else gets "fallback".
     The visitor can always pick another currency in the "Prices in" menu. */
  currency: {
    basePrice: 250,
    fallback: "USD",
    list: [
      { code: "SGD", symbol: "S$",  rate: 1,     step: 1,    price: 250,     countries: ["SG"] },
      { code: "USD", symbol: "US$", rate: 0.78,  step: 5,    price: 199,     countries: ["US", "PR", "EC", "SV", "PA"] },
      { code: "GBP", symbol: "£",   rate: 0.58,  step: 5,    price: 149,     countries: ["GB", "IM", "JE", "GG"] },
      { code: "EUR", symbol: "€",   rate: 0.67,  step: 5,    price: 179,     countries: ["DE","FR","ES","IT","NL","BE","IE","PT","AT","FI","GR","LU","SK","SI","EE","LV","LT","MT","CY","HR"] },
      { code: "AUD", symbol: "A$",  rate: 1.2,   step: 5,    price: 299,     countries: ["AU", "NZ"] },
      { code: "CAD", symbol: "C$",  rate: 1.08,  step: 5,    price: 269,     countries: ["CA"] },
      { code: "MYR", symbol: "RM",  rate: 3.4,   step: 10,   price: 849,     countries: ["MY", "BN"] },
      { code: "IDR", symbol: "Rp ", rate: 12500, step: 50000, price: 3100000, countries: ["ID"] },
      { code: "INR", symbol: "₹",   rate: 66,    step: 100,  price: 16500,   countries: ["IN"] },
      { code: "PHP", symbol: "₱",   rate: 45,    step: 50,   price: 11250,   countries: ["PH"] }
    ],
    /* instant first guess from the device time zone, before the IP lookup answers */
    zones: { "Asia/Singapore": "SG", "Asia/Kuala_Lumpur": "MY", "Asia/Kuching": "MY", "Asia/Jakarta": "ID", "Asia/Pontianak": "ID", "Asia/Makassar": "ID", "Asia/Manila": "PH", "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Europe/London": "GB", "Europe/Dublin": "IE", "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Brisbane": "AU", "Australia/Perth": "AU", "Australia/Adelaide": "AU", "Pacific/Auckland": "NZ", "America/Toronto": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Halifax": "CA", "America/Winnipeg": "CA" },
    regions: { America: "USD", Europe: "EUR" }
  },

  /* ---------- THE PACKAGE + "SEE YOUR PRICE" --------------
     One package: a static website. The sale banner, "Websites from" and the
     price result all use it.
     - price: the price during a sale. oldPrice: the full price (no sale).
       Prices are plain numbers in S$ (no "S$", no commas).
     - If you change a price or a promise, also update the text copies listed
       in README.md section 4 (FAQ, search descriptions, share image).      */
  packages: [
    { id: "web", name: "Website", price: 250 }
  ],

  /* The visitor answers one question (what happens after launch) and sees the
     price. Every text has an English field and a Chinese field ending in "Zh". */
  calculator: {
    extraRoundPrice: 50,      /* 2 change rounds are included; the price of one more */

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
      { text: "Photo gallery and Google Maps",                 textZh: "照片库和谷歌地图" },
      { text: "SEO and GEO (found on Google and by AI assistants)", textZh: "SEO 和 GEO（让 Google 和 AI 助手找到您）" },
      { text: "2 change rounds (an extra round is S${rounds})", textZh: "2 轮修改（额外一轮 S${rounds}）" }
    ]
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
