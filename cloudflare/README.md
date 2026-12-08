# jiebuilds.com on Cloudflare

Cloudflare serves the files from this repo. Anything else (client demos, `ig-media`) is passed on to
GitHub Pages. **Keep GitHub Pages, the `CNAME` file and the demo repos as they are.**

## Part 1: publish to the temporary address (does not touch the live site)

Run in a terminal on the server.

1. In a browser: Cloudflare dashboard > My Profile > API Tokens > Create Token >
   **Edit Cloudflare Workers** template. Copy the token. Treat it like a password.
2. Paste each block:

```
cd ~/dlwk9277.github.io
```

```
read -rsp "Paste Cloudflare token, then Enter: " CLOUDFLARE_API_TOKEN; export CLOUDFLARE_API_TOKEN; echo
```

```
npx --yes wrangler@4.166.0 deploy
```

   If asked to register a `workers.dev` subdomain, say yes and pick a name.
   The last lines show the address: `https://jiebuilds.<your-name>.workers.dev`

3. Check it (put your real address in):

```
python3 cloudflare/check.py https://jiebuilds.YOURNAME.workers.dev
```

4. Forget the token:

```
unset CLOUDFLARE_API_TOKEN
```

To publish again after changing the site: commit, then repeat steps 2 to 4.

## Part 2: switch the live site (LATER, only when you decide)

1. SSL/TLS > Overview: mode **Full**. Not "Flexible" (redirect loop). Not "Full (strict)": GitHub
   cannot renew its certificate behind Cloudflare (current one ends 23 Feb 2027), and the demos would
   then show error 526.
2. `www` is already Proxied and redirects to `jiebuilds.com` (checked 8 Dec 2026). Leave it. Check:
   `curl -sI https://www.jiebuilds.com/start/` should show `301` to `https://jiebuilds.com/start/`.
3. SSL/TLS > Edge Certificates: **Always Use HTTPS** on.
4. Security > Bots: leave Bot Fight Mode off (Meta must be able to fetch `ig-media` pictures).
5. DNS: change the four `A` records for `jiebuilds.com` to **Proxied** (orange).
   Do not change where they point. Do not touch the MX or TXT records.
6. Add this line inside `wrangler.jsonc`, then publish again (Part 1):

```
"routes": [{ "pattern": "jiebuilds.com/*", "zone_name": "jiebuilds.com" }],
```

7. Check: home page, one demo, `https://www.jiebuilds.com/`, and one Instagram staging run.

From then on, a push to GitHub no longer updates the main site: publish with Part 1.
(Demos and `ig-media` still update by pushing.)

**Undo:** delete the route (Workers & Pages > jiebuilds > Settings > Domains & Routes), then set the
DNS records back to **DNS only**.
