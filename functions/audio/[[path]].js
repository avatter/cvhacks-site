// Counts audio downloads (podcast episodes and chapter audio) in the D1 database bound as STATS.
// Stores only day, file name, a rough app category and a number. No IP address, no full user agent.
// Bots and crawlers are not stored.
// If the STATS binding is missing or the database fails, the file is served as usual.

const BOTS = /bot\b|bot\/|crawl|spider|slurp|curl|wget|python|go-http-client|axios|node-fetch|headless|lighthouse|facebookexternalhit|preview|monitor|check|feedfetcher|podcastindex|podnews|podscan/i;

function source(ua) {
  ua = ua || '';
  if (!ua || BOTS.test(ua)) return null; // bots and crawlers are not counted at all
  if (/AppleCoreMedia|Podcasts\/|iTunes|Apple ?Podcasts/i.test(ua)) return 'Apple Podcasts';
  if (/Spotify/i.test(ua)) return 'Spotify';
  if (/Overcast/i.test(ua)) return 'Overcast';
  if (/Pocket ?Casts/i.test(ua)) return 'Pocket Casts';
  if (/Castro/i.test(ua)) return 'Castro';
  if (/AntennaPod/i.test(ua)) return 'AntennaPod';
  if (/Podcast ?Addict/i.test(ua)) return 'Podcast Addict';
  if (/YouTube|GoogleChirp/i.test(ua)) return 'Google/YouTube';
  if (/AmazonMusic|Audible|Alexa/i.test(ua)) return 'Amazon';
  if (/Mozilla\//.test(ua)) return 'Browser';
  return 'Other';
}

export async function onRequest(context) {
  const { request, env } = context;
  const res = await context.next();
  try {
    const url = new URL(request.url);
    const range = request.headers.get('Range');
    // One download = a GET for the whole file or for a range that starts at byte 0.
    // "bytes=0-1" is a size probe some apps send first, so it does not count.
    const counts = request.method === 'GET' && res.status < 400 && url.pathname.endsWith('.mp3') &&
      (!range || (/^bytes=0-/.test(range) && range !== 'bytes=0-1'));
    const src = source(request.headers.get('User-Agent'));
    if (counts && src && env.STATS) {
      const file = url.pathname.split('/').pop();
      const day = new Date().toISOString().slice(0, 10);
      context.waitUntil(env.STATS.prepare(
        'INSERT INTO downloads (day, file, source, n) VALUES (?1, ?2, ?3, 1) ' +
        'ON CONFLICT (day, file, source) DO UPDATE SET n = n + 1'
      ).bind(day, file, src).run().catch(() => {}));
    }
  } catch (e) { /* never break audio delivery */ }
  return res;
}
