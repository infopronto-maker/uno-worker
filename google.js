import app from "./worker.js";

const TAG = '<meta name="google-site-verification" content="c1xqmiVXZvmfJj-0g7Sjn0an7tbTJoxD5J_H9aFaKbs" />';

const COUNTER = String.raw`<script>
(function () {
  var url = "https://htnwqazenpsveduqdiej.supabase.co/rest/v1/rpc/contar";
  var key = "sb_publishable_ATsku3asLh0VnK8q6Xojzw_eCqYhJED";
  var ruta = location.pathname.replace(/\/+$/, "");

  function contar(tipo) {
    fetch(url, {
      method: "POST",
      keepalive: true,
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_ruta: ruta, p_tipo: tipo })
    }).catch(function () {});
  }

  contar("visita");

  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("a,button");
    if (!el) return;
    var href = el.getAttribute("href") || "";
    var text = el.textContent || "";
    if (/compartir/i.test(text) || /wa\.me\/\?|send\?text=/i.test(href)) contar("compartir");
    else if (/wa\.me|whatsapp/i.test(href) || /whatsapp/i.test(text)) contar("whatsapp");
    else if (/^tel:/i.test(href) || /llamar/i.test(text)) contar("llamar");
    else if (/google\.[a-z.]+\/maps|maps\.google|maps\.app/i.test(href) || /c[oó]mo llegar|mapa/i.test(text)) contar("mapa");
  }, true);
})();
</script>`;

export default {
  ...app,
  async fetch(request, env, ctx) {
    const response = await app.fetch(request, env, ctx);
    const path = new URL(request.url).pathname;
    const type = response.headers.get("content-type") || "";
    const home = path === "/";
    const ficha = /^\/co\/[a-z0-9-]+\/[a-z0-9-]+\/?$/.test(path);
    if (request.method !== "GET" || response.status !== 200 || !type.includes("text/html") || (!home && !ficha)) {
      return response;
    }

    let html = await response.text();
    if (home) {
      if (/<head(\s[^>]*)?>/i.test(html)) {
        html = html.replace(/<head(\s[^>]*)?>/i, (head) => head + TAG);
      } else if (/<(meta|title)[\s>]/i.test(html)) {
        html = html.replace(/<(meta|title)[\s>]/i, (first) => TAG + first);
      } else {
        html = TAG + html;
      }
    } else if (html.includes("</body>")) {
      html = html.replace("</body>", () => COUNTER + "</body>");
    } else {
      html += COUNTER;
    }

    const headers = new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("etag");
    return new Response(html, { status: response.status, headers });
  },
};
