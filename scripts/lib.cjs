const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MODULES = {
  list: '列表页',
  middle: '中间页',
  fill: '填写页',
  campaign: '营销活动页',
  ai: 'AI 产品',
  feature: '新功能',
  industry: '行业动态',
};
const KINDS = { new: '新动态', baseline: '现状' };
const CHANNELS = { app: 'APP', web: '网页/H5', all: '全渠道', unknown: '未注明' };
const CONFIDENCE = { high: '已核实', mid: '部分核实', low: '待核实' };
const FEISHU_LIMIT = 6000;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const DAY_OR_MONTH = /^\d{4}-\d{2}(-\d{2})?$/;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function loadPlatforms(root = ROOT) {
  return readJson(path.join(root, 'data', 'platforms.json'));
}

function loadReports(root = ROOT) {
  const dir = path.join(root, 'data', 'reports');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(name => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))
    .sort()
    .map(name => ({ file: name, report: readJson(path.join(dir, name)) }));
}

function checkUrl(value, where, errors) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) errors.push(`${where}：来源必须是网页地址`);
  } catch {
    errors.push(`${where}：来源地址无效 ${value}`);
  }
}

function nonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateReport(report, file, platformIds, seenIds, errors) {
  const at = file;
  if (!DAY.test(report.date || '')) errors.push(`${at}：date 必须是 YYYY-MM-DD`);
  if (file !== `${report.date}.json`) errors.push(`${at}：文件名必须与 date 一致`);
  const win = report.window || {};
  if (!DAY.test(win.from || '') || !DAY.test(win.to || '') || win.from > win.to) errors.push(`${at}：window.from/to 无效`);
  if (win.to && report.date && win.to > report.date) errors.push(`${at}：window.to 不能晚于日报日期`);
  if (!Array.isArray(report.highlights) || report.highlights.length > 6 || !report.highlights.every(nonEmpty)) errors.push(`${at}：highlights 需为不超过 6 条的文字`);
  for (const key of ['watch', 'gaps']) {
    if (report[key] !== undefined && (!Array.isArray(report[key]) || !report[key].every(nonEmpty))) errors.push(`${at}：${key} 必须是文字列表`);
  }
  if (!Array.isArray(report.items)) {
    errors.push(`${at}：items 必须是列表`);
    return;
  }
  const localIds = new Set();
  for (const [index, item] of report.items.entries()) {
    const where = `${at} items[${index}] ${item.id || ''}`;
    if (!/^[a-z0-9][a-z0-9-]{2,80}$/.test(item.id || '')) errors.push(`${where}：id 只能用小写字母、数字和连字符`);
    if (seenIds.has(item.id)) errors.push(`${where}：id 与其他日报重复`);
    seenIds.add(item.id);
    localIds.add(item.id);
    if (!platformIds.has(item.platform)) errors.push(`${where}：未知平台 ${item.platform}`);
    if (item.aliases !== undefined && (!Array.isArray(item.aliases) || !item.aliases.every(nonEmpty))) errors.push(`${where}：aliases 必须是文字列表`);
    if (item.platform === 'industry') {
      if (!nonEmpty(item.subject)) errors.push(`${where}：行业条目需要 subject（具体主体）`);
      if (!['domestic', 'international'].includes(item.region)) errors.push(`${where}：行业条目需要 region（domestic 或 international），网页按国内/海外筛选`);
    }
    if (!MODULES[item.module]) errors.push(`${where}：未知模块 ${item.module}`);
    if (!KINDS[item.kind]) errors.push(`${where}：kind 只能是 new 或 baseline`);
    if (!CHANNELS[item.channel]) errors.push(`${where}：未知渠道 ${item.channel}`);
    if (!CONFIDENCE[item.confidence]) errors.push(`${where}：confidence 只能是 high/mid/low`);
    for (const key of ['title', 'summary', 'detail', 'insight']) {
      if (!nonEmpty(item[key])) errors.push(`${where}：缺少 ${key}`);
    }
    if (item.date === null) {
      if (!nonEmpty(item.dateNote)) errors.push(`${where}：日期未知时必须写 dateNote 说明`);
      if (item.kind === 'new') errors.push(`${where}：新动态必须有日期`);
    } else if (!DAY_OR_MONTH.test(item.date || '')) {
      errors.push(`${where}：date 必须是 YYYY-MM-DD、YYYY-MM 或 null`);
    } else {
      if (report.date && item.date > report.date) errors.push(`${where}：日期晚于日报日期`);
      const comparable = item.date.length === 10 ? win.from : win.from?.slice(0, 7);
      if (item.kind === 'new' && comparable && item.date < comparable) errors.push(`${where}：新动态早于本期时间范围，应标为 baseline`);
    }
    if (!Array.isArray(item.sources) || !item.sources.length) errors.push(`${where}：至少需要一个来源`);
    else item.sources.forEach((s, i) => {
      if (!nonEmpty(s.name)) errors.push(`${where}：sources[${i}] 缺少名称`);
      checkUrl(s.url, `${where} sources[${i}]`, errors);
    });
    if (item.images !== undefined) {
      if (!Array.isArray(item.images)) errors.push(`${where}：images 必须是数组`);
      else item.images.forEach((img, i) => {
        if (!nonEmpty(img.src)) errors.push(`${where}：images[${i}] 缺少 src`);
        if (img.caption !== undefined && typeof img.caption !== 'string') errors.push(`${where}：images[${i}] caption 需为字符串`);
      });
    }
  }
  if (!report.items.length) {
    if (!nonEmpty(report.note)) errors.push(`${at}：当天没有条目时必须在 note 里说明检索情况`);
    if (!Array.isArray(report.featured) || report.featured.length) errors.push(`${at}：当天没有条目时 featured 应为空列表`);
  } else if (!Array.isArray(report.featured) || report.featured.length < 1 || report.featured.length > 10) errors.push(`${at}：featured 需列出 1～10 条推送重点`);
  else {
    if (new Set(report.featured).size !== report.featured.length) errors.push(`${at}：featured 有重复`);
    for (const id of report.featured) if (!localIds.has(id)) errors.push(`${at}：featured 引用了不存在的条目 ${id}`);
  }
}

