/* Runs only when no uploaded file matches the address exactly.
   1. Behaves like GitHub Pages: /folder/ shows its index.html, /folder adds the slash,
      /privacy shows privacy.html.
   2. Everything else (the client demos and ig-media, which are separate GitHub repos)
      is passed on to GitHub Pages, so it stays up to date without redeploying. */
const LIVE = "https://jiebuilds.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // the temporary address, or a test on this computer
    const temporary = url.hostname.endsWith(".workers.dev") || url.hostname === "localhost" || url.hostname === "127.0.0.1";

    if (request.method === "GET" || request.method === "HEAD") {
      const own = await ownPage(url, request, env);
      if (own) return temporary ? noIndex(own) : own;
    }

    // On jiebuilds.com, fetch(request) goes to the origin in Cloudflare DNS: GitHub Pages.
    if (!temporary) return fetch(request);

    // The temporary address has no origin, so ask the live site, and keep redirects on this address.
    const answer = await fetch(new Request(LIVE + url.pathname + url.search, request), { redirect: "manual" });
    const out = noIndex(answer);
    const to = out.headers.get("Location");
    if (to) out.headers.set("Location", to.replace(/^https?:\/\/jiebuilds\.com/, url.origin));
    return out;
  }
};

async function ownPage(url, request, env) {
  const path = url.pathname;
  const file = async (name) => {
    const answer = await env.ASSETS.fetch(new Request(new URL(name, url.origin), request));
    return answer.status === 404 ? null : answer;
  };
  if (path.endsWith("/")) return file(path + "index.html");
  const page = await file(path + ".html");
  if (page) return page;
  if (await file(path + "/index.html")) {
    return new Response(null, { status: 301, headers: { Location: url.origin + path + "/" + url.search } });
  }
  return null;
}

/* keep the temporary copy out of Google */
function noIndex(answer) {
  const out = new Response(answer.body, answer);
  out.headers.set("X-Robots-Tag", "noindex");
  return out;
}
