(function () {
  const THEMES = [
    { id: 'light', name: 'Light', bg: '#eef2f5', fg: '#14213d' },
    { id: 'dark', name: 'Dark', bg: '#0e1420', fg: '#e8edf6' },
    { id: 'pal:sunset', name: 'Sunset', bg: '#fff1e6', fg: '#c2410c' },
    { id: 'pal:forest', name: 'Forest', bg: '#e8f3ec', fg: '#166534' },
    { id: 'pal:blossom', name: 'Blossom', bg: '#fdf0f5', fg: '#be185d' },
    { id: 'pal:midnight', name: 'Midnight', bg: '#0b1020', fg: '#8b9cff' },
    { id: 'pal:iron', name: 'Iron Mark', bg: '#0a0607', fg: '#f5b83d' },
    { id: 'pal:thunder', name: 'Thunder', bg: '#060d1f', fg: '#ffd24a' },
    { id: 'pal:gamma', name: 'Gamma', bg: '#07150c', fg: '#7bea4a' },
    { id: 'pal:guardian', name: 'Guardian', bg: '#0a1330', fg: '#e23b3b' },
    { id: 'pal:titan', name: 'Titan', bg: '#120a24', fg: '#c084fc' },
    { id: 'pal:stealth', name: 'Stealth', bg: '#070707', fg: '#e11d2e' }
  ];

  function applyTheme(val) {
    const root = document.documentElement;
    root.removeAttribute('data-theme');
    root.removeAttribute('data-pal');
    if (val === 'light' || val === 'dark') root.setAttribute('data-theme', val);
    else if (val && val.startsWith('pal:')) root.setAttribute('data-pal', val.slice(4));
    try { localStorage.setItem('ss-theme-v1', val || ''); } catch (e) {}
    document.querySelectorAll('#themes .sw').forEach(b => b.classList.toggle('on', b.getAttribute('data-th') === val));
  }

  function renderThemesIfEmpty() {
    const box = document.getElementById('themes');
    if (!box || box.querySelectorAll('.sw').length > 0) return;
    const wrap = document.createElement('div');
    wrap.className = 'swatches';
    THEMES.forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sw';
      b.title = t.name;
      b.setAttribute('aria-label', t.name + ' theme');
      b.setAttribute('data-th', t.id);
      b.style.background = `linear-gradient(135deg, ${t.bg} 50%, ${t.fg} 50%)`;
      b.onclick = () => applyTheme(t.id);
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
    const saved = localStorage.getItem('ss-theme-v1');
    if (saved) applyTheme(saved);
  }

  try {
    const saved = localStorage.getItem('ss-theme-v1');
    if (saved) applyTheme(saved);
  } catch (e) {}

  const TOOLS = [
    { n: 'Merge PDFs', d: 'Join several PDFs into one', k: 'combine join', s: 'PDF tools', id: 'psel', v: 'mg' },
    { n: 'Edit PDF', d: 'Add text, draw, highlight', k: 'annotate sign fill mark', s: 'Edit PDF' },
    { n: 'Images to PDF', d: 'Turn photos of notes into a PDF', k: 'jpg png photo scan camera', s: 'PDF tools', id: 'psel', v: 'im' },
    { n: 'Extract or delete pages', d: 'Keep or remove pages by number', k: 'split remove cut', s: 'PDF tools', id: 'psel', v: 'pg' },
    { n: 'Compress PDF', d: 'Make a PDF file smaller', k: 'reduce size shrink email upload', s: 'More tools', id: 'msel', v: 'pc' },
    { n: 'SGPA and CGPA', d: 'Work out your grades', k: 'gpa result marks credits percentage', s: 'Student tools', id: 'tsel', v: 'sg' },
    { n: 'Attendance', d: 'How many classes you can miss', k: '75 percent bunk shortage', s: 'Student tools', id: 'tsel', v: 'at' },
    { n: 'Compress, resize and convert image', d: 'Make photos smaller, change format', k: 'resize jpg png webp reduce size', s: 'More tools', id: 'msel', v: 'im' },
    { n: 'PDF to images', d: 'Save PDF pages as PNG', k: 'jpg picture convert', s: 'More tools', id: 'msel', v: 'p2i' },
    { n: 'Word counter', d: 'Words, characters, reading time', k: 'text count essay length', s: 'More tools', id: 'msel', v: 'wc' },
    { n: 'Unit converter', d: 'Length, mass, temperature, data', k: 'convert km miles kg celsius', s: 'More tools', id: 'msel', v: 'un' },
    { n: 'QR code', d: 'Make a QR for a link or text', k: 'link url scan share portfolio', s: 'More tools', id: 'msel', v: 'qr' },
    { n: 'Deadlines and exams', d: 'Countdown to what is due', k: 'assignment due submission date', s: 'Deadlines & exams' },
    { n: 'Focus timer', d: 'Study in timed sessions', k: 'pomodoro study session', s: 'Focus timer' },
    { n: 'Rotate pages', d: 'Fix sideways scans', k: 'turn flip scan', s: 'PDF tools', id: 'psel', v: 'rt' },
    { n: 'Text to PDF', d: 'Type notes and save as a PDF', k: 'write document', s: 'PDF tools', id: 'psel', v: 'tx' },
    { n: 'PDF to text', d: 'Copy the text out of a PDF', k: 'extract words ocr', s: 'More tools', id: 'msel', v: 'p2t' },
    { n: 'Page numbers and watermark', d: 'Stamp pages of a PDF', k: 'number stamp mark', s: 'More tools', id: 'msel', v: 'pn' },
    { n: 'Marks target', d: 'Marks needed to reach a goal', k: 'internal exam score', s: 'Student tools', id: 'tsel', v: 'mk' },
    { n: 'Scratchpad', d: 'Quick notes and formulas', k: 'notes memo', s: 'Student tools', id: 'tsel', v: 'pd' },
    { n: 'Text cleaner', d: 'Change case, sort, remove duplicates', k: 'uppercase lowercase lines sort', s: 'More tools', id: 'msel', v: 'tc' },
    { n: 'JSON formatter', d: 'Format and check JSON', k: 'validate minify code', s: 'More tools', id: 'msel', v: 'js' },
    { n: 'Base64', d: 'Encode and decode text', k: 'encode decode', s: 'More tools', id: 'msel', v: 'b6' },
    { n: 'Hash generator', d: 'SHA-256, SHA-1 and SHA-512', k: 'checksum sha md5 security', s: 'More tools', id: 'msel', v: 'hs' },
    { n: 'Password generator', d: 'Strong random passwords', k: 'secure random security', s: 'More tools', id: 'msel', v: 'pw' }
  ];

  let all = false;
  let P = [];
  try { P = JSON.parse(localStorage.getItem('ss-pins') || '[]'); } catch (e) {}
  const savePins = () => { try { localStorage.setItem('ss-pins', JSON.stringify(P)); } catch (e) {} };

  function jumpTo(el, center) {
    if (!el) return;
    const y = window.pageYOffset + el.getBoundingClientRect().top - (center ? 110 : 16);
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }

  function openTool(t) {
    const allDetails = [...document.querySelectorAll('details.tools')];
    let d = allDetails.find(x => {
      const m = x.querySelector('summary');
      return m && m.textContent.trim().toLowerCase() === t.s.toLowerCase();
    });
    if (!d) d = allDetails.find(x => (x.textContent || '').toLowerCase().includes(t.s.toLowerCase()));
    if (!d) return;
    d.open = true;
    if (t.id) {
      const s = document.getElementById(t.id);
      if (s) {
        s.value = t.v;
        s.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    jumpTo(d, false);
  }

  function drawTools() {
    const list = document.getElementById('tl');
    const q = document.getElementById('tq');
    if (!list) return;
    const w = q ? q.value.trim().toLowerCase() : '';
    list.textContent = '';
    let r = TOOLS.filter(t => !w || (t.n + ' ' + t.d + ' ' + t.k).toLowerCase().includes(w));
    const tot = r.length;
    if (!w) {
      r = r.slice().sort((a, b) => P.includes(b.n) - P.includes(a.n));
      if (!all) r = r.slice(0, 8);
    }
    if (!r.length) {
      const m = document.createElement('div');
      m.className = 'meta';
      m.textContent = 'No tool matches that. Try merge, rotate, cgpa or attendance.';
      list.appendChild(m);
      return;
    }
    r.forEach(t => {
      const on = P.includes(t.n);
      const row = document.createElement('div');
      row.className = 'tool' + (on ? ' pinned' : '');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tgo';
      const n = document.createElement('b');
      n.textContent = t.n;
      const d = document.createElement('span');
      d.textContent = t.d;
      b.append(n, d);
      b.onclick = () => openTool(t);

      const p = document.createElement('button');
      p.type = 'button';
      p.className = 'tpin';
      p.textContent = on ? '★' : '☆';
      p.setAttribute('aria-pressed', on);
      p.setAttribute('aria-label', (on ? 'Unpin ' : 'Pin ') + t.n);
      p.onclick = () => {
        P = on ? P.filter(x => x !== t.n) : P.concat(t.n);
        savePins();
        drawTools();
      };
      row.append(b, p);
      list.appendChild(row);
    });
    if (!w) {
      const m = document.createElement('button');
      m.type = 'button';
      m.className = 'btn sm';
      m.style.gridColumn = '1/-1';
      m.textContent = all ? 'Show fewer tools' : 'Show all ' + tot + ' tools';
      m.onclick = () => { all = !all; drawTools(); };
      list.appendChild(m);
    }
  }

  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('#ssBottomNav .ss-nav-item');
    if (navBtn) {
      e.preventDefault();
      const k = navBtn.getAttribute('data-nav');
      document.querySelectorAll('#ssBottomNav .ss-nav-item').forEach(b => b.classList.toggle('on', b === navBtn));
      const host = document.getElementById('appstart') || document.querySelector('.app');
      if (k === 'home') window.scrollTo({ top: 0, behavior: 'smooth' });
      else if (k === 'shelf') jumpTo(document.getElementById('main') || host, false);
      else if (k === 'tools') jumpTo(document.getElementById('ssToolsSection') || document.getElementById('detPdf'), false);
      else if (k === 'timetable') jumpTo(document.getElementById('schedCard') || document.getElementById('sched'), false);
      else if (k === 'settings') jumpTo(document.getElementById('themes') || host, true);
      return;
    }

    if (e.target.closest('#ssCoffeeBtn')) {
      const toast = document.getElementById('toast');
      if (toast) {
        toast.textContent = 'Thanks for supporting Study Shelf! 100% free & offline.';
        toast.style.display = 'block';
        clearTimeout(toast._t);
        toast._t = setTimeout(() => { toast.style.display = 'none'; }, 3000);
      }
      return;
    }

    if (e.target.closest('#ssBtnAllTools')) {
      all = true;
      drawTools();
      jumpTo(document.getElementById('ssToolsSection'), false);
      setTimeout(() => document.getElementById('tq')?.focus(), 250);
      return;
    }

    if (e.target.closest('#ssOpenShelfBtn')) {
      jumpTo(document.getElementById('main') || document.getElementById('appstart'), false);
      return;
    }

    if (e.target.closest('#ssBtnTimetable') || e.target.closest('#ssSchedBanner')) {
      jumpTo(document.getElementById('schedCard') || document.getElementById('sched'), false);
      return;
    }

    const chip = e.target.closest('#ssQuickChips .ss-tool-chip');
    if (chip) {
      const found = TOOLS.find(t => t.n === chip.getAttribute('data-tool'));
      if (found) openTool(found);
    }
  });

  function init() {
    renderThemesIfEmpty();

    const nav = document.getElementById('ssBottomNav');
    if (nav) {
      nav.style.zIndex = '9999';
      nav.style.pointerEvents = 'auto';
    }

    const clk = document.getElementById('clock');
    if (clk && clk.textContent.trim() === '--:--') {
      const tick = () => {
        const d = new Date();
        clk.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      };
      tick();
      setInterval(tick, 15000);
    }

    let pendingHeroFiles = [];

    function sendFilesToShelf(fileList) {
      const targetInput = document.getElementById('fin') || document.querySelector('.drop input[type="file"]');
      if (!targetInput) return false;
      try {
        const dt = new DataTransfer();
        for (const file of fileList) dt.items.add(file);
        targetInput.files = dt.files;
        targetInput.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      } catch (e) {
        return false;
      }
    }

    function flushPendingHeroFiles() {
      if (!pendingHeroFiles.length) return;
      if (sendFilesToShelf(pendingHeroFiles)) pendingHeroFiles = [];
    }

    function forwardFiles(fileList) {
      if (!fileList || !fileList.length) return;
      const files = Array.from(fileList);
      if (!sendFilesToShelf(files)) {
        pendingHeroFiles = pendingHeroFiles.concat(files);
        const toast = document.getElementById('toast');
        if (toast) {
          toast.textContent = 'Files selected. Add a subject to import them.';
          toast.style.display = 'block';
          clearTimeout(toast._t);
          toast._t = setTimeout(() => { toast.style.display = 'none'; }, 3500);
        }
        const subjectInput = document.getElementById('sub');
        if (subjectInput) jumpTo(subjectInput, true);
        return;
      }
      jumpTo(document.getElementById('main') || document.getElementById('appstart'), false);
    }

    const heroDrop = document.getElementById('ssHeroDrop');
    const heroInput = document.getElementById('ssHeroFileInput');
    if (heroInput) heroInput.addEventListener('change', () => {
      forwardFiles(heroInput.files);
      heroInput.value = '';
    });
    if (heroDrop) {
      ['dragenter', 'dragover'].forEach(ev => heroDrop.addEventListener(ev, e => { e.preventDefault(); heroDrop.classList.add('over'); }));
      ['dragleave', 'drop'].forEach(ev => heroDrop.addEventListener(ev, e => {
        e.preventDefault();
        heroDrop.classList.remove('over');
        if (ev === 'drop' && e.dataTransfer && e.dataTransfer.files.length) forwardFiles(e.dataTransfer.files);
      }));
    }

    function syncSubjectPills() {
      const pillRow = document.getElementById('ssSubjectPills');
      if (!pillRow) return;
      const sideSubjs = [...document.querySelectorAll('.side .subj, #subs .subj')];
      pillRow.textContent = '';
      if (!sideSubjs.length) {
        const addChip = document.createElement('button');
        addChip.type = 'button';
        addChip.className = 'ss-subj-chip';
        addChip.textContent = '+ Add subject (or tap Create class subjects)';
        addChip.onclick = () => {
          const subIn = document.getElementById('sub');
          if (subIn) { jumpTo(subIn, true); subIn.focus(); }
        };
        pillRow.appendChild(addChip);
        return;
      }
      sideSubjs.forEach(btn => {
        const nameEl = btn.querySelector('.n');
        const countEl = btn.querySelector('.c');
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'ss-subj-chip' + (btn.classList.contains('on') ? ' on' : '');
        if (btn.style.borderLeftColor) pill.style.borderLeftColor = btn.style.borderLeftColor;
        const nm = nameEl ? nameEl.textContent.trim() : btn.textContent.trim();
        const ct = countEl ? countEl.textContent.trim() : '';
        pill.innerHTML = `${nm}${ct ? ` <small>(${ct})</small>` : ''}`;
        pill.onclick = () => {
          btn.click();
          syncSubjectPills();
          jumpTo(document.getElementById('main') || document.getElementById('appstart'), false);
        };
        pillRow.appendChild(pill);
      });
      flushPendingHeroFiles();
    }

    function syncScheduleBanner() {
      const schedText = document.getElementById('ssSchedText');
      if (!schedText) return;
      const nowEl = document.getElementById('now');
      if (nowEl && nowEl.textContent.trim()) {
        schedText.textContent = nowEl.textContent.trim().replace(/\s+/g, ' ');
        return;
      }
      const cur = document.querySelector('.cls.cur');
      const nx = document.querySelector('.cls.nx');
      if (cur || nx) {
        const parts = [];
        if (cur) parts.push('Current: ' + cur.textContent.trim().replace(/\s+/g, ' '));
        if (nx) parts.push('Next: ' + nx.textContent.trim().replace(/\s+/g, ' '));
        schedText.textContent = parts.join(' • ');
      }
    }

    // Observe only the legacy data containers. Watching document.body here
    // caused syncSubjectPills() to rebuild #ssSubjectPills, which itself
    // triggered this observer repeatedly and could freeze the page.
    const obs = new MutationObserver(() => {
      syncSubjectPills();
      syncScheduleBanner();
    });
    ['subs', 'sched', 'now'].forEach(id => {
      const target = document.getElementById(id);
      if (target) obs.observe(target, { childList: true, subtree: true, characterData: true });
    });
    setTimeout(() => { renderThemesIfEmpty(); syncSubjectPills(); syncScheduleBanner(); }, 200);
    setTimeout(() => { renderThemesIfEmpty(); syncSubjectPills(); syncScheduleBanner(); }, 800);

    const q = document.getElementById('tq');
    if (q) q.addEventListener('input', drawTools);
    drawTools();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
