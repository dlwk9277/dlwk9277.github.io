# Jie: freelance website

Live site: **https://jiebuilds.com/**

Plain HTML, CSS and JavaScript. There's no build step: what's in this folder is exactly what GitHub Pages serves.

```
index.html        The main page (all sections)
privacy.html      Privacy notice (Meta Pixel + WhatsApp)
start/            Client intake form: jiebuilds.com/start (see "Intake form" below)
connect-domain/   Setup guide for clients (see "Setup guide" below)
404.html          "Page not found" page
js/config.js      ← YOUR SETTINGS: WhatsApp, prices, Instagram, Pixel, portfolio
js/site.js        Site behaviour (you normally don't need to touch this)
js/intro.js       The 3D phone intro on the home page (see "Phone intro" below)
js/phone3d.js     The 3D phone itself (built file, don't edit by hand)
css/style.css     All styling
assets/           Images, icons, fonts, social share image
robots.txt, sitemap.xml   For Google
```

Almost everything you'll want to change lives in **`js/config.js`**. Open it in any text editor. Keep the quotes `""` and the commas at the end of lines.

---

## 1. Add your photo

1. Choose a friendly, well-lit photo of yourself: head and shoulders, plain background.
2. Crop it to **portrait shape, about 6:7** (for example **600 × 700 pixels**). Keep it under **200 KB**. You can resize and compress it for free at [squoosh.app](https://squoosh.app).
3. Name it exactly **`darren.jpg`** (lowercase).
4. Put it in the **`assets`** folder: `assets/darren.jpg`.
5. Push to GitHub (step 6).

Until the photo exists, the contact section shows a blue "DL" monogram instead.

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

- **Price:** one package, **Website**, in the `packages` list. `price` is the sale price and `oldPrice` is the full price. Type plain numbers with no `S$` and no commas.
- **"See your price":** the `calculator` block. `plans` are the three answers to "after launch" (Self-host S$0, Hosting S$50/month, Full care S$150/month; nothing is picked for the visitor); `included` is the list on the result; `extraRoundPrice` is the price of a third change round. Every text has an English field and a Chinese field ending in `Zh`. The `hosting` block holds the extra-edit price (S$50) and repeats the other numbers for reference.
- **Other WhatsApp messages:** the `whatsappMessages` block. `contact` is the bottom section and `floating` is the round button. Write them normally; the site handles the link encoding.
- **WhatsApp number:** `whatsappNumber: "6592778104"`, as country code + number, digits only. This updates every button and the number shown on the page. If you ever change it, also find-and-replace `6592778104` and `+65 9277 8104` in `index.html`, `privacy.html`, `404.html` and `start/index.html` (fallback links and Google's business details). The comment in `config.js` lists the exact spots.

> If you change a price or a promise, also update the text copies: the `<meta name="description">` line and `priceRange` / `lowPrice` / `highPrice` near the top of the home, aircon and plumber pages; the `S$280 to S$500` range there and in `js/i18n.js`; the `<noscript>` block under "See your price" on those three pages; the FAQ answers (English in the pages, 中文 in `js/i18n.js` and `data-zh`); and the "how it works" steps. The share image `assets/og-image.png` also shows the range; its source is kept outside this repo (`~/sites/brand/og/`), so ask for a re-render. After changing the image, bump `?v=` on the `og:image` and `twitter:image` lines so WhatsApp and Facebook fetch the new one.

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

## Phone intro (first screen of the home page)

One swipe (or scroll, tap or arrow key) turns a 3D phone to face you, three example notifications arrive, and the screen opens into the website, about 4 seconds in all. The page holds still while it plays; a second swipe finishes it straight away. It plays once each time the page is opened.

- **Speed:** edit the times in `TIMES` near the top of `js/intro.js` (milliseconds after the swipe).

- **Words:** English is in `index.html` (search for `id="intro"`). Chinese is in `js/i18n.js` (search for `intro`).
- **The notifications are examples**, and the screen says so. Keep that label.
- **Turn it off:** in `index.html`, delete the line `h.classList.add("intro", "intro-playing");`.
- **Who doesn't see it:** reduced motion, data saver, screens under 600 px tall, links to a section (such as `/#work`), going Back to the page, or no JavaScript. They get the normal page.
- **Change the phone's shape or wallpaper:** edit `~/sites/models/jiebuilds-phone/src/index.js`, run `sh build.sh` there, then `node poster.js` to redo the still picture.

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

The premium tier for construction, lift and other high-value companies: a custom intro video plus an interactive 3D scene, from S$2,000. **https://jiebuilds.com/premium/**. It is not linked from the home page yet (the home page shows the S$280 / S$500 website). To link it, add one link in the footer of `index.html`.

- **Own files only:** `premium/index.html`, `premium/premium.css`, `premium/premium.js`, `premium/config.js`. It never loads `css/style.css`, `js/config.js` or `js/site.js`, so the sale banner, the calculator and the basic prices cannot appear here. Do not add them.
- **Price and words:** written in `premium/index.html` (search for `S$3,000`; it also sits in the description, the share-preview lines and the JSON-LD block near the top). Chinese is the `data-zh` attribute on each element. Have a Chinese speaker proof it. After changing text or prices also check the share image `premium/img/share.jpg` (1200x630) and change `?v=` in the two `og:image` links.
- **WhatsApp:** number and the two pre-filled messages (English, 中文) are in `premium/config.js`. The floating button appears once the first screen's button has scrolled away.
- **Film:** `premium/video/blob-loop.mp4` (11.6 s, no sound, plays at normal speed with about half a second of rest at the join) is fixed behind the whole page and loops the entire time; the text sections sit on a dark veil (`--veil` in `premium.css`) and two empty "windows" show it at full strength. `blob-poster.jpg` (first frame) shows while it loads. It plays even with "reduce motion" or data saver on (Jie's rule); that setting only turns off the first-screen text animation. If a phone refuses to autoplay video (iPhone Low Power Mode) the page draws the same loop from `loop-frames.bin` (174 frames); remake it after changing the film with `node ~/sites/tools/pack-loop-frames.js premium/video/blob-loop.mp4 premium/video/loop-frames.bin 15 480`. Its black is `#0a0b04`, the page's black, so the edges disappear. There are no white sections on this page by design.
- **Showcase:** the Eletec concept demo at `/eletec-lift-preview/` (made by the studio agent, lives in its own repo). The card says "Concept demo" and that the demo has no intro video. Its picture is `premium/img/eletec-concept.webp`.
- **Industries list:** the "Who it's for" section lists ideas for what a 3D scene could show, not past projects. Add real clients only when they exist and agree.
- **Never** add invented clients, numbers or testimonials, a sale banner, a discount, a referral offer or the basic package price to this page.
- **Check after changes:** open it at 375 px wide, in 中文 (`?lang=zh`), with "reduce motion" on, and tap both WhatsApp buttons.
