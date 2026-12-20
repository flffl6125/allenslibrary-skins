// ==UserScript==
// @name         알렌의서재 만년필 다이어리 스킨 🖋
// @namespace    allenslibrary-ink
// @version      3.4.2
// @description  알렌의서재를 만년필 다이어리 스킨으로 (보기만 바뀌고, 풀이 기록은 그대로 사이트에 저장됨)
// @match        https://www.allenslibrary.com/*
// @match        https://allenslibrary.com/*
// @run-at       document-start
// @grant        none
// @updateURL    https://raw.githubusercontent.com/flffl6125/allenslibrary-skins/main/fonts/ink-pretendard.user.js
// @downloadURL  https://raw.githubusercontent.com/flffl6125/allenslibrary-skins/main/fonts/ink-pretendard.user.js
// ==/UserScript==

(function () {
  const skin = 'ink';
  // ▼ 응원 문구 설정 (사이트에서 문구를 누르면 바꿀 수 있어요)
  const BANNER_TEXT = "🖋 오늘도 한 줄씩";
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
  @import url('https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap');

  @font-face { font-family: 'RIDIBatang'; src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_twelve@1.0/RIDIBatang.woff') format('woff'); font-weight: normal; font-style: normal; font-display: swap; }


  /* ---------- 응원 문구 ---------- */
  #pp-deco { position: fixed; top: 8px; left: 50%; transform: translateX(-50%); z-index: 9999; pointer-events: none;
    display: flex; align-items: center; gap: 6px; white-space: nowrap; }
  #pp-banner { padding: 3px 14px; border-radius: 4px; font-size: 13px; letter-spacing: -0.01em; }
  html.skin-ink #pp-banner { background: #fbf8f1 !important; border: 1px solid #b9ab90 !important; color: #24406b !important; box-shadow: 0 1px 0 #d9cfbb; }

  /* ---------- 테마 ---------- */
  html.skin-ink, html.skin-ink body, html.skin-ink #__next, html.skin-ink main { background: linear-gradient(180deg,#f6f1e6 0%,#efe8d8 50%,#f6f1e6 100%) fixed !important; }
  html.skin-ink body * { font-family: 'RIDIBatang', 'Gowun Batang', 'Nanum Myeongjo', 'AppleMyungjo', serif !important; }
  /* 글씨 획을 살짝 두껍게 */
  html.skin-ink body * { -webkit-text-stroke: 0.5px currentColor; }
  html.skin-ink body strong, html.skin-ink body b { -webkit-text-stroke: 0.8px currentColor; }
  html.skin-ink .pp-clear { background-color: transparent !important; }
  html.skin-ink body main > div, html.skin-ink body main > div.pp-clear { background: rgba(255,255,255,0.75) !important; border-radius: 22px !important; }
  html.skin-ink table, html.skin-ink td, html.skin-ink th { border-color: #d9cfbb !important; }
  html.skin-ink td { background: #fbf8f1 !important; }
  html.skin-ink p, html.skin-ink span, html.skin-ink strong, html.skin-ink td { color: #2b2622 !important; }
  html.skin-ink strong { color: #24406b !important; background: linear-gradient(transparent 60%, #e9dcbf 60%) !important; }
  html.skin-ink p, html.skin-ink td { line-height: 1.6 !important; }
  html.skin-ink body .pp-choice.pp-choice, html.skin-ink body .pp-choice.pp-choice * { border: none !important; box-shadow: none !important; outline: none !important; }
  html.skin-ink button, html.skin-ink button *, html.skin-ink a, html.skin-ink a * { color: #2b2622 !important; }
  html.skin-ink button:hover { background-color: #efe8d8 !important; }
  html.skin-ink button:disabled { opacity: 1 !important; }
  html.skin-ink body .pp-solid.pp-solid { background: #efe8d8 !important; border: 1.5px solid #b9ab90 !important; }
  html.skin-ink body .pp-sticky.pp-sticky.pp-sticky { background: #f6f1e6 !important; box-shadow: 0 2px 8px rgba(43,38,34,.08) !important; }
  html.skin-ink body .pp-pop.pp-pop { background: #2b2622 !important; border: 2px solid #fff !important; border-radius: 16px !important; box-shadow: 0 6px 18px rgba(43,38,34,.35) !important; }
  html.skin-ink body .pp-pop.pp-pop, html.skin-ink body .pp-pop.pp-pop * { color: #fff !important; }
  html.skin-ink body .pp-pop.pp-pop svg path { fill: #fff !important; }
  html.skin-ink ::selection { background: #b9ab90; color: #fff; }

  /* 팝업 안 형광펜 색깔 동그라미는 원래 색 유지 */
  html body .pp-pop.pp-pop button { background-color: transparent !important; border: none !important; border-radius: 50% !important; box-shadow: none !important; }
  html body .pp-pop.pp-pop .pp-swatch { border: 2px solid #fff !important; border-radius: 50% !important; }
  /* ---------- 만년필 다이어리 마무리 ---------- */
  html.skin-ink body main > div, html.skin-ink body main > div.pp-clear { background: #fbf8f1 !important; border-radius: 3px !important; box-shadow: 0 1px 0 #d9cfbb, 0 0 0 1px #e6dcc8 !important; }
  html.skin-ink p, html.skin-ink td { line-height: 1.8 !important; letter-spacing: -0.01em; }
  html.skin-ink strong { color: #24406b !important; font-weight: 700 !important; background: none !important; border-bottom: 1.5px solid #24406b; }
  html.skin-ink a, html.skin-ink a * { color: #24406b !important; }
  html.skin-ink button { border-radius: 4px !important; }
  html.skin-ink body .pp-solid.pp-solid { background: #2b2622 !important; border: 1px solid #2b2622 !important; }
  html.skin-ink body .pp-solid.pp-solid, html.skin-ink body .pp-solid.pp-solid * { color: #f6f1e6 !important; }
  html.skin-ink body .pp-sticky.pp-sticky.pp-sticky { background: #f6f1e6 !important; box-shadow: none !important; border-bottom: 1px solid #d9cfbb !important; }
  html.skin-ink body .pp-pop.pp-pop { border-radius: 6px !important; border: 1px solid #b08a3e !important; }
  html.skin-ink body .pp-pop.pp-pop svg path { fill: #f6f1e6 !important; }
  html.skin-ink ::selection { background: #e9dcbf; color: #2b2622; }
  /* ---------- 응원 문구 편집 ---------- */
  #pp-banner { pointer-events: auto; cursor: pointer; }
  #pp-edit { display: none; position: fixed; top: 52px; left: 50%; transform: translateX(-50%); z-index: 10000; width: min(340px, calc(100vw - 24px));
    background: #fff !important; border: 2px solid #b9ab90 !important; border-radius: 18px !important; padding: 16px !important; box-shadow: 0 10px 30px rgba(0,0,0,.15) !important; text-align: left; }
  #pp-edit, #pp-edit * { font-family: 'RIDIBatang', 'Gowun Batang', serif !important; color: #444 !important; line-height: 1.4 !important; }
  #pp-edit .pp-e-title { margin: 0 0 10px; font-size: 17px; color: #24406b !important; }
  #pp-edit #pp-e-text { width: 100%; box-sizing: border-box; font-size: 16px; padding: 10px 12px; border: 2px solid #b9ab90 !important; border-radius: 12px !important; background: #fff !important; }
  #pp-edit .pp-e-row { display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 15px; min-height: 36px; }
  #pp-edit input[type=checkbox] { width: 20px; height: 20px; accent-color: #24406b; }
  #pp-edit input[type=date] { font-size: 15px; padding: 6px 8px; border: 2px solid #b9ab90 !important; border-radius: 10px !important; background: #fff !important; }
  #pp-edit .pp-e-prev { margin: 12px 0 0; font-size: 13px; color: #888 !important; }
  #pp-edit .pp-e-btns { display: flex; gap: 8px; margin-top: 12px; }
  #pp-edit button { flex: 1; min-height: 40px; border-radius: 999px !important; border: 2px solid #b9ab90 !important; background: #fff !important; font-size: 15px; cursor: pointer; }
  #pp-edit #pp-e-save { background: #24406b !important; border-color: #24406b !important; color: #fff !important; }
  
  `;

  function rgb(s) { return (s.match(/[\d.]+/g) || []).map(Number); }
  function isClear(s) { const m = rgb(s); return m.length === 4 && m[3] === 0; }
  function isWhite(s) { const m = rgb(s); return m[0] > 245 && m[1] > 245 && m[2] > 245 && !isClear(s); }

  function tidy() {
    // 큰 하얀 박스 → 투명, 위에 고정된 메뉴 표시
    for (const el of document.querySelectorAll('div, section, header, main, aside')) {
      if (el.closest('#pp-deco') || el.closest('.pp-pop') || el.closest('#pp-edit')) continue;
      const cs = getComputedStyle(el);
      if (!el.classList.contains('pp-clear') && !el.classList.contains('pp-wbox') && isWhite(cs.backgroundColor)) el.classList.add(el.offsetWidth > 320 ? 'pp-clear' : 'pp-wbox');
      if (cs.position === 'sticky' || (cs.position === 'fixed' && el.getBoundingClientRect().top < 5 && el.offsetHeight > 20)) el.classList.add('pp-sticky');
    }
    // 색이 칠해진 글씨 버튼(제출하기, 저장, 게시글 작성하기 등)
    for (const b of document.querySelectorAll('button, a')) {
      if (b.classList.contains('pp-solid') || b.classList.contains('pp-wbtn') || !b.textContent.trim() || b.closest('.pp-pop') || b.closest('#pp-edit')) continue;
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
    if (!document.getElementById('pp-skin-ink')) {
      const s = document.createElement('style');
      s.id = 'pp-skin-ink';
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

  let queued = false;
  function schedule() {
    apply();
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; if (document.body) tidy(); }, 150);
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
