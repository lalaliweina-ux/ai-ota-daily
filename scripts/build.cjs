// 用法：
//   node scripts/build.cjs                      校验全部日报并生成 site/data.js
//   node scripts/build.cjs --feishu 2026-11-24  另外生成 out/feishu-2026-11-24.md（需 config.json 中的 siteUrl）
const fs = require('node:fs');
const path = require('node:path');
const lib = require('./lib.cjs');

const args = process.argv.slice(2);
const feishuIndex = args.indexOf('--feishu');
const feishuDate = feishuIndex >= 0 ? args[feishuIndex + 1] : null;

const platforms = lib.loadPlatforms();
const reports = lib.loadReports();
const { errors, warnings } = lib.validateAll(platforms, reports);
warnings.forEach(w => console.warn(`提示：${w}`));
if (errors.length) {
  errors.forEach(e => console.error(`错误：${e}`));
  process.exit(1);
}

const data = lib.buildSiteData(platforms, reports, new Date().toISOString());
const serialized = lib.serializeSiteData(data);
const size = Buffer.byteLength(serialized);
if (size > 10 * 1024 * 1024) throw new Error(`site/data.js 为 ${(size / 1048576).toFixed(1)}MB，超过托管单文件 10MB 上限，需要拆分旧日报`);
if (size > 8 * 1024 * 1024) console.warn(`提示：site/data.js 已到 ${(size / 1048576).toFixed(1)}MB，接近 10MB 上限，请尽快拆分旧日报`);
fs.writeFileSync(path.join(lib.ROOT, 'site', 'data.js'), serialized);
// 浏览器会缓存同名 data.js，每次构建给引用加上版本号，发布后打开页面就是最新一期
const indexFile = path.join(lib.ROOT, 'site', 'index.html');
const version = data.builtAt.replace(/\D/g, '').slice(0, 14);
const indexHtml = fs.readFileSync(indexFile, 'utf8');
const versioned = indexHtml.replace(/src="(data|app)\.js(\?v=\d+)?"/g, `src="$1.js?v=${version}"`).replace(/href="style\.css(\?v=\d+)?"/, `href="style.css?v=${version}"`);
if (!versioned.includes(`data.js?v=${version}`)) throw new Error('site/index.html 中没有找到 data.js 引用');
fs.writeFileSync(indexFile, versioned);
console.log(`site/data.js 已生成：${reports.length} 期日报，${data.reports.reduce((n, r) => n + r.items.length, 0)} 条（版本 ${version}）`);

if (feishuDate) {
  const entry = reports.find(r => r.report.date === feishuDate);
  if (!entry) throw new Error(`没有 ${feishuDate} 的日报`);
  const config = JSON.parse(fs.readFileSync(path.join(lib.ROOT, 'config.json'), 'utf8'));
  if (!config.siteUrl) throw new Error('config.json 缺少 siteUrl，请先发布站点');
  const text = lib.renderFeishu(entry.report, platforms, config.siteUrl, config.feishu?.triggeredBy);
  fs.mkdirSync(path.join(lib.ROOT, 'out'), { recursive: true });
  const out = path.join(lib.ROOT, 'out', `feishu-${feishuDate}.md`);
  fs.writeFileSync(out, text);
  console.log(`飞书概览已生成：${out}（${text.length} 字）`);
  const card = JSON.stringify(lib.renderFeishuCard(entry.report, platforms, config.siteUrl, config.feishu?.triggeredBy));
  const cardOut = path.join(lib.ROOT, 'out', `feishu-card-${feishuDate}.json`);
  fs.writeFileSync(cardOut, card);
  console.log(`飞书卡片已生成：${cardOut}（${Buffer.byteLength(card)} 字节）`);
  if (config.feishu?.outboxDir) {
    // LarkCli 只接受相对其工作目录的 @文件 路径，所以另存一份到会话工作目录
    fs.mkdirSync(config.feishu.outboxDir, { recursive: true });
    const outbox = path.join(config.feishu.outboxDir, `feishu-card-${feishuDate}.json`);
    fs.writeFileSync(outbox, card);
    console.log(`发送副本：${outbox}`);
  }
}
