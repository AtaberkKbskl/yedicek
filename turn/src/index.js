// Yedi Çek online oyunu için kısa ömürlü TURN kimliği verir.
// Gizli anahtar yalnızca burada durur: wrangler secret put TURN_KEY_ID / TURN_KEY_API_TOKEN
// Oyunda hesap olmadığından istekler IP başına sınırlanır ve kimlik birkaç saatte geçersizleşir.
const TTL = 4 * 60 * 60;
const HEADERS = {
  // iOS uygulaması sayfayı dosyadan açtığı için kaynağı "null"; bu yüzden kaynak kısıtlanmaz
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': 'no-store',
};
const json = (body, status = 200) => Response.json(body, { status, headers: HEADERS });

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/ice') return json({ error: 'not found' }, 404);
    if (request.method !== 'GET') return json({ error: 'method' }, 405);
    const ip = request.headers.get('CF-Connecting-IP') || 'yok';
    const { success } = await env.LIMIT.limit({ key: ip });
    if (!success) return json({ error: 'too many requests' }, 429);

    const res = await fetch(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttl: TTL }),
      },
    );
    if (!res.ok) return json({ error: 'turn' }, 502);
    const { iceServers } = await res.json();
    return json({ iceServers });
  },
};
