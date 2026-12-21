(function () {
  'use strict';
  const D = window.DAILY_DATA;
  const $ = id => document.getElementById(id);
  const view = $('view');
  const headerEl = $('site-header');

  const UNIFIED_CATS = [
    ['all', '全部'],
    ['ai', '✦ AI 内容'],
    ['ota', '🎯 OTA 竞品动态']
  ];
  const CAT_LABELS = {
    ai: 'AI 内容',
    ota: 'OTA 竞品动态'
  };
  const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const FULL_WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  function liveTodayLabel() {
    const now = new Date();
    return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 · ${FULL_WEEK[now.getDay()]}`;
  }
  const DAILY_MAX_PUSH = 10;

  // Atmospheric #2C61FE cobalt & indigo gradient palettes for the 3D showcase fan cards
  const FAN_PALETTES = [
    ['linear-gradient(155deg, #162a66 0%, #0b1020 100%)', 'rgba(44, 97, 254, 0.52)'],
    ['linear-gradient(155deg, #1e2356 0%, #0c0f1d 100%)', 'rgba(99, 102, 241, 0.45)'],
    ['linear-gradient(155deg, #123055 0%, #0a111e 100%)', 'rgba(56, 189, 248, 0.42)'],
    ['linear-gradient(155deg, #1a285c 0%, #0b0e1b 100%)', 'rgba(44, 97, 254, 0.44)'],
    ['linear-gradient(155deg, #15344d 0%, #0b111c 100%)', 'rgba(59, 130, 246, 0.42)']
  ];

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

  // Interactive cursor spotlight on Bento cards
  document.addEventListener('mousemove', e => {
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
      if (n.includes('小红书') || u.includes('xiaohongshu')) return { label: '小红书', cls: 'tier-xhs' };
      if (n.includes('公众号') || n.includes('环球旅讯') || n.includes('量子位') || n.includes('机器之心') || u.includes('weixin.qq.com') || u.includes('traveldaily.cn') || u.includes('qbitai.com')) return { label: '头部公众号/权威', cls: 'tier-wx' };
      if (S_DOMAINS.some(d => u.includes(d)) || S_HINTS.some(k => n.includes(k))) return { label: '官方一手', cls: 'tier-s' };
    }
    return { label: '权威报道', cls: '' };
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
        srcBadge: classifySourceBadge(it)
      }));
    const pushed = pickRepresentativePush(kept, r.featured);
    return { ...r, items: kept, pushedItems: pushed };
  }).filter(r => r.pushedItems.length > 0);

  const dates = cleanedReports.map(r => r.date);
  const latest = dates[0];
  const allItems = cleanedReports.flatMap(r => r.items);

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
    showAllIssueItems: false
  };

  if (location.hash.length > 1) {
    const hp = new URLSearchParams(location.hash.slice(1));
    const hd = hp.get('d');
    if (hd && dates.includes(hd)) {
      state.d = hd;
      state.view = hd === latest ? 'today' : 'issue';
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

  // Compute circular signed distance in [-floor(n/2), +floor(n/2)] for 3D Fan Stage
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

      const [bg, aura] = FAN_PALETTES[idx % FAN_PALETTES.length];

      return `<article class="fan-card" data-pos="${pos}" data-fan-idx="${idx}" data-fan-id="${esc(it.id)}" style="--fan-bg:${bg};--aura:${aura}">
        <div class="fan-card-aura"></div>
        <div class="fan-card-glyph">${esc(it.pushRank)}</div>
        <div class="fan-card-top">
          <div class="fan-meta">
            <span class="fan-rank">NO.${esc(it.pushRank)}</span>
            <span class="fan-cat ${it.uCat}">${it.uCat === 'ai' ? '✦ AI 前沿' : '🎯 OTA 竞品'}</span>
          </div>
          <div class="fan-who">${esc(who(it))}</div>
          <h3>${esc(sanitizeText(it.title))}</h3>
        </div>
        <div class="fan-card-bottom">
          <p class="fan-sum">${esc(sanitizeText(it.summary))}</p>
          <button type="button" class="fan-open-pill" data-open-fan="${esc(it.id)}">查看解读 ↓</button>
        </div>
      </article>`;
    }).join('');

    const dotsHtml = pushed.map((_, idx) =>
      `<button type="button" class="fan-dot ${idx === center ? 'on' : ''}" data-fan-dot="${idx}" aria-label="第 ${idx + 1} 条"></button>`
    ).join('');

    return `<div class="fan-stage-wrap">
      <div class="fan-stage" id="fan-stage">${cardsHtml}</div>
      ${n > 1 ? `<div class="fan-controls">
        <button type="button" class="fan-nav-btn" data-fan-step="-1" aria-label="上一条">←</button>
        <div class="fan-dots">${dotsHtml}</div>
        <button type="button" class="fan-nav-btn" data-fan-step="1" aria-label="下一条">→</button>
      </div>` : ''}
    </div>`;
  }

  // Continuous 3D interpolation helper (responsive spacing for mobile H5 vs desktop!)
  function applyContinuousFanTransform(el, off, n) {
    const isMob = window.innerWidth <= 640;
    const isTab = window.innerWidth > 640 && window.innerWidth <= 960;
    const step1X = isMob ? 196 : (isTab ? 220 : 295);
    const step2X = isMob ? 150 : 250;
    const maxVis = isMob ? 1.85 : (n >= 5 && !isTab ? 2.6 : 1.75);
    const abs = Math.abs(off);
    if (abs > maxVis) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      el.style.zIndex = '1';
      el.style.transform = 'translate3d(0, 36px, -300px) scale(0.72)';
      el.style.filter = 'none';
      return;
    }
    let x, y, z, rotY, sc, op, bl;
    const s = Math.sign(off);
    const centerScale = isMob ? 1.0 : 1.04;
    const sideScale = isMob ? 0.88 : 0.93;
    const sideOp = isMob ? 0.62 : 0.84;
    const sideRot = isMob ? 18 : 22;
    if (abs <= 1) {
      const t = abs;
      x = s * (step1X * t);
      y = (isMob ? 12 : 16) * t;
      z = (isMob ? 20 : 40) + (-100 * t);
      rotY = -s * (sideRot * t);
      sc = centerScale - (centerScale - sideScale) * t;
      op = 1 - (1 - sideOp) * t;
      bl = isMob ? 0.4 * t : 0;
    } else if (abs <= 2) {
      const t = abs - 1;
      x = s * (step1X + step2X * t);
      y = (isMob ? 12 : 16) + 18 * t;
      z = (isMob ? -80 : -70) - 120 * t;
      rotY = -s * (sideRot + 10 * t);
      sc = sideScale - 0.09 * t;
      op = sideOp - (isMob ? sideOp : 0.42) * t;
      bl = (isMob ? 0.4 : 0) + 1.2 * t;
    } else {
      const t = Math.min(1, (abs - 2) / 0.6);
      x = s * (step1X + step2X + 140 * t);
      y = 34 + 12 * t;
      z = -190 - 110 * t;
      rotY = -s * (32 + 6 * t);
      sc = 0.84 - 0.12 * t;
      op = 0.42 * (1 - t);
      bl = 1.2 + 1.2 * t;
    }
    el.style.pointerEvents = op > 0.12 ? 'auto' : 'none';
    el.style.zIndex = String(Math.round(20 - abs * 6));
    el.style.opacity = op.toFixed(3);
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    el.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : 'none';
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

    // 1) Mouse & Touch direct drag-to-slide (real-time 60fps 3D follow + flick inertia)
    // IMPORTANT: Do NOT call setPointerCapture on pointerdown, otherwise stationary clicks lose e.target (.fan-card / .fan-open-pill)!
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
        // If user is scrolling vertically on touch screen, yield to page scroll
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
      velocity = (e.clientX - lastX) / dt; // px per ms
      lastX = e.clientX;
      lastT = now;

      // Drag right (dx > 0) pulls left card (-1) towards center (0); responsive drag distance on mobile H5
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
      // Combine distance dragged + flick velocity so quick flicks advance cleanly even on short drags
      const projected = dragFrac - velocity * 0.16;
      let step = Math.round(projected);
      if (step === 0 && Math.abs(projected) > 0.18) {
        step = projected > 0 ? 1 : -1;
      }
      state.fanIndex = (((state.fanIndex + step) % n) + n) % n;
      // Suppress the synthetic click event that fires right after pointerup
      stage.dataset.suppressClickUntil = String(Date.now() + 120);
      updateFanPositionsInPlace(n);
    }

    stage.addEventListener('pointerup', finishDrag);
    stage.addEventListener('pointercancel', finishDrag);

    // 2) MacBook Trackpad two-finger horizontal swipe & Shift+Wheel / horizontal mouse wheel
    let wheelAccum = 0;
    let wheelResetTimer = null;
    let lastStepAt = 0;
    stage.addEventListener('wheel', e => {
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      // Respond to horizontal trackpad swipe, or Shift + vertical mouse wheel
      const horizDelta = absX > absY ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!horizDelta || Math.abs(horizDelta) < 2) return;
      e.preventDefault();

      const now = Date.now();
      wheelAccum += horizDelta;
      clearTimeout(wheelResetTimer);
      wheelResetTimer = setTimeout(() => { wheelAccum = 0; }, 160);

      const threshold = 42;
      if (Math.abs(wheelAccum) >= threshold && now - lastStepAt > 150) {
        const dir = wheelAccum > 0 ? 1 : -1;
        state.fanIndex = (state.fanIndex + dir + n) % n;
        wheelAccum = 0;
        lastStepAt = now;
        updateFanPositionsInPlace(n);
      }
    }, { passive: false });
  }

  function renderFilterDock(basePool, showPills = true, scopeInfo = null) {
    const catPool = basePool.filter(i => !state.onlyShots || imagesOf(i).length);
    const scopeToggleHtml = scopeInfo && scopeInfo.totalCount > scopeInfo.topCount
      ? `<div class="scope-switch" role="group" aria-label="展示范围">
          <button type="button" class="scope-btn ${!state.showAllIssueItems ? 'on' : ''}" data-issue-scope="top">精选 ${scopeInfo.topCount}</button>
          <button type="button" class="scope-btn ${state.showAllIssueItems ? 'on' : ''}" data-issue-scope="all">当期全量 ${scopeInfo.totalCount}</button>
        </div>`
      : '';
    const pillsHtml = showPills ? UNIFIED_CATS.map(([key, label]) => {
      const cnt = key === 'all' ? catPool.length : catPool.filter(i => i.uCat === key).length;
      return `<button type="button" class="mod-pill ${state.cat === key ? 'on' : ''}" data-cat="${key}">${label}<em>${cnt}</em></button>`;
    }).join('') : `<span style="font-size:12.5px;color:var(--muted);padding-left:4px">共 ${catPool.length} 条记录</span>`;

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
    const p = platforms[item.platform] || { color: '#94a3b8' };
    const imgs = imagesOf(item);
    const hasShot = imgs.length > 0;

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
          <span class="pf"><i style="--c:${esc(p.color)}"></i>${highlightText(who(item))}</span>
          <span class="tag ${item.uCat === 'ai' ? 'mod-ai' : 'mod-feat'}">${esc(CAT_LABELS[item.uCat])}</span>
          <span class="tag ${item.srcBadge.cls}">${esc(item.srcBadge.label)}</span>
          <span class="date">${esc(item.date || '')}${showReportDate ? ` · ${esc(item.reportDate)}` : ''}</span>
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
    const aiCnt = pushed.filter(i => i.uCat === 'ai').length;
    const otaCnt = pushed.length - aiCnt;
    const extraCount = Math.max(0, fullIssueItems.length - pushed.length);

    const optionsHtml = dates.map(dt => {
      const rep = cleanedReports.find(r => r.date === dt);
      const pCnt = rep.pushedItems.length;
      const tCnt = rep.items.length;
      const countText = tCnt > pCnt ? `收录${tCnt} · 精选${pCnt}` : `${pCnt}条`;
      return `<option value="${esc(dt)}" ${dt === report.date ? 'selected' : ''}>${esc(dt)} · ${weekday(dt)} (${countText})</option>`;
    }).join('');

    const pushListHtml = pushed.map(it => `
      <li>
        <button type="button" class="push-index-item" data-jump-id="${esc(it.id)}" title="${esc(it.title)}">
          <span class="push-num ${it.uCat}">${esc(it.pushRank)}</span>
          <span class="push-ttl">${esc(sanitizeText(it.title))}</span>
          <span class="push-arrow">↘</span>
        </button>
      </li>
    `).join('');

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

          <nav class="eco-ticker" aria-label="核心追踪品牌官网直达">
            <a href="https://openai.com/" target="_blank" rel="noopener noreferrer">OPENAI</a>
            <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">GOOGLE GEMINI</a>
            <a href="https://www.figma.com/" target="_blank" rel="noopener noreferrer">FIGMA AI</a>
            <a href="https://klingai.com/" target="_blank" rel="noopener noreferrer">KLING 可灵</a>
            <a href="https://www.cursor.com/" target="_blank" rel="noopener noreferrer">CURSOR</a>
            <a href="https://www.fliggy.com/" target="_blank" rel="noopener noreferrer">FLIGGY 飞猪</a>
            <a href="https://www.ly.com/" target="_blank" rel="noopener noreferrer">TONGCHENG 同程</a>
            <a href="https://www.qunar.com/" target="_blank" rel="noopener noreferrer">QUNAR 去哪儿</a>
            <a href="https://www.skyscanner.com/" target="_blank" rel="noopener noreferrer">SKYSCANNER</a>
            <a href="https://www.booking.com/" target="_blank" rel="noopener noreferrer">BOOKING</a>
            <a href="https://www.agoda.com/" target="_blank" rel="noopener noreferrer">AGODA</a>
          </nav>
        </div>
      </section>

      <div class="wrap content-stage">
        <section class="issue-matrix" aria-label="当期代表性推送速览">
          <div class="matrix-head">
            <div class="matrix-title-group">
              <span class="matrix-label">FEATURED · TOP ${pushed.length}</span>
              <h2 class="matrix-date">${esc(report.date)}</h2>
              <span class="matrix-sub">当期共收录 ${fullIssueItems.length} 条 · 首页精选 ${pushed.length} 条代表性动态（点击直达解读）</span>
            </div>
            <div class="matrix-stats">
              <span class="m-stat ai">✦ 精选 AI ${aiCnt}</span>
              <span class="m-stat ota">🎯 精选 OTA ${otaCnt}</span>
            </div>
          </div>
          <ul class="push-index-grid">${pushListHtml}</ul>
        </section>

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
            ${aiCnt ? `<span class="tag mod-ai">AI 内容 ${aiCnt}</span>` : ''}
            ${otaCnt ? `<span class="tag mod-feat">OTA 竞品 ${otaCnt}</span>` : ''}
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

  // Keyboard shortcut Cmd/Ctrl+K for instant search, Left/Right arrows for 3D fan stage
  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const inp = $('hero-search-input') || $('dock-search-input');
      if (inp) { inp.focus(); inp.select(); }
      else {
        state.view = 'today';
        renderView();
        setTimeout(() => $('hero-search-input')?.focus(), 30);
      }
    } else if (e.key === 'Escape' && !$('lightbox').hidden) {
      $('lightbox').hidden = true;
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      const stage = $('fan-stage');
      if (stage) {
        const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
        const n = report?.pushedItems?.length || 0;
        if (n > 1) {
          state.fanIndex = (state.fanIndex + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
          updateFanPositionsInPlace(n);
        }
      }
    }
  });

  document.addEventListener('click', e => {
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

    const openFanBtn = e.target.closest('[data-open-fan]');
    if (openFanBtn) {
      const stage = $('fan-stage');
      if (stage && Number(stage.dataset.suppressClickUntil || 0) > Date.now()) {
        return;
      }
      jumpToItemCard(openFanBtn.dataset.openFan, true);
      return;
    }

    // 3D Fan card click: if side card, rotate smoothly into center; if center card, scroll to full detail!
    const fanCard = e.target.closest('.fan-card');
    if (fanCard) {
      const stage = $('fan-stage');
      if (stage && Number(stage.dataset.suppressClickUntil || 0) > Date.now()) {
        return;
      }
      const report = cleanedReports.find(r => r.date === state.d) || cleanedReports[0];
      const n = report.pushedItems.length;
      const idx = Number(fanCard.dataset.fanIdx);
      const pos = fanCard.getAttribute('data-pos');
      if (pos === '0') {
        jumpToItemCard(fanCard.dataset.fanId, true);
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

    const jumpBtn = e.target.closest('[data-jump-id]');
    if (jumpBtn) {
      jumpToItemCard(jumpBtn.dataset.jumpId);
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

    const shot = e.target.closest('[data-lb-src]');
    if (shot) {
      $('lightbox-img').src = shot.dataset.lbSrc;
      $('lightbox-cap').textContent = shot.dataset.lbCap || '';
      $('lightbox').hidden = false;
      return;
    }
    if (e.target.closest('[data-close-lb]')) { $('lightbox').hidden = true; }
  });

  $('companies').innerHTML = D.platforms
    .filter(p => p.region !== 'industry' && p.id !== '12306')
    .map(p => `<option value="${esc(p.name)}"></option>`)
    .join('');

  renderView();
})();
