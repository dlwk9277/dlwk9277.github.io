# Jie: freelance website

Live site: **https://jiebuilds.com/** (GitHub Pages, repo `dlwk9277/dlwk9277.github.io`, branch `main`).

## How the site is built (updated 2026-12-16)

The **home page (`/`) and `/jieai/` are a React + Three.js build**, not hand-written HTML. Their source is **not in this repo**: it is `~/sites/jiebuilds-react` on the server. This repo holds only the built files. **Do not edit `assets/main-*.js`, `assets/Pages-*`, `assets/PhoneScene-*`, `assets/jieai-*`**: they are overwritten on every build.

The other pages are still plain HTML, CSS and JavaScript with no build step: `start/` (intake form), `connect-domain/` (setup guide), `privacy.html`, `404.html`. The `premium/` page is built by the studio agent (see below).

```
index.html        Home page shell: title, description, canonical, robots, schema (JSON-LD) live HERE; the page itself is the React build
jieai/index.html  jieAI page shell (same build)
assets/           Built React files (hashed names) + images, icons, fonts, guide videos, share image
config.js         ← YOUR SETTINGS for the home page: WhatsApp number + messages, prices, plan, currency, Instagram, work example
currency.js, whatsapp.js, whatsapp.css   used by the home page
fonts/, work/     fonts and the client example image used by the home page
privacy.html, 404.html, start/, connect-domain/   plain pages (they use js/ and css/)
js/, css/         scripts and styles for the plain pages only (the home page no longer uses js/site.js or css/style.css)
robots.txt, sitemap.xml, llms.txt   For Google and AI readers
```

### Change a price, number, link or WhatsApp message on the home page
Edit **`config.js`** here (plain file, no build needed): `websitePrice`, `extraRoundPrice`, `hostingPrice`, `carePrice`, `plan`, `whatsappNumber`, `whatsappMessages`, `instagramHandle`, `currency`, `projects`. Prices are also written in the words of the page (`src/i18n.js`, `src/content.js` in `~/sites/jiebuilds-react`) and in the `<meta>` lines of `index.html`, so change them together.

