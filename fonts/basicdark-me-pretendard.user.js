// ==UserScript==
// @name         알렌의서재 기본 다크 스킨 (내 전용)
// @namespace    allenslibrary-basicdark-me
// @version      1.14.5
// @description  스킨 + 문제별 타이머 · 계산기 · 문제 위 필기 · 스와이프 (개인용)
// @match        https://www.allenslibrary.com/*
// @match        https://allenslibrary.com/*
// @run-at       document-start
// @grant        none
// @updateURL    https://raw.githubusercontent.com/flffl6125/allenslibrary-skins/me/fonts/basicdark-me-pretendard.user.js
// @downloadURL  https://raw.githubusercontent.com/flffl6125/allenslibrary-skins/me/fonts/basicdark-me-pretendard.user.js
// ==/UserScript==

(function () {
  const skin = 'basicdark';
  // 사이트 자체 다크 모드 켜기 (저장된 사이트 설정은 바꾸지 않아요)
  const ppDark = () => { const h = document.documentElement; if (h.getAttribute('data-theme') !== 'dark') h.setAttribute('data-theme', 'dark'); };
  ppDark(); new MutationObserver(ppDark).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // 다크모드용 필기 색 변환
  const ppInk = () => { if (document.getElementById('ck-darkink-svg') || !document.body) return;
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.id = 'ck-darkink-svg'; sv.setAttribute('width', '0'); sv.setAttribute('height', '0'); sv.style.position = 'absolute';
    sv.innerHTML = '<filter id="ck-darkink" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.2581 -0.3377 -0.5314 0.0000 1.0226 -0.6554 0.6151 -0.5985 0.0000 1.0263 -0.6375 -0.1060 0.0956 0.0000 1.0276 0 0 0 1 0"/></filter>';
    document.body.appendChild(sv); };
  setInterval(ppInk, 1000); addEventListener('DOMContentLoaded', ppInk); ppInk();
  // 다크모드에서 잘 안 보이는 글씨(어두운 파란 링크 등)를 밝게 바꿔요. 글씨 색만 바꾸고 사이트 설정은 그대로예요
  const ppRgb = (c) => { const m = c && c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const ppLum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ppBg = (el) => { const layers = []; let base = [28, 28, 30];
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const c = ppRgb(getComputedStyle(e).backgroundColor); if (c && c[3] > 0.02) { if (c[3] >= 0.99) { base = c; break; } layers.push(c); } }
    let [r, g, b] = base; for (let i = layers.length - 1; i >= 0; i--) { const a = layers[i][3]; r = r * (1 - a) + layers[i][0] * a; g = g * (1 - a) + layers[i][1] * a; b = b * (1 - a) + layers[i][2] * a; }
    return [r, g, b, 1]; };
  const ppLight = (r, g, b, dark) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; const d = mx - mn;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    const L2 = dark ? 16 : 74; return s < 0.15 ? `hsl(0,0%,${dark ? 10 : 90}%)` : `hsl(${Math.round(h)},${Math.round(Math.min(s, 0.9) * 100)}%,${L2}%)`; };
  const ppSkip = (el) => el.closest('[id^="ck-"],[id^="pp-"],svg,canvas,img,video,input,textarea');
  const ppSeen = new WeakSet();
  const ppFixText = (root) => {
    if (!root || !root.querySelectorAll) return;
    if (document.documentElement.getAttribute('data-theme') !== 'dark') { document.querySelectorAll('[data-ppdk="1"]').forEach((el) => { el.style.removeProperty('color'); el.style.removeProperty('text-decoration-color'); delete el.dataset.ppdk; }); return; }
    root.querySelectorAll('a,span,strong,b,em,u,i,p,li,td,th,div,h1,h2,h3,h4,label,mark,font').forEach((el) => {
      if (el.dataset.ppdk !== '1') { if (ppSeen.has(el)) return; ppSeen.add(el); }
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      if (ppSkip(el)) return;
      if (el.dataset.ppdk === '1') { el.style.removeProperty('color'); } const cs = getComputedStyle(el); const c = ppRgb(cs.color); if (!c) return;
      const bg = ppBg(el); const lb = ppLum(bg[0], bg[1], bg[2]); if (lb > 0.5 && el.dataset.ppdk !== '1') return; // 밝은 배경 위 글씨는 그대로
      const lt = ppLum(c[0], c[1], c[2]); const ratio = (Math.max(lt, lb) + 0.05) / (Math.min(lt, lb) + 0.05);
      if (ratio >= 4.5) { if (el.dataset.ppdk === '1') delete el.dataset.ppdk; return; }
      el.style.setProperty('color', ppLight(c[0], c[1], c[2], lb > 0.18), 'important'); el.dataset.ppdk = '1';
      if (cs.textDecorationLine && cs.textDecorationLine.includes('underline')) el.style.setProperty('text-decoration-color', 'currentColor', 'important');
    });
  };
  let ppDkT = 0; const ppDkRun = () => { clearTimeout(ppDkT); ppDkT = setTimeout(() => ppFixText(document.body), 250); };
  addEventListener('DOMContentLoaded', () => { ppDkRun(); new MutationObserver(ppDkRun).observe(document.body, { childList: true, subtree: true }); });
  setInterval(() => ppFixText(document.body), 4000);
  // ▼ 응원 문구 설정 (스킨 페이지의 '응원 문구 바꾸기'에서 바꿀 수 있어요)
  const BANNER_TEXT = "화이팅";
  const SHOW_DDAY = true;
  const EXAM = { y: 2027, m: 1, d: 7 };
  // ▲ 응원 문구 설정
  // 사이트에서 바꾼 문구는 이 기기 브라우저에 저장돼요 (스킨이 업데이트돼도 그대로)
  const CFG_KEY = 'pp-banner-cfg';
  const OLD_DEFAULTS = ["☁️ 브리야하이하", "브리야하이하", "☁️ 브리야하이하 ☁️", "👑 공주님 오늘도 화이팅 💕", "공주님 오늘도 화이팅", "☁️ 오늘도 한 문제 냠냠 💙", "오늘도 한 문제 냠냠", "☁️ 오늘도 한 문제 냠냠 ☁️", "🍓 딸기처럼 상큼하게 한 문제씩!", "딸기처럼 상큼하게 한 문제씩!", "🍓 딸기처럼 상큼하게 한 문제씩! 🍓", "🖋 오늘도 한 줄씩", "오늘도 한 줄씩"];
  const pad2 = (n) => String(n).padStart(2, '0');
  const DEF_EXAM = `${EXAM.y}-${pad2(EXAM.m)}-${pad2(EXAM.d)}`;
  function loadCfg() {
    let c = {};
    try { c = JSON.parse(localStorage.getItem(CFG_KEY) || '{}') || {}; } catch (e) {}
    return {
      // 예전 기본 문구 그대로 저장된 건 새 기본 문구를 따라가요
      text: typeof c.text === 'string' && !OLD_DEFAULTS.includes(c.text.trim()) ? c.text.slice(0, 40) : BANNER_TEXT,
      dday: typeof c.dday === 'boolean' ? c.dday : SHOW_DDAY,
      exam: /^\d{4}-\d{2}-\d{2}$/.test(c.exam || '') ? c.exam : DEF_EXAM,
    };
  }
  function ddayOf(exam) {
    const [y, m, d] = exam.split('-').map(Number);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.round((new Date(y, m - 1, d) - today) / 86400000);
    return days > 0 ? 'D-' + days : days === 0 ? 'D-DAY' : 'D+' + (-days);
  }
  function bannerText(c) {
    c = c || loadCfg();
    const t = c.text.trim();
    let s = t;
    if (c.dday) {
      // 문구 끝에 이모지가 있으면 D-day를 그 앞에 넣어요 (예: ☁️ 화이팅 D-20 ☁️)
      const m = t.match(/(\s*(?:\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)+)$/u);
      const dd = ddayOf(c.exam);
      s = !t ? dd : m && m.index > 0 ? t.slice(0, m.index) + ' ' + dd + m[1] : t + ' ' + dd;
    }
    return s || '응원 문구';
  }
  function openEditor() {
    let box = document.getElementById('pp-edit');
    if (!box) {
      box = document.createElement('div');
      box.id = 'pp-edit';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', '응원 문구 바꾸기');
      box.innerHTML = '<p class="pp-e-title">응원 문구 바꾸기</p>' +
        '<input id="pp-e-text" maxlength="40" autocomplete="off" placeholder="예: 오늘도 화이팅">' +
        '<label class="pp-e-row"><input type="checkbox" id="pp-e-dday"> 뒤에 D-day 붙이기</label>' +
        '<label class="pp-e-row" id="pp-e-daterow">시험 날짜 <input type="date" id="pp-e-date"></label>' +
        '<p class="pp-e-prev" id="pp-e-prev"></p>' +
        '<div class="pp-e-btns"><button type="button" id="pp-e-save">저장</button><button type="button" id="pp-e-reset">기본값</button><button type="button" id="pp-e-close">닫기</button></div>';
      document.body.appendChild(box);
      const $ = (id) => box.querySelector('#' + id);
      const read = () => ({ text: $('pp-e-text').value, dday: $('pp-e-dday').checked, exam: $('pp-e-date').value || DEF_EXAM });
      const prev = () => { $('pp-e-daterow').style.display = $('pp-e-dday').checked ? '' : 'none'; $('pp-e-prev').textContent = '미리보기: ' + bannerText(read()); };
      box.addEventListener('input', prev);
      box.addEventListener('change', prev);
      $('pp-e-save').addEventListener('click', () => {
        const v = read();
        if (v.text.trim() === BANNER_TEXT) delete v.text; // 기본 문구 그대로면 저장 안 함 → 기본 문구가 바뀌면 따라감
        try { localStorage.setItem(CFG_KEY, JSON.stringify(v)); } catch (e) {}
        refreshBanner(); box.style.display = 'none';
      });
      $('pp-e-reset').addEventListener('click', () => {
        try { localStorage.removeItem(CFG_KEY); } catch (e) {}
        fill(); refreshBanner();
      });
      $('pp-e-close').addEventListener('click', () => { box.style.display = 'none'; });
      box.addEventListener('keydown', (e) => { if (e.key === 'Escape') box.style.display = 'none'; if (e.key === 'Enter' && e.target.id === 'pp-e-text') $('pp-e-save').click(); });
      document.addEventListener('pointerdown', (e) => { if (box.style.display !== 'none' && !box.contains(e.target) && !e.target.closest('#pp-banner')) box.style.display = 'none'; }, true);
      var fill = () => { const c = loadCfg(); $('pp-e-text').value = c.text; $('pp-e-dday').checked = c.dday; $('pp-e-date').value = c.exam; prev(); };
      box._fill = fill;
    }
    box._fill();
    box.style.display = 'block';
    box.querySelector('#pp-e-text').focus();
  }
  function refreshBanner() {
    const bn = document.getElementById('pp-banner');
    if (bn) { const t = bannerText(); if (bn.textContent !== t) bn.textContent = t; }
  }

  // <<pp-font : 설치할 때 고른 글꼴 ('skin' = 스킨 원래 글꼴)
  const PP_FONT = 'pretendard';
  function ppFont(css) {
    const G = (q) => "@import url('https://fonts.googleapis.com/css2?family=" + q + "&display=swap');";
    const F = {
      site: null, // 알렌의서재 원래 글꼴 (스킨의 글꼴 설정을 지워요)
      ridi: ["@font-face { font-family: 'RIDIBatang'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_twelve@1.0/RIDIBatang.woff') format('woff'); font-display: swap; }", "'RIDIBatang', 'Gowun Batang', 'AppleMyungjo', serif", 0.5],
      cute: [G('Gaegu:wght@400;700&family=Jua'), "'J' + 'ua', 'Gaegu', sans-serif", 0],
      pretendard: ["@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css');", "'Pretendard Variable', Pretendard, -apple-system, sans-serif", 0],
      noto: [G('Noto+Sans+KR:wght@400;500;700'), "'Noto Sans KR', sans-serif", 0],
      nanum: [G('Nanum+Gothic:wght@400;700;800'), "'Nanum Gothic', sans-serif", 0],
      gowun: [G('Gowun+Dodum'), "'Gowun Dodum', sans-serif", 0],
      plex: [G('IBM+Plex+Sans+KR:wght@400;500;700'), "'IBM Plex Sans KR', sans-serif", 0],
      myeongjo: [G('Nanum+Myeongjo:wght@400;700;800'), "'Nanum Myeongjo', 'AppleMyungjo', serif", 0.2]
    };
    if (!(PP_FONT in F)) return css;
    let c = css.replace(/@import url\([^)]*\);?/g, '').replace(/@font-face\s*\{[^}]*\}/g, '').replace(/-webkit-text-stroke:[^;}]*;?/g, '');
    const f = F[PP_FONT];
    if (!f) return c.replace(/font-family:[^;}]*;?/g, '');
    const fam = f[1].replace("'J' + 'ua'", "'Ju" + "a'");
    c = c.replace(/font-family:[^;}]*/g, 'font-family: ' + fam + ' !important');
    let add = '\n  html body * { font-family: ' + fam + ' !important; }';
    if (f[2]) add += '\n  html body * { -webkit-text-stroke: ' + f[2] + 'px currentColor; } html body strong, html body b { -webkit-text-stroke: ' + (f[2] + 0.3) + 'px currentColor; }';
    return f[0] + '\n' + c + add;
  }
  // pp-font>>
  const CSS = `
  /* ---------- 응원 문구 ---------- */
  #pp-deco { position: fixed; top: 8px; left: 50%; transform: translateX(-50%); z-index: 9999; pointer-events: none;
    display: flex; align-items: center; gap: 6px; white-space: nowrap; }
  #pp-banner { padding: 3px 12px; border-radius: 999px; font-size: 13px; }
  #pp-deco span { display: inline-flex; font-size: 22px; animation: ppfloat 3s ease-in-out infinite; }
  @keyframes ppfloat { 0%,100%{transform:translateY(0) rotate(-8deg)} 50%{transform:translateY(-3px) rotate(8deg)} }

  /* 기본 테마: 사이트는 그대로, 응원 문구만 */
  /* 다크모드: 알렌의서재에 원래 있는 다크 모드를 켜요(사이트 설정은 그대로). 내가 더한 것만 어둡게 맞춰요 */
  html.skin-basicdark #pp-banner, html.skin-basicdark #ck-tools, html.skin-basicdark #ck-calc, html.skin-basicdark #ck-memo,
  html.skin-basicdark #ck-swipe { filter: invert(1) hue-rotate(180deg) contrast(.92); }
  /* 필기 글씨: 검정 펜 → 흰색, 빨강·파랑 → 밝게, 형광펜 → 밝은 노랑 (저장된 필기는 그대로, 보이는 색만 바꿔요) */
  html.skin-basicdark #ck-ov, html.skin-basicdark #ck-ovhl { filter: url(#ck-darkink); }
  html.skin-basicdark #ck-memo .cm-dot i { filter: url(#ck-darkink) contrast(1.087) hue-rotate(180deg) invert(1); }
  #pp-banner { background: #fff !important; border: 1.5px solid #d5dbe5 !important; color: #1d66e9 !important; box-shadow: 0 2px 8px rgba(0,0,0,.06); font-weight: 600; }
  /* ---------- 응원 문구 편집 ---------- */
  #pp-banner { pointer-events: auto; cursor: pointer; }
  #pp-edit { display: none; position: fixed; top: 52px; left: 50%; transform: translateX(-50%); z-index: 10000; width: min(340px, calc(100vw - 24px));
    background: #fff !important; border: 2px solid #d5dbe5 !important; border-radius: 18px !important; padding: 16px !important; box-shadow: 0 10px 30px rgba(0,0,0,.15) !important; text-align: left; }
  #pp-edit, #pp-edit * { font-family: inherit !important; color: #444 !important; line-height: 1.4 !important; }
  #pp-edit .pp-e-title { margin: 0 0 10px; font-size: 17px; color: #1d66e9 !important; }
  #pp-edit #pp-e-text { width: 100%; box-sizing: border-box; font-size: 16px; padding: 10px 12px; border: 2px solid #d5dbe5 !important; border-radius: 12px !important; background: #fff !important; }
  #pp-edit .pp-e-row { display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 15px; min-height: 36px; }
  #pp-edit input[type=checkbox] { width: 20px; height: 20px; accent-color: #1d66e9; }
  #pp-edit input[type=date] { font-size: 15px; padding: 6px 8px; border: 2px solid #d5dbe5 !important; border-radius: 10px !important; background: #fff !important; }
  #pp-edit .pp-e-prev { margin: 12px 0 0; font-size: 13px; color: #888 !important; }
  #pp-edit .pp-e-btns { display: flex; gap: 8px; margin-top: 12px; }
  #pp-edit button { flex: 1; min-height: 40px; border-radius: 999px !important; border: 2px solid #d5dbe5 !important; background: #fff !important; font-size: 15px; cursor: pointer; }
  #pp-edit #pp-e-save { background: #1d66e9 !important; border-color: #1d66e9 !important; color: #fff !important; }
  
  /* ---------- 문제별 타이머 · 계산기 · 메모 ---------- */
  #pp-deco { width: max-content !important; max-width: none !important; flex-wrap: nowrap !important; }
  #pp-deco > * { flex-shrink: 0 !important; }
  #pp-deco #ck-tools { display: flex; align-items: center; gap: 3px; pointer-events: none; margin-left: 2px; }
  #pp-deco #ck-tools #ck-timer { order: 3; }
  #pp-deco #ck-tools #ck-today { order: 4; cursor: default; }
  #pp-deco #ck-tools #ck-today.on { display: inline-flex; }
  #pp-deco.ck-tight > :not(#pp-banner):not(#ck-tools) { display: none !important; }
  #pp-deco.ck-t2 #ck-tools { gap: 2px; }
  #pp-deco.ck-t2 #ck-tools #ck-timer, #pp-deco.ck-t2 #ck-tools #ck-today { padding: 1px 4px !important; font-size: 12px !important; }
  #pp-deco.ck-t2 #ck-tools .ck-ibtn { padding: 2px 3px !important; }
  #pp-deco.ck-t4 #ck-tools #ck-today { display: none !important; }
  #pp-deco.ck-t5 #pp-banner { overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; }
  #pp-deco.ck-t3 #pp-banner { font-size: 11px !important; padding: 2px 8px !important; letter-spacing: -0.3px !important; }
  #pp-deco #ck-tools #ck-timer, #pp-deco #ck-tools #ck-today, #pp-deco #ck-tools .ck-ibtn { pointer-events: auto; cursor: pointer; display: none; align-items: center; gap: 2px; margin: 0;
    width: auto; height: auto; background-image: none; animation: none; transform: none;
    padding: 2px 5px; border-radius: 999px !important; font-size: 13px; letter-spacing: -0.2px; background: #fff !important; border: 2px solid #d5dbe5 !important; color: #1d66e9 !important;
    font-variant-numeric: tabular-nums; white-space: nowrap; user-select: none; -webkit-user-select: none; line-height: 1.4; }
  #pp-deco #ck-tools .ck-ibtn { display: inline-flex; padding: 3px 4px; }
  #pp-deco #ck-tools .ck-ibtn svg { width: 16px; height: 16px; display: block; fill: none !important; stroke: currentColor !important; }
  #pp-deco #ck-tools .ck-ibtn svg * { fill: none !important; stroke: currentColor !important; }
  #pp-deco #ck-tools .ck-ibtn.open { background: #1d66e9 !important; color: #fff !important; }
  #pp-deco #ck-tools #ck-timer.on { display: inline-flex; }
  #pp-deco #ck-tools #ck-timer.warn { border-color: #f5c46b !important; color: #b07a12 !important; }
  #pp-deco #ck-tools #ck-timer.long { border-color: #f3a3b5 !important; color: #c45570 !important; }
  #pp-deco #ck-tools #ck-timer.done { background: #eef3fd !important; border-style: dashed !important; }
  #pp-deco #ck-tools #ck-timer.paused { opacity: .55; }
  #pp-deco #ck-tools #ck-timer, #pp-deco #ck-tools #ck-today, #ck-calc, #ck-calc *, #ck-memo, #ck-memo * { font-family: inherit !important; }
  #ck-calc { display: none; position: fixed; top: 52px; left: 50%; transform: translateX(-50%); z-index: 10000; width: min(280px, calc(100vw - 24px));
    background: #fff !important; border: 2px solid #d5dbe5 !important; border-radius: 20px !important; padding: 12px !important;
    box-shadow: 0 10px 30px rgba(0,0,0,.15) !important; touch-action: manipulation; }
  #ck-calc.open { display: block; }
  #ck-calc .cc-disp { background: #eef3fd !important; border-radius: 14px !important; padding: 8px 10px; margin-bottom: 10px; text-align: right; min-height: 58px; }
  #ck-calc .cc-expr { font-size: 15px; color: #888 !important; min-height: 20px; overflow-wrap: anywhere; }
  #ck-calc .cc-res { font-size: 26px; color: #1d66e9 !important; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; line-height: 1.2; }
  #ck-calc .cc-keys { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  #ck-calc button { min-height: 42px; border-radius: 14px !important; border: 2px solid #d5dbe5 !important; background: #fff !important;
    color: #444 !important; font-size: 18px; cursor: pointer; padding: 0; }
  #ck-calc button.op { color: #1d66e9 !important; background: #eef3fd !important; }
  #ck-calc button.eq { grid-column: span 4; background: #1d66e9 !important; border-color: #1d66e9 !important; color: #fff !important; }
  #ck-calc .cc-hist { margin-top: 8px; font-size: 12px; color: #999 !important; max-height: 60px; overflow: auto; }
  #ck-calc .cc-hist div { cursor: pointer; }
  #ck-calc .cc-x { position: absolute; top: 4px; right: 8px; border: 0 !important; background: transparent !important; min-height: 0; font-size: 16px; color: #aaa !important; }
  #ck-ov { position: absolute; left: 0; top: 0; z-index: 9000; pointer-events: none; display: block; }
  #ck-ov.on { pointer-events: auto; touch-action: none; cursor: crosshair; }
  #ck-ov.hide { display: none; }
  #ck-ovhl { position: fixed; left: 0; top: 0; z-index: 9001; pointer-events: none; opacity: .42; mix-blend-mode: multiply; }
  #ck-memo { display: none; position: fixed; left: 50%; bottom: 12px; transform: translateX(-50%); z-index: 10000;
    width: max-content !important; max-width: calc(100vw - 16px) !important; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px 10px;
    background: #fff !important; border: 2px solid #d5dbe5 !important; border-radius: 20px !important; padding: 8px 10px !important;
    box-shadow: 0 8px 24px rgba(0,0,0,.18) !important; box-sizing: border-box; }
  html body #ck-memo { padding: 8px 10px !important; }
  #ck-memo.open { display: flex !important; flex-direction: row !important; height: auto !important; min-height: 0 !important; }
  #ck-memo button { min-height: 36px; padding: 0 10px; border-radius: 14px !important; border: 2px solid #d5dbe5 !important;
    background: #fff !important; color: #444 !important; font-size: 14px; cursor: pointer; }
  #ck-memo button.on { background: #eef3fd !important; border-color: #1d66e9 !important; color: #1d66e9 !important; }
  #ck-memo .cm-dot { width: 36px; padding: 0; display: inline-flex; align-items: center; justify-content: center; }
  #ck-memo .cm-dot i { width: 16px; height: 16px; border-radius: 50%; display: block; }
  #ck-memo .cm-hlb { width: auto; padding: 0 10px; display: inline-flex; align-items: center; gap: 5px; }
  #ck-memo .cm-hlb i { width: 18px; height: 10px; border-radius: 3px; display: block; }
  #ck-memo .cm-g { display: inline-flex !important; flex-direction: row !important; flex-wrap: nowrap !important; gap: 4px; align-items: center; width: auto !important; flex: none !important; margin: 0 !important; padding: 0 !important; background: none !important; border: 0 !important; box-shadow: none !important; }
  #ck-memo .cm-sz { width: 32px; padding: 0; display: inline-flex; align-items: center; justify-content: center; }
  #ck-memo .cm-sz i { display: block; border-radius: 50%; background: #444; }
  #ck-memo .cm-sz.on i { background: #1d66e9; }
  #ck-memo-btn { position: relative; }
  #pp-deco #ck-tools #ck-memo-btn.has::after { content: ''; position: absolute; top: -2px; right: -2px; width: 8px; height: 8px; border-radius: 50%; background: #e0404f; border: 1.5px solid #fff; }
  #ck-swipe { position: fixed; left: 50%; top: 45%; transform: translate(-50%, -50%); z-index: 10001; pointer-events: none; padding: 8px 16px; border-radius: 14px; background: #1d66e9; color: #fff; font-size: 15px; opacity: 0; transition: opacity .15s; }
  #ck-swipe.on { opacity: .92; }
  #ck-memo .cm-end { background: #1d66e9 !important; border-color: #1d66e9 !important; color: #fff !important; }
  @media (max-width: 600px) { #pp-deco #ck-tools #ck-timer, #pp-deco #ck-tools #ck-today { font-size: 12px; padding: 2px 4px; } #pp-deco #ck-tools .ck-ibtn { padding: 2px 3px; } }

  `;

  function rgb(s) { return (s.match(/[\d.]+/g) || []).map(Number); }
  function isClear(s) { const m = rgb(s); return m.length === 4 && m[3] === 0; }
  function isWhite(s) { const m = rgb(s); return m[0] > 245 && m[1] > 245 && m[2] > 245 && !isClear(s); }

  function tidy() {
    // 큰 하얀 박스 → 투명, 위에 고정된 메뉴 표시
    for (const el of document.querySelectorAll('div, section, header, main, aside')) {
      if (el.closest('#pp-deco') || el.closest('.pp-pop') || el.closest('#pp-edit') || el.closest('#ck-calc') || el.closest('#ck-memo') || el.closest('#ck-tools')) continue;
      const cs = getComputedStyle(el);
      if (!el.classList.contains('pp-clear') && !el.classList.contains('pp-wbox') && isWhite(cs.backgroundColor)) el.classList.add(el.offsetWidth > 320 ? 'pp-clear' : 'pp-wbox');
      if (cs.position === 'sticky' || (cs.position === 'fixed' && el.getBoundingClientRect().top < 5 && el.offsetHeight > 20)) el.classList.add('pp-sticky');
    }
    // 색이 칠해진 글씨 버튼(제출하기, 저장, 게시글 작성하기 등)
    for (const b of document.querySelectorAll('button, a')) {
      if (b.classList.contains('pp-solid') || b.classList.contains('pp-wbtn') || !b.textContent.trim() || b.closest('.pp-pop') || b.closest('#pp-edit') || b.closest('#ck-calc') || b.closest('#ck-memo') || b.closest('#ck-tools')) continue;
      // 마우스를 올린 순간·누른 순간의 색으로 판단하지 않아요 / 선지는 칠한 버튼으로 보지 않아요
      if (b.matches(':hover, :focus, :active') || (b.tagName === 'BUTTON' && b.querySelectorAll('p').length >= 2 && b.offsetWidth > 320)) continue;
      const bg = getComputedStyle(b).backgroundColor;
      if (isWhite(bg)) b.classList.add('pp-wbtn');
      else if (!isClear(bg)) b.classList.add('pp-solid');
    }
    // 보기(선지) 버튼 표시
    for (const b of document.querySelectorAll('button:disabled, button')) {
      if (!b.classList.contains('pp-choice') && b.querySelectorAll('p').length >= 2 && b.offsetWidth > 320) b.classList.add('pp-choice');
      if (b.classList.contains('pp-choice')) b.classList.remove('pp-solid', 'pp-wbtn');
    }
    // 형광펜·지우개 팝업: body 바로 아래 떠 있는 상자
    for (const p of document.body.children) {
      const st = p.getAttribute('style') || '';
      if (!/position:\s*absolute/.test(st) || !/z-index/.test(st)) continue;
      const box = p.firstElementChild;
      if (!box || box.classList.contains('pp-pop') || box.querySelectorAll('button').length < 4) continue;
      box.classList.add('pp-pop');
      for (const d of box.querySelectorAll('button div, button span')) {
        const bg = getComputedStyle(d).backgroundColor;
        if (!isClear(bg) && d.offsetWidth < 40) d.classList.add('pp-swatch');
      }
    }
  }

  function apply() {
    const h = document.documentElement;
    if (!h.classList.contains('skin-' + skin)) h.classList.add('skin-' + skin);
    if (!document.getElementById('pp-skin-basicdark')) {
      const s = document.createElement('style');
      s.id = 'pp-skin-basicdark';
      s.textContent = ppFont(CSS);
      (document.head || h).appendChild(s);
    }
    if (!document.body) return;
    if (!document.getElementById('pp-deco')) {
      const d = document.createElement('div');
      d.id = 'pp-deco';
      d.innerHTML = '<div id="pp-banner"></div>';
      document.body.appendChild(d);
      const bn = d.querySelector('#pp-banner');
      bn.textContent = bannerText();
      bn.title = '눌러서 응원 문구 바꾸기';
      bn.addEventListener('click', openEditor);
      setInterval(refreshBanner, 60000);
    }
  }


  // 공간이 좁을 때 줄이는 단계: 0 보통 · 1 양옆 장식 숨김 · 2 타이머·오늘 글자 줄임 · 3 응원 문구 글씨 작게 · 4 '오늘 N문제' 숨김 · 5 응원 문구 끝을 … 로 줄임
  const ckLevel = () => { const d = document.getElementById('pp-deco'); return d ? +(d.dataset.ckTight || 0) : 0; };
  const tShort = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  // ---------- 문제별 타이머 (이 기기에 문제마다 따로 저장) ----------
  const T_KEY = 'ck-timer-v1';
  let tState = {}; try { tState = JSON.parse(localStorage.getItem(T_KEY) || '{}') || {}; } catch (e) {}
  let tPaused = false, tS0 = 0, tTick = 0, tAcc = 0, tLastSave = 0, tCur = '', tSince = 0, tSeen = 0, tSeenS = 0;
  const tSave = () => { try {
    const keys = Object.keys(tState);
    if (keys.length > 3000) keys.sort((a, b) => (tState[a].t || 0) - (tState[b].t || 0)).slice(0, keys.length - 3000).forEach(k => delete tState[k]);
    localStorage.setItem(T_KEY, JSON.stringify(tState));
  } catch (e) {} };
  const tFmt = (sec) => sec < 60 ? sec + '초' : Math.floor(sec / 60) + '분 ' + String(sec % 60).padStart(2, '0') + '초';
  function tProblem() {
    let m = location.pathname.match(/\/exam\/(\d+)\/problem\/(\d+)/);
    if (m) return { key: m[1] + ':' + m[2], n: m[2] };
    // 단원별 문제·오늘의 문제 풀기 화면도 문제마다 따로 재요 (다시 보기 화면은 제외)
    m = location.pathname.match(/\/study\/(?:chapter|today)\/\d+\/problem\/(\d+)(?!\d)/);
    return m ? { key: 's:' + m[1], n: '' } : null;
  }
  // 사이트는 보기를 고르는 순간 '정답/오답입니다' 글씨를 숨겨서 미리 넣어 둬요.
  // 그래서 '정답 확인'을 누른 순간(=해설이 열려 '해설 닫기' 버튼이 생긴 상태)을 풀이 끝으로 봐요.
  const btnText = (b) => (b.textContent || '').replace(/\s+/g, ' ').trim();
  // 이미 푼 문제: '정답입니다/오답입니다'가 화면에 실제로 보이면 (고르기만 하면 숨은 채로 들어가 있어요) 또는 '해설 닫기' 버튼
  function tAnswered() {
    for (const b of document.querySelectorAll('button')) if (btnText(b) === '해설 닫기') return true;
    for (const e of document.querySelectorAll('p, span, div, h2, h3, h4')) {
      if (e.children.length || !/^(정답|오답)입니다\.?$/.test((e.textContent || '').trim())) continue;
      const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden') return true;
    }
    return false;
  }
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('button');
    if (!b || btnText(b) !== '정답 확인') return;
    const pr = tProblem(); if (!pr) return;
    const rec = tState[pr.key] || (tState[pr.key] = { s: 0 });
    if (!rec.done) { rec.done = true; rec.t = Date.now(); tSave(); }
    tCur = pr.key; tSince = 0;
    const el = document.getElementById('ck-timer'); if (el) tRender(el, pr);
  }, true);
  function tRender(el, pr) {
    const rec = pr && tState[pr.key];
    if (!pr) { el.classList.remove('on'); return; }
    el.classList.add('on');
    const sec = rec ? rec.s : 0;
    const cmp = ckLevel() >= 2;
    el.textContent = '⏱' + (cmp || !pr.n ? '' : pr.n + '번 ') + (rec && rec.done && !sec ? '–' : (cmp ? tShort(sec) : tFmt(sec)) + (rec && rec.done ? '✓' : tPaused ? '⏸' : ''));
    el.classList.toggle('warn', sec >= 60 && sec < 120);
    el.classList.toggle('long', sec >= 120);
    el.classList.toggle('done', !!(rec && rec.done));
    el.classList.toggle('paused', tPaused && !(rec && rec.done));
    el.title = rec && rec.done ? '풀이 끝난 문제예요 (누르면 이 문제 시간 다시 재기)' : '누르면 잠깐 멈춤 / 다시 시작';
  }

  // ---------- 계산기 ----------
  const OPS = { '+': [1, (a, b) => a + b], '-': [1, (a, b) => a - b], '*': [2, (a, b) => a * b], '/': [2, (a, b) => a / b] };
  function calcEval(src) {
    const s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
    if (!s) return null;
    const toks = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; const n = s.slice(i, j); if ((n.match(/\./g) || []).length > 1) return NaN; toks.push(+n); i = j; continue; }
      if ('+-*/()%'.includes(c)) { toks.push(c); i++; continue; }
      return NaN;
    }
    let p = 0;
    const peek = () => toks[p], next = () => toks[p++];
    function primary() {
      let t = next();
      if (t === '-') return -primary();
      if (t === '+') return primary();
      let v;
      if (t === '(') { v = expr(0); if (next() !== ')') throw 0; }
      else if (typeof t === 'number') v = t;
      else throw 0;
      while (peek() === '%') { next(); v = v / 100; }
      return v;
    }
    function expr(minP) {
      let lhs = primary();
      while (true) {
        let op = peek();
        if (op === '(' || typeof op === 'number') op = '*'; // 2(3) → 2*3
        else if (!(op in OPS)) break;
        else { if (OPS[op][0] < minP) break; next(); lhs = OPS[op][1](lhs, expr(OPS[op][0] + 1)); continue; }
        if (OPS[op][0] < minP) break;
        lhs = OPS[op][1](lhs, expr(OPS[op][0] + 1));
      }
      return lhs;
    }
    try { const v = expr(0); if (p !== toks.length) return NaN; return v; } catch (e) { return NaN; }
  }
  const cFmt = (v) => {
    if (v === null) return '';
    if (!isFinite(v)) return '계산할 수 없어요';
    const r = Math.round(v * 1e10) / 1e10;
    return Math.abs(r) >= 1e12 ? r.toExponential(6) : r.toLocaleString('ko-KR', { maximumFractionDigits: 10 });
  };
  let cExpr = '', cHist = [];
  function cRender() {
    const box = document.getElementById('ck-calc'); if (!box) return;
    box.querySelector('.cc-expr').textContent = cExpr || ' ';
    const v = calcEval(cExpr);
    box.querySelector('.cc-res').textContent = cExpr ? (Number.isNaN(v) ? '…' : cFmt(v)) : '0';
    box.querySelector('.cc-hist').innerHTML = '';
    for (const h of cHist) { const d = document.createElement('div'); d.textContent = h.e + ' = ' + h.r; d.addEventListener('click', () => { cExpr += h.v; cRender(); }); box.querySelector('.cc-hist').appendChild(d); }
  }
  function cPress(k) {
    if (k === 'C') cExpr = '';
    else if (k === '⌫') cExpr = cExpr.slice(0, -1);
    else if (k === '=') {
      const v = calcEval(cExpr);
      if (cExpr && !Number.isNaN(v) && v !== null && isFinite(v)) {
        const r = Math.round(v * 1e10) / 1e10;
        cHist.unshift({ e: cExpr, r: cFmt(r), v: String(r) }); cHist = cHist.slice(0, 5); cExpr = String(r);
      }
    } else cExpr = (cExpr + k).slice(0, 80);
    cRender();
  }
  function cToggle(open) {
    const box = document.getElementById('ck-calc'), btn = document.getElementById('ck-calc-btn'); if (!box) return;
    const on = open === undefined ? !box.classList.contains('open') : open;
    box.classList.toggle('open', on); if (btn) btn.classList.toggle('open', on);
    const ed = document.getElementById('pp-edit'); if (on && ed) ed.style.display = 'none';
    cRender();
  }
  function cMount() {
    if (document.getElementById('ck-calc') || !document.body) return;
    const box = document.createElement('div');
    box.id = 'ck-calc';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '계산기');
    const keys = ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '%', '0', '.', '⌫', '='];
    box.innerHTML = '<button type="button" class="cc-x" aria-label="닫기">✕</button><div class="cc-disp"><div class="cc-expr"></div><div class="cc-res">0</div></div><div class="cc-keys"></div><div class="cc-hist"></div>';
    const grid = box.querySelector('.cc-keys');
    for (const k of keys) { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.dataset.k = k;
      if ('÷×−+()%C⌫'.includes(k)) b.className = 'op'; if (k === '=') b.className = 'eq'; grid.appendChild(b); }
    grid.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) cPress(b.dataset.k); });
    box.querySelector('.cc-x').addEventListener('click', () => cToggle(false));
    document.body.appendChild(box);
    document.addEventListener('keydown', (e) => {
      if (!box.classList.contains('open')) return;
      const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const map = { '*': '×', '/': '÷', '-': '−', 'Enter': '=', '=': '=', 'Backspace': '⌫', 'Delete': 'C', 'Escape': 'X' };
      let k = map[e.key] || e.key;
      if (k === 'X') { cToggle(false); } else if (/^[0-9.+()%]$/.test(k) || ['×', '÷', '−', '=', '⌫', 'C'].includes(k)) cPress(k); else return;
      e.preventDefault(); e.stopPropagation();
    }, true);
    document.addEventListener('pointerdown', (e) => {
      if (box.classList.contains('open') && !box.contains(e.target) && !e.target.closest('#ck-calc-btn')) cToggle(false);
    }, true);
  }


  // ---------- 문제 위에 바로 필기 (애플펜슬) : 문제마다 따로 저장 ----------
  // 필기 버튼을 누르면 '필기 모드'가 켜지고, 문제 화면 위에 투명한 종이가 덮여요.
  // 끄면 필기는 그대로 보이고 선지는 원래처럼 누를 수 있어요.
  const M_MAX = 10000, HL = '#ffd400', HL_A = 0.42, MAXPX = 12e6;
  let mKey = '', mTool = '#222', mDraw = null, mPen = (() => { try { return localStorage.getItem('ck-pen-used') === '1'; } catch (e) { return false; } })(), mSaveT = 0, mDirty = false;
  let mStrokes = [], mBase = null, mS = 1, mScroll = null;
  // 펜 굵기: 가늘게 0.8 · 보통 1.35 · 굵게 2.1 (예전 굵기 = 1). 고른 굵기는 기억해요.
  const SIZES = [0.8, 1.35, 2.1], PEN_W = 2.4;
  let mSize = (() => { try { const v = +localStorage.getItem('ck-pen-size'); return SIZES.includes(v) ? v : 1.35; } catch (e) { return 1.35; } })();
  // 문제 고유 번호(알렌의서재 problemId) 기준으로 저장해요. 모의고사·단원·오늘의 문제·복습·마이노트 어디서 열든 같은 문제면 같은 필기.
  const PROB_RE = /\/exam\/\d+\/(?:problem|review)(?:\/(?:wrong|marked))?\/\d+|\/study\/chapter\/\d+\/problem\/\d+|\/study\/today\/\d+\/(?:problem|review)\/\d+|\/mynote\/problems\/\d+/;
  const isProbPage = () => PROB_RE.test(location.pathname);
  let pidPath = '', pid = 0, pidAt = 0, pidAsk = '', pidDom = 0, pidDomN = 0;
  function pidNow() {
    const p = location.pathname;
    if (p !== pidPath) { pidPath = p; pid = 0; pidAt = Date.now(); pidAsk = ''; pidDom = 0; pidDomN = 0; }
    if (pid || !isProbPage()) return pid;
    let m;
    // 1) 주소에 번호가 들어 있는 화면
    if ((m = /\/study\/chapter\/\d+\/problem\/(\d+)/.exec(p)) || (m = /\/study\/today\/\d+\/(?:problem|review)\/(\d+)/.exec(p)) || (m = /\/mynote\/problems\/(\d+)(?!\d)/.exec(p))) return (pid = +m[1]);
    // 2) 시험 문제·결과 다시 보기: 사이트 자료에서 'N번 문제 = 고유 번호' 한 번 물어보기
    if ((m = /\/exam\/(\d+)\/(?:problem|review)\/(\d+)(?!\d)/.exec(p))) {
      if (pidAsk !== p && typeof fetch === 'function') {
        pidAsk = p; const path = p;
        fetch('https://api.allenslibrary.com/exams/' + m[1] + '/problems/' + m[2], { credentials: 'include' })
          .then((r) => (r.ok ? r.json() : null))
          .then((j) => { const id = j && j.examProblem && j.examProblem.problemId; if (id && location.pathname === path) pid = +id; })
          .catch(() => {});
      }
      return 0;
    }
    // 3) 오답·체크 복습: 화면의 '게시글 작성하기' 링크에 든 번호 (두 번 연속 같고 0.8초 지난 뒤에만)
    const a = document.querySelector('a[href*="contentType=problem"][href*="contentId="]');
    const id = a ? +(/contentId=(\d+)/.exec(a.getAttribute('href')) || [])[1] : 0;
    if (id && id === pidDom) pidDomN++; else { pidDom = id; pidDomN = id ? 1 : 0; }
    if (pidDomN >= 2 && Date.now() - pidAt > 800) pid = id;
    return pid;
  }
  const mKeyNow = () => { const id = pidNow(); return id ? 'p:' + id : ''; };
  // 예전(시험번호:문제번호)으로 저장된 필기 → 고유 번호로 옮기기
  const mLegacyKey = () => { const m = /\/exam\/(\d+)\/problem\/(\d+)(?!\d)/.exec(location.pathname); return m ? 'ov:' + m[1] + ':' + m[2] : ''; };

  // 저장소 (기기 안의 IndexedDB)
  let mDbP = null;
  const mReq = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  function mDb() {
    if (mDbP) return mDbP;
    mDbP = new Promise((res, rej) => {
      try {
        const rq = indexedDB.open('ck-memo', 1);
        rq.onupgradeneeded = () => { const st = rq.result.createObjectStore('memos', { keyPath: 'k' }); st.createIndex('t', 't'); };
        rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
      } catch (e) { rej(e); }
    });
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    return mDbP;
  }
  const mPut = (db, v) => mReq(db.transaction('memos', 'readwrite').objectStore('memos').put(v));
  async function mTrim(db) {
    const st = db.transaction('memos', 'readwrite').objectStore('memos');
    const n = await mReq(st.count()); if (n <= M_MAX) return;
    let left = n - M_MAX;
    await new Promise((res) => {
      const cur = st.index('t').openCursor();
      cur.onsuccess = () => { const c = cur.result; if (!c || left <= 0) return res(); c.delete(); left--; c.continue(); };
      cur.onerror = () => res();
    });
  }

  // 화면 폭이 바뀌면(아이패드 가로↔세로) 문제 글이 옆으로 움직여요. 저장할 때 문제 첫 글줄 위치를 같이 적어 두고,
  // 폭이 다른 화면에서 열면 그 글줄이 움직인 만큼 필기도 옮겨요. (같은 폭이면 아무것도 안 바꿔요)
  // want: 저장해 둔 글줄 {t 앞부분, n 길이, g 태그} 찾기 / near: 필기에서 가장 가까운 글줄 고르기 (문서 좌표)
  function ovAnchor(want, near) {
    let best = null, bd = Infinity;
    for (const el of document.querySelectorAll('p, li, h1, h2, h3, h4, span, div, label, td')) {
      if (el.children.length > 3 || el.closest('#pp-deco, #ck-tools, #ck-calc, #ck-memo, #ck-swipe, .pp-pager')) continue;
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (want ? (t.length !== want.n || el.tagName !== want.g || !t.startsWith(want.t)) : t.length < 8) continue;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const a = { t: t.slice(0, 40), n: t.length, g: el.tagName, x: r.left + scrollX, y: r.top + scrollY };
      if (want) return a;
      const dx = Math.max(a.x - near.x, 0, near.x - (a.x + r.width)), dy = Math.max(a.y - near.y, 0, near.y - (a.y + r.height));
      const dd = dx * dx + dy * dy + r.width * r.height * 1e-4; // 같은 거리면 작은(안쪽) 글줄
      if (dd < bd) { bd = dd; best = a; }
    }
    return best;
  }
  const ovW = () => document.documentElement.clientWidth || innerWidth;
  function ovOff() {
    const b = mBase; if (!b || !b.a || !b.a.n || !b.W || Math.abs(b.W - ovW()) < 8) return { x: 0, y: 0 };
    if (!b.off) { const now = ovAnchor(b.a); if (!now) return { x: 0, y: 0 }; b.off = { x: now.x - b.a.x, y: now.y - b.a.y }; }
    return b.off;
  }
  const ovCv = () => document.getElementById('ck-ov');
  const ovHl = () => document.getElementById('ck-ovhl');
  // 종이 크기 = 문서 전체 크기 (아주 긴 문제면 해상도를 조금 낮춰서 메모리 보호)
  function ovFit(reset) {
    const cv = ovCv(); if (!cv) return;
    if (reset) { cv.style.width = '0px'; cv.style.height = '0px'; }
    const de = document.documentElement;
    const W = de.clientWidth || innerWidth, H = Math.max(de.scrollHeight, de.clientHeight || innerHeight);
    const S = Math.min(window.devicePixelRatio || 1, Math.sqrt(MAXPX / (W * H)));
    const w = Math.round(W * S), h = Math.round(H * S);
    if (!reset && Math.abs(cv.width - w) < 2 && cv.height >= h) return;
    mS = S; cv.width = w; cv.height = h;
    cv.style.width = (cv.width / S) + 'px'; cv.style.height = (cv.height / S) + 'px';
    ovRedraw();
  }
  function ovDrawStroke(ctx, st) {
    ctx.save(); ctx.setTransform(mS, 0, 0, mS, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const P = st.pts;
    if (st.tool === 'clear') { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); }
    else if (st.tool === 'hl') {
      ctx.globalAlpha = HL_A; ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = HL; ctx.lineWidth = 18;
      ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y); for (const q of P) ctx.lineTo(q.x, q.y); if (P.length === 1) ctx.lineTo(P[0].x + 0.01, P[0].y); ctx.stroke();
    } else {
      // 펜: 굵기 일정 + 점 사이를 부드러운 곡선으로 (필압 없음)
      if (st.tool === 'erase') { ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 22 * Math.max(1, st.w || 1); }
      else { ctx.strokeStyle = st.tool; ctx.lineWidth = PEN_W * (st.w || 1); }
      ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y);
      if (P.length < 3) ctx.lineTo(P[P.length - 1].x + 0.01, P[P.length - 1].y);
      else {
        for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i].x, P[i].y, (P[i].x + P[i + 1].x) / 2, (P[i].y + P[i + 1].y) / 2);
        ctx.lineTo(P[P.length - 1].x, P[P.length - 1].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function ovCurve(ctx, d) {
    const P = d.st.pts, n = P.length; if (n < 2) return;
    const c = P[n - 2], m = { x: (c.x + P[n - 1].x) / 2, y: (c.y + P[n - 1].y) / 2 };
    ctx.save(); ctx.setTransform(mS, 0, 0, mS, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (d.st.tool === 'erase') { ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 22 * Math.max(1, d.st.w || 1); }
    else { ctx.strokeStyle = d.st.tool; ctx.lineWidth = PEN_W * (d.st.w || 1); }
    ctx.beginPath(); ctx.moveTo(d.mid.x, d.mid.y);
    if (n === 2) ctx.lineTo(m.x, m.y); else ctx.quadraticCurveTo(c.x, c.y, m.x, m.y);
    ctx.stroke(); ctx.restore(); d.mid = m;
  }
  function ovRedraw() {
    const cv = ovCv(); if (!cv) return;
    const ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    if (mBase) { const r = mS / (mBase.S || 1), o = ovOff(); ctx.drawImage(mBase.img, mBase.x * r + o.x * mS, mBase.y * r + o.y * mS, mBase.img.width * r, mBase.img.height * r); }
    for (const st of mStrokes) ovDrawStroke(ctx, st);
  }
  const ovMark = () => { const b = document.getElementById('ck-memo-btn'); if (b) b.classList.toggle('has', !!mKey && ovHasInk()); };
  const ovHasInk = () => { let ink = !!mBase; for (const st of mStrokes) { if (st.tool === 'clear') ink = false; else if (st.tool !== 'erase') ink = true; } return ink; };
  // 저장할 때 종이 전체 대신 필기가 있을 수 있는 칸만 읽어요 (긴 문제에서 빨라요)
  function ovInkBox() {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const add = (a, b, c, d) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); };
    let from = 0; mStrokes.forEach((st, i) => { if (st.tool === 'clear') from = i + 1; });
    if (mBase && !from) { const r = mS / (mBase.S || 1), o = ovOff(), bx = mBase.x * r + o.x * mS, by = mBase.y * r + o.y * mS; add(bx, by, bx + mBase.img.width * r, by + mBase.img.height * r); }
    for (const st of mStrokes.slice(from)) {
      if (st.tool === 'erase' || st.tool === 'clear') continue;
      const pad = (st.tool === 'hl' ? 9 : PEN_W * (st.w || 1)) + 3;
      for (const q of st.pts) add((q.x - pad) * mS, (q.y - pad) * mS, (q.x + pad) * mS, (q.y + pad) * mS);
    }
    return x1 < x0 ? null : { x: Math.max(0, Math.floor(x0)), y: Math.max(0, Math.floor(y0)), x1: Math.ceil(x1), y1: Math.ceil(y1) };
  }
  function ovCrop(cv) {
    const bx = ovInkBox(); if (!bx) return null;
    const X = bx.x, Y = bx.y, w = Math.min(cv.width, bx.x1) - X, h = Math.min(cv.height, bx.y1) - Y; if (w <= 0 || h <= 0) return null;
    const px = new Uint32Array(cv.getContext('2d').getImageData(X, Y, w, h).data.buffer);
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) {
      const row = y * w; let any = false;
      for (let x = 0; x < w; x++) if (px[row + x]) { any = true; if (x < x0) x0 = x; break; }
      if (!any) continue;
      for (let x = w - 1; x >= 0; x--) if (px[row + x]) { if (x > x1) x1 = x; break; }
      if (y < y0) y0 = y; y1 = y;
    }
    if (x1 < 0) return null;
    const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
    c.getContext('2d').drawImage(cv, X + x0, Y + y0, c.width, c.height, 0, 0, c.width, c.height);
    return { c, x: X + x0, y: Y + y0 };
  }
  // now=true: 사파리를 닫거나 다른 페이지로 넘어갈 때 — 기다리지 않고 바로 그림을 만들어 저장해요
  function mSave(now) {
    const cv = ovCv(); if (!cv || !mKey || !mDirty) return;
    mDirty = false;
    const key = mKey, S = mS; let cr = null;
    if (ovHasInk()) { try { cr = ovCrop(cv); } catch (e) { mDirty = true; return; } }
    const t = Date.now(), meta = cr ? { W: ovW(), a: ovAnchor(null, { x: (cr.x + cr.c.width / 2) / S, y: cr.y / S }) } : null;
    let blobNow = null;
    if (now) {
      // 페이지가 닫히는 중: 기기 저장소(IndexedDB)는 끝나기 전에 끊길 수 있어서, 바로 써지는 임시 칸에도 적어 두고 다음에 옮겨요
      try {
        const u = cr ? cr.c.toDataURL('image/png') : '';
        localStorage.setItem('ck-ov-pend', JSON.stringify({ k: key, t, u, x: cr && cr.x, y: cr && cr.y, S, W: meta && meta.W, a: meta && meta.a }));
        if (u) blobNow = mBlob(u);
      } catch (e) {}
    }
    mDb().then((db) => {
      if (!cr) return mReq(db.transaction('memos', 'readwrite').objectStore('memos').delete(key));
      return (blobNow ? Promise.resolve(blobNow) : new Promise((res) => cr.c.toBlob(res, 'image/png'))).then((blob) => blob && mPut(db, { k: key, t, x: cr.x, y: cr.y, S, blob, W: meta.W, a: meta.a })).then(() => mTrim(db));
    }).then(() => { try { const pd = JSON.parse(localStorage.getItem('ck-ov-pend') || 'null'); if (pd && pd.k === key && pd.t === t) localStorage.removeItem('ck-ov-pend'); } catch (e) {} }).catch(() => {});
  }
  function mBlob(u) { const b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: 'image/png' }); }
  // 지난번에 닫히면서 임시 칸에만 적힌 필기가 있으면 기기 저장소로 옮겨요
  async function mPend(db) {
    let pd = null; try { pd = JSON.parse(localStorage.getItem('ck-ov-pend') || 'null'); } catch (e) {}
    if (!pd || !pd.k) return;
    const st = () => db.transaction('memos', 'readwrite').objectStore('memos');
    const cur = await mReq(st().get(pd.k));
    if (!cur || (cur.t || 0) < pd.t) {
      if (pd.u) await mPut(db, { k: pd.k, t: pd.t, x: pd.x, y: pd.y, S: pd.S, blob: mBlob(pd.u), W: pd.W, a: pd.a });
      else await mReq(st().delete(pd.k));
    }
    try { localStorage.removeItem('ck-ov-pend'); } catch (e) {}
  }
  const mFlush = () => { clearTimeout(mSaveT); mSave(true); };
  const mSaveSoon = () => { ovMark(); mDirty = true; clearTimeout(mSaveT); mSaveT = setTimeout(mSave, 1500); };
  function mLoad(key) {
    const cv = ovCv(); if (!cv) return;
    if (mKey && mKey !== key) { clearTimeout(mSaveT); mSave(); }
    mKey = key; mStrokes = []; mBase = null; mDirty = false;
    cv.classList.toggle('hide', !key);
    ovFit(true); ovMark();
    if (!key) return;
    const legacy = mLegacyKey();
    mDb().then(async (db) => {
      try { await mPend(db); } catch (e) {}
      let v = await mReq(db.transaction('memos').objectStore('memos').get(key));
      if (!v && legacy) {
        const old = await mReq(db.transaction('memos').objectStore('memos').get(legacy));
        if (old) { old.k = key; await mPut(db, old); await mReq(db.transaction('memos', 'readwrite').objectStore('memos').delete(legacy)); v = old; }
      }
      return v;
    }).then((v) => {
      if (!v || !v.blob || mKey !== key) return;
      const url = URL.createObjectURL(v.blob), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); if (mKey !== key) return; mBase = { img, x: v.x || 0, y: v.y || 0, S: v.S || 1, W: v.W || 0, a: v.a || null }; ovRedraw(); ovMark(); };
      img.src = url;
    }).catch(() => {});
  }
  function mToggle(open) {
    const box = document.getElementById('ck-memo'), btn = document.getElementById('ck-memo-btn'), cv = ovCv(); if (!box || !cv) return;
    const on = open === undefined ? !box.classList.contains('open') : open;
    if (on && !mKeyNow()) { alert(isProbPage() ? '문제를 불러오는 중이에요. 잠시 후 다시 눌러주세요.' : '필기는 문제 화면에서 쓸 수 있어요.'); return; }
    box.classList.toggle('open', on); if (btn) btn.classList.toggle('open', on); cv.classList.toggle('on', on);
    if (on) { if (mKey !== mKeyNow()) mLoad(mKeyNow()); else ovFit(); }
    else { clearTimeout(mSaveT); mSave(); }
  }
  function mMount() {
    if (document.getElementById('ck-memo') || !document.body) return;
    const cv = document.createElement('canvas'); cv.id = 'ck-ov'; document.body.appendChild(cv);
    const hl = document.createElement('canvas'); hl.id = 'ck-ovhl'; document.body.appendChild(hl);
    const box = document.createElement('div'); box.id = 'ck-memo';
    box.setAttribute('role', 'toolbar'); box.setAttribute('aria-label', '필기 도구');
    const cols = [['#222', '검정'], ['#e0404f', '빨강'], ['#1d66e9', '파랑']];
    // 묶음 단위로 줄바꿈: [펜 색 + 형광펜] [굵기 3개] [지우개·되돌리기·다 지우기] [필기 끝]
    box.innerHTML =
      '<span class="cm-g">' + cols.map(([c, n], i) => '<button type="button" class="cm-dot' + (i ? '' : ' on') + '" data-c="' + c + '" aria-label="' + n + ' 펜"><i style="background:' + c + '"></i></button>').join('') +
      '<button type="button" class="cm-dot cm-hlb" data-c="hl" aria-label="형광펜"><i style="background:' + HL + '"></i>형광펜</button></span>' +
      '<span class="cm-g">' + SIZES.map((z, i) => '<button type="button" class="cm-sz' + (z === mSize ? ' on' : '') + '" data-z="' + z + '" aria-label="펜 굵기 ' + ['가늘게', '보통', '굵게'][i] + '"><i style="width:' + [4, 7, 11][i] + 'px;height:' + [4, 7, 11][i] + 'px"></i></button>').join('') + '</span>' +
      '<span class="cm-g"><button type="button" data-a="erase">지우개</button><button type="button" data-a="undo">되돌리기</button><button type="button" data-a="clear">다 지우기</button></span>' +
      '<span class="cm-g"><button type="button" class="cm-end" data-a="close">필기 끝</button></span>';
    document.body.appendChild(box);
    const ctx = cv.getContext('2d'), hctx = hl.getContext('2d');
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.c || b.dataset.a === 'erase') {
        mTool = b.dataset.c || 'erase';
        box.querySelectorAll('.cm-dot, [data-a=erase]').forEach(x => x.classList.toggle('on', x === b));
      }
      if (b.dataset.z) { mSize = +b.dataset.z; try { localStorage.setItem('ck-pen-size', String(mSize)); } catch (er) {} box.querySelectorAll('.cm-sz').forEach(x => x.classList.toggle('on', x === b)); return; }
      if (b.dataset.a === 'undo' && mStrokes.length) { mStrokes.pop(); ovRedraw(); mSaveSoon(); }
      if (b.dataset.a === 'clear' && ovHasInk()) { const st = { tool: 'clear', pts: [] }; mStrokes.push(st); ovDrawStroke(ctx, st); mSaveSoon(); }
      if (b.dataset.a === 'close') mToggle(false);
    });
    const hlFit = () => { const d = window.devicePixelRatio || 1; hl.width = Math.round(innerWidth * d); hl.height = Math.round(innerHeight * d); hl.style.width = innerWidth + 'px'; hl.style.height = innerHeight + 'px'; };
    const hlDraw = (pts) => {
      const d = window.devicePixelRatio || 1, ox = scrollX, oy = scrollY;
      hctx.setTransform(1, 0, 0, 1, 0, 0); hctx.clearRect(0, 0, hl.width, hl.height);
      hctx.setTransform(d, 0, 0, d, 0, 0); hctx.strokeStyle = HL; hctx.lineWidth = 18; hctx.lineCap = 'round'; hctx.lineJoin = 'round';
      hctx.beginPath(); hctx.moveTo(pts[0].x - ox, pts[0].y - oy); for (const q of pts) hctx.lineTo(q.x - ox, q.y - oy);
      if (pts.length === 1) hctx.lineTo(pts[0].x - ox + 0.01, pts[0].y - oy);
      hctx.stroke();
    };
    const pt = (e) => ({ x: e.clientX + scrollX, y: e.clientY + scrollY, p: e.pressure || 0.5 });
    cv.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'pen' && !mPen) { mPen = true; try { localStorage.setItem('ck-pen-used', '1'); } catch (er) {} }
      if (e.pointerType === 'touch' && mPen) { mScroll = { id: e.pointerId, y: e.clientY, x: e.clientX }; return; } // 펜슬을 쓰면 손가락은 스크롤
      e.preventDefault(); ovFit();
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      const p = pt(e); mDraw = { id: e.pointerId, st: { tool: mTool, type: e.pointerType, w: mSize, pts: [p] }, sm: p, mid: p };
      if (mTool === 'hl') { hlFit(); hlDraw(mDraw.st.pts); } else ovDrawStroke(ctx, mDraw.st);
    });
    cv.addEventListener('pointermove', (e) => {
      if (mScroll && e.pointerId === mScroll.id) { scrollBy(mScroll.x - e.clientX, mScroll.y - e.clientY); mScroll.x = e.clientX; mScroll.y = e.clientY; return; }
      if (!mDraw || e.pointerId !== mDraw.id) return;
      e.preventDefault();
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      const P = mDraw.st.pts;
      for (const ev of (list.length ? list : [e])) {
        const raw = pt(ev), sm = mDraw.sm;
        // 손떨림 거르기: 새 점을 이전 점 쪽으로 살짝 당겨요
        const p = { x: sm.x + (raw.x - sm.x) * 0.62, y: sm.y + (raw.y - sm.y) * 0.62 };
        if (Math.abs(p.x - sm.x) + Math.abs(p.y - sm.y) < 0.6) continue;
        mDraw.sm = p; P.push(p);
        if (mTool !== 'hl') ovCurve(ctx, mDraw);
      }
      if (mTool === 'hl') hlDraw(P);
    });
    const end = (e) => {
      if (mScroll && e.pointerId === mScroll.id) { mScroll = null; return; }
      if (!mDraw || e.pointerId !== mDraw.id) return;
      const st = mDraw.st;
      // 펜을 뗀 실제 위치까지 선을 이어요 (거르기 때문에 끝이 짧아지지 않게)
      if (st.tool !== 'hl' && e.type === 'pointerup') { const r = pt(e), L0 = st.pts[st.pts.length - 1]; if (Math.abs(r.x - L0.x) + Math.abs(r.y - L0.y) > 0.6) { st.pts.push(r); ovCurve(ctx, mDraw); } }
      if (st.tool !== 'hl' && st.pts.length > 1) {
        const L = st.pts[st.pts.length - 1];
        ctx.save(); ctx.setTransform(mS, 0, 0, mS, 0, 0); ctx.lineCap = 'round';
        if (st.tool === 'erase') { ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 22 * Math.max(1, st.w || 1); } else { ctx.strokeStyle = st.tool; ctx.lineWidth = PEN_W * (st.w || 1); }
        ctx.beginPath(); ctx.moveTo(mDraw.mid.x, mDraw.mid.y); ctx.lineTo(L.x, L.y); ctx.stroke(); ctx.restore();
      }
      mDraw = null; mStrokes.push(st);
      if (st.tool === 'hl') { hctx.setTransform(1, 0, 0, 1, 0, 0); hctx.clearRect(0, 0, hl.width, hl.height); ovDrawStroke(ctx, st); }
      mSaveSoon();
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('touchmove', (e) => { if (cv.classList.contains('on')) e.preventDefault(); }, { passive: false });
    // 문제를 옮기면 그 문제의 필기로 바꾸고, 문제 화면이 길어지면 종이도 늘려요
    setInterval(() => {
      const k = mKeyNow();
      if (k !== mKey && !mDraw) mLoad(k);
      else if (k && !mDraw) {
        ovFit();
        const b = mBase; if (b && b.a && b.W && !b.off && Math.abs(b.W - ovW()) >= 8 && b.a.n && ovAnchor(b.a)) ovRedraw();
      }
    }, 700);
    addEventListener('pagehide', mFlush);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') mFlush(); });
    mLoad(mKeyNow());
  }

  // ---------- 스와이프로 문제 넘기기 (손가락으로 좌우로 밀기) ----------
  // 왼쪽으로 밀면 다음 문제, 오른쪽으로 밀면 이전 문제. 필기 중이거나 입력칸·계산기 위에서는 안 넘어가요.
  // 사이트의 ‹ › 는 링크라서, 지금 주소(/exam/시험/problem/번호)에서 앞뒤 번호 주소를 만들어 그 링크를 눌러요
  function swTotal() {
    for (const el of document.querySelectorAll('p, span, div')) {
      if (el.children.length) continue;
      const m = /^\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(el.textContent || '');
      if (m && !el.closest('#pp-deco, #ck-calc, #ck-memo')) return +m[2];
    }
    return 0;
  }
  function swGo(d) {
    // 사이트에 '다음 문제'/'이전 문제' 링크·버튼이 있으면 그걸 눌러요 (복습·단원 화면 등)
    const want = d > 0 ? '다음 문제' : '이전 문제';
    const lk = [...document.querySelectorAll('a[aria-label], button[aria-label], a[title], button[title]')].find(x => (x.getAttribute('aria-label') || x.getAttribute('title')) === want && !x.closest('#pp-deco') && !x.disabled);
    if (lk) { lk.click(); return true; }
    const m = /\/exam\/(\d+)\/(?:problem|review)\/(\d+)(?!\d)/.exec(location.pathname); if (!m) return false;
    const kind = location.pathname.includes('/review/') ? 'review' : 'problem';
    const n = +m[2] + d, tot = swTotal();
    if (n < 1 || (tot && n > tot)) return false;
    const href = '/exam/' + m[1] + '/' + kind + '/' + n;
    const a = [...document.querySelectorAll('a[href]')].find(x => x.pathname === href && !x.closest('#pp-deco'));
    if (a) a.click(); else location.href = href;
    return true;
  }
  function swToast(t) {
    let el = document.getElementById('ck-swipe');
    if (!el) { el = document.createElement('div'); el.id = 'ck-swipe'; document.body.appendChild(el); }
    el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 700);
  }
  let sw = null;
  document.addEventListener('touchstart', (e) => {
    sw = null;
    if (e.touches.length !== 1 || !isProbPage()) return;
    const t = e.target;
    if (t.closest && t.closest('input, textarea, select, [contenteditable], #ck-calc, #ck-memo, #pp-edit, #ck-ov.on')) return;
    if (window.getSelection && String(getSelection()).length) return;
    // 옆으로 밀어서 보는 넓은 표·그림 위에서는 문제를 넘기지 않아요
    for (let el = t; el && el.nodeType === 1 && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return;
    }
    const p = e.touches[0]; sw = { x: p.clientX, y: p.clientY, t: Date.now() };
  }, { capture: true, passive: true });
  document.addEventListener('touchmove', (e) => { if (sw && e.touches.length !== 1) sw = null; }, { capture: true, passive: true });
  document.addEventListener('touchend', (e) => {
    if (!sw) return;
    const p = e.changedTouches[0], dx = p.clientX - sw.x, dy = p.clientY - sw.y, dt = Date.now() - sw.t; sw = null;
    if (dt > 700 || Math.abs(dx) < 90 || Math.abs(dy) > Math.abs(dx) * 0.5) return;
    if (window.getSelection && String(getSelection()).length) return;
    if (swGo(dx < 0 ? 1 : -1)) swToast(dx < 0 ? '다음 문제 ›' : '‹ 이전 문제');
  }, { capture: true, passive: true });

  // ---------- 키보드 단축키 ----------
  // z: 이전 문제 / x: 다음 문제 (사이트의 ← → 화살표를 대신 눌러요) / Enter: 정답 확인 (선지를 고른 뒤에만). 스페이스바는 사이트 원래 기능 그대로
  // 한글 입력 상태(ㅋ, ㅌ)여도 돼요. 글 입력칸·계산기·응원 문구 편집 중에는 동작하지 않아요
  const kbVis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const kbBtn = (label) => [...document.querySelectorAll('button')].find(b => (b.innerText || '').replace(/\s+/g, ' ').trim() === label && kbVis(b) && !b.closest('#pp-deco, #ck-calc, #ck-memo'));
  const kbArrow = (right) => {
    const k = right ? 'ArrowRight' : 'ArrowLeft', kc = right ? 39 : 37;
    (document.activeElement && document.activeElement !== document.documentElement ? document.activeElement : document.body)
      .dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k, keyCode: kc, which: kc, bubbles: true, cancelable: true }));
  };
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || !isProbPage()) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const ed = document.getElementById('pp-edit');
    if (document.querySelector('#ck-calc.open') || (ed && ed.offsetWidth)) return;
    let done = false;
    if (e.code === 'KeyX' && !e.shiftKey) { kbArrow(true); done = true; }
    else if (e.code === 'KeyZ' && !e.shiftKey) { kbArrow(false); done = true; }
    else if (e.key === 'Enter' && !e.shiftKey) {
      const chk = kbBtn('정답 확인');
      if (chk) {
        // 선지를 골라야만 눌러요: 고르면 사이트가 '정답입니다/오답입니다'를 숨긴 채로 미리 넣어 둬요
        const picked = [...document.querySelectorAll('p, span, div')].some(el => !el.children.length && /^(정답|오답)입니다\.?$/.test((el.textContent || '').trim()));
        if (!picked) swToast('선지를 먼저 골라 주세요');
        else if (!chk.disabled && chk.getAttribute('aria-disabled') !== 'true') { chk.click(); swToast('정답 확인'); }
        done = true;
      }
    }
    if (done) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // ---------- 터치 기기(아이패드 등): 한 번 누른 선지·버튼에 남는 자국(호버 색) 없애기 ----------
  // 손가락·펜슬로 누르면 그 버튼이 계속 '마우스 올림' 상태로 남아서 색이 남아요. 터치 기기에선 그 스타일을 꺼요.
  // 애플펜슬(호버 지원)이나 트랙패드가 있으면 아이패드도 '마우스 기기'로 잡혀서, 손가락·펜슬로 한 번이라도 누르면 켜요
  let hvOn = false;
  const hvStart = () => {
    if (hvOn) return; hvOn = true;
    const hvSeen = new WeakMap();
    const hvFix = (rules) => {
      for (const r of rules) {
        try {
          if (r.selectorText) { if (r.selectorText.includes(':hover') && !r.selectorText.includes('.ck-nh')) r.selectorText = r.selectorText.replace(/:hover/g, ':hover.ck-nh'); }
          else if (r.cssRules) hvFix(r.cssRules);
        } catch (e) {}
      }
    };
    const hvRun = () => {
      for (const sh of document.styleSheets) {
        try { const n = sh.cssRules.length; if (hvSeen.get(sh) === n) continue; hvSeen.set(sh, n); hvFix(sh.cssRules); } catch (e) {}
      }
    };
    hvRun(); setInterval(hvRun, 1500);
    document.addEventListener('click', (e) => {
      const b = e.target && e.target.closest && e.target.closest('button, a, [role=button]');
      if (b && !b.closest('#ck-calc, #ck-memo, #pp-edit')) setTimeout(() => { try { b.blur(); } catch (er) {} }, 0);
    }, true);
  };
  if (window.matchMedia && matchMedia('(hover: none)').matches) hvStart();
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' || e.pointerType === 'pen') hvStart(); }, true);
  addEventListener('touchstart', hvStart, { capture: true, passive: true });

  // ---------- 버튼 자리: 사이트 버튼(나가기·제출하기 등)과 안 겹치는 곳을 찾아요 ----------
  function ckObstacles() {
    const out = [];
    for (const el of document.querySelectorAll('button, a, input, select, [role=button], h1, h2, h3, h4, p, img, svg')) {
      if (el.closest('#pp-deco, #ck-tools, #ck-calc, #ck-memo, #pp-edit, #ck-ov')) continue;
      let r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom <= 0 || r.top > 140) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.pointerEvents === 'none' || +cs.opacity === 0) continue;
      if (/^(P|H\d)$/.test(el.tagName)) { const rg = document.createRange(); rg.selectNodeContents(el); r = rg.getBoundingClientRect(); if (!r.width) continue; }
      if (r.width > innerWidth * 0.6) continue;
      r = { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: el.matches('button, a, input, select, [role=button]') || el.closest('button, a, [role=button]') ? 20 : 1 };
      out.push(r);
    }
    return out;
  }
  let ckPlaceN = 0, ckPath = '', ckW = 0, ckX = null;
  function ckPlace(force) {
    const tools = document.getElementById('ck-tools'), deco = document.getElementById('pp-deco'); if (!tools || !deco) return;
    if (location.pathname !== ckPath || innerWidth !== ckW) { if (innerWidth !== ckW) { ckX = null; deco.classList.remove('ck-tight', 'ck-t2', 'ck-t3', 'ck-t4', 'ck-t5'); deco.dataset.ckTight = 0; const bn0 = document.getElementById('pp-banner'); if (bn0) bn0.style.maxWidth = ''; const te = document.getElementById('ck-timer'); if (te) tRender(te, tProblem()); tdText(); } ckPath = location.pathname; ckW = innerWidth; ckPlaceN = 0; }
    ckPlaceN++;
    // 페이지를 옮기거나 화면 폭이 바뀐 뒤 처음 몇 초 동안만, 맨 위에 있을 때 자리를 잡고 그다음엔 고정 (스크롤해도 안 움직임)
    if (!force && (scrollY > 5 || (ckPlaceN > 6 && tools.classList.contains('placed')))) return;
    // 응원 문구 + 계산기·메모·타이머는 한 줄(같은 선상)이에요. 그 줄을 가운데에서 시작해 사이트 버튼(나가기·제출하기 등)과 안 겹치는 곳으로 옮겨요.
    // 줄의 왼쪽 끝을 고정해서 응원 문구는 안 움직이고, 타이머 글자가 길어지면 오른쪽 끝만 늘어나요(그만큼 여유를 두고 계산).
    const d = deco.getBoundingClientRect(), W = d.width; if (!W) return;
    const SLACK = 28, top = d.top, bot = d.bottom;
    const obs = ckObstacles();
    const over = (x) => obs.reduce((a, r) => a + r.w * (top < r.bottom + 2 && bot > r.top - 2 ? Math.max(0, Math.min(x + W + (r.w > 1 ? SLACK : 0), r.right + 6) - Math.max(x, r.left - 6)) : 0), 0);
    const lo = 4, hi = innerWidth - W - 4 - SLACK, mid = Math.min(Math.max(lo, hi), Math.max(lo, innerWidth / 2 - W / 2));
    const order = [mid];
    for (let k = 6; mid - k >= lo || mid + k <= hi; k += 6) { if (mid - k >= lo) order.push(mid - k); if (mid + k <= hi) order.push(mid + k); }
    let best = order[0], bo = Infinity;
    if (ckX !== null && ckX >= lo && ckX <= Math.max(lo, hi) && over(ckX) === 0) best = ckX; // 지금 자리가 괜찮으면 그대로
    else for (const x of order) { const o = over(x); if (o === 0) { best = x; break; } if (o < bo) { bo = o; best = x; } }
    // 버튼과 겹칠 수밖에 없으면 응원 문구 양옆 장식(캐릭터 등)을 숨겨서 폭을 줄이고 다시 계산
    if (over(best) >= 20 && ckLevel() < 5) {
      const lv = ckLevel() + 1; deco.dataset.ckTight = lv;
      deco.classList.add('ck-tight'); deco.classList.toggle('ck-t2', lv >= 2); deco.classList.toggle('ck-t3', lv >= 3); deco.classList.toggle('ck-t4', lv >= 4); deco.classList.toggle('ck-t5', lv >= 5);
      if (lv >= 5) { const bn = document.getElementById('pp-banner'); if (bn) bn.style.maxWidth = Math.max(70, bn.getBoundingClientRect().width - Math.ceil(over(best) / 20) - 12) + 'px'; }
      const te = document.getElementById('ck-timer'); if (te) tRender(te, tProblem()); tdText();
      ckX = null; return ckPlace(true);
    }
    ckX = best;
    deco.style.transform = 'none'; deco.style.right = 'auto'; deco.style.left = Math.round(best) + 'px';
    tools.classList.add('placed');
  }


  // ---------- 오늘 푼 문제: 알렌의서재 서버 기록(프로필 '일간 분석')이라 기기 상관없이 같아요 ----------
  let tdBusy = false, tdLast = 0, tdN = null;
  function tdText() { const el = document.getElementById('ck-today'); if (el && tdN !== null) el.textContent = ckLevel() >= 2 ? '오늘 ' + tdN : '오늘 ' + tdN + '문제'; }
  function tdFetch() {
    if (tdBusy || typeof fetch !== 'function') return; tdBusy = true; tdLast = Date.now();
    fetch('https://api.allenslibrary.com/timer/daily-status', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const el = document.getElementById('ck-today'); if (!el) return;
        const n = j && j.status && j.status.solvedProblemCount;
        if (typeof n === 'number') { const first = !el.classList.contains('on'); tdN = n; tdText(); el.classList.add('on'); if (first) { ckX = null; ckPlace(true); } }
        else el.classList.remove('on'); // 로그인 안 됨·사이트 변경 등: 조용히 숨김
      })
      .catch(() => {})
      .then(() => { tdBusy = false; });
  }
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('button');
    if (!b) return; const bt = btnText(b); if (bt === '정답 확인') { setTimeout(tdFetch, 1500); setTimeout(tdFetch, 5000); } else if (/제출|채점|종료|확인|^예$/.test(bt)) { [2000, 6000, 15000].forEach((ms) => setTimeout(tdFetch, ms)); } // 모의고사는 정답 확인 없이 제출로 끝나요
  }, true);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tdFetch(); });
  let tdHref = location.href; setInterval(() => { if (location.href !== tdHref) { tdHref = location.href; setTimeout(tdFetch, 2000); } }, 1000); // 화면이 바뀌면(제출 후 결과 화면 등) 다시 불러와요

  function tMount() {
    if (!document.getElementById('pp-deco') || !document.body) return;
    let deco = document.getElementById('ck-tools');
    if (!deco) { deco = document.createElement('div'); deco.id = 'ck-tools'; }
    if (deco.parentNode !== document.getElementById('pp-deco')) document.getElementById('pp-deco').appendChild(deco);
    if (!document.getElementById('ck-timer')) {
      const el = document.createElement('span');
      el.id = 'ck-timer';
      deco.appendChild(el);
      el.addEventListener('click', () => {
        const pr = tProblem(); if (!pr) return;
        const rec = tState[pr.key];
        if (rec && rec.done) { if (confirm('이 문제 시간을 0초부터 다시 잴까요?')) { delete tState[pr.key]; tSave(); } }
        else tPaused = !tPaused;
        tRender(el, pr);
      });
    }
    if (!document.getElementById('ck-calc-btn')) {
      const b = document.createElement('span');
      b.id = 'ck-calc-btn'; b.className = 'ck-ibtn'; b.innerHTML = '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="2.5" width="15" height="19" rx="3"/><rect x="8" y="6" width="8" height="3.5" rx="1"/><path d="M8.5 13.5h.01M12 13.5h.01M15.5 13.5h.01M8.5 17.5h.01M12 17.5h.01M15.5 17.5h.01" stroke-width="2.6"/></svg>'; b.title = '계산기'; b.setAttribute('role', 'button'); b.setAttribute('aria-label', '계산기');
      deco.appendChild(b);
      b.addEventListener('click', () => cToggle());
    }
    if (!document.getElementById('ck-memo-btn')) {
      const b = document.createElement('span');
      b.id = 'ck-memo-btn'; b.className = 'ck-ibtn'; b.innerHTML = '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5H6a2.5 2.5 0 0 0-2.5 2.5v12A2.5 2.5 0 0 0 6 20.5h12a2.5 2.5 0 0 0 2.5-2.5v-6"/><path d="M18.3 3.2a2 2 0 0 1 2.8 2.8L13 14.1l-3.6.9.9-3.6z"/></svg>'; b.title = '문제 위에 필기'; b.setAttribute('role', 'button'); b.setAttribute('aria-label', '문제 위에 필기');
      deco.appendChild(b);
      b.addEventListener('click', () => mToggle());
    }
    if (!document.getElementById('ck-today')) {
      const t = document.createElement('span');
      t.id = 'ck-today'; t.title = '알렌의서재 프로필의 오늘 푼 문제 수 (계정 기준, 기기 상관없음)';
      deco.appendChild(t); tdFetch();
    }
    cMount(); mMount();
  }
  addEventListener('resize', () => { if (innerWidth !== ckW) ckPlace(); });
  setInterval(() => {
    tMount();
    if (document.visibilityState === 'visible' && Date.now() - tdLast > 60000) tdFetch();
    const el = document.getElementById('ck-timer'); if (!el) return;
    const pr = tProblem();
    if (pr) {
      const rec = tState[pr.key] || (tState[pr.key] = { s: 0 });
      if (pr.key !== tCur) { tCur = pr.key; tSince = Date.now(); tSeen = 0; tTick = 0; tAcc = 0; tS0 = rec.s; }
      // 문제를 옮긴 직후엔 이전 문제 화면이 잠깐 남아 있을 수 있어서, 2초 지난 뒤 두 번 연속 보일 때만 '풀이 끝'으로 봐요
      if (tAnswered()) { if (!tSeen) tSeenS = rec.s; tSeen++; } else tSeen = 0;
      // 들어오자마자 이미 푼 화면이면(전에 풀었던 문제) 이번에 연 시간은 빼요 → 기록 없으면 '–✓'
      if (!rec.done && tSeen >= 2 && Date.now() - tSince > 2000) { rec.done = true; rec.s = tSeenS - tS0 <= 4 ? tS0 : tSeenS; tSave(); }
      if (!rec.done && !tPaused && document.visibilityState === 'visible') {
        // 실제 흐른 시간으로 재요 (사파리가 타이머를 늦게 돌려도 안 밀리게, 한 번에 최대 3초까지만)
        const now = Date.now(); tAcc += tTick ? Math.min(now - tTick, 3000) : 1000; tTick = now;
        const add = Math.floor(tAcc / 1000); tAcc -= add * 1000; rec.s += add; rec.t = now;
        if (Date.now() - tLastSave > 5000) { tLastSave = Date.now(); tSave(); }
      } else tTick = 0;
    }
    const mb = document.getElementById('ck-memo');
    if (mb && mb.classList.contains('open') && mKeyNow() !== mKey && !mDraw) { clearTimeout(mSaveT); mSave(); mLoad(mKeyNow()); }
    tRender(el, pr);
    ckPlace();
  }, 1000);
  addEventListener('pagehide', () => { tSave(); }); // 필기는 필기 쪽에서 바로 저장해요
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') tSave(); });

  let queued = false;
  function schedule() {
    apply();
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; /* 기본 테마: 사이트 모양은 건드리지 않음 */ }, 150);
  }

  schedule();
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });

  // ---------- 문제 번호 칸(‹ 1 / 27 ›) 흰 배경 → 투명 ----------
  (function pagerFix() {
    const st = document.createElement('style'); st.id = 'pp-pager-fix';
    st.textContent = '.pp-pager, .pp-pager *:not(svg):not(path):not(circle):not(line):not(polyline):not(button):not(.pp-solid) { background-color: transparent !important; background-image: none !important; box-shadow: none !important; } .pp-pager input { border-color: transparent !important; }';
    (document.head || document.documentElement).appendChild(st);
    const NUM = /^\s*\d+\s*\/\s*\d+\s*$/, SLASH = /^\s*\/\s*$/, isN = (e) => !!e && (/^\s*\d+\s*$/.test(e.textContent || '') || (e.tagName === 'INPUT' && /^\d+$/.test(e.value || '')));
    // 문제 이동 칸만: 앞뒤 문제 링크·버튼이나 번호 입력칸이 함께 있어야 해요 (정답률·풀이 시간 같은 '/'는 제외)
    const NAV = '[aria-label*="문제"], a[href*="/problem/"], a[href*="/review/"], input[inputmode="numeric"]';
    function mark() {
      const old = document.querySelector('.pp-pager');
      if (old && old.isConnected && old.getBoundingClientRect().width) return; // 이미 찾았으면 다시 훑지 않아요
      for (const el of document.querySelectorAll('p, span, div')) {
        if (el.children.length || el.closest('#pp-deco, #ck-calc, #ck-memo, .pp-pager')) continue;
        const t = el.textContent || '';
        if (!(NUM.test(t) || (SLASH.test(t) && isN(el.previousElementSibling) && isN(el.nextElementSibling)))) continue;
        if (!el.getBoundingClientRect().width) continue; // 숨은 칸은 건너뛰어요
        let box = null, cur = el.parentElement;
        for (let i = 0; i < 5 && cur && cur !== document.body; i++, cur = cur.parentElement) {
          const w = cur.getBoundingClientRect().width;
          if (w > 420) break;
          if (cur.querySelectorAll('a, button, [aria-label]').length >= 2 && cur.querySelector(NAV)) box = cur;
        }
        if (box) { box.classList.add('pp-pager'); return; }
      }
    }
    setInterval(mark, 1000); addEventListener('DOMContentLoaded', mark);
  })();
})();
