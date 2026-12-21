// 官方一手发版监测脚本：调用 Apple App Store 官方公开接口 (itunes.apple.com)
// 自动获取国内外核心航旅竞品最新发版号、发版时间、官方 What's New 新功能说明与真实商店界面截图
const fs = require('node:fs');
const path = require('node:path');

const APPS = [
  { platform: 'fliggy', term: '飞猪旅行', country: 'cn', expect: '飞猪' },
  { platform: 'tongcheng', term: '同程旅行', country: 'cn', expect: '同程' },
  { platform: 'qunar', term: '去哪儿旅行', country: 'cn', expect: '去哪儿' },
  { platform: 'umetrip', term: '航旅纵横', country: 'cn', expect: '航旅纵横' },
  { platform: 'zhixing', term: '智行火车票', country: 'cn', expect: '智行' },
  { platform: 'skyscanner', term: 'Skyscanner Flights', country: 'us', expect: 'Skyscanner' },
  { platform: 'expedia', term: 'Expedia Hotels Flights', country: 'us', expect: 'Expedia' },
  { platform: 'booking', term: 'Booking.com', country: 'us', expect: 'Booking' },
  { platform: 'agoda', term: 'Agoda', country: 'us', expect: 'Agoda' },
  { platform: 'klook', term: 'Klook Travel', country: 'us', expect: 'Klook' }
];

async function fetchOne(cfg) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(cfg.term)}&country=${cfg.country}&entity=software&limit=3`;
  const res = await fetch(url, { headers: { 'User-Agent': 'FlightUED-Radar/2.0' } });
  const json = await res.json();
  const hit = (json.results || []).find(r => (r.trackName || '').toLowerCase().includes(cfg.expect.toLowerCase())) || json.results?.[0];
  if (!hit) return null;
  const hiShots = (hit.screenshotUrls || []).slice(0, 3).map(u =>
    u.replace(/\/\d+x\d+bb\.(jpg|png)$/i, '/600x1300bb.$1')
  );
  return {
    platform: cfg.platform,
    appName: hit.trackName,
    version: hit.version,
    releaseDate: (hit.currentVersionReleaseDate || '').slice(0, 10),
    releaseNotes: (hit.releaseNotes || '').trim(),
    storeUrl: hit.trackViewUrl,
    screenshots: hiShots
  };
}

async function main() {
  const results = [];
  for (const cfg of APPS) {
    try {
      const item = await fetchOne(cfg);
      if (item) results.push(item);
    } catch (err) {
      console.warn(`跳过 ${cfg.term}: ${err.message}`);
    }
  }
  results.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  const outPath = path.resolve(__dirname, '..', 'data', 'appstore-live.json');
  fs.writeFileSync(outPath, JSON.stringify({
    fetchedAt: new Date().toISOString(),
    source: 'Apple App Store Official iTunes Lookup API (100% 一手真实发版记录与官方上传实机截图)',
    apps: results
  }, null, 2));
  console.log(`已获取 ${results.length} 款竞品 App 一手官方发版记录与真实截图 -> ${outPath}`);
}

main();
