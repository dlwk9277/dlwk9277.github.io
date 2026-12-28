/* =====================================================================
   SITE SETTINGS: edit this file to change numbers and links.
   It is a plain file (not built), so after editing you only re-upload it.
   Keep the quotes "" around text and the commas at the end of lines.
   ===================================================================== */
window.SITE_CONFIG = {
  /* WhatsApp: country code + number, digits only. Updates every WhatsApp button. */
  whatsappNumber: "6592778104",

  /* Pre-filled WhatsApp messages (English and Chinese), one per page. */
  whatsappMessages: {
    home: {
      en: "Hi Jie, I saw your website.\nI'd like a free preview for my business.\n\nMy business: ",
      zh: "你好 Jie，我看到你的网站。\n我想为我的生意做一个免费预览。\n\n我的生意："
    },
    plan: {
      en: "Hi Jie, I saw your website.\nPlease tell me when jieAI is ready.\n\nMy website: ",
      zh: "你好 Jie，我看到你的网站。\njieAI 准备好时请通知我。\n\n我的网站："
    }
  },

  instagramHandle: "jiebuilds",

  /* Prices in S$ (plain numbers). The text below the price comes from i18n.js. */
  websitePrice: 250,
  extraRoundPrice: 50,          /* an extra round of changes, and an extra edit after launch */
  hostingPrice: 50,             /* Hosting plan, S$ a month */
  carePrice: 150,               /* Full care plan, S$ a month */
  plan: { price: 50, credits: 100 },

  /* Prices are written in S$ and shown in the visitor's own currency by currency.js (settings copied from the old site). */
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

  /* Real projects only. */
  projects: [
    {
      name: "OneStop Cooling",
      type: "Aircon servicing, Sengkang. Live website with a price calculator.",
      typeZh: "盛港冷气保养。含价格计算器的已上线网站。",
      image: "work/onestop-cooling.webp",
      url: "https://onestopcooling.online/"
    },
    {
      name: "Winter Cool Air-Con",
      type: "Aircon servicing and chemical wash, Singapore. Live website with a price calculator.",
      typeZh: "新加坡冷气保养与化学清洗。含价格计算器的已上线网站。",
      image: "work/winter-cool.webp",
      url: "https://wintercoolaircon.com/"
    }
  ]
};
