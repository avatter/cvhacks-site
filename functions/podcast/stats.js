// Private download statistics: /podcast/stats?key=STATS_KEY (environment variable).
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function table(title, head, rows) {
  return `<h2>${esc(title)}</h2><table><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>` +
    rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('') + '</table>';
}

export async function onRequestGet({ request, env }) {
  const key = new URL(request.url).searchParams.get('key');
  if (!env.STATS_KEY || key !== env.STATS_KEY) return new Response('Not found', { status: 404 });
  if (!env.STATS) return new Response('No database bound as STATS', { status: 500 });
  const q = (sql) => env.STATS.prepare(sql).all().then(r => r.results);
  const where = "WHERE source != 'Bots'"; // older rows only; bots are no longer stored
  const [eps, chapters, days, sources, total] = await Promise.all([
    q(`SELECT file, SUM(n) t, SUM(CASE WHEN day >= date('now','-6 days') THEN n ELSE 0 END) w FROM downloads ${where} AND file LIKE 'cvhacks-podcast%' GROUP BY file ORDER BY file`),
    q(`SELECT file, SUM(n) t, SUM(CASE WHEN day >= date('now','-6 days') THEN n ELSE 0 END) w FROM downloads ${where} AND file NOT LIKE 'cvhacks-podcast%' GROUP BY file ORDER BY t DESC`),
    q(`SELECT day, SUM(CASE WHEN file LIKE 'cvhacks-podcast%' THEN n ELSE 0 END) p, SUM(CASE WHEN file NOT LIKE 'cvhacks-podcast%' THEN n ELSE 0 END) c FROM downloads ${where} GROUP BY day ORDER BY day DESC LIMIT 30`),
    q(`SELECT source, SUM(n) t FROM downloads ${where} GROUP BY source ORDER BY t DESC`),
    q(`SELECT MIN(day) since, SUM(n) t FROM downloads ${where}`),
  ]);
  const name = f => f.replace(/\.mp3$/, '').replace(/^cvhacks-podcast-ep0?/, 'Episode ').replace(/^cvhacks-podcast-01-.*/, 'Overview (50 min)').replace(/-[0-9a-f]{8}$/, '');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>CV HACKS audio stats</title>
<style>body{font:15px/1.45 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#111}
table{border-collapse:collapse;width:100%;margin-bottom:1.5rem}td,th{border-bottom:1px solid #ddd;padding:.35rem .5rem;text-align:left}
.n,th:not(:first-child){text-align:right}h1{margin-bottom:.2rem}p{color:#555}</style></head><body>
<h1>CV HACKS audio downloads</h1>
<p>Counted since ${esc(total[0]?.since || '–')}: ${esc(total[0]?.t || 0)} downloads (bots and crawlers are not counted). Apple Podcasts and other apps download directly from cvhacks.com; Spotify keeps its own copy, so Spotify listens appear only in Spotify for Creators.</p>
${table('Podcast episodes', ['Episode', 'Last 7 days', 'Total'], eps.map(r => [name(r.file), r.w, r.t]))}
${table('Chapter audio', ['Chapter', 'Last 7 days', 'Total'], chapters.map(r => [name(r.file), r.w, r.t]))}
${table('By app', ['App', 'Total'], sources.map(r => [r.source, r.t]))}
${table('By day', ['Day', 'Podcast', 'Chapters'], days.map(r => [r.day, r.p, r.c]))}
</body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}
