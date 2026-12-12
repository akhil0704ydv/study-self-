(function () {
  const TOOLS = [
    { n: 'Merge PDFs', d: 'Join several PDFs into one', k: 'combine join', s: 'PDF tools', id: 'psel', v: 'mg' },
    { n: 'Edit PDF', d: 'Add text, draw, highlight', k: 'annotate sign fill mark', s: 'Edit PDF' },
    { n: 'Images to PDF', d: 'Turn photos of notes into a PDF', k: 'jpg png photo scan camera', s: 'PDF tools', id: 'psel', v: 'im' },
    { n: 'Extract or delete pages', d: 'Keep or remove pages by number', k: 'split remove cut', s: 'PDF tools', id: 'psel', v: 'pg' },
    { n: 'Compress PDF', d: 'Make a PDF file smaller', k: 'reduce size shrink email upload', s: 'More tools', id: 'msel', v: 'pc' },
    { n: 'SGPA and CGPA', d: 'Work out your grades', k: 'gpa result marks credits percentage', s: 'Student tools', id: 'tsel', v: 'sg' },
    { n: 'Attendance', d: 'How many classes you can miss', k: '75 percent bunk shortage', s: 'Student tools', id: 'tsel', v: 'at' },
    { n: 'Compress or convert image', d: 'Make photos smaller, change format', k: 'resize jpg png webp reduce size', s: 'More tools', id: 'msel', v: 'im' },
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

  function jumpTo(el, blockMode) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = window.pageYOffset + rect.top - (blockMode === 'center' ? 120 : 16);
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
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
    jumpTo(d, 'start');
  }

  function goToTimetable() {
    const card = document.getElementById('schedCard') || document.getElementById('sched');
    jumpTo(card, 'start');
  }

  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('#ssBottomNav .ss-nav-item');
    if (navBtn) {
      e.preventDefault();
      const k = navBtn.getAttribute('data-nav');
      document.querySelectorAll('#ssBottomNav .ss-nav-item').forEach(b => b.classList.toggle('on', b === navBtn));
      const host = document.getElementById('appstart') || document.querySelector('.app');
      if (k === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (k === 'shelf') {
        jumpTo(document.getElementById('main') || host, 'start');
      } else if (k === 'tools') {
        jumpTo(document.getElementById('ssToolsSection') || document.getElementById('detPdf'), 'start');
      } else if (k === 'timetable') {
        goToTimetable();
      } else if (k === 'settings') {
        jumpTo(document.getElementById('themes') || host, 'center');
      }
      return;
    }

    if (e.target.closest('#ssCoffeeBtn')) {
      const toast = document.getElementById('toast') || document.querySelector('.toast');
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
      draw();
      jumpTo(document.getElementById('ssToolsSection'), 'start');
      setTimeout(() => document.getElementById('tq')?.focus(), 300);
      return;
    }

    if (e.target.closest('#ssOpenShelfBtn')) {
      jumpTo(document.getElementById('main') || document.getElementById('appstart'), 'start');
      return;
    }

    if (e.target.closest('#ssBtnTimetable') || e.target.closest('#ssSchedBanner')) {
      goToTimetable();
      return;
    }

    const chip = e.target.closest('#ssQuickChips .ss-tool-chip');
    if (chip) {
      const found = TOOLS.find(t => t.n === chip.getAttribute('data-tool'));
      if (found) openTool(found);
      return;
    }
  });

  function draw() {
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
      p.textContent = on ? '\u2605' : '\u2606';
      p.setAttribute('aria-pressed', on);
      p.setAttribute('aria-label', (on ? 'Unpin ' : 'Pin ') + t.n);
      p.onclick = () => {
        P = on ? P.filter(x => x !== t.n) : P.concat(t.n);
        savePins();
        draw();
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
      m.onclick = () => { all = !all; draw(); };
      list.appendChild(m);
    }
  }

  function init() {
    const nav = document.getElementById('ssBottomNav');
    if (nav) {
      nav.style.zIndex = '9999';
      nav.style.pointerEvents = 'auto';
    }

    const host = document.getElementById('appstart') || document.querySelector('.app');

    function forwardFiles(fileList) {
      if (!fileList || !fileList.length) return;
      const targetInput = document.getElementById('fileIn') || document.querySelector('.drop input[type="file"]');
      if (targetInput) {
        try {
          const dt = new DataTransfer();
          for (const f of fileList) dt.items.add(f);
          targetInput.files = dt.files;
          targetInput.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (e) {}
      }
      jumpTo(document.getElementById('main') || host, 'start');
    }

    const heroDrop = document.getElementById('ssHeroDrop');
    const heroInput = document.getElementById('ssHeroFileInput');
    if (heroInput) heroInput.addEventListener('change', () => forwardFiles(heroInput.files));
    if (heroDrop) {
      ['dragenter', 'dragover'].forEach(ev => heroDrop.addEventListener(ev, e => {
        e.preventDefault();
        heroDrop.classList.add('over');
      }));
      ['dragleave', 'drop'].forEach(ev => heroDrop.addEventListener(ev, e => {
        e.preventDefault();
        heroDrop.classList.remove('over');
        if (ev === 'drop' && e.dataTransfer && e.dataTransfer.files.length) forwardFiles(e.dataTransfer.files);
      }));
    }

    function syncSubjectPills() {
      const pillRow = document.getElementById('ssSubjectPills');
      if (!pillRow) return;
      const sideSubjs = [...document.querySelectorAll('.side .subj, #subList .subj')];
      pillRow.textContent = '';
      if (!sideSubjs.length) {
        const addChip = document.createElement('button');
        addChip.type = 'button';
        addChip.className = 'ss-subj-chip';
        addChip.textContent = '+ Add subject (or tap Create class subjects)';
        addChip.onclick = () => {
          const subIn = document.getElementById('subIn');
          if (subIn) {
            jumpTo(subIn, 'center');
            subIn.focus();
          }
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
          jumpTo(document.getElementById('main') || host, 'start');
        };
        pillRow.appendChild(pill);
      });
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

    const obs = new MutationObserver(() => {
      syncSubjectPills();
      syncScheduleBanner();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => { syncSubjectPills(); syncScheduleBanner(); }, 150);
    setTimeout(() => { syncSubjectPills(); syncScheduleBanner(); }, 700);

    const q = document.getElementById('tq');
    if (q) {
      q.addEventListener('input', draw);
      document.addEventListener('keydown', e => {
        const tag = (e.target.tagName || '').toLowerCase();
        if (e.key === '/' && tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
          e.preventDefault();
          q.focus();
        } else if (e.key === 'Escape' && document.activeElement === q && q.value) {
          q.value = '';
          draw();
        }
      });
    }
    draw();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
      