function validateAll(platforms, reports) {
  const errors = [];
  const warnings = [];
  const platformIds = new Set(platforms.map(p => p.id));
  const seenIds = new Set();
  for (const { file, report } of reports) validateReport(report, file, platformIds, seenIds, errors);
  const urls = new Map();
  for (const { report } of reports) {
    for (const item of report.items || []) {
      const first = item.sources?.[0]?.url;
      if (!first) continue;
      if (urls.has(first) && urls.get(first) !== report.date && !item.followUp) warnings.push(`${report.date} ${item.id}：主来源已在 ${urls.get(first)} 收录过，若是后续进展请设 followUp: true`);
      if (!urls.has(first)) urls.set(first, report.date);
    }
  }
  return { errors, warnings };
}

function buildSiteData(platforms, reports, builtAt, root = ROOT) {
  const regPath = path.join(root, 'data', 'source-registry.json');
  const appPath = path.join(root, 'data', 'appstore-live.json');
  return {
    builtAt,
    platforms,
    modules: MODULES,
    kinds: KINDS,
    channels: CHANNELS,
    confidence: CONFIDENCE,
    sourceRegistry: fs.existsSync(regPath) ? readJson(regPath) : null,
    appstoreLive: fs.existsSync(appPath) ? readJson(appPath) : null,
    reports: reports.map(r => r.report).sort((a, b) => b.date.localeCompare(a.date)),
  };
}

function serializeSiteData(data) {
  return `window.DAILY_DATA = ${JSON.stringify(data).replace(/</g, '\\u003c')};\n`;
}

function weekday(date) {
  return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][new Date(`${date}T12:00:00+08:00`).getUTCDay()];
}

function itemLink(siteUrl, date, id) {
  const url = new URL(siteUrl);
  url.hash = new URLSearchParams(id ? { d: date, i: id } : { d: date }).toString();
  return url.href;
}