### Change the words, the design or the phone animation
Work in `~/sites/jiebuilds-react` (its README lists every file), then:
```bash
cd ~/sites/jiebuilds-react && npm run build        # makes dist/
```
Then copy the new hashed files from `dist/assets/` into this repo's `assets/`, delete the old hashed `main-*`, `Pages-*`, `PhoneScene-*`, `jieai-*` files, and change the file names in the three `<script>`/`<link>` lines of `index.html` and `jieai/index.html`. **Keep this repo's `index.html` head** (it has the SEO tags; the build's own `index.html` is `noindex` and is for previews only). Last done 2026-12-16 (`3787185`).

### The phone on the home page
One 3D phone for the whole page. It opens zoomed in, settles into the hero, then turns once per scroll step. Screen 0 is the hero ("More enquiries."); screens 1 to 4 match the four steps (fill in the form, free preview, pay 50%, live in 7 days). Screens are drawn in `src/screens.js`; the order must match the steps in `src/content.js` (`how`). Colours: the logo's J blue `#AFC6EE` is the accent on the phone, the story buttons, the price band and the after-launch buttons.

---

## Notes below this line: older notes, check before use

Sections 3 to 5, 7 and 8 and the two phone sections at the end were written for the previous plain-HTML home page (replaced 2026-12-15 and again 2026-12-16). Their file names (`js/config.js`, `js/site.js`, `css/style.css`, sale calendar, calculator, testimonials, animations) no longer apply to the home page. The Photo rule, the intake form, setup guide, Premium, jieAI chat, SEO and GEO sections still apply.


## 1. Photo

No photo of Jie is used on the site (Jie, 2026-12-15). The contact section shows the Jie Builds logo instead. Do not add `assets/darren.jpg`.

## 2. Add your Instagram handle

In `js/config.js`, find:

```js
instagramHandle: "",
```

Type your handle **without the @**:

```js
instagramHandle: "jiebuilds",
```

The Instagram link appears in the footer automatically. While it's empty, the link stays hidden.

## 3. Set up the Meta Pixel (for Instagram ads)

The Pixel lets Meta tell you which ads lead to WhatsApp messages. The site fires a **`Contact`** event every time someone taps any WhatsApp button.

**Create the Pixel**
1. Go to [business.facebook.com/events_manager](https://business.facebook.com/events_manager) (Meta Events Manager). Log in with the account that runs your ads.
2. Click **Connect data sources**, choose **Web**, then **Meta Pixel**, and give it a name (e.g. "Jie website").
3. When it asks for your website, enter `https://jiebuilds.com`. When it offers ways to install the code, **choose to install the code manually**, then close the setup. You don't need to copy its code, because the site already includes it.
4. Your **Pixel ID** is the long number shown under the Pixel's name in Events Manager (for example `123456789012345`).

**Paste it into the site**

In `js/config.js`, change:

```js
metaPixelId: "YOUR_PIXEL_ID",
```

to your number (keep the quotes):

```js
metaPixelId: "123456789012345",
```

Push to GitHub (step 6). While it still says `YOUR_PIXEL_ID`, the Pixel does **not** load at all.

**Check it works**
1. Install the free **Meta Pixel Helper** extension for Chrome.
2. Open https://jiebuilds.com/ and click the extension icon. You should see your Pixel ID with a **PageView** event.
3. Tap any WhatsApp button. Pixel Helper should now also show a **Contact** event.
4. In Events Manager, the **Test events** tab shows events live as you browse.

When you set up an ad campaign aimed at messages or leads, choose this Pixel and the **Contact** event as the conversion.

## 4. Change prices, packages or WhatsApp messages

All in `js/config.js`:

- **Price:** one package, **Website**, in the `packages` list. `price` is the price (S$250 flat since 2026-12-10). `oldPrice` is optional: only add it, with `saleEvents`, to run a sale. Type plain numbers with no `S$` and no commas.
- **"See your price":** the `calculator` block. `plans` are the three answers to "after launch" (Self-host S$0, Hosting S$50/month, Full care S$150/month; nothing is picked for the visitor); `included` is the list on the result; `extraRoundPrice` is the price of a third change round. Every text has an English field and a Chinese field ending in `Zh`. The `hosting` block holds the extra-edit price (S$50) and repeats the other numbers for reference.
- **Other WhatsApp messages:** the `whatsappMessages` block. `contact` is the bottom section and `floating` is the round button. Write them normally; the site handles the link encoding.
- **WhatsApp number:** `whatsappNumber: "6592778104"`, as country code + number, digits only. This updates every button and the number shown on the page. If you ever change it, also find-and-replace `6592778104` and `+65 9277 8104` in `index.html`, `privacy.html`, `404.html` and `start/index.html` (fallback links and Google's business details). The comment in `config.js` lists the exact spots.

> If you change a price or a promise, also update the text copies: the `<meta name="description">` line and `priceRange` / `lowPrice` / `highPrice` near the top of the home, aircon and plumber pages; the `S$250` price there and in `js/i18n.js`; the `<noscript>` block under "See your price" on those three pages; the FAQ answers (English in the pages, 中文 in `js/i18n.js` and `data-zh`); and the "how it works" steps. The share image `assets/og-image.png` also shows the range; its source is kept outside this repo (`~/sites/brand/og/`), so ask for a re-render. After changing the image, bump `?v=` on the `og:image` and `twitter:image` lines so WhatsApp and Facebook fetch the new one.

### Sale calendar (the discount changes by itself)

The discount is shown as the current Singapore sale: "Christmas sale: from S$280 (usual S$500) · until 31 Dec", in the blue bar that floats at the top of the page while visitors scroll, and as the crossed-out price in "See your price". The site picks the sale from today's date (Singapore time), so you don't need to change anything when a sale ends.

- The list is `saleEvents` in `js/config.js`. Each line has a name, a first day and a last day.
- It runs to the end of 2027. **Before it runs out, add next year's sales** (copy a line, change the name and dates).
- Chinese New Year, Hari Raya and Deepavali move every year: check the dates on mom.gov.sg ("public holidays").
- Between sales the banner names the next sale and its start date.
- **Refer a friend:** `referral.amount` in `js/config.js` (0 hides the strip and the note on the price result). The terms are the last FAQ question on the home, aircon and plumber pages (EN in the page, 中文 in `data-zh`).
- **Sale lengths:** big events (Christmas, Chinese New Year, Hari Raya, Great Singapore Sale, National Day) run about a month; small events run one week. Keep gaps between them.
- **Days not on the list show full prices** (about 150 days in 2027, including all of July). Charge the full price on those days, on WhatsApp too, so the "was" price stays real.

### "See your price"

On the home, aircon and plumber pages: one question (what happens after launch), then the package, today's price, the monthly total and what's included. The button, **Get my free preview**, opens the intake form (`/start/?plan=…`), which keeps the answer and the price shown; there is no WhatsApp button here on purpose. The options are `calculator` in `js/config.js` (see section 4); the other words (headings, notes) are near the top of `priceGuide` in `js/site.js`. Without JavaScript, visitors see the `<noscript>` price list in each page.

Near the bottom of those pages, "Need a staff tool or chatbot?" asks visitors to WhatsApp for a quote (no prices). Its words are in the three pages (`pg-ask`, 中文 in `data-zh`); its message is `whatsappMessages.tools`.

## 5. Turn on testimonials (when you have real ones)

Only use **real** words from **real** clients, with their permission.

1. Open `index.html` and search for `TESTIMONIALS`.
2. Delete the line `<!-- TESTIMONIALS: enable when ...` **and** the `-->` line at the end of that block.
3. Replace `Paste the client's exact words here.`, `Client name` and `Business name` with the real details. Copy or delete a `<figure class="quote">…</figure>` block to add or remove a review.
4. Push to GitHub.

## 6. Push updates to GitHub and check the live site

From this folder on the server:

```bash
cd ~/dlwk9277.github.io
git add -A
git commit -m "Describe what you changed"
git push
```

Then:
1. Open **github.com/dlwk9277/dlwk9277.github.io**, go to the **Actions** tab, and wait for the "pages build and deployment" run to turn green (usually 1–2 minutes).
2. Open https://jiebuilds.com/ and refresh. If you still see the old version, do a hard refresh (Ctrl+Shift+R) or open it in a private window, because browsers cache pages.

You can also just ask Claude Code to "push my website changes".

## 7. Add a real project to "Recent work"

The **Recent work** section stays hidden until you add at least one project.

1. Take a screenshot of the client's site (ideally **1200 × 900**, under 250 KB) and save it as e.g. `assets/work/tan-aircon.jpg`. Create the `work` folder if it doesn't exist.
2. In `js/config.js`, find `projects: [` and add an entry:

```js
projects: [
  { name: "Tan Aircon Services", type: "Aircon servicing · Website + quote calculator", image: "assets/work/tan-aircon.jpg", url: "https://tanaircon.sg" },
],
```

3. Push to GitHub. The section and its card appear automatically. Add more entries (one per line, each ending with a comma) for more projects.

Only list work you actually did, and ask the client before showing their site.

## 8. Animations (how they work, how to turn them off)

The page has a dark theme with light motion. "More enquiries" has a marker-pen highlight that sweeps in at the start, wipes away as you scroll down and comes back as you scroll up. Headings slide up word by word, sections fade in as you scroll, and the before/after slider gives one small nudge the first time it's on screen.

- **Colours:** all in `:root` at the top of `css/style.css`. Ink black and paper white do most of the work. `--accent` (soft blue) is used as a solid colour (sale bar, quote card, picked options), never as a glow; `--accent-deep` (pen blue) is only the highlight behind "More enquiries". Keep it flat: no glows, gradients or grid backdrops.
- The rest of the motion lives at the bottom of `css/style.css` (the **MOTION** part) and `js/site.js` (the **MOTION** part).
- Visitors whose phone is set to "reduce motion" get a still page. So does anyone without JavaScript.
- **To switch all motion off:** in `index.html`, delete the small `<script>` block near the top that says `h.classList.add("motion")`.
- **Drag to compare:** the "before" (an old static site) and "after" (a clean site) in the browser window are drawn in `index.html` (search for `Same business`). They're an illustration, labelled "Example only".

## 9. Credits

- **Fonts:** [Archivo](https://fonts.google.com/specimen/Archivo) and [Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next), from Google Fonts under the SIL Open Font License. They're served from `assets/fonts/`, so visitors' browsers don't contact Google.
- **WhatsApp and Instagram icons:** [Simple Icons](https://simpleicons.org) (CC0). WhatsApp and Instagram are trademarks of Meta.
- **Images:** no stock photos are used. The browser-window mockup, social share image and icons were made for this site.

---

## After launch: free steps that help you get found

1. **Google Search Console:** go to [search.google.com/search-console](https://search.google.com/search-console), add `https://jiebuilds.com/` as a URL-prefix property, verify it (the HTML tag method works: send the tag to Claude Code to add), then submit `sitemap.xml`.
2. **Google Business Profile:** create one for yourself as a **service-area business** in Singapore (hide your home address), category "Website designer", and link this site.
3. **Your own domain:** done. The site uses `https://jiebuilds.com`, set by the `CNAME` file. If the domain ever changes, update the addresses in `index.html`, `privacy.html`, `robots.txt`, `sitemap.xml` and `CNAME`.
4. **Instagram:** once you set your handle, also add it to the `JSON-LD` block near the top of `index.html` as `"sameAs": ["https://www.instagram.com/yourhandle/"]`.

## Notes for hosting at a different address

All links are relative, so the site also works at `username.github.io/repo-name/`. Only the **404 page** needs a tweak there: open `404.html` and change `var HOME = "/";` to `var HOME = "/repo-name/";`.

---

## Intake form (`/start/`)

Send clients **https://jiebuilds.com/start**. One question per screen, then "Check your answers", then **Send on WhatsApp** (to `whatsappNumber` in `js/config.js`) with **Copy message** as a backup. It uses a `wa.me` link, except when the answers contain emoji (`wa.me` damages them), when it uses `api.whatsapp.com/send`. The client still has to press send, and send their photos in the chat.

- **Questions:** the `QUESTIONS` list at the top of `js/start.js`, English and Chinese side by side. `msg` is the label in the WhatsApp message. The last question (hosting) takes its plans and prices from `calculator.plans` in `js/config.js`.
- **"I will send…" boxes:** a question with `promise` (logo "Yes", photos) can't be passed until the box is ticked. The last two screens list what to send.
- **Styles:** `css/start.css`. After changing either file, bump its `?v=` in `start/index.html`.
- **Saved answers:** kept only in the visitor's browser (nothing goes to a server). "Start over" clears them.
- The page is hidden from Google (`noindex`). The header, top and "See your price" buttons on the home, aircon and plumber pages lead here, as does "Start your website" in the footers.
- **Where WhatsApp is offered:** the form's last screen, the round button bottom right, the "Talk to Jie" section, the tools block and the footer. Keep it off the price result and the form's questions, so visitors finish the form.
- From "See your price" the hosting question is skipped (already answered) and the message adds the price shown. The Meta Pixel doesn't load here, so form sends aren't counted as `Contact` events.

## Setup guide (`/connect-domain/`)

For clients who host their own site: a GitHub account, GitHub Pages, then a Namecheap domain and HTTPS. 30 steps with 28 real screenshots, one step at a time, in English and 中文, with a video of the whole setup on top.

- **Words, steps and zoom areas:** `~/sites/video/connect-guide/steps.js`. After changing it run `node ~/sites/video/connect-guide/gen-page.js` to rewrite the page. Don't edit the steps in `connect-domain/index.html` by hand: it is overwritten.
- **Screenshots:** `assets/guide/shots/01.webp` to `28.webp` (1280x692; `07-zh.webp` is step 7 without the English label). To replace one, keep the size and file name, then change `V` in `gen-page.js` so browsers fetch it again.
- **Page script and styles:** `js/guide.js`, `css/guide.css`.
- **Video:** `assets/guide/video-en.mp4` and `video-zh.mp4`. Chapter start times are in `steps.js` (`parts`).
- The pictures and video use `jiebuilds` and `jiebuilds.com` as an example account and domain.
- **Check now and then** that GitHub's and Namecheap's button names, and GitHub's [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), have not changed. Those limits say Pages is not meant for running an online business or shop.

## Premium page (`/premium/`)

The premium tier: a 3D website for construction, lift and engineering companies, from S$1,500. **https://jiebuilds.com/premium/**

- **`premium/` holds built files only. Do not edit them here.** The source belongs to the studio agent:
  studio's `jiebuilds-premium` project (`app/`) (words and price in `src/copy.js`). Studio builds it and copies the
  result into `premium/`.
- **Standard | Premium switch:** at the top of both pages. On the home page it is the `<nav class="tier">` in
  `index.html`, styled in `css/style.css` (`.tier`; below 1100 px it sits on its own header row, which is why
  `<html>` has `class="has-tier"`). Both pages share the EN / 中文 choice.
- `premium/classic.html` is the plain (no 3D) version of the premium page.
- Never add invented clients, numbers or testimonials, or the basic package price, to the premium page.

## jieAI chat box (setup guide)

jieAI is the AI chat assistant on `/connect-domain/`: `js/chat.js` and `css/chat.css`; logo `assets/jieai.svg` (works on light and dark). It sends the question to
`https://chat.jiebuilds.com/webhook/setup-guide-chat`, which only accepts requests from `https://jiebuilds.com`
(and the test preview). Each request also carries `previous` (the last answered question, max 300 characters, memory only, not after a "private" reply). It must always say it is AI. What `privacy.html#chat` promises: chats kept 90 days,
n8n run history about 14 days, may be read by Google. If the service changes, update that section.

## SEO and GEO (added 2026-12-15)
- Page `<title>`, meta description, Open Graph and the JSON-LD block in `index.html` all repeat the offer and price (S$250, hosting S$50/month, Full care S$150/month). When a price or promise changes, update the visible text, the meta description, the JSON-LD `Offer` entries and the FAQ answers together.
- The `FAQPage` JSON-LD must match the visible FAQ word for word (Google requires structured data to match the page). After editing an FAQ answer, regenerate it: copy the answer into the JSON-LD `acceptedAnswer`, or ask the web agent.
- `robots.txt` names the AI crawlers and allows them. `llms.txt` is optional (Google does not use it) and deliberately has no prices.
- Checklist for client sites: `~/sites/.claude/skills/seo-geo-client-sites/SKILL.md`.

## "How it works": the flipping phone (old embed, now unused)

Before 2026-12-15 this was a separate file (`js/story3d.js`) added to the plain-HTML home. The home page now uses the same phone as the whole page, built in `~/sites/jiebuilds-react`. `js/story3d.js` is no longer loaded by the home page.

## Guides (added 2026-12-29, not yet published)
`/guides/` (hub) plus 6 answer pages are plain HTML made by a script (copy kept only in the web agent's scratch, so edit the HTML directly now). Style: `css/guides.css`. Each page has Article + BreadcrumbList + FAQPage schema that matches its visible text, and a real-URL outbound link or two. Home footer links to `/guides/` (source: `~/sites/jiebuilds-react/src/shared.jsx`, rebuilt 2026-12-29). `jieai/` keeps its own older copy of the built files in `jieai/assets/`, untouched. Prices in guides are written by hand: if a price changes, search `guides/` for `S$`.
