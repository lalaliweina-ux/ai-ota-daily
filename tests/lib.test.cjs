const test = require('node:test');
const assert = require('node:assert/strict');
const lib = require('../scripts/lib.cjs');

const platforms = [
  { id: 'fliggy', name: '飞猪', region: 'domestic', color: '#000' },
  { id: 'agoda', name: 'Agoda', region: 'international', color: '#000' },
  { id: 'industry', name: 'AI 与行业', region: 'industry', color: '#000' },
];

function item(overrides = {}) {
  return {
    id: 'fliggy-sample', platform: 'fliggy', module: 'campaign', channel: 'app', kind: 'new', confidence: 'high',
    title: '标题', summary: '摘要', detail: '详情', insight: '启示', date: '2026-11-23',
    sources: [{ name: '来源', url: 'https://example.com/a' }],
    ...overrides,
  };
}

function report(overrides = {}) {
  return {
    date: '2026-11-24', window: { from: '2026-11-23', to: '2026-11-24' },
    highlights: ['要点'], featured: ['fliggy-sample'], items: [item()],
    ...overrides,
  };
}

function check(...reports) {
  return lib.validateAll(platforms, reports.map(r => ({ file: `${r.date}.json`, report: r })));
}

test('a complete report passes validation', () => {
  assert.deepEqual(check(report()).errors, []);
});

test('the real report data passes validation', () => {
  const { errors } = lib.validateAll(lib.loadPlatforms(), lib.loadReports());
  assert.deepEqual(errors, []);
});

test('an item without a source is rejected', () => {
  const { errors } = check(report({ items: [item({ sources: [] })] }));
  assert.ok(errors.some(e => e.includes('至少需要一个来源')));
});

test('a non-web source url is rejected', () => {
  const { errors } = check(report({ items: [item({ sources: [{ name: 'x', url: 'javascript:alert(1)' }] })] }));
  assert.ok(errors.some(e => e.includes('来源必须是网页地址')));
});

test('a new item dated before the window must be marked baseline', () => {
  const { errors } = check(report({ items: [item({ date: '2026-11-01' })] }));
  assert.ok(errors.some(e => e.includes('应标为 baseline')));
  assert.deepEqual(check(report({ items: [item({ date: '2026-11-01', kind: 'baseline' })] })).errors, []);
});

test('an item dated after the report date is rejected', () => {
  const { errors } = check(report({ items: [item({ date: '2026-11-25' })] }));
  assert.ok(errors.some(e => e.includes('晚于日报日期')));
});

test('an unknown date needs an explanation and cannot be a new item', () => {
  const { errors } = check(report({ items: [item({ date: null })] }));
  assert.ok(errors.some(e => e.includes('dateNote')));
  assert.ok(errors.some(e => e.includes('新动态必须有日期')));
});

test('the same id cannot appear in two daily reports', () => {
  const second = report({ date: '2026-11-25', window: { from: '2026-11-24', to: '2026-11-25' } });
  const { errors } = check(report(), second);
  assert.ok(errors.some(e => e.includes('与其他日报重复')));
});

test('a repeated main source on a later day warns unless marked as follow-up', () => {
  const later = (followUp) => report({
    date: '2026-11-25', window: { from: '2026-11-24', to: '2026-11-25' }, featured: ['fliggy-later'],
    items: [item({ id: 'fliggy-later', date: '2026-11-25', followUp })],
  });
  assert.equal(check(report(), later(undefined)).warnings.length, 1);
  assert.equal(check(report(), later(true)).warnings.length, 0);
});

test('industry items must name the concrete subject and whether it is domestic or international', () => {
  const { errors } = check(report({ items: [item({ id: 'industry-x', platform: 'industry' })], featured: ['industry-x'] }));
  assert.ok(errors.some(e => e.includes('subject')));
  assert.ok(errors.some(e => e.includes('region')));
  const ok = check(report({ items: [item({ id: 'industry-x', platform: 'industry', subject: '豆包', region: 'domestic' })], featured: ['industry-x'] }));
  assert.deepEqual(ok.errors, []);
});

test('featured ids must exist in the same report', () => {
  const { errors } = check(report({ featured: ['missing-id'] }));
  assert.ok(errors.some(e => e.includes('不存在的条目')));
});

