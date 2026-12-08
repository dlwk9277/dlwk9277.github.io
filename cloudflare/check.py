#!/usr/bin/env python3
"""Compare a copy of the site with the live one, address by address.

    python3 cloudflare/check.py https://jiebuilds.YOURNAME.workers.dev

Checks status codes, redirects and page contents. Changes nothing.
Run it BEFORE the switch (afterwards the live site and the copy are the same thing).
"""
import hashlib
import subprocess
import sys
import urllib.error
import urllib.request

LIVE = "https://jiebuilds.com"
DEMOS = ["winter-cool-preview", "city-ac-preview", "onestop-cooling-preview", "goodair-preview",
         "eletec-preview", "eletec-arrival-preview", "eletec-lift-preview",
         "ah-boon-aircon-preview", "jia-cleaning-preview"]
PATHS = ["/", "/?lang=zh", "/start", "/start/", "/premium", "/premium/", "/connect-domain", "/connect-domain/",
         "/aircon-website-design-singapore/", "/plumber-website-design-singapore/", "/privacy.html", "/privacy",
         "/index.html", "/robots.txt", "/sitemap.xml", "/favicon.ico", "/css/style.css", "/js/config.js",
         "/winter-cool-preview/contact.html", "/winter-cool-preview/contact.html?pay=cards",
         "/eletec-arrival-preview/classic/", "/ig-media/README.md", "/no-such-page", "/no-such-folder/"]
for demo in DEMOS:
    PATHS += ["/" + demo, "/" + demo + "/"]


class Stay(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


opener = urllib.request.build_opener(Stay)


def look(base, path):
    request = urllib.request.Request(base + path, headers={"User-Agent": "site-check", "Accept-Encoding": "identity"})
    try:
        answer = opener.open(request, timeout=30)
    except urllib.error.HTTPError as error:
        answer = error
    except Exception as error:  # no connection, bad certificate
        return ("error", str(error), "")
    where = (answer.headers.get("Location") or "").replace(base, "").replace(LIVE, "")
    body = answer.read()
    digest = hashlib.sha1(body).hexdigest() if answer.code == 200 else ""
    return (answer.code, where, digest)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    base = sys.argv[1].rstrip("/")
    bad = 0
    for path in PATHS:
        live, copy = look(LIVE, path), look(base, path)
        same = live == copy
        bad += not same
        print("%-4s %-5s %s %s" % ("ok" if same else "DIFF", copy[0], path, "-> " + copy[1] if copy[1] else ""))
        if not same:
            print("       live: %s %s" % (live[0], live[1] or ("different content" if live[2] != copy[2] else "")))

    # old github.io links must still land on jiebuilds.com (GitHub does this; we only check it)
    for path in ["/", "/winter-cool-preview/", "/goodair-preview/"]:
        code, where, _ = look("https://dlwk9277.github.io", path)
        good = code == 301
        bad += not good
        print("%-4s %-5s dlwk9277.github.io%s -> jiebuilds.com%s" % ("ok" if good else "DIFF", code, path, where))

    # every file listed in the site's own folder must be there too
    files = subprocess.run(["find", "dist", "-type", "f", "!", "-name", "_headers", "-printf", "/%P\n"],
                           capture_output=True, text=True).stdout.split()
    missing = [f for f in files if look(base, f)[0] != 200]
    bad += len(missing)
    print("\nown files: %d checked, %d missing %s" % (len(files), len(missing), " ".join(missing[:10])))
    print("RESULT: %s" % ("all good" if not bad else "%d problem(s)" % bad))
    sys.exit(1 if bad else 0)


main()
