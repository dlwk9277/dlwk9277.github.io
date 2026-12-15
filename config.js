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

  /* Real projects only. */
  projects: [
    {
      name: "OneStop Cooling",
      image: "work/onestop-cooling.webp",
      url: "https://onestopcooling.online/"
    }
  ]
};
