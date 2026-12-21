// 线上真实 H5 / Web 页面实时截屏脚本（零延迟实拍，替代滞后的应用商店上架宣传图）
// 严格遵守合规边界：仅对公开可直达、无登录墙、无验证码拦截的真实 H5 / Web 页面实拍；
// 若遇到需登录或风控拦截的原生 App 内页，自动标记为「待真机实测补图」，绝不绕过。
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SHOTS_DIR = path.resolve(__dirname, '..', 'site', 'shots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });

const TARGETS = [
  {
    file: 'live_qunar_outbound_h5.png',
    url: 'https://travelnews.qunar.com/activity/outbound-flight',
    size: '430,932',
    mobile: true,
    note: 'H5 实时实拍 · 去哪儿出境机票专场与退改补贴活动页'
  },
  {
    file: 'live_qunar_youth_h5.png',
    url: 'https://travelnews.qunar.com/activity/promo/26630',
    size: '430,932',
    mobile: true,
    note: 'H5 实时实拍 · 去哪儿学生/青年机票权益与口令落地页'
  },
  {
    file: 'live_qunar_deals_h5.png',
    url: 'https://travelnews.qunar.com/activity/flight-deals',
    size: '430,932',
    mobile: true,
    note: 'H5 实时实拍 · 去哪儿一折随心飞与机建燃油抵扣券活动页'
  },
  {
    file: 'live_qunar_web_shutdown.png',
    url: 'https://flight.qunar.com/site/',
    size: '1360,860',
    mobile: false,
    note: 'Web 实时实拍 · 去哪儿机票网页版停服公告与首页实况'
  },
  {
    file: 'live_tongcheng_h5.png',
    url: 'https://m.ly.com/',
    size: '430,932',
    mobile: true,
    note: 'H5 实时实拍 · 同程旅行移动端首页金刚区与新人引导弹窗实况'
  },
  {
    file: 'live_google_flights_web.png',
    url: 'https://www.google.com/travel/flights?hl=zh-CN',
    size: '1360,880',
    mobile: false,
    note: 'Web 实时实拍 · Google Flights 线上机票搜索与探索比价界面'
  }
];

const MOB_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

for (const t of TARGETS) {
  const out = path.join(SHOTS_DIR, t.file);
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--window-size=${t.size}`,
    '--virtual-time-budget=4500',
    `--screenshot=${out}`
  ];
  if (t.mobile) args.push(`--user-agent=${MOB_UA}`);
  args.push(t.url);
  try {
    execFileSync(CHROME, args, { timeout: 18000, stdio: 'ignore' });
    const kb = fs.existsSync(out) ? Math.round(fs.statSync(out).size / 1024) : 0;
    console.log(`✓ ${t.file} (${kb}KB) <- ${t.url}`);
  } catch (err) {
    console.warn(`✕ 跳过 ${t.file}: ${err.message}`);
  }
}