function mdText(value) {
  return String(value).replace(/([\[\]*_`])/g, '\\$1');
}

function renderFeishu(report, platforms, siteUrl, triggeredBy) {
  const names = Object.fromEntries(platforms.map(p => [p.id, p.name]));
  const items = report.items;
  const tracked = platforms.filter(p => p.region !== 'industry');
  const covered = new Set(items.map(i => i.platform).filter(id => id !== 'industry'));
  const fresh = items.filter(i => i.kind === 'new').length;
  const lines = [];
  lines.push(`**机票竞品日报 · ${report.date}（${weekday(report.date)}${weekday(report.date) === '周一' ? '，含周末' : ''}）**`);
  lines.push(`收录 ${items.length} 条：新动态 ${fresh} 条，现状 ${items.length - fresh} 条；覆盖 ${covered.size}/${tracked.length} 个平台。时间范围 ${report.window.from} 至 ${report.window.to}。`);
  if (report.highlights.length) {
    lines.push('', '**今日要点**');
    report.highlights.forEach((h, i) => lines.push(`${i + 1}. ${mdText(h)}`));
  }
  if (report.note) lines.push('', mdText(report.note));
  if (report.featured.length) lines.push('', '**重点条目**');
  for (const id of report.featured) {
    const item = items.find(i => i.id === id);
    const who = item.platform === 'industry' ? item.subject : names[item.platform];
    lines.push(`- 【${mdText(who)}｜${MODULES[item.module]}】${mdText(item.title)}：${mdText(item.summary)} [详情](${itemLink(siteUrl, report.date, item.id)})`);
  }
  if (report.watch?.length) {
    lines.push('', '**待跟进**');
    report.watch.forEach(w => lines.push(`- ${mdText(w)}`));
  }
  lines.push('', `[打开完整日报](${itemLink(siteUrl, report.date)})`);
  lines.push('内容来自公开报道、官方公告和应用说明的核对，不等于 App 实测。');
  if (triggeredBy) lines.push(`由 ${mdText(triggeredBy)} 设置的每日任务自动推送`);
  const text = lines.join('\n');
  if (text.length > FEISHU_LIMIT) throw new Error(`飞书概览 ${text.length} 字，超过 ${FEISHU_LIMIT} 字上限，请减少 featured 或缩短摘要`);
  return text;
}

const CARD_LIMIT = 30 * 1024;

function panel(title, content, expanded = false) {
  return {
    tag: 'collapsible_panel',
    expanded,
    header: {
      title: { tag: 'markdown', content: `**${title}**` },
      icon: { tag: 'standard_icon', token: 'down-small-ccm_outlined', size: '16px 16px' },
      icon_position: 'right',
      icon_expanded_angle: -180,
    },
    border: { color: 'grey', corner_radius: '6px' },
    vertical_spacing: '8px',
    padding: '8px 12px 8px 12px',
    elements: [{ tag: 'markdown', content }],
  };
}

// 群卡片只露出一句概况和按钮，要点、重点条目、待跟进都放进默认收起的折叠面板
function renderFeishuCard(report, platforms, siteUrl, triggeredBy) {
  const names = Object.fromEntries(platforms.map(p => [p.id, p.name]));
  const items = report.items;
  const tracked = platforms.filter(p => p.region !== 'industry');
  const covered = new Set(items.map(i => i.platform).filter(id => id !== 'industry'));
  const fresh = items.filter(i => i.kind === 'new').length;
  const [, month, day] = report.date.split('-').map(Number);
  // 周末不出刊，周一这期合并周六、周日的内容
  const monday = weekday(report.date) === '周一';
  const title = `机票竞品日报 · ${month}月${day}日${monday ? '（含周末）' : ''}`;
  const lead = items.length
    ? `${monday ? '本期（含周六、周日）' : '今日'}收录 ${items.length} 条，其中新动态 ${fresh} 条，覆盖 ${covered.size}/${tracked.length} 个平台。点击查看完整日报。`
    : `${mdText(report.note)}`;
  const elements = [{ tag: 'markdown', content: lead }];
  if (report.highlights.length) {
    elements.push(panel(`今日要点（${report.highlights.length}）`, report.highlights.map((h, i) => `${i + 1}. ${mdText(h)}`).join('\n')));
  }
  if (report.featured.length) {
    const lines = report.featured.map(id => {
      const item = items.find(i => i.id === id);
      const who = item.platform === 'industry' ? item.subject : names[item.platform];
      return `- 【${mdText(who)}｜${MODULES[item.module]}】${mdText(item.title)} [详情](${itemLink(siteUrl, report.date, item.id)})`;
    });
    elements.push(panel(`重点条目（${report.featured.length}）`, lines.join('\n')));
  }
  if (report.watch?.length) {
    elements.push(panel(`待跟进（${report.watch.length}）`, report.watch.map(w => `- ${mdText(w)}`).join('\n')));
  }
  elements.push({
    tag: 'button',
    text: { tag: 'plain_text', content: '查看完整日报' },
    type: 'primary_filled',
    width: 'default',
    behaviors: [{ type: 'open_url', default_url: itemLink(siteUrl, report.date) }],
  });
  const foot = ['内容来自公开报道、官方公告和应用说明，不等于 App 实测。'];
  if (triggeredBy) foot.push(`由 ${mdText(triggeredBy)} 设置的每日任务自动推送`);
  elements.push({ tag: 'markdown', text_size: 'notation', content: `<font color='grey'>${foot.join('<br>')}</font>` });
  const card = {
    schema: '2.0',
    config: { update_multi: true, summary: { content: `${title}：收录 ${items.length} 条` } },
    header: { title: { tag: 'plain_text', content: title }, template: 'blue' },
    body: { direction: 'vertical', padding: '12px 12px 16px 12px', vertical_spacing: '12px', elements },
  };
  const size = Buffer.byteLength(JSON.stringify(card));
  if (size > CARD_LIMIT) throw new Error(`飞书卡片 ${size} 字节，超过 30KB 上限，请减少 featured 或缩短要点`);
  return card;
}

module.exports = {
  ROOT, MODULES, KINDS, CHANNELS, CONFIDENCE, FEISHU_LIMIT, CARD_LIMIT,
  loadPlatforms, loadReports, validateAll, buildSiteData, serializeSiteData, renderFeishu, renderFeishuCard, itemLink,
};
