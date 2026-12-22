(function () {
  'use strict';
  const D = window.DAILY_DATA;
  const $ = id => document.getElementById(id);
  const view = $('view');
  const headerEl = $('site-header');
  const quickModal = $('quick-modal');
  const quickDialog = $('quick-dialog');

  const UNIFIED_CATS = [
    ['all', '全部'],
    ['ai', '✦ AI 内容'],
    ['ota', '🎯 OTA 竞品']
  ];
  const CAT_LABELS = {
    ai: 'AI 内容',
    ota: 'OTA 竞品'
  };
  const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const FULL_WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const DAILY_MAX_PUSH = 10;

  function liveTodayLabel() {
    const now = new Date();
    return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 · ${FULL_WEEK[now.getDay()]}`;
  }

  // Differentiated palettes: Cobalt-Indigo for AI, Aero-Cyan/Sapphire for OTA
  const AI_PALETTES = [
    ['linear-gradient(155deg, #162b6b 0%, #0a1020 100%)', 'rgba(44, 97, 254, 0.52)'],
    ['linear-gradient(155deg, #1e235c 0%, #0b0e1e 100%)', 'rgba(99, 102, 241, 0.48)'],
    ['linear-gradient(155deg, #192d63 0%, #0b0f1d 100%)', 'rgba(59, 130, 246, 0.46)']
  ];
  const OTA_PALETTES = [
    ['linear-gradient(155deg, #103352 0%, #09121e 100%)', 'rgba(56, 189, 248, 0.46)'],
    ['linear-gradient(155deg, #11384a 0%, #0a121b 100%)', 'rgba(20, 184, 166, 0.42)']
  ];

  // Crisp Monochrome Geometric Brand Vector Icons (24x24)
  const BRAND_ICONS = {
    openai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a4.5 4.5 0 0 1 3.9 2.25l3.1 5.37a4.5 4.5 0 0 1 0 4.5l-3.1 5.38a4.5 4.5 0 0 1-7.8 0l-3.1-5.38a4.5 4.5 0 0 1 0-4.5l3.1-5.37A4.5 4.5 0 0 1 12 3Z"/><circle cx="12" cy="12" r="3.2"/></svg>',
    gemini: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C12.4 7.3 16.7 11.6 22 12C16.7 12.4 12.4 16.7 12 22C11.6 16.7 7.3 12.4 2 12C7.3 11.6 11.6 7.3 12 2Z"/></svg>',
    figma: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M9 3h3v6H9a3 3 0 0 1 0-6Z"/><path d="M12 3h3a3 3 0 0 1 0 6h-3V3Z"/><path d="M12 9h3a3 3 0 1 1 0 6h-3V9Z"/><path d="M9 9h3v6H9a3 3 0 0 1 0-6Z"/><path d="M9 15h3v3a3 3 0 1 1-3-3Z"/></svg>',
    claude: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4M7.5 3.8l9 16.4M16.5 3.8l-9 16.4"/></svg>',
    kling: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><polygon points="10 9 15.5 12 10 15 10 9" fill="currentColor" stroke="none"/></svg>',
    cursor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 2.5L20.5 7.5V16.5L12 21.5L3.5 16.5V7.5L12 2.5Z"/><path d="M12 12L20.5 7.5M12 12V21.5M12 12L3.5 7.5"/></svg>',
    midjourney: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4L5 17h14L12 4Z"/><path d="M3 20c3-1 6 1 9 0s6 1 9 0"/></svg>',
    doubao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="9.2" cy="11" r="1.2" fill="currentColor"/><circle cx="14.8" cy="11" r="1.2" fill="currentColor"/><path d="M9 15.2c1.6 1.3 4.4 1.3 6 0"/></svg>',
    fliggy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12.5L21 4l-6.5 16-3.5-6-8-1.5Z"/></svg>',
    tongcheng: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><polygon points="10 10 16 8 14 14 8 16 10 10" fill="currentColor" stroke="none"/></svg>',
    qunar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.6 12h16.8M12 3.6c2.6 2.4 2.6 14.4 0 16.8M12 3.6c-2.6 2.4-2.6 14.4 0 16.8"/></svg>',
    meituan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6" width="17" height="13" rx="3"/><path d="M8 6V4.5a4 4 0 0 1 8 0V6"/><path d="M8.5 12.5h7"/></svg>',
    skyscanner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 15a8 8 0 0 1 16 0"/><path d="M7.5 15a4.5 4.5 0 0 1 9 0"/><circle cx="12" cy="15" r="1.5" fill="currentColor"/></svg>',
    booking: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="3.5"/><path d="M9 8h4a2 2 0 0 1 0 4H9V8Zm0 4h4.5a2 2 0 0 1 0 4H9v-4Z"/></svg>',
    agoda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="7" cy="14" r="2.3"/><circle cx="12" cy="10" r="2.3"/><circle cx="17" cy="14" r="2.3"/></svg>',
    aiDefault: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="12" cy="12" r="2.5"/></svg>',
    otaDefault: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/></svg>'
  };

  const MARQUEE_BRANDS = [
    ['OPENAI', 'https://openai.com/', 'openai'],
    ['GOOGLE GEMINI', 'https://gemini.google.com/', 'gemini'],
    ['FIGMA AI', 'https://www.figma.com/', 'figma'],
    ['KLING 可灵', 'https://klingai.com/', 'kling'],
    ['CLAUDE', 'https://claude.ai/', 'claude'],
    ['CURSOR', 'https://www.cursor.com/', 'cursor'],
    ['MIDJOURNEY', 'https://www.midjourney.com/', 'midjourney'],
    ['FLIGGY 飞猪', 'https://www.fliggy.com/', 'fliggy'],
    ['TONGCHENG 同程', 'https://www.ly.com/', 'tongcheng'],
    ['QUNAR 去哪儿', 'https://www.qunar.com/', 'qunar'],
    ['SKYSCANNER', 'https://www.skyscanner.com/', 'skyscanner'],
    ['BOOKING', 'https://www.booking.com/', 'booking'],
    ['AGODA', 'https://www.agoda.com/', 'agoda']
  ];

  function brandSvgFor(item, whoName) {
    const p = item.platform;
    if (BRAND_ICONS[p]) return BRAND_ICONS[p];
    const hay = `${whoName || ''} ${item.title || ''}`.toLowerCase();
    if (hay.includes('openai') || hay.includes('chatgpt') || hay.includes('skydive')) return BRAND_ICONS.openai;
    if (hay.includes('gemini') || hay.includes('google')) return BRAND_ICONS.gemini;
    if (hay.includes('figma')) return BRAND_ICONS.figma;
    if (hay.includes('claude') || hay.includes('anthropic')) return BRAND_ICONS.claude;
    if (hay.includes('可灵') || hay.includes('kling') || hay.includes('runway')) return BRAND_ICONS.kling;
    if (hay.includes('cursor') || hay.includes('perplexity')) return BRAND_ICONS.cursor;
    if (hay.includes('midjourney')) return BRAND_ICONS.midjourney;
    if (hay.includes('豆包') || hay.includes('元宝') || hay.includes('千问') || hay.includes('小美')) return BRAND_ICONS.doubao;
    return item.uCat === 'ai' ? BRAND_ICONS.aiDefault : BRAND_ICONS.otaDefault;
  }

  const AIRLINE_SUBJECT_RE = /(南方航空|南航|东方航空|东航|国际航空|国航|海南航空|海航|深圳航空|深航|厦门航空|厦航|四川航空|川航|春秋航空|吉祥航空|首都航空|联合航空|美联航|西南航空|达美航空|美国航空|英国航空|汉莎|法航|荷航|瑞安航空|阿联酋航空|新加坡航空|国泰航空|全日空|日航|easyJet|Ryanair|United Airlines|Southwest Airlines|Delta|燃油附加费|国铁集团|铁路电子发票)/i;

  const S_DOMAINS = ['blog.google', 'gemini.google', 'googleblog.com', 'openai.com', 'claude.com', 'anthropic.com', 'cursor.com', 'figma.com', 'agoda.com', 'traveloka.com', 'qunar.com', 'ly.com', 'expedia.com', 'expediagroup.com', 'klook.com', 'skyscanner.', 'about.fb.com', 'booking.com'];
  const S_HINTS = ['官方', '官网', 'Press', 'Newsroom', 'IR', 'Blog', 'Release Notes', 'Changelog', '活动页', '发版'];

  if (!D || !Array.isArray(D.reports) || !D.reports.length) {
    view.innerHTML = '<p class="empty">暂无数据</p>';
    return;
  }

  const platforms = Object.fromEntries(D.platforms.map(p => [p.id, p]));

  window.addEventListener('scroll', () => {
    headerEl.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });

  document.addEventListener('mousemove', e => {
    const fan = e.target.closest('.fan-card');
    if (fan) {
      const r = fan.getBoundingClientRect();
      fan.style.setProperty('--gx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
      fan.style.setProperty('--gy', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
    }
    const card = e.target.closest('.card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, { passive: true });

  function unifiedCatOf(item) {
    if (item.module === 'ai') return 'ai';
    if (['feature', 'list', 'middle', 'fill', 'campaign'].includes(item.module)) return 'ota';
    return 'macro';
  }

  function isExcludedItem(item) {
    if (item.platform === '12306') return true;
    const subj = `${item.subject || ''} ${item.title || ''}`;
    if (item.platform === 'industry' && AIRLINE_SUBJECT_RE.test(subj)) return true;
    if (unifiedCatOf(item) === 'macro') {
      const isAi = /(AI|智能体|Agent|ChatGPT|Gemini|Claude|Muse|大模型|可灵|Cursor|Midjourney)/i.test(item.title || '');
      if (!isAi || AIRLINE_SUBJECT_RE.test(subj)) return true;
    }
    return false;
  }

  function classifySourceBadge(item) {
    const srcs = item.sources || [];
    for (const s of srcs) {
      const n = s.name || '';
      const u = (s.url || '').toLowerCase();
      if (n.includes('小红书') || u.includes('xiaohongshu')) return '小红书实测';
      if (n.includes('公众号') || n.includes('环球旅讯') || n.includes('量子位') || n.includes('机器之心') || u.includes('weixin.qq.com') || u.includes('traveldaily.cn') || u.includes('qbitai.com')) return '头部公众号';
      if (S_DOMAINS.some(d => u.includes(d)) || S_HINTS.some(k => n.includes(k))) return '官方一手';
    }
    return '权威媒体';
  }

  function pickRepresentativePush(items, featuredIds) {
    const featSet = new Map((featuredIds || []).map((id, idx) => [id, idx]));
    const ordered = [...items].sort((a, b) => {
      const aFeat = featSet.has(a.id) ? featSet.get(a.id) : 999;
      const bFeat = featSet.has(b.id) ? featSet.get(b.id) : 999;
      return (b.uCat === 'ai') - (a.uCat === 'ai') ||
        aFeat - bFeat ||
        ((b.images?.length || 0) > 0) - ((a.images?.length || 0) > 0) ||
        String(b.date || '').localeCompare(String(a.date || ''));
    });
    return ordered.slice(0, DAILY_MAX_PUSH).map((it, idx) => ({
      ...it,
      pushRank: String(idx + 1).padStart(2, '0')
    }));
  }

  const cleanedReports = D.reports.map(r => {
    const kept = r.items
      .filter(it => !isExcludedItem(it))
      .map(it => ({
        ...it,
        reportDate: r.date,
        uCat: unifiedCatOf(it) === 'macro' ? 'ai' : unifiedCatOf(it),
        srcLabel: classifySourceBadge(it)
      }));
    const pushed = pickRepresentativePush(kept, r.featured);
    return { ...r, items: kept, pushedItems: pushed };
  }).filter(r => r.pushedItems.length > 0);

  const dates = cleanedReports.map(r => r.date);
  const latest = dates[0];
  const allItems = cleanedReports.flatMap(r => r.items);
  const itemById = new Map(allItems.map(i => [i.id, i]));

  const totalAiCount = allItems.filter(i => i.uCat === 'ai').length;
  const totalOtaCount = allItems.filter(i => i.uCat === 'ota').length;
  if ($('tab-ai-count')) $('tab-ai-count').textContent = totalAiCount;
  if ($('tab-ota-count')) $('tab-ota-count').textContent = totalOtaCount;
  if ($('tab-past-count')) $('tab-past-count').textContent = `${cleanedReports.length}`;

  const state = {
    view: 'today',
    d: latest,
    cat: 'all',
    q: '',
    onlyShots: false,
    fanIndex: 0,
    showAllIssueItems: false,
    modalItemId: ''
  };

  if (location.hash.length > 1) {
    const hp = new URLSearchParams(location.hash.slice(1));
    const hd = hp.get('d');
    const hi = hp.get('i');
    if (hd && dates.includes(hd)) {
      state.d = hd;
      state.view = hd === latest ? 'today' : 'issue';
    }
    if (hi && itemById.has(hi)) {
      state.modalItemId = hi;
    }
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function sanitizeText(str) {
    return String(str == null ? '' : str)
      .replace(/携程商旅/g, 'OTA 商旅业务')
      .replace(/携程自营/g, 'OTA 自营')
      .replace(/携程海外站/g, 'OTA 海外站')
      .replace(/携程国际机票/g, '国际机票业务')
      .replace(/携程机票/g, 'OTA 机票产品')
      .replace(/我们现有的/g, '现有的');
  }

  function highlightText(rawStr) {
    const clean = sanitizeText(rawStr);
    const q = state.q.trim();
    if (!q) return esc(clean);
    const terms = q.split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!terms.length) return esc(clean);
    return esc(clean).replace(new RegExp(`(${terms.join('|')})`, 'gi'), '<mark>$1</mark>');
  }

  function weekday(date) {
    return WEEK[new Date(`${date}T12:00:00+08:00`).getUTCDay()];
  }

  function who(item) {
    return item.platform === 'industry' ? item.subject : (platforms[item.platform]?.name || item.platform);
  }

  function imagesOf(item) {
    return item.images || [];
  }

  function matchesFilters(item) {
    if (state.cat !== 'all' && item.uCat !== state.cat) return false;
    if (state.onlyShots && !imagesOf(item).length) return false;
    const q = state.q.trim().toLowerCase();
    if (!q) return true;
    const p = platforms[item.platform];
    const hay = [
      item.subject, p?.name, ...(p?.aliases || []), ...(item.aliases || []),
      item.title, item.summary, item.insight
    ].join(' ').toLowerCase();
    return q.split(/\s+/).every(t => hay.includes(t));
  }

  function sortItems(list) {
    return [...list].sort((a, b) =>
      (b.uCat === 'ai') - (a.uCat === 'ai') ||
      (a.pushRank || '99').localeCompare(b.pushRank || '99') ||
      (imagesOf(b).length > 0) - (imagesOf(a).length > 0) ||
      String(b.date || '').localeCompare(String(a.date || ''))
    );
  }

  // Fluid Rauno-style sliding highlight pill for Nav & Category Segmented Control
  function updateSliderFor(containerId, sliderId) {
    const wrap = $(containerId);
    const slider = $(sliderId);
    if (!wrap || !slider) return;
    const active = wrap.querySelector('button.on');
    if (!active) {
      wrap.classList.remove('has-slider');
      return;
    }
    const left = active.offsetLeft;
    const width = active.offsetWidth;
    if (width <= 0) {
      wrap.classList.add('no-slider');
      return;
    }
    wrap.classList.remove('no-slider');
    wrap.classList.add('has-slider');
    slider.style.width = `${width}px`;
    slider.style.transform = `translate3d(${left}px, 0, 0)`;
  }

  function syncAllSliders() {
    requestAnimationFrame(() => {
      updateSliderFor('main-nav', 'nav-slider');
      updateSliderFor('cat-track', 'cat-slider');
    });
  }
  window.addEventListener('resize', syncAllSliders, { passive: true });

  // Format 1-click copy share text for Feishu groups
  function buildShareSnippet(item) {
    const brand = who(item);
    const title = sanitizeText(item.title);
    const sum = sanitizeText(item.summary);
    const ins = sanitizeText(item.insight);
    const src = item.sources?.[0]?.url || location.href;
    return `【${brand}】${title}\n${sum}\n💡 INSIGHT：${ins}\n🔗 原文：${src}`;
  }

  async function copyItemDigest(itemId, btnEl) {
    const it = itemById.get(itemId);
    if (!it) return;
    const text = buildShareSnippet(it);
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    if (btnEl) {
      const prev = btnEl.textContent;
      btnEl.textContent = '✓ 已复制';
      btnEl.classList.add('copied');
      setTimeout(() => {
        btnEl.textContent = prev;
        btnEl.classList.remove('copied');
      }, 1800);
    }
  }

  // ==================== GLASS QUICK-READ MODAL ====================
  function openQuickModal(itemId) {
    const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
    const pushed = report.pushedItems;
    const item = pushed.find(x => x.id === itemId) || itemById.get(itemId);
    if (!item) return;

    state.modalItemId = item.id;
    const pIdx = pushed.findIndex(x => x.id === item.id);
    if (pIdx >= 0 && state.fanIndex !== pIdx) {
      state.fanIndex = pIdx;
      updateFanPositionsInPlace(pushed.length);
    }

    const brand = who(item);
    const svg = brandSvgFor(item, brand);
    const imgs = imagesOf(item);
    const rankLabel = pIdx >= 0 ? `NO.${String(pIdx + 1).padStart(2, '0')} / ${String(pushed.length).padStart(2, '0')}` : item.reportDate;

    const shotsHtml = imgs.length ? imgs.map(img => `
      <div class="qm-shot" data-lb-src="${esc(img.src)}" data-lb-cap="${esc(img.caption || item.title)}">
        <img src="${esc(img.src)}" alt="${esc(item.title)}" />
        <div class="shot-cap"><span>${esc(img.caption || '线上真实界面实拍')}</span><b>放大查看 ↗</b></div>
      </div>
    `).join('') : '';

    const srcsHtml = (item.sources || []).map(s =>
      `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)} ↗</a>`
    ).join('');

    quickDialog.innerHTML = `
      <div class="qm-head">
        <div class="qm-brand-row">
          <span class="qm-emblem">${svg}</span>
          <div class="qm-meta-stack">
            <span class="qm-who">${esc(brand)}</span>
            <span class="qm-sub">${esc(rankLabel)} · ${esc(CAT_LABELS[item.uCat])} · ${esc(item.srcLabel)} · ${esc(item.date || '')}</span>
          </div>
        </div>
        <button type="button" class="qm-close" data-close-qm aria-label="关闭">✕</button>
      </div>
      <div class="qm-body">
        <h2>${esc(sanitizeText(item.title))}</h2>
        <p class="qm-sum">${esc(sanitizeText(item.summary))}</p>
        <p class="qm-detail">${esc(sanitizeText(item.detail))}</p>
        ${shotsHtml}
        <div class="insight-callout">
          <strong>INSIGHT</strong>${esc(sanitizeText(item.insight))}
        </div>
        <div class="qm-sources">${srcsHtml}</div>
      </div>
      <div class="qm-foot">
        <div class="qm-nav-group">
          ${pIdx >= 0 && pushed.length > 1 ? `
            <button type="button" class="qm-btn" data-qm-step="-1">← 上一条</button>
            <button type="button" class="qm-btn" data-qm-step="1">下一条 →</button>
          ` : ''}
        </div>
        <div class="qm-act-group">
          <button type="button" class="qm-btn" data-qm-jump="${esc(item.id)}">定位到列表 ↓</button>
          <button type="button" class="qm-btn primary" data-copy-item="${esc(item.id)}">📋 复制发群</button>
        </div>
      </div>`;

    quickModal.hidden = false;
  }

  function closeQuickModal() {
    state.modalItemId = '';
    quickModal.hidden = true;
  }

  function stepQuickModal(delta) {
    const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
    const pushed = report?.pushedItems || [];
    if (pushed.length <= 1) return;
    const cur = pushed.findIndex(x => x.id === state.modalItemId);
    const nextIdx = ((cur >= 0 ? cur : state.fanIndex) + delta + pushed.length) % pushed.length;
    openQuickModal(pushed[nextIdx].id);
  }

  // ==================== 3D PERSPECTIVE FAN STAGE ====================
  function circularOffset(idx, center, n) {
    if (n <= 1) return 0;
    let diff = idx - center;
    const half = n / 2;
    while (diff > half) diff -= n;
    while (diff < -half) diff += n;
    return diff;
  }

  function renderFanStage(pushed) {
    const n = pushed.length;
    if (!n) return '';
    const center = ((state.fanIndex % n) + n) % n;

    const cardsHtml = pushed.map((it, idx) => {
      const off = circularOffset(idx, center, n);
      let pos = 'hidden';
      if (off === 0) pos = '0';
      else if (off === -1) pos = '-1';
      else if (off === 1) pos = '1';
      else if (off === -2 && n >= 5) pos = '-2';
      else if (off === 2 && n >= 5) pos = '2';

      const aura = it.uCat === 'ai' ? 'rgba(64, 124, 255, 0.34)' : 'rgba(56, 189, 248, 0.32)';
      const brand = who(it);
      const svg = brandSvgFor(it, brand);

      return `<article class="fan-card" data-cat="${it.uCat}" data-pos="${pos}" data-fan-idx="${idx}" data-fan-id="${esc(it.id)}" style="--aura:${aura}">
        <div class="fan-card-aura"></div>
        <div class="fan-card-top">
          <div class="fan-meta">
            <div class="fan-brand-lockup">
              <span class="fan-emblem">${svg}</span>
              <div class="fan-brand-meta">
                <span class="fan-who">${esc(brand)}</span>
                <span class="fan-subcat">${it.uCat === 'ai' ? 'AI 前沿首发' : 'OTA 竞品动态'}</span>
              </div>
            </div>
            <span class="fan-rank">${esc(it.pushRank)}</span>
          </div>
          <h3>${esc(sanitizeText(it.title))}</h3>
        </div>
        <div class="fan-card-bottom">
          <p class="fan-sum">${esc(sanitizeText(it.summary))}</p>
          <div class="fan-foot-row">
            <span class="fan-prov"><i></i>${esc(it.srcLabel)}</span>
            <button type="button" class="fan-open-pill" data-open-fan="${esc(it.id)}">查看解读 ↗</button>
          </div>
        </div>
      </article>`;
    }).join('');

    const dotsHtml = pushed.map((_, idx) =>
      `<button type="button" class="fan-dot ${idx === center ? 'on' : ''}" data-fan-dot="${idx}" aria-label="第 ${idx + 1} 条"></button>`
    ).join('');

    return `<div class="fan-stage-wrap">
      <div class="fan-ambient" aria-hidden="true">
        <span class="fan-orb o1"></span>
        <span class="fan-orb o2"></span>
        <span class="fan-orb o3"></span>
      </div>
      <div class="fan-stage" id="fan-stage">${cardsHtml}</div>
      ${n > 1 ? `<div class="fan-controls">
        <button type="button" class="fan-nav-btn" data-fan-step="-1" aria-label="上一条">←</button>
        <div class="fan-dots">${dotsHtml}</div>
        <button type="button" class="fan-nav-btn" data-fan-step="1" aria-label="下一条">→</button>
      </div>` : ''}
    </div>`;
  }

  function applyContinuousFanTransform(el, off, n) {
    const isMob = window.innerWidth <= 640;
    const isTab = window.innerWidth > 640 && window.innerWidth <= 960;
    const step1X = isMob ? 186 : (isTab ? 215 : 275);
    const step2X = isMob ? 148 : 240;
    const maxVis = isMob ? 1.85 : (n >= 5 && !isTab ? 2.6 : 1.75);
    const abs = Math.abs(off);
    if (abs > maxVis) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      el.style.zIndex = '1';
      el.style.transform = 'perspective(1200px) translate3d(0, 36px, 0) scale(0.72)';
      return;
    }
    let x, y, rotY, sc, op;
    const s = Math.sign(off);
    const centerScale = isMob ? 1.0 : 1.04;
    const sideScale = isMob ? 0.88 : 0.92;
    const sideOp = isMob ? 0.68 : 0.84;
    const sideRot = isMob ? 17 : 19;
    if (abs <= 1) {
      const t = abs;
      x = s * (step1X * t);
      y = (isMob ? 12 : 14) * t;
      rotY = -s * (sideRot * t);
      sc = centerScale - (centerScale - sideScale) * t;
      op = 1 - (1 - sideOp) * t;
    } else if (abs <= 2) {
      const t = abs - 1;
      x = s * (step1X + step2X * t);
      y = (isMob ? 12 : 14) + 16 * t;
      rotY = -s * (sideRot + 9 * t);
      sc = sideScale - 0.09 * t;
      op = sideOp - (isMob ? sideOp : 0.38) * t;
    } else {
      const t = Math.min(1, (abs - 2) / 0.6);
      x = s * (step1X + step2X + 130 * t);
      y = 30 + 12 * t;
      rotY = -s * (28 + 6 * t);
      sc = 0.83 - 0.11 * t;
      op = 0.46 * (1 - t);
    }
    el.style.pointerEvents = op > 0.12 ? 'auto' : 'none';
    el.style.zIndex = String(Math.round(20 - abs * 6));
    el.style.opacity = op.toFixed(3);
    el.style.transform = `perspective(1200px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotateY(${rotY.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
  }

  function clearInlineFanStyles(stage) {
    stage.querySelectorAll('.fan-card').forEach(el => {
      el.style.transform = '';
      el.style.opacity = '';
      el.style.filter = '';
      el.style.zIndex = '';
      el.style.pointerEvents = '';
    });
  }

  function updateFanPositionsInPlace(n) {
    const stage = $('fan-stage');
    if (!stage || !n) return;
    clearInlineFanStyles(stage);
    const center = ((state.fanIndex % n) + n) % n;
    stage.querySelectorAll('.fan-card').forEach(el => {
      const idx = Number(el.dataset.fanIdx);
      const off = circularOffset(idx, center, n);
      let pos = 'hidden';
      if (off === 0) pos = '0';
      else if (off === -1) pos = '-1';
      else if (off === 1) pos = '1';
      else if (off === -2 && n >= 5) pos = '-2';
      else if (off === 2 && n >= 5) pos = '2';
      el.setAttribute('data-pos', pos);
    });
    document.querySelectorAll('.fan-dot').forEach(dot => {
      dot.classList.toggle('on', Number(dot.dataset.fanDot) === center);
    });
  }

  function bindFanGestures() {
    const stage = $('fan-stage');
    if (!stage) return;
    const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
    const n = report?.pushedItems?.length || 0;
    if (n <= 1) return;

    let dragging = false;
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    let dragFrac = 0;
    let moved = false;

    stage.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      moved = false;
      activePointerId = e.pointerId;
      startX = lastX = e.clientX;
      startY = e.clientY;
      lastT = performance.now();
      velocity = 0;
      dragFrac = 0;
    });

    stage.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) {
          dragging = false;
          return;
        }
        moved = true;
        stage.classList.add('is-dragging');
        try { stage.setPointerCapture?.(activePointerId); } catch (_) {}
      }
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      velocity = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastT = now;

      const dragUnit = window.innerWidth <= 640 ? 175 : 250;
      dragFrac = -dx / dragUnit;
      const virtualCenter = (((state.fanIndex + dragFrac) % n) + n) % n;
      stage.querySelectorAll('.fan-card').forEach(el => {
        const idx = Number(el.dataset.fanIdx);
        let diff = idx - virtualCenter;
        const half = n / 2;
        while (diff > half) diff -= n;
        while (diff < -half) diff += n;
        applyContinuousFanTransform(el, diff, n);
      });
    });

    function finishDrag(e) {
      if (!dragging) return;
      dragging = false;
      if (!moved) return;
      try { stage.releasePointerCapture?.(e.pointerId); } catch (_) {}
      stage.classList.remove('is-dragging');
      const projected = dragFrac - velocity * 0.16;
      let step = Math.round(projected);
      if (step === 0 && Math.abs(projected) > 0.18) {
        step = projected > 0 ? 1 : -1;
      }
      state.fanIndex = (((state.fanIndex + step) % n) + n) % n;
      stage.dataset.suppressClickUntil = String(Date.now() + 120);
      updateFanPositionsInPlace(n);
    }

    stage.addEventListener('pointerup', finishDrag);
    stage.addEventListener('pointercancel', finishDrag);

    let wheelAccum = 0;
    let wheelResetTimer = null;
    let lastStepAt = 0;
    stage.addEventListener('wheel', e => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      const horizDelta = absX > absY ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!horizDelta || Math.abs(horizDelta) < 2) return;
      e.preventDefault();

      const now = Date.now();
      wheelAccum += horizDelta;
      clearTimeout(wheelResetTimer);
      wheelResetTimer = setTimeout(() => { wheelAccum = 0; }, 160);

      if (Math.abs(wheelAccum) >= 42 && now - lastStepAt > 150) {
        const dir = wheelAccum > 0 ? 1 : -1;
        state.fanIndex = (state.fanIndex + dir + n) % n;
        wheelAccum = 0;
        lastStepAt = now;
        updateFanPositionsInPlace(n);
      }
    }, { passive: false });
  }

  function renderBrandMarquee() {
    const trackItems = MARQUEE_BRANDS.map(([label, url, iconKey]) =>
      `<a class="eco-link" href="${url}" target="_blank" rel="noopener noreferrer">${BRAND_ICONS[iconKey] || ''}<span>${label}</span><i>↗</i></a>`
    ).join('');
    return `<nav class="eco-marquee" aria-label="核心追踪品牌官网直达">
      <div class="eco-marquee-inner">
        <div class="eco-track">${trackItems}</div>
        <div class="eco-track" aria-hidden="true">${trackItems}</div>
      </div>
    </nav>`;
  }

  function renderFilterDock(basePool, showPills = true, scopeInfo = null) {
    const catPool = basePool.filter(i => !state.onlyShots || imagesOf(i).length);
    const scopeToggleHtml = scopeInfo && scopeInfo.totalCount > scopeInfo.topCount
      ? `<div class="scope-switch" role="group" aria-label="展示范围">
          <button type="button" class="scope-btn ${!state.showAllIssueItems ? 'on' : ''}" data-issue-scope="top">精选 ${scopeInfo.topCount}</button>
          <button type="button" class="scope-btn ${state.showAllIssueItems ? 'on' : ''}" data-issue-scope="all">当期全量 ${scopeInfo.totalCount}</button>
        </div>`
      : '';
    const pillsHtml = showPills ? `<div class="cat-pills-track" id="cat-track">
      <span class="cat-slider" id="cat-slider" aria-hidden="true"></span>
      ${UNIFIED_CATS.map(([key, label]) => {
        const cnt = key === 'all' ? catPool.length : catPool.filter(i => i.uCat === key).length;
        return `<button type="button" class="mod-pill ${state.cat === key ? 'on' : ''}" data-cat="${key}">${label}<em>${cnt}</em></button>`;
      }).join('')}
    </div>` : `<span style="font-size:12.5px;color:var(--muted);padding-left:4px">共 ${catPool.length} 条记录</span>`;

    return `<div class="filter-dock">
      <div class="dock-pills">${scopeToggleHtml}${pillsHtml}</div>
      <div class="dock-right">
        <label class="only-shot-toggle">
          <input type="checkbox" id="only-shots-cb" ${state.onlyShots ? 'checked' : ''} />
          <span>仅看实拍图</span>
        </label>
        <div class="dock-search">
          <input type="search" id="dock-search-input" list="companies" value="${esc(state.q)}" placeholder="快速过滤品牌或关键词…" aria-label="过滤" />
        </div>
      </div>
    </div>`;
  }

  function renderCard(item, showReportDate, showRank) {
    const brand = who(item);
    const svg = brandSvgFor(item, brand);
    const imgs = imagesOf(item);
    const hasShot = imgs.length > 0;
    const shortDate = (item.date || '').slice(5) || item.date || '';

    const gallery = hasShot
      ? `<div class="card-gallery">${imgs.map(img => `
          <div class="shot-thumb" data-lb-src="${esc(img.src)}" data-lb-cap="${esc(img.caption || item.title)}">
            <div class="shot-window-bar"><i></i><i></i><i></i><span>LIVE CAPTURE</span></div>
            <img src="${esc(img.src)}" alt="${esc(item.title)}" loading="lazy" />
            <div class="shot-cap"><span>${esc(img.caption || '真实界面实拍')}</span><b>ZOOM ↗</b></div>
          </div>
        `).join('')}</div>`
      : '';

    const sources = (item.sources || []).map(s =>
      `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)} ↗</a>`
    ).join('');

    return `<article class="card${hasShot ? ' has-shot' : ''}" id="item-${esc(item.id)}">
      <div class="card-main">
        <div class="card-head">
          ${showRank && item.pushRank ? `<span class="card-rank">${esc(item.pushRank)}</span>` : ''}
          <span class="card-brand">
            <span class="brand-vec">${svg}</span>
            <span>${highlightText(brand)}</span>
          </span>
          <span class="meta-sep">·</span>
          <span class="meta-quiet">
            <i class="meta-dot ${item.uCat === 'ota' ? 'ota' : ''}"></i>
            ${esc(CAT_LABELS[item.uCat])} · ${esc(item.srcLabel)}
          </span>
          <div class="card-head-right">
            <button type="button" class="copy-mini-btn" data-copy-item="${esc(item.id)}" title="复制摘要发群">复制</button>
            <span class="date">${esc(showReportDate ? `${item.reportDate}` : shortDate)}</span>
          </div>
        </div>
        <h3>${highlightText(item.title)}</h3>
        <p class="sum">${highlightText(item.summary)}</p>
        <div class="insight-callout">
          <strong>INSIGHT</strong>${highlightText(item.insight)}
        </div>
        <div class="card-actions-bar">
          <details>
            <summary>展开背景细节与一手信源</summary>
            <div class="body">
              <p>${highlightText(item.detail)}</p>
              <div class="src-inline">${sources}</div>
            </div>
          </details>
        </div>
      </div>
      ${gallery}
    </article>`;
  }

  function renderGroups(items, showReportDate, showRank = false) {
    if (!items.length) {
      return `<div class="empty">当前筛选条件下暂无匹配动态 <button type="button" class="clear-pill" id="reset-all-filters">重置筛选</button></div>`;
    }
    return ['ai', 'ota'].map(cat => {
      const list = items.filter(i => i.uCat === cat);
      if (!list.length) return '';
      return `<section class="group">
        <div class="group-header">
          <h2>${cat === 'ai' ? '✦ AI 前沿新功能' : '🎯 OTA 竞品新动态'}</h2>
          <div class="group-line"></div>
          <span class="group-count">${list.length}</span>
        </div>
        <div class="cards">${sortItems(list).map(i => renderCard(i, showReportDate, showRank)).join('')}</div>
      </section>`;
    }).join('');
  }

  function renderIssueView(report) {
    const pushed = report.pushedItems;
    const rankMap = new Map(pushed.map(it => [it.id, it.pushRank]));
    const fullIssueItems = report.items.map(it => ({
      ...it,
      pushRank: rankMap.get(it.id) || ''
    }));
    const activePool = state.showAllIssueItems ? fullIssueItems : pushed;
    const filtered = activePool.filter(matchesFilters);
    const extraCount = Math.max(0, fullIssueItems.length - pushed.length);

    const optionsHtml = dates.map(dt => {
      const rep = cleanedReports.find(r => r.date === dt);
      const pCnt = rep.pushedItems.length;
      const tCnt = rep.items.length;
      const countText = tCnt > pCnt ? `收录${tCnt} · 精选${pCnt}` : `${pCnt}条`;
      return `<option value="${esc(dt)}" ${dt === report.date ? 'selected' : ''}>${esc(dt)} · ${weekday(dt)} (${countText})</option>`;
    }).join('');

    const expandFooterHtml = extraCount > 0
      ? `<div class="issue-more-bar">
          <button type="button" class="issue-more-btn" data-toggle-issue-all>
            ${state.showAllIssueItems
              ? `收起扩展动态 · 仅看首页精选 Top ${pushed.length} ▴`
              : `展开当期其余 ${extraCount} 条收录动态（当期共收集 ${fullIssueItems.length} 条） ▾`}
          </button>
        </div>`
      : '';

    return `
      <section class="giga-hero-stage">
        <div class="wrap">
          <div class="hero-split">
            <div>
              <div class="hero-pill">
                <span class="pulse-dot"></span>
                <span>${esc(liveTodayLabel())}</span>
              </div>
              <h1 class="hero-title">
                <span>AI 前沿首发 &amp;</span>
                全球 OTA 竞品雷达
              </h1>
            </div>
            <div class="hero-right">
              <p class="hero-desc">
                每日从各大官方号、头部公众号白名单与小红书实测全量收集约 20–25 条高价值动态，首页重点呈现最具代表性的精选 Top 10。
              </p>
              <div class="giga-bar-shell">
                <div class="giga-search-field">
                  <span class="giga-bar-icon">⌕</span>
                  <input id="hero-search-input" class="giga-bar-input" type="search" list="companies" value="${esc(state.q)}" placeholder="搜 ChatGPT、Gemini、可灵、飞猪、同程…" aria-label="全站搜索" />
                  ${state.q ? `<button type="button" class="giga-bar-clear" id="clear-search-btn" aria-label="清空">✕</button>` : ''}
                </div>
                <select class="giga-white-pill-select" id="issue-date-picker" aria-label="切换期次">${optionsHtml}</select>
              </div>
            </div>
          </div>

          ${renderFanStage(pushed)}
          ${renderBrandMarquee()}
        </div>
      </section>

      <div class="wrap content-stage">
        ${renderFilterDock(activePool, true, { topCount: pushed.length, totalCount: fullIssueItems.length })}
        ${renderGroups(filtered, false, true)}
        ${expandFooterHtml}
      </div>`;
  }

  function renderSubpageShell(kicker, title, desc, bodyHtml) {
    return `
      <section class="subpage-hero">
        <div class="wrap subpage-hero-row">
          <div>
            <div class="subpage-kicker">${kicker}</div>
            <h2>${title}</h2>
            <p>${desc}</p>
          </div>
        </div>
      </section>
      <div class="wrap content-stage">${bodyHtml}</div>`;
  }

  function renderAiView() {
    const pool = allItems.filter(i => i.uCat === 'ai');
    return renderSubpageShell(
      'AI FRONTIER ARCHIVE',
      `✦ AI 前沿新功能库（${pool.length} 条）`,
      '聚合高热度大模型首发、设计与多模态工具更新及出行智能体演进',
      `${renderFilterDock(pool, false)}${renderGroups(pool.filter(matchesFilters), true, false)}`
    );
  }

  function renderOtaView() {
    const pool = allItems.filter(i => i.uCat === 'ota');
    return renderSubpageShell(
      'GLOBAL OTA PRODUCT RADAR',
      `🎯 全球 OTA 竞品动态库（${pool.length} 条）`,
      '统一追踪国内外核心 OTA 平台新上线产品功能、交互改版与用户权益机制',
      `${renderFilterDock(pool, false)}${renderGroups(pool.filter(matchesFilters), true, false)}`
    );
  }

  function renderPastView() {
    const listHtml = `<div class="issues">${cleanedReports.map((r, idx) => {
      const pushed = r.pushedItems;
      const totalCnt = r.items.length;
      const aiCnt = r.items.filter(i => i.uCat === 'ai').length;
      const otaCnt = totalCnt - aiCnt;
      const badgeLabel = totalCnt > pushed.length ? `收录 ${totalCnt} · 精选 ${pushed.length} →` : `精选 ${pushed.length} 条 →`;
      return `<button type="button" class="issue" data-issue="${esc(r.date)}">
        <span class="issue-date">${esc(r.date)}<small>${weekday(r.date)}${idx === 0 ? ' · 最新一期' : ''}</small></span>
        <div>
          <div class="issue-main">${esc(sanitizeText(pushed[0]?.title || ''))}</div>
          <div class="issue-submods">
            ${aiCnt ? `<span>✦ AI 内容 ${aiCnt}</span>` : ''}
            ${otaCnt ? `<span>🎯 OTA 竞品 ${otaCnt}</span>` : ''}
          </div>
        </div>
        <span class="issue-count">${badgeLabel}</span>
      </button>`;
    }).join('')}</div>`;
    return renderSubpageShell('ISSUE ARCHIVE', `往期推送归档（共 ${cleanedReports.length} 期）`, '点击任意日期查看当期精选 Top 10 与全量收录动态', listHtml);
  }

  function renderRulesView() {
    const gridHtml = `<div class="whitelist-grid">
      <section class="wl-card full">
        <h3>⚙️ Skill 定向控制机制（ai-ota-daily-curator）</h3>
        <p>每次刷新严格按统一 Skill 执行，确保信息高信噪比、真实可查、可直接对外发布</p>
        <div class="chip-cloud">
          <span class="wl-chip ai">每日收集约 20~25 条 · 首页展示精选 Top 10</span>
          <span class="wl-chip ai">AI 高热新功能优先（约占 60%~65%）</span>
          <span class="wl-chip">仅分「AI 内容」与「OTA 竞品动态」两大类</span>
          <span class="wl-chip wx">锁定四大指定渠道与高关注度公众号白名单</span>
          <span class="wl-chip">线上 H5/网页实时截屏 · 拒绝滞后商店海报</span>
        </div>
      </section>

      <section class="wl-card">
        <h3>🏛 各大官方账号（S 级一手首发必查）</h3>
        <p>官方公众号 / 微博 / 小红书蓝V / 海外官方 Release Notes</p>
        <div class="chip-cloud">
          <span class="wl-chip ai">OpenAI / ChatGPT</span>
          <span class="wl-chip ai">Google Gemini</span>
          <span class="wl-chip ai">Claude / Cursor</span>
          <span class="wl-chip ai">Figma / 可灵 Kling / Midjourney</span>
          <span class="wl-chip ai">豆包 / 千问 / 元宝 / DeepSeek / Kimi</span>
          <span class="wl-chip">飞猪 / 飞猪发言人</span>
          <span class="wl-chip">同程旅行</span>
          <span class="wl-chip">去哪儿网</span>
          <span class="wl-chip">美团 / 滴滴</span>
          <span class="wl-chip">Booking / Expedia / Skyscanner / Agoda</span>
        </div>
      </section>

      <section class="wl-card">
        <h3>💬 精选高关注度微信公众号白名单</h3>
        <p>只收高关注度可靠头部大号，拒绝低质洗稿营销小号</p>
        <div class="chip-cloud">
          <span class="wl-chip wx">环球旅讯</span>
          <span class="wl-chip wx">晚点LatePost</span>
          <span class="wl-chip wx">机器之心</span>
          <span class="wl-chip wx">量子位</span>
          <span class="wl-chip wx">数字生命卡兹克</span>
          <span class="wl-chip wx">归藏的AI工具箱</span>
          <span class="wl-chip wx">Founder Park</span>
          <span class="wl-chip wx">十字路口Crossing</span>
          <span class="wl-chip wx">闻旅 / 品橙旅游</span>
          <span class="wl-chip wx">阿里设计 / 腾讯ISUX</span>
        </div>
      </section>

      <section class="wl-card">
        <h3>📕 小红书 &amp; 海外垂直顶刊</h3>
        <p>抓高热 AI 实测玩法 + 国内 OTA 灰度改版真机截图</p>
        <div class="chip-cloud">
          <span class="wl-chip xhs">小红书官方蓝V演示</span>
          <span class="wl-chip xhs">小红书 OTA 灰度新功能真机图</span>
          <span class="wl-chip xhs">小红书高热 AI 新功能实测</span>
          <span class="wl-chip">PhocusWire</span>
          <span class="wl-chip">Skift</span>
        </div>
      </section>

      <section class="wl-card">
        <h3>✕ 明确剔除黑名单</h3>
        <p>保持高信噪比，以下噪音一律过滤不收录</p>
        <div class="chip-cloud">
          <span class="wl-chip ban">航空公司自有动态</span>
          <span class="wl-chip ban">燃油附加费 / 客流大盘水文</span>
          <span class="wl-chip ban">非白名单营销小号</span>
          <span class="wl-chip ban">小红书黄牛与领券软广</span>
          <span class="wl-chip ban">滞后的应用商店宣传海报</span>
        </div>
      </section>
    </div>`;
    return renderSubpageShell('CURATION SKILL & TRUSTED SOURCES', '信源白名单与 Skill 过滤规则', '公开透明的采集标准：去哪找、选什么、剔除什么', gridHtml);
  }

  function renderSearchView() {
    const matched = allItems.filter(matchesFilters);
    const body = `
      <div class="filter-banner">
        <span>全站检索 “<strong>${esc(state.q)}</strong>” 共找到 <strong>${matched.length}</strong> 条结果</span>
        <button type="button" class="clear-pill" id="clear-search-btn">退出搜索</button>
      </div>
      ${renderFilterDock(allItems, true)}
      ${renderGroups(matched, true, false)}`;
    return renderSubpageShell('GLOBAL SEARCH', `搜索：${esc(state.q)}`, '跨全量期次检索 AI 前沿动态与 OTA 竞品功能', body);
  }

  function bindDynamicInputs() {
    const issuePicker = $('issue-date-picker');
    if (issuePicker) {
      issuePicker.addEventListener('change', e => {
        state.d = e.target.value;
        state.fanIndex = 0;
        state.showAllIssueItems = false;
        state.view = state.d === latest ? 'today' : 'issue';
        renderView();
      });
    }

    const cb = $('only-shots-cb');
    if (cb) {
      cb.addEventListener('change', () => {
        state.onlyShots = cb.checked;
        renderView();
      });
    }

    ['hero-search-input', 'dock-search-input'].forEach(id => {
      const inp = $(id);
      if (!inp) return;
      inp.addEventListener('input', e => {
        const pos = e.target.selectionStart;
        state.q = e.target.value;
        renderView();
        const next = $(id) || $('dock-search-input') || $('hero-search-input');
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    });
  }

  function renderView() {
    $('foot').innerHTML = `<span>TRUSTED SOURCES · 各大官方账号 / 高关注微信公众号白名单 / 小红书实测</span><span>AI &amp; OTA FRONTIER RADAR · CURATED BY SKILL</span>`;

    const searching = Boolean(state.q.trim()) && !['ota', 'ai'].includes(state.view);
    const activeTab = searching ? '' : (state.view === 'issue' ? 'today' : state.view);
    document.querySelectorAll('.nav-links [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === activeTab));

    if (searching) view.innerHTML = renderSearchView();
    else if (state.view === 'ai') view.innerHTML = renderAiView();
    else if (state.view === 'ota') view.innerHTML = renderOtaView();
    else if (state.view === 'past') view.innerHTML = renderPastView();
    else if (state.view === 'rules') view.innerHTML = renderRulesView();
    else {
      const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
      view.innerHTML = renderIssueView(report);
    }

    bindDynamicInputs();
    bindFanGestures();
    syncAllSliders();
  }

  function jumpToItemCard(targetId, expandDetail = false) {
    let needsRender = false;
    if (state.cat !== 'all' || state.onlyShots) {
      state.cat = 'all';
      state.onlyShots = false;
      needsRender = true;
    }
    if (!document.getElementById(`item-${targetId}`) && !state.showAllIssueItems) {
      state.showAllIssueItems = true;
      needsRender = true;
    }
    if (needsRender) renderView();
    const el = document.getElementById(`item-${targetId}`);
    if (el) {
      if (expandDetail) {
        const det = el.querySelector('details');
        if (det) det.open = true;
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.remove('jump-flash');
      void el.offsetWidth;
      el.classList.add('jump-flash');
      setTimeout(() => el.classList.remove('jump-flash'), 1800);
    }
  }

  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const inp = $('hero-search-input') || $('dock-search-input');
      if (inp) { inp.focus(); inp.select(); }
    } else if (e.key === 'Escape') {
      if (!$('lightbox').hidden) $('lightbox').hidden = true;
      else if (!quickModal.hidden) closeQuickModal();
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      if (!quickModal.hidden) {
        e.preventDefault();
        stepQuickModal(delta);
      } else {
        const stage = $('fan-stage');
        if (stage) {
          const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
          const n = report?.pushedItems?.length || 0;
          if (n > 1) {
            state.fanIndex = (state.fanIndex + delta + n) % n;
            updateFanPositionsInPlace(n);
          }
        }
      }
    }
  });

  document.addEventListener('click', e => {
    // Copy share button (both on cards and inside quick-read modal)
    const copyBtn = e.target.closest('[data-copy-item]');
    if (copyBtn) {
      e.stopPropagation();
      copyItemDigest(copyBtn.dataset.copyItem, copyBtn);
      return;
    }

    // Lightbox image zoom (check before modal close!)
    const shot = e.target.closest('[data-lb-src]');
    if (shot) {
      $('lightbox-img').src = shot.dataset.lbSrc;
      $('lightbox-cap').textContent = shot.dataset.lbCap || '';
      $('lightbox').hidden = false;
      return;
    }
    if (e.target.closest('[data-close-lb]')) {
      $('lightbox').hidden = true;
      return;
    }

    // Quick-Read Modal actions
    if (e.target.closest('[data-close-qm]')) {
      closeQuickModal();
      return;
    }
    const qmStep = e.target.closest('[data-qm-step]');
    if (qmStep) {
      stepQuickModal(Number(qmStep.dataset.qmStep));
      return;
    }
    const qmJump = e.target.closest('[data-qm-jump]');
    if (qmJump) {
      const id = qmJump.dataset.qmJump;
      closeQuickModal();
      jumpToItemCard(id, true);
      return;
    }

    if (e.target.closest('#brand-home')) {
      e.preventDefault();
      state.view = 'today';
      state.d = latest;
      state.q = '';
      state.cat = 'all';
      renderView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // 3D Fan card "查看解读 ↗" -> open Glass Quick-Read Modal (zero scroll interruption!)
    const openFanBtn = e.target.closest('[data-open-fan]');
    if (openFanBtn) {
      const stage = $('fan-stage');
      if (stage && Number(stage.dataset.suppressClickUntil || 0) > Date.now()) return;
      openQuickModal(openFanBtn.dataset.openFan);
      return;
    }

    const fanCard = e.target.closest('.fan-card');
    if (fanCard) {
      const stage = $('fan-stage');
      if (stage && Number(stage.dataset.suppressClickUntil || 0) > Date.now()) return;
      const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
      const n = report.pushedItems.length;
      const idx = Number(fanCard.dataset.fanIdx);
      const pos = fanCard.getAttribute('data-pos');
      if (pos === '0') {
        openQuickModal(fanCard.dataset.fanId);
      } else {
        state.fanIndex = idx;
        updateFanPositionsInPlace(n);
      }
      return;
    }

    const fanStep = e.target.closest('[data-fan-step]');
    if (fanStep) {
      const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
      const n = report.pushedItems.length;
      state.fanIndex = (state.fanIndex + Number(fanStep.dataset.fanStep) + n) % n;
      updateFanPositionsInPlace(n);
      return;
    }

    const fanDot = e.target.closest('[data-fan-dot]');
    if (fanDot) {
      const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
      state.fanIndex = Number(fanDot.dataset.fanDot);
      updateFanPositionsInPlace(report.pushedItems.length);
      return;
    }

    const scopeBtn = e.target.closest('[data-issue-scope]');
    if (scopeBtn) {
      state.showAllIssueItems = scopeBtn.dataset.issueScope === 'all';
      renderView();
      return;
    }

    if (e.target.closest('[data-toggle-issue-all]')) {
      state.showAllIssueItems = !state.showAllIssueItems;
      renderView();
      return;
    }

    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      state.view = tabBtn.dataset.tab;
      state.cat = 'all';
      if (state.view === 'today') { state.d = latest; state.fanIndex = 0; state.showAllIssueItems = false; }
      renderView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const catBtn = e.target.closest('[data-cat]');
    if (catBtn) { state.cat = catBtn.dataset.cat; renderView(); return; }

    const issueBtn = e.target.closest('[data-issue]');
    if (issueBtn) {
      state.d = issueBtn.dataset.issue;
      state.fanIndex = 0;
      state.showAllIssueItems = false;
      state.view = state.d === latest ? 'today' : 'issue';
      renderView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (e.target.id === 'reset-all-filters' || e.target.id === 'clear-search-btn') {
      state.cat = 'all'; state.q = ''; state.onlyShots = false;
      renderView();
      return;
    }
  });

  $('companies').innerHTML = D.platforms
    .filter(p => p.region !== 'industry' && p.id !== '12306')
    .map(p => `<option value="${esc(p.name)}"></option>`)
    .join('');

  renderView();
  if (state.modalItemId) openQuickModal(state.modalItemId);
})();
