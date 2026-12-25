import app from "./worker.js";

const TAG = '<meta name="google-site-verification" content="c1xqmiVXZvmfJj-0g7Sjn0an7tbTJoxD5J_H9aFaKbs" />';

export default {
  ...app,
  async fetch(request, env, ctx) {
    const response = await app.fetch(request, env, ctx);
    const path = new URL(request.url).pathname;
    const type = response.headers.get("content-type") || "";
    if (request.method !== "GET" || path !== "/" || !type.includes("text/html")) {
      return response;
    }

    let html = await response.text();
    if (/<head(\s[^>]*)?>/i.test(html)) {
      html = html.replace(/<head(\s[^>]*)?>/i, (head) => head + TAG);
    } else if (/<(meta|title)[\s>]/i.test(html)) {
      html = html.replace(/<(meta|title)[\s>]/i, (first) => TAG + first);
    } else {
      html = TAG + html;
    }

    const headers = new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("etag");
    return new Response(html, { status: response.status, headers });
  },
};