test('feishu overview links each featured item to its site entry', () => {
  const text = lib.renderFeishu(report(), platforms, 'https://example.github.io/site/');
  assert.match(text, /机票竞品日报 · 2026-11-24（周二）/);
  assert.match(text, /\[详情\]\(https:\/\/example\.github\.io\/site\/#d=2026-11-24&i=fliggy-sample\)/);
  assert.match(text, /\[打开完整日报\]\(https:\/\/example\.github\.io\/site\/#d=2026-11-24\)/);
  assert.ok(text.length <= lib.FEISHU_LIMIT);
});

test('feishu overview of the real first report stays within the message limit', () => {
  const entry = lib.loadReports().find(r => r.report.date === '2026-11-24');
  const text = lib.renderFeishu(entry.report, lib.loadPlatforms(), 'https://example.github.io/site/');
  assert.ok(text.length <= lib.FEISHU_LIMIT, `length ${text.length}`);
});

test('a quiet day with no items is allowed only with an explanatory note', () => {
  const quiet = { highlights: [], featured: [], items: [] };
  assert.ok(check(report(quiet)).errors.some(e => e.includes('note')));
  const noted = report({ ...quiet, note: '各平台均未查到 11-24 之后的新内容。' });
  assert.deepEqual(check(noted).errors, []);
  const text = lib.renderFeishu(noted, platforms, 'https://example.github.io/site/');
  assert.match(text, /各平台均未查到/);
  assert.ok(!text.includes('重点条目'));
});

test('group overview names who set up the automated push', () => {
  const text = lib.renderFeishu(report(), platforms, 'https://example.github.io/site/', 'Nana');
  assert.match(text.trim().split('\n').at(-1), /由 Nana 设置的每日任务自动推送/);
});

test('group card shows only a one-line lead and button, with details in collapsed panels', () => {
  const card = lib.renderFeishuCard(report({ watch: ['跟进'] }), platforms, 'https://example.github.io/site/', 'Nana');
  assert.equal(card.schema, '2.0');
  assert.equal(card.header.title.content, '机票竞品日报 · 11月24日');
  const panels = card.body.elements.filter(e => e.tag === 'collapsible_panel');
  assert.deepEqual(panels.map(p => p.header.title.content), ['**今日要点（1）**', '**重点条目（1）**', '**待跟进（1）**']);
  assert.ok(panels.every(p => p.expanded === false));
  const button = card.body.elements.find(e => e.tag === 'button');
  assert.equal(button.behaviors[0].default_url, 'https://example.github.io/site/#d=2026-11-24');
  assert.match(panels[1].elements[0].content, /#d=2026-11-24&i=fliggy-sample/);
  assert.match(card.body.elements.at(-1).content, /Nana 设置/);
});

test('group card counts items by the two site categories and labels each featured item', () => {
  const ai = item({ id: 'ai-sample', platform: 'industry', subject: 'Figma', region: 'international', aliases: ['Figma'], module: 'ai' });
  const card = lib.renderFeishuCard(report({ items: [item(), ai], featured: ['ai-sample', 'fliggy-sample'] }), platforms, 'https://example.github.io/site/');
  assert.match(card.body.elements[0].content, /收录 2 条：AI 内容 1 条、OTA 竞品 1 条/);
  const featured = card.body.elements.filter(e => e.tag === 'collapsible_panel')[1].elements[0].content;
  assert.match(featured, /【Figma｜AI 内容】/);
  assert.match(featured, /【飞猪｜OTA 竞品】/);
});

test('the Monday issue is labelled as including the weekend', () => {
  const monday = report({ date: '2026-11-30', window: { from: '2026-11-25', to: '2026-11-30' }, items: [item({ date: '2026-11-29' })] });
  const card = lib.renderFeishuCard(monday, platforms, 'https://example.github.io/site/');
  assert.equal(card.header.title.content, '机票竞品日报 · 11月30日（含周末）');
  assert.match(card.body.elements[0].content, /^本期（含周六、周日）收录/);
  assert.match(lib.renderFeishu(monday, platforms, 'https://example.github.io/site/'), /2026-11-30（周一，含周末）/);
  const tuesday = lib.renderFeishuCard(report(), platforms, 'https://example.github.io/site/');
  assert.equal(tuesday.header.title.content, '机票竞品日报 · 11月24日');
});

test('group card of the real first report stays within the 30KB card limit', () => {
  const entry = lib.loadReports().find(r => r.report.date === '2026-11-24');
  const card = lib.renderFeishuCard(entry.report, lib.loadPlatforms(), 'https://example.github.io/site/', 'Nana');
  assert.ok(Buffer.byteLength(JSON.stringify(card)) <= lib.CARD_LIMIT);
});

test('site data escapes "<" so source text cannot close the script tag', () => {
  const data = lib.buildSiteData(platforms, [{ report: report({ items: [item({ title: '</script><b>' })] }) }], '2026-11-24T00:00:00Z');
  assert.ok(!lib.serializeSiteData(data).includes('</script>'));
});
