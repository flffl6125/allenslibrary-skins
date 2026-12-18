// ==UserScript==
// @name         알렌의서재 딸기 우유 스킨 (내 전용)
// @namespace    allenslibrary-berry-me
// @version      1.8.1
// @description  딸기 우유 스킨 + 문제별 타이머 · 계산기 · 손글씨 메모 (개인용)
// @match        https://www.allenslibrary.com/*
// @match        https://allenslibrary.com/*
// @run-at       document-start
// @grant        none
// @updateURL    https://raw.githubusercontent.com/flffl6125/allenslibrary-skins/me/berry-me.user.js
// @downloadURL  https://raw.githubusercontent.com/flffl6125/allenslibrary-skins/me/berry-me.user.js
// ==/UserScript==

(function () {
  const skin = 'berry';
  // ▼ 응원 문구 설정 (스킨 페이지의 '응원 문구 바꾸기'에서 바꿀 수 있어요)
  const BANNER_TEXT = "🍓 딸기처럼 상큼하게 한 문제씩! 🍓";
  const SHOW_DDAY = false;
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

  const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&family=Jua&display=swap');

  /* ---------- 응원 문구 ---------- */
  #pp-deco { position: fixed; top: 8px; left: 50%; transform: translateX(-50%); z-index: 9999; pointer-events: none;
    display: flex; align-items: center; gap: 6px; white-space: nowrap; }
  #pp-banner { padding: 3px 12px; border-radius: 999px; font-size: 13px; }
  #pp-deco span { display: inline-flex; font-size: 22px; animation: ppfloat 3s ease-in-out infinite; }
  @keyframes ppfloat { 0%,100%{transform:translateY(0) rotate(-8deg)} 50%{transform:translateY(-3px) rotate(8deg)} }

  /* ---------- 테마 ---------- */
  html.skin-berry, html.skin-berry body, html.skin-berry #__next, html.skin-berry main { background: linear-gradient(180deg,#fff5f6 0%,#ffe9ec 50%,#fff6dc 100%) fixed !important; }
  html.skin-berry body * { font-family: 'Jua', 'Gaegu', sans-serif !important; }
  html.skin-berry .pp-clear { background-color: transparent !important; }
  html.skin-berry body main > div, html.skin-berry body main > div.pp-clear { background: rgba(255,255,255,0.75) !important; border-radius: 22px !important; }
  html.skin-berry table, html.skin-berry td, html.skin-berry th { border-color: #ffc7cf !important; }
  html.skin-berry td { background: #fffafa !important; }
  html.skin-berry p, html.skin-berry span, html.skin-berry strong, html.skin-berry td { color: #7a3b2e !important; }
  html.skin-berry strong { color: #e53950 !important; background: linear-gradient(transparent 60%, #ffd6dc 60%) !important; }
  html.skin-berry p, html.skin-berry td { line-height: 1.6 !important; }
  html.skin-berry body .pp-choice.pp-choice, html.skin-berry body .pp-choice.pp-choice * { border: none !important; box-shadow: none !important; outline: none !important; }
  html.skin-berry button, html.skin-berry button *, html.skin-berry a, html.skin-berry a * { color: #e0404f !important; }
  html.skin-berry button:hover { background-color: #ffe4e8 !important; }
  html.skin-berry button:disabled { opacity: 1 !important; }
  html.skin-berry body .pp-solid.pp-solid { background: #ffe4e8 !important; border: 1.5px solid #ff9aa8 !important; }
  html.skin-berry body .pp-sticky.pp-sticky.pp-sticky { background: #fff5f6 !important; box-shadow: 0 2px 8px rgba(255,154,168,.3) !important; }
  html.skin-berry body .pp-pop.pp-pop { background: #ef5466 !important; border: 2px solid #fff !important; border-radius: 16px !important; box-shadow: 0 6px 18px rgba(224,64,79,.4) !important; }
  html.skin-berry body .pp-pop.pp-pop, html.skin-berry body .pp-pop.pp-pop * { color: #fff !important; }
  html.skin-berry body .pp-pop.pp-pop svg path { fill: #fff !important; }
  html.skin-berry #pp-banner { background: #fff !important; border: 2px solid #ff9aa8 !important; color: #e0404f !important; }
  html.skin-berry ::selection { background: #ffb3be; color: #fff; }

  /* 팝업 안 형광펜 색깔 동그라미는 원래 색 유지 */
  html body .pp-pop.pp-pop button { background-color: transparent !important; border: none !important; border-radius: 50% !important; box-shadow: none !important; }
  html body .pp-pop.pp-pop .pp-swatch { border: 2px solid #fff !important; border-radius: 50% !important; }
  /* ---------- 응원 문구 편집 ---------- */
  #pp-banner { pointer-events: auto; cursor: pointer; }
  #pp-edit { display: none; position: fixed; top: 52px; left: 50%; transform: translateX(-50%); z-index: 10000; width: min(340px, calc(100vw - 24px));
    background: #fff !important; border: 2px solid #ff9aa8 !important; border-radius: 18px !important; padding: 16px !important; box-shadow: 0 10px 30px rgba(0,0,0,.15) !important; text-align: left; }
  #pp-edit, #pp-edit * { font-family: 'Jua', 'Gaegu', sans-serif !important; color: #444 !important; line-height: 1.4 !important; }
  #pp-edit .pp-e-title { margin: 0 0 10px; font-size: 17px; color: #e0404f !important; }
  #pp-edit #pp-e-text { width: 100%; box-sizing: border-box; font-size: 16px; padding: 10px 12px; border: 2px solid #ff9aa8 !important; border-radius: 12px !important; background: #fff !important; }
  #pp-edit .pp-e-row { display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 15px; min-height: 36px; }
  #pp-edit input[type=checkbox] { width: 20px; height: 20px; accent-color: #e0404f; }
  #pp-edit input[type=date] { font-size: 15px; padding: 6px 8px; border: 2px solid #ff9aa8 !important; border-radius: 10px !important; background: #fff !important; }
  #pp-edit .pp-e-prev { margin: 12px 0 0; font-size: 13px; color: #888 !important; }
  #pp-edit .pp-e-btns { display: flex; gap: 8px; margin-top: 12px; }
  #pp-edit button { flex: 1; min-height: 40px; border-radius: 999px !important; border: 2px solid #ff9aa8 !important; background: #fff !important; font-size: 15px; cursor: pointer; }
  #pp-edit #pp-e-save { background: #e0404f !important; border-color: #e0404f !important; color: #fff !important; }
  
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
    padding: 2px 5px; border-radius: 999px !important; font-size: 13px; letter-spacing: -0.2px; background: #fff !important; border: 2px solid #ff9aa8 !important; color: #e0404f !important;
    font-variant-numeric: tabular-nums; white-space: nowrap; user-select: none; -webkit-user-select: none; line-height: 1.4; }
  #pp-deco #ck-tools .ck-ibtn { display: inline-flex; padding: 3px 4px; }
  #pp-deco #ck-tools .ck-ibtn svg { width: 16px; height: 16px; display: block; fill: none !important; stroke: currentColor !important; }
  #pp-deco #ck-tools .ck-ibtn svg * { fill: none !important; stroke: currentColor !important; }
  #pp-deco #ck-tools .ck-ibtn.open { background: #e0404f !important; color: #fff !important; }
  #pp-deco #ck-tools #ck-timer.on { display: inline-flex; }
  #pp-deco #ck-tools #ck-timer.warn { border-color: #f5c46b !important; color: #b07a12 !important; }
  #pp-deco #ck-tools #ck-timer.long { border-color: #f3a3b5 !important; color: #c45570 !important; }
  #pp-deco #ck-tools #ck-timer.done { background: #fff5f6 !important; border-style: dashed !important; }
  #pp-deco #ck-tools #ck-timer.paused { opacity: .55; }
  #pp-deco #ck-tools #ck-timer, #pp-deco #ck-tools #ck-today, #ck-calc, #ck-calc *, #ck-memo, #ck-memo * { font-family: 'Jua', 'Gaegu', sans-serif !important; }
  #ck-calc { display: none; position: fixed; top: 52px; left: 50%; transform: translateX(-50%); z-index: 10000; width: min(280px, calc(100vw - 24px));
    background: #fff !important; border: 2px solid #ff9aa8 !important; border-radius: 20px !important; padding: 12px !important;
    box-shadow: 0 10px 30px rgba(0,0,0,.15) !important; touch-action: manipulation; }
  #ck-calc.open { display: block; }
  #ck-calc .cc-disp { background: #fff5f6 !important; border-radius: 14px !important; padding: 8px 10px; margin-bottom: 10px; text-align: right; min-height: 58px; }
  #ck-calc .cc-expr { font-size: 15px; color: #888 !important; min-height: 20px; overflow-wrap: anywhere; }
  #ck-calc .cc-res { font-size: 26px; color: #e0404f !important; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; line-height: 1.2; }
  #ck-calc .cc-keys { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  #ck-calc button { min-height: 42px; border-radius: 14px !important; border: 2px solid #ff9aa8 !important; background: #fff !important;
    color: #444 !important; font-size: 18px; cursor: pointer; padding: 0; }
  #ck-calc button.op { color: #e0404f !important; background: #fff5f6 !important; }
  #ck-calc button.eq { grid-column: span 4; background: #e0404f !important; border-color: #e0404f !important; color: #fff !important; }
  #ck-calc .cc-hist { margin-top: 8px; font-size: 12px; color: #999 !important; max-height: 60px; overflow: auto; }
  #ck-calc .cc-hist div { cursor: pointer; }
  #ck-calc .cc-x { position: absolute; top: 4px; right: 8px; border: 0 !important; background: transparent !important; min-height: 0; font-size: 16px; color: #aaa !important; }
  #ck-memo { display: none; position: fixed; left: 50%; bottom: 10px; transform: translateX(-50%); z-index: 10000;
    width: min(900px, calc(100vw - 16px)); height: min(46vh, 520px); flex-direction: column; gap: 8px;
    background: #fff !important; border: 2px solid #ff9aa8 !important; border-radius: 20px !important; padding: 0 10px 10px !important;
    box-shadow: 0 10px 30px rgba(0,0,0,.18) !important; box-sizing: border-box; }
  #ck-memo.open { display: flex; }
  #ck-memo .cm-grip { flex: none; height: 22px; display: flex; align-items: center; justify-content: center; cursor: ns-resize; touch-action: none; margin: 0 -10px -4px; }
  #ck-memo .cm-grip::before { content: ''; width: 48px; height: 5px; border-radius: 3px; background: #ff9aa8; }
  #ck-memo .cm-bar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; flex: none; }
  #ck-memo .cm-bar button { min-height: 36px; padding: 0 12px; border-radius: 14px !important; border: 2px solid #ff9aa8 !important;
    background: #fff !important; color: #444 !important; font-size: 14px; cursor: pointer; }
  #ck-memo .cm-bar button.on { background: #fff5f6 !important; border-color: #e0404f !important; color: #e0404f !important; }
  #ck-memo .cm-bar .cm-dot { width: 36px; padding: 0; display: inline-flex; align-items: center; justify-content: center; }
  #ck-memo .cm-bar .cm-dot i { width: 16px; height: 16px; border-radius: 50%; display: block; }
  #ck-memo .cm-bar .cm-hlb { width: auto; padding: 0 10px; gap: 5px; }
  #ck-memo .cm-bar .cm-hlb i { width: 18px; height: 10px; border-radius: 3px; }
  #ck-memo .cm-bar .cm-gap { flex: 1; }
  #ck-memo .cm-wrap { flex: 1; min-height: 0; position: relative; overflow: hidden; border-radius: 14px; border: 1px solid #ff9aa8;
    background-color: #fff; background-image: linear-gradient(#fff5f6 1px, transparent 1px); background-size: 100% 28px; }
  #ck-memo canvas { position: absolute; left: 0; top: 0; width: 100%; touch-action: none; cursor: crosshair; display: block; }
  #ck-memo canvas.cm-hl { pointer-events: none; opacity: .42; mix-blend-mode: multiply; }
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
      const bg = getComputedStyle(b).backgroundColor;
      if (isWhite(bg)) b.classList.add('pp-wbtn');
      else if (!isClear(bg)) b.classList.add('pp-solid');
    }
    // 보기(선지) 버튼 표시
    for (const b of document.querySelectorAll('button:disabled, button')) {
      if (!b.classList.contains('pp-choice') && b.querySelectorAll('p').length >= 2 && b.offsetWidth > 320) b.classList.add('pp-choice');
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
    if (!document.getElementById('pp-skin-berry')) {
      const s = document.createElement('style');
      s.id = 'pp-skin-berry';
      s.textContent = CSS;
      (document.head || h).appendChild(s);
    }
    if (!document.body) return;
    if (!document.getElementById('pp-deco')) {
      const d = document.createElement('div');
      d.id = 'pp-deco';
      d.innerHTML = "<span class=\"pp-mascot\"><svg width=\"28\" height=\"32\" viewBox=\"0 0 56 64\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M28 60C12 50 6 36 8 26c2-9 12-12 20-8 8-4 18-1 20 8 2 10-4 24-20 34z\" fill=\"#ef4f63\"/><path d=\"M28 18l-8-9 6 2 2-7 2 7 6-2z\" fill=\"#5cb85c\"/><g fill=\"#ffe08a\"><circle cx=\"17\" cy=\"30\" r=\"1.4\"/><circle cx=\"39\" cy=\"30\" r=\"1.4\"/><circle cx=\"20\" cy=\"44\" r=\"1.4\"/><circle cx=\"36\" cy=\"44\" r=\"1.4\"/><circle cx=\"28\" cy=\"52\" r=\"1.4\"/></g><circle cx=\"23\" cy=\"35\" r=\"2.4\" fill=\"#4a1f1a\"/><circle cx=\"33\" cy=\"35\" r=\"2.4\" fill=\"#4a1f1a\"/><path d=\"M26 40q2 2.5 4 0\" stroke=\"#4a1f1a\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/></svg></span><div id=\"pp-banner\"></div><span class=\"pp-mascot\" style=\"animation-delay:.5s;transform:scaleX(-1)\"><svg width=\"28\" height=\"32\" viewBox=\"0 0 56 64\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M28 60C12 50 6 36 8 26c2-9 12-12 20-8 8-4 18-1 20 8 2 10-4 24-20 34z\" fill=\"#ef4f63\"/><path d=\"M28 18l-8-9 6 2 2-7 2 7 6-2z\" fill=\"#5cb85c\"/><g fill=\"#ffe08a\"><circle cx=\"17\" cy=\"30\" r=\"1.4\"/><circle cx=\"39\" cy=\"30\" r=\"1.4\"/><circle cx=\"20\" cy=\"44\" r=\"1.4\"/><circle cx=\"36\" cy=\"44\" r=\"1.4\"/><circle cx=\"28\" cy=\"52\" r=\"1.4\"/></g><circle cx=\"23\" cy=\"35\" r=\"2.4\" fill=\"#4a1f1a\"/><circle cx=\"33\" cy=\"35\" r=\"2.4\" fill=\"#4a1f1a\"/><path d=\"M26 40q2 2.5 4 0\" stroke=\"#4a1f1a\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\"/></svg></span>";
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
  let tPaused = false, tLastSave = 0, tCur = '', tSince = 0, tSeen = 0, tSeenS = 0;
  const tSave = () => { try {
    const keys = Object.keys(tState);
    if (keys.length > 3000) keys.sort((a, b) => (tState[a].t || 0) - (tState[b].t || 0)).slice(0, keys.length - 3000).forEach(k => delete tState[k]);
    localStorage.setItem(T_KEY, JSON.stringify(tState));
  } catch (e) {} };
  const tFmt = (sec) => sec < 60 ? sec + '초' : Math.floor(sec / 60) + '분 ' + String(sec % 60).padStart(2, '0') + '초';
  function tProblem() {
    const m = location.pathname.match(/\/exam\/(\d+)\/problem\/(\d+)/);
    return m ? { key: m[1] + ':' + m[2], n: m[2] } : null;
  }
  // 사이트는 보기를 고르는 순간 '정답/오답입니다' 글씨를 숨겨서 미리 넣어 둬요.
  // 그래서 '정답 확인'을 누른 순간(=해설이 열려 '해설 닫기' 버튼이 생긴 상태)을 풀이 끝으로 봐요.
  const btnText = (b) => (b.textContent || '').replace(/\s+/g, ' ').trim();
  function tAnswered() {
    for (const b of document.querySelectorAll('button')) if (btnText(b) === '해설 닫기') return true;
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
    el.textContent = '⏱' + (cmp ? '' : pr.n + '번 ') + (rec && rec.done && !sec ? '–' : (cmp ? tShort(sec) : tFmt(sec)) + (rec && rec.done ? '✓' : tPaused ? '⏸' : ''));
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


  // ---------- 손글씨 메모 (애플펜슬) : 문제마다 따로 저장 ----------
  const M_IDX = 'ck-memo-idx', M_PRE = 'ck-memo:', M_H = 'ck-memo-h';
  const HL = '#ffd400', HL_A = 0.42;
  let mKey = '', mTool = '#222', mDraw = null, mPen = false, mUndo = [], mInk = false, mSaveT = 0, mBigFrom = 0;
  const mKeyNow = () => { const p = tProblem(); return p ? p.key : 'etc'; };
  const mCv = () => document.querySelector('#ck-memo canvas.cm-main');
  const mHl = () => document.querySelector('#ck-memo canvas.cm-hl');
  // 캔버스는 화면 높이만큼 크게 잡아 두고, 메모장 높이를 줄이면 아래가 가려지기만 해요 (줄였다 늘려도 글씨가 안 잘림)
  function mFit() {
    const cv = mCv(), hl = mHl(); if (!cv) return;
    const wrap = cv.parentNode, d = window.devicePixelRatio || 1;
    const cw = wrap.clientWidth, ch = Math.max(screen.height || 0, screen.width || 0, innerHeight);
    if (!cw) return;
    const w = Math.round(cw * d), h = Math.round(ch * d);
    for (const c of [cv, hl]) c.style.height = ch + 'px';
    if (cv.width === w && cv.height === h) return;
    const tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height;
    if (cv.width && cv.height) tmp.getContext('2d').drawImage(cv, 0, 0);
    for (const c of [cv, hl]) { c.width = w; c.height = h; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); }
    const ctx = cv.getContext('2d'); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(tmp, 0, 0); ctx.restore();
  }
  // 메모는 기기 안의 큰 저장소(IndexedDB)에 문제마다 저장해요. 최근 10000문제까지.
  const M_MAX = 10000;
  let mDbP = null;
  function mDb() {
    if (mDbP) return mDbP;
    mDbP = new Promise((res, rej) => {
      try {
        const rq = indexedDB.open('ck-memo', 1);
        rq.onupgradeneeded = () => { const st = rq.result.createObjectStore('memos', { keyPath: 'k' }); st.createIndex('t', 't'); };
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => rej(rq.error);
      } catch (e) { rej(e); }
    }).then(async (db) => {
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
      // 예전(localStorage)에 저장된 메모를 옮기고 지워요
      let idx = []; try { idx = JSON.parse(localStorage.getItem(M_IDX) || '[]') || []; } catch (e) {}
      let t = Date.now() - idx.length;
      for (const k of idx) {
        try {
          const url = localStorage.getItem(M_PRE + k);
          if (url) { const bin = atob(url.slice(url.indexOf(',') + 1)), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); await mPut(db, { k, t: t++, x: 0, y: 0, blob: new Blob([u8], { type: 'image/png' }) }); }
          localStorage.removeItem(M_PRE + k);
        } catch (e) {}
      }
      try { localStorage.removeItem(M_IDX); } catch (e) {}
      return db;
    });
    return mDbP;
  }
  const mReq = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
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
  // 글씨가 있는 부분만 잘라서 저장 (용량 절약)
  function mCrop(cv) {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
    const px = new Uint32Array(ctx.getImageData(0, 0, w, h).data.buffer);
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
    c.getContext('2d').drawImage(cv, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    return { c, x: x0, y: y0 };
  }
  function mSave() {
    const cv = mCv(); if (!cv || !mKey) return;
    const key = mKey; let cr = null;
    if (mInk) { try { cr = mCrop(cv); } catch (e) { return; } }
    mDb().then((db) => {
      if (!cr) return mReq(db.transaction('memos', 'readwrite').objectStore('memos').delete(key));
      return new Promise((res) => cr.c.toBlob(res, 'image/png')).then((blob) => blob && mPut(db, { k: key, t: Date.now(), x: cr.x, y: cr.y, blob })).then(() => mTrim(db));
    }).catch(() => {});
  }
  const mSaveSoon = () => { clearTimeout(mSaveT); mSaveT = setTimeout(mSave, 600); };
  function mClear(c) { const x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.restore(); }
  function mLoad(key) {
    const cv = mCv(); if (!cv) return;
    mFit(); mKey = key; mUndo = []; mInk = false;
    mClear(cv); mClear(mHl());
    mDb().then((db) => mReq(db.transaction('memos').objectStore('memos').get(key))).then((v) => {
      if (!v || !v.blob || mKey !== key) return;
      const url = URL.createObjectURL(v.blob), img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url); if (mKey !== key) return;
        const ctx = cv.getContext('2d'); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, v.x || 0, v.y || 0); ctx.restore(); mInk = true;
      };
      img.src = url;
    }).catch(() => {});
  }
  const mMaxH = () => Math.max(160, innerHeight - 60);
  function mSetH(h, keep) {
    const box = document.getElementById('ck-memo'); if (!box) return;
    h = Math.round(Math.min(mMaxH(), Math.max(160, h)));
    box.style.height = h + 'px';
    if (keep) try { localStorage.setItem(M_H, String(h)); } catch (e) {}
    const big = box.querySelector('[data-a=big]');
    if (big) { const on = h >= mMaxH() - 4; big.textContent = on ? '작게' : '크게'; big.classList.toggle('on', on); }
  }
  function mToggle(open) {
    const box = document.getElementById('ck-memo'), btn = document.getElementById('ck-memo-btn'); if (!box) return;
    const on = open === undefined ? !box.classList.contains('open') : open;
    if (!on && box.classList.contains('open')) { clearTimeout(mSaveT); mSave(); }
    box.classList.toggle('open', on); if (btn) btn.classList.toggle('open', on);
    if (on) { const h = +(localStorage.getItem(M_H) || 0); if (h) mSetH(h); mLoad(mKeyNow()); }
  }
  function mMount() {
    if (document.getElementById('ck-memo') || !document.body) return;
    const box = document.createElement('div'); box.id = 'ck-memo';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '손글씨 메모');
    const cols = [['#222', '검정'], ['#e0404f', '빨강'], ['#1d66e9', '파랑']];
    box.innerHTML = '<div class="cm-grip" title="끌어서 높이 조절" aria-label="메모장 높이 조절"></div><div class="cm-bar">' +
      cols.map(([c, n], i) => '<button type="button" class="cm-dot' + (i ? '' : ' on') + '" data-c="' + c + '" aria-label="' + n + ' 펜"><i style="background:' + c + '"></i></button>').join('') +
      '<button type="button" class="cm-dot cm-hlb" data-c="hl" aria-label="형광펜"><i style="background:' + HL + '"></i>형광펜</button>' +
      '<button type="button" data-a="erase">지우개</button><button type="button" data-a="undo">되돌리기</button><button type="button" data-a="clear">다 지우기</button>' +
      '<span class="cm-gap"></span><button type="button" data-a="big">크게</button><button type="button" data-a="close">닫기</button></div>' +
      '<div class="cm-wrap"><canvas class="cm-main"></canvas><canvas class="cm-hl"></canvas></div>';
    document.body.appendChild(box);
    const cv = box.querySelector('.cm-main'), ctx = cv.getContext('2d'), hl = box.querySelector('.cm-hl'), hctx = hl.getContext('2d');
    const snap = () => { mUndo.push(ctx.getImageData(0, 0, cv.width, cv.height)); if (mUndo.length > 10) mUndo.shift(); };
    box.querySelector('.cm-bar').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.c || b.dataset.a === 'erase') {
        mTool = b.dataset.c || 'erase';
        box.querySelectorAll('.cm-dot, [data-a=erase]').forEach(x => x.classList.toggle('on', x === b));
      }
      if (b.dataset.a === 'undo' && mUndo.length) { ctx.putImageData(mUndo.pop(), 0, 0); mInk = true; mSaveSoon(); }
      if (b.dataset.a === 'clear') { snap(); mClear(cv); mInk = false; mSaveSoon(); }
      if (b.dataset.a === 'big') {
        const cur = box.getBoundingClientRect().height;
        if (cur >= mMaxH() - 4) mSetH(mBigFrom || Math.min(innerHeight * 0.46, 520), true);
        else { mBigFrom = cur; mSetH(mMaxH(), true); }
      }
      if (b.dataset.a === 'close') mToggle(false);
    });
    // 위쪽 손잡이를 끌어서 높이 조절
    const grip = box.querySelector('.cm-grip'); let gr = null;
    grip.addEventListener('pointerdown', (e) => { e.preventDefault(); try { grip.setPointerCapture(e.pointerId); } catch (er) {} gr = { id: e.pointerId, y: e.clientY, h: box.getBoundingClientRect().height }; });
    grip.addEventListener('pointermove', (e) => { if (gr && e.pointerId === gr.id) { e.preventDefault(); mSetH(gr.h - (e.clientY - gr.y)); } });
    const gEnd = (e) => { if (gr && e.pointerId === gr.id) { gr = null; mSetH(box.getBoundingClientRect().height, true); } };
    grip.addEventListener('pointerup', gEnd); grip.addEventListener('pointercancel', gEnd);
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pressure || 0.5 }; };
    const seg = (a, b, type) => {
      ctx.save();
      if (mTool === 'erase') { ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 22; }
      else { ctx.strokeStyle = mTool; ctx.lineWidth = type === 'pen' ? 0.8 + b.p * 3.2 : 2.6; }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore();
    };
    // 형광펜: 한 획을 통째로 다시 그려서 겹치는 곳이 진해지지 않게, 끝나면 글씨 밑에 깔리듯 섞어요
    const hlDraw = (pts) => {
      mClear(hl); hctx.save(); hctx.strokeStyle = HL; hctx.lineWidth = 18; hctx.lineCap = 'round'; hctx.lineJoin = 'round';
      hctx.beginPath(); hctx.moveTo(pts[0].x, pts[0].y); for (const q of pts) hctx.lineTo(q.x, q.y);
      if (pts.length === 1) hctx.lineTo(pts[0].x + 0.01, pts[0].y);
      hctx.stroke(); hctx.restore();
    };
    const hlCommit = () => {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = HL_A; ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(hl, 0, 0); ctx.restore(); mClear(hl);
    };
    cv.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'pen') mPen = true;
      else if (e.pointerType === 'touch' && mPen) return; // 펜슬을 한 번 쓰면 손가락·손바닥은 무시
      e.preventDefault(); mFit(); snap();
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      const p = pt(e); mDraw = { id: e.pointerId, last: p, type: e.pointerType, pts: [p] };
      if (mTool === 'hl') hlDraw(mDraw.pts);
      else seg(p, { x: p.x + 0.01, y: p.y, p: p.p }, e.pointerType);
      if (mTool !== 'erase') mInk = true;
    });
    cv.addEventListener('pointermove', (e) => {
      if (!mDraw || e.pointerId !== mDraw.id) return;
      e.preventDefault();
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of (list.length ? list : [e])) { const p = pt(ev); if (mTool === 'hl') mDraw.pts.push(p); else seg(mDraw.last, p, mDraw.type); mDraw.last = p; }
      if (mTool === 'hl') hlDraw(mDraw.pts);
    });
    const end = (e) => { if (mDraw && e.pointerId === mDraw.id) { if (mTool === 'hl') hlCommit(); mDraw = null; mSaveSoon(); } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    box.addEventListener('touchmove', (e) => { if (e.target === cv || e.target === grip) e.preventDefault(); }, { passive: false });
    addEventListener('resize', () => { if (box.classList.contains('open')) { mFit(); const h = box.getBoundingClientRect().height; if (h > mMaxH()) mSetH(mMaxH()); } });
  }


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
      if (el.closest('#pp-deco, #ck-tools, #ck-calc, #ck-memo, #pp-edit')) continue;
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
        if (typeof n === 'number') { tdN = n; tdText(); el.classList.add('on'); }
        else el.classList.remove('on'); // 로그인 안 됨·사이트 변경 등: 조용히 숨김
      })
      .catch(() => {})
      .then(() => { tdBusy = false; });
  }
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('button');
    if (b && btnText(b) === '정답 확인') { setTimeout(tdFetch, 1500); setTimeout(tdFetch, 5000); }
  }, true);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tdFetch(); });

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
      b.id = 'ck-memo-btn'; b.className = 'ck-ibtn'; b.innerHTML = '<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5H6a2.5 2.5 0 0 0-2.5 2.5v12A2.5 2.5 0 0 0 6 20.5h12a2.5 2.5 0 0 0 2.5-2.5v-6"/><path d="M18.3 3.2a2 2 0 0 1 2.8 2.8L13 14.1l-3.6.9.9-3.6z"/></svg>'; b.title = '손글씨 메모'; b.setAttribute('role', 'button'); b.setAttribute('aria-label', '손글씨 메모');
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
      if (pr.key !== tCur) { tCur = pr.key; tSince = Date.now(); tSeen = 0; }
      // 문제를 옮긴 직후엔 이전 문제 화면이 잠깐 남아 있을 수 있어서, 2초 지난 뒤 두 번 연속 보일 때만 '풀이 끝'으로 봐요
      if (tAnswered()) { if (!tSeen) tSeenS = rec.s; tSeen++; } else tSeen = 0;
      if (!rec.done && tSeen >= 2 && Date.now() - tSince > 2000) { rec.done = true; rec.s = tSeenS; tSave(); }
      if (!rec.done && !tPaused && document.visibilityState === 'visible') {
        rec.s += 1; rec.t = Date.now();
        if (Date.now() - tLastSave > 5000) { tLastSave = Date.now(); tSave(); }
      }
    }
    const mb = document.getElementById('ck-memo');
    if (mb && mb.classList.contains('open') && mKeyNow() !== mKey && !mDraw) { clearTimeout(mSaveT); mSave(); mLoad(mKeyNow()); }
    tRender(el, pr);
    ckPlace();
  }, 1000);
  addEventListener('pagehide', () => { tSave(); const mb = document.getElementById('ck-memo'); if (mb && mb.classList.contains('open')) mSave(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') tSave(); });

  let queued = false;
  function schedule() {
    apply();
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; if (document.body) tidy(); }, 150);
  }

  schedule();
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
})();
