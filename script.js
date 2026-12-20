/* ==========================================================================
   FROM MORNING TO MIDNIGHT — REAL-CLOCK STORY ENGINE
   Opens at the visitor's real local time, then progresses cohesively
   through each project's Day-to-Midnight palette.
   ========================================================================== */

(() => {
  const root = document.documentElement;
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. DETECT VISITOR'S REAL LOCAL CLOCK ---------- */
  function getLocalPalette(date) {
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, '0');
    const suf = h >= 12 ? 'pm' : 'am';
    const h12 = h % 12 || 12;
    const clock = `${h12}:${m} ${suf}`;

    if (h >= 5 && h < 9) {
      return {
        clock: `${clock}, morning`,
        greeting: `Good morning — it’s ${clock} where you are.`,
        bg: '#F4EFE6', fg: '#1B1714', soft: '#5C5148', ac: '#9B4024', surface: '#ECE4D8', dark: false
      };
    }
    if (h >= 9 && h < 14) {
      return {
        clock: `${clock}, midday`,
        greeting: `Good afternoon — it’s ${clock} where you are.`,
        bg: '#EDE8DF', fg: '#1A1715', soft: '#554E46', ac: '#17665E', surface: '#E2DCD1', dark: false
      };
    }
    if (h >= 14 && h < 17) {
      return {
        clock: `${clock}, afternoon`,
        greeting: `Good afternoon — it’s ${clock} where you are.`,
        bg: '#E4D8C7', fg: '#1D1713', soft: '#52463B', ac: '#8F4219', surface: '#D9CBB7', dark: false
      };
    }
    if (h >= 17 && h < 20) {
      return {
        clock: `${clock}, dusk`,
        greeting: `Good evening — it’s ${clock} where you are.`,
        bg: '#33272B', fg: '#F4EAE0', soft: '#C9B5AC', ac: '#E8AA74', surface: '#3E3035', dark: true
      };
    }
    if (h >= 20 && h < 23) {
      return {
        clock: `${clock}, evening`,
        greeting: `Good evening — it’s ${clock} where you are.`,
        bg: '#1F1A17', fg: '#F0E8DC', soft: '#B4A699', ac: '#DFA16E', surface: '#2A231F', dark: true
      };
    }
    return {
      clock: `${clock}, midnight`,
      greeting: `Burning the midnight oil — it’s ${clock} where you are.`,
      bg: '#0E0D11', fg: '#F2ECE2', soft: '#A89F97', ac: '#DCAD7E', surface: '#18161C', dark: true
    };
  }

  const localTheme = getLocalPalette(new Date());
  const topClock = document.getElementById('topClock');
  const liveGreeting = document.getElementById('liveGreeting');
  const narratorLine = document.getElementById('narratorLine');
  const spineFill = document.getElementById('spineFill');
  const spineNodes = Array.from(document.querySelectorAll('.spine-node'));

  // Seed opening Hero & Statement with visitor's real local clock palette
  ['act-one', 'statement'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.dataset.bg = localTheme.bg;
    el.dataset.fg = localTheme.fg;
    el.dataset.soft = localTheme.soft;
    el.dataset.ac = localTheme.ac;
    el.dataset.surface = localTheme.surface;
    el.dataset.dark = localTheme.dark ? '1' : '0';
    el.dataset.clock = localTheme.clock;
  });
  if (liveGreeting) liveGreeting.textContent = localTheme.greeting;
  if (topClock) topClock.textContent = localTheme.clock;

  function applyThemeFromSection(sec) {
    if (!sec || isStandard) return;
    const bg = sec.dataset.bg || localTheme.bg;
    const fg = sec.dataset.fg || localTheme.fg;
    const soft = sec.dataset.soft || localTheme.soft;
    const ac = sec.dataset.ac || localTheme.ac;
    const surface = sec.dataset.surface || localTheme.surface;
    const isDark = sec.dataset.dark === '1';

    root.style.setProperty('--bg', bg);
    root.style.setProperty('--fg', fg);
    root.style.setProperty('--soft', soft);
    root.style.setProperty('--ac', ac);
    root.style.setProperty('--surface', surface);
    root.style.setProperty('--line', isDark ? 'rgba(242,236,226,0.14)' : 'rgba(27,23,20,0.14)');
    root.style.setProperty('--line-strong', isDark ? 'rgba(242,236,226,0.30)' : 'rgba(27,23,20,0.30)');
    currentAc = ac;
    currentFg = fg;
    drawSky();
  }

  /* ---------- 2. STATEMENT WORD SPANS ---------- */
  const statementEl = document.getElementById('statementText');
  const accentWords = new Set(['statistics', 'trusted', 'ship']);
  const rawWords = statementEl.textContent.trim().split(/\s+/);
  statementEl.innerHTML = rawWords.map((w) => {
    const clean = w.replace(/[.,’]/g, '');
    return `<span class="w${accentWords.has(clean) ? ' em' : ''}">${w}</span>`;
  }).join(' ');
  const wordSpans = Array.from(statementEl.querySelectorAll('.w'));

  /* ---------- 3. SUBTLE CELESTIAL SUN / MOON ARC CANVAS ---------- */
  const skyCanvas = document.getElementById('skyCanvas');
  const skyCtx = skyCanvas.getContext('2d');
  let vw = 0, vh = 0, dpr = 1, progress = 0;
  let currentAc = localTheme.ac, currentFg = localTheme.fg;
  let isStandard = false;

  const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth; vh = window.innerHeight;
    skyCanvas.width = Math.floor(vw * dpr);
    skyCanvas.height = Math.floor(vh * dpr);
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSky();
    drawMap();
  }

  function drawSky() {
    skyCtx.clearRect(0, 0, vw, vh);
    if (isStandard) return;
    const [ar, ag, ab] = hexRgb(currentAc);
    const sx = (0.18 + progress * 0.68) * vw;
    const sy = (0.62 - Math.sin(progress * Math.PI) * 0.38) * vh;
    const rad = Math.min(vw, vh) * 0.28;

    skyCtx.beginPath();
    skyCtx.arc(sx, sy, rad, 0, Math.PI * 2);
    skyCtx.fillStyle = `rgba(${ar},${ag},${ab},0.11)`;
    skyCtx.fill();
    skyCtx.lineWidth = 1;
    skyCtx.strokeStyle = `rgba(${ar},${ag},${ab},0.36)`;
    skyCtx.stroke();
  }

  /* ---------- 4. OPTIONAL WEB AUDIO CHIME ---------- */
  let soundOn = false, audioCtx = null;
  const soundToggle = document.getElementById('soundToggle');
  function chime(freq = 440) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(freq, audioCtx.currentTime);
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.032, audioCtx.currentTime + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.75);
      o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.8);
    } catch (_) {}
  }
  soundToggle?.addEventListener('click', () => {
    soundOn = !soundOn;
    soundToggle.setAttribute('aria-pressed', String(soundOn));
    soundToggle.classList.toggle('active', soundOn);
    soundToggle.textContent = soundOn ? 'Sound on' : 'Sound off';
    if (soundOn) chime(523.25);
  });

  /* ---------- 5. SCROLL -> CHAPTER PALETTE + SPINE + NARRATOR ---------- */
  const chapters = Array.from(document.querySelectorAll('section.chapter'));
  let activeId = '';

  function onScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (spineFill) spineFill.style.height = `${(progress * 100).toFixed(1)}%`;

    // Statement word illumination
    const sr = statementEl.getBoundingClientRect();
    const loc = Math.min(1, Math.max(0, (vh * 0.88 - sr.top) / (vh * 0.65 + sr.height * 0.45)));
    wordSpans.forEach((sp, i) => {
      sp.style.opacity = reducedMotion ? '1' : Math.min(1, Math.max(0.16, 0.16 + (loc - i / wordSpans.length) * wordSpans.length * 0.55)).toFixed(3);
    });

    // Active chapter detection
    const mid = vh * 0.46;
    let active = chapters[0];
    for (const ch of chapters) {
      if (ch.classList.contains('filtered-out')) continue;
      const r = ch.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) { active = ch; break; }
    }
    if (active && active.id !== activeId) {
      activeId = active.id;
      applyThemeFromSection(active);
      if (active.dataset.clock && !isStandard) topClock.textContent = active.dataset.clock;
      if (active.dataset.narrator) {
        narratorLine.style.opacity = '0';
        setTimeout(() => {
          narratorLine.textContent = active.dataset.narrator;
          narratorLine.style.opacity = '1';
        }, 140);
      }
      spineNodes.forEach((n) => n.classList.toggle('active', n.dataset.jump === `#${active.id}`));
    } else {
      drawSky();
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', resize, { passive: true });

  /* ---------- 6. LIVE ARTIFACT 1: RUNWAYIQ ---------- */
  const hhiRange = document.getElementById('hhiRange');
  const bufRange = document.getElementById('bufRange');
  function updateRunway() {
    const hhi = Number(hhiRange.value), buf = Number(bufRange.value) / 10;
    document.getElementById('hhiVal').textContent = `${hhi}%`;
    document.getElementById('bufVal').textContent = `${buf.toFixed(1)} months`;
    const risk = Math.min(96, Math.max(4, (1 / (1 + Math.exp(-(-1.1 + (hhi - 45) * 0.042 - (buf - 1.5) * 0.78)))) * 100));
    document.getElementById('runwayRisk').textContent = `${risk.toFixed(1)}%`;
    document.getElementById('runwayBar').style.width = `${risk.toFixed(1)}%`;
  }
  hhiRange?.addEventListener('input', updateRunway);
  bufRange?.addEventListener('input', updateRunway);
  updateRunway();

  /* ---------- 7. LIVE ARTIFACT 2: URBAN TRIAGE MAP ---------- */
  const clusterCanvas = document.getElementById('clusterCanvas');
  const cCtx = clusterCanvas.getContext('2d');
  let routeMode = 'milp';
  let mapHover = { x: -1, y: -1 };
  const depots = [[0.2, 0.3], [0.7, 0.28], [0.38, 0.76]];
  const incidents = Array.from({ length: 38 }, (_, i) => {
    const d = depots[i % 3];
    const ang = i * 1.9, rad = 0.04 + ((i * 11) % 9) * 0.014;
    return { x: Math.min(0.94, Math.max(0.06, d[0] + Math.cos(ang) * rad)), y: Math.min(0.9, Math.max(0.1, d[1] + Math.sin(ang) * rad)), grp: i % 3 };
  });

  function drawMap() {
    if (!clusterCanvas) return;
    const rect = clusterCanvas.getBoundingClientRect();
    const w = rect.width || 420, h = rect.height || 240;
    clusterCanvas.width = Math.floor(w * dpr); clusterCanvas.height = Math.floor(h * dpr);
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cCtx.clearRect(0, 0, w, h);

    const [ar, ag, ab] = hexRgb(currentAc);
    const [fr, fgC, fb] = hexRgb(currentFg);

    if (routeMode === 'milp') {
      cCtx.strokeStyle = `rgba(${ar},${ag},${ab},0.75)`;
      cCtx.lineWidth = 1.6;
      depots.forEach((d, g) => {
        cCtx.beginPath(); cCtx.moveTo(d[0] * w, d[1] * h);
        incidents.filter((p) => p.grp === g).slice(0, 6).forEach((p) => cCtx.lineTo(p.x * w, p.y * h));
        cCtx.stroke();
      });
    } else {
      cCtx.strokeStyle = `rgba(${fr},${fgC},${fb},0.34)`;
      cCtx.setLineDash([4, 4]);
      cCtx.beginPath();
      incidents.slice(0, 16).forEach((p, i) => { if (i === 0) cCtx.moveTo(p.x * w, p.y * h); else cCtx.lineTo(p.x * w, p.y * h); });
      cCtx.stroke();
      cCtx.setLineDash([]);
    }

    if (mapHover.x >= 0) {
      cCtx.beginPath(); cCtx.arc(mapHover.x, mapHover.y, 40, 0, Math.PI * 2);
      cCtx.strokeStyle = `rgba(${ar},${ag},${ab},0.55)`; cCtx.stroke();
    }

    incidents.forEach((p) => {
      const px = p.x * w, py = p.y * h;
      const near = mapHover.x >= 0 && Math.hypot(px - mapHover.x, py - mapHover.y) < 40;
      cCtx.fillStyle = near ? `rgb(${ar},${ag},${ab})` : `rgba(${fr},${fgC},${fb},0.52)`;
      cCtx.beginPath(); cCtx.arc(px, py, near ? 5 : 3, 0, Math.PI * 2); cCtx.fill();
    });
    depots.forEach((d) => {
      cCtx.fillStyle = `rgb(${ar},${ag},${ab})`;
      cCtx.beginPath(); cCtx.arc(d[0] * w, d[1] * h, 5.5, 0, Math.PI * 2); cCtx.fill();
    });
  }

  clusterCanvas.addEventListener('pointermove', (e) => {
    const r = clusterCanvas.getBoundingClientRect();
    mapHover = { x: e.clientX - r.left, y: e.clientY - r.top };
    drawMap();
  });
  clusterCanvas.addEventListener('pointerleave', () => { mapHover = { x: -1, y: -1 }; drawMap(); });

  document.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-route]').forEach((b) => b.classList.toggle('active', b === btn));
      routeMode = btn.dataset.route;
      document.getElementById('urbanMetric').textContent = routeMode === 'milp' ? '+98.2%' : '242.8 km';
      document.getElementById('urbanCaption').textContent = routeMode === 'milp'
        ? 'priority resolved on 800 real NYC 311 logs (92.8 km vs. 242.8 km FIFO)'
        : 'unoptimized FIFO backtracking across unmerged duplicate reports';
      drawMap();
    });
  });

  /* ---------- 8. LIVE ARTIFACT 3: AEGISCHAIN ---------- */
  document.querySelectorAll('[data-aegis]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-aegis]').forEach((b) => b.classList.toggle('active', b === btn));
      const p = btn.dataset.aegis === 'poisoned';
      document.getElementById('pSrc').textContent = p ? 'Poisoned README.md' : 'Verified source';
      document.getElementById('pGate').textContent = p ? 'Lattice & H₀ gate' : 'Provenance cleared';
      document.getElementById('pEnd').textContent = p ? 'Sink blocked' : 'Sink permitted';
    });
  });

  /* ---------- 9. LIVE ARTIFACT 4: CAUSAL RETENTION ---------- */
  const confSlider = document.getElementById('confSlider');
  function updateCausal() {
    const c = Number(confSlider.value), n = 2.0 + c * 0.19;
    document.getElementById('confOut').textContent = `${c}%`;
    document.getElementById('naiveOut').textContent = `+${n.toFixed(1)}%`;
    document.getElementById('naiveBar').style.width = `${Math.min(100, n * 4.2)}%`;
  }
  confSlider?.addEventListener('input', updateCausal);
  updateCausal();

  /* ---------- 10. LIVE ARTIFACT 5: INDUSTRY CHAPTERS ---------- */
  const wallDetails = {
    abhi: 'Building an enterprise AI inbox-triage agent integrated with Outlook, Teams, OneDrive, and Copilot to draft context-aware replies (in testing), and supporting SAP MIRO invoice-posting automation workflows.',
    shamgar: 'Shipped a Streamlit + Power BI EMG/EEG dashboard (~40% faster reporting for 3 teams), a SMOTE Random Forest on 22 features (91% accuracy, ~30% less noise), and regex/fuzzy checks for 200+ records (~60% less effort, 14 inconsistencies flagged).',
    wiki: 'Lambda Architecture (HDFS, dual MapReduce, Pig, Spark SQL/RDD, HBase) profiling 500,000+ edits across 30,765 articles (3.8 GB), flagging 3 high-risk accounts (81–97% revert rate) and 463 contention articles.'
  };
  document.querySelectorAll('[data-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-chapter]').forEach((b) => b.classList.toggle('active', b === btn));
      document.getElementById('wallDetail').textContent = wallDetails[btn.dataset.chapter];
    });
  });

  /* ---------- 11. INLINE CASE EXPANDERS ---------- */
  document.querySelectorAll('.case-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const drawer = btn.nextElementSibling;
      const open = !drawer.classList.contains('open');
      drawer.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close the case' : 'Open the case';
      chime(open ? 493.88 : 329.63);
    });
  });

  /* ---------- 12. FILTER CHIPS ---------- */
  document.querySelectorAll('.f-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.f-tab').forEach((t) => t.classList.toggle('active', t === tab));
      const f = tab.dataset.filter;
      document.querySelectorAll('.work-chapter').forEach((sec) => {
        const tags = (sec.dataset.tags || '').split(' ');
        sec.classList.toggle('filtered-out', f !== 'all' && !tags.includes(f));
      });
      onScroll();
    });
  });

  /* ---------- 13. INDEX BAR (Ctrl+K) & NAVIGATION ---------- */
  const indexToggle = document.getElementById('indexToggle');
  const indexBar = document.getElementById('indexBar');
  const cmdSearch = document.getElementById('cmdSearch');
  function toggleIndex() {
    const show = indexBar.hidden;
    indexBar.hidden = !show;
    indexToggle.setAttribute('aria-expanded', String(show));
    if (show) cmdSearch.focus();
  }
  indexToggle?.addEventListener('click', toggleIndex);
  cmdSearch?.addEventListener('input', () => {
    const q = cmdSearch.value.toLowerCase();
    document.querySelectorAll('#indexLinks button, #indexLinks a').forEach((el) => {
      el.style.display = el.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggleIndex(); }
    if (e.key === 'Escape' && !indexBar.hidden) toggleIndex();
  });

  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.querySelector(btn.dataset.jump);
      if (target) {
        indexBar.hidden = true;
        indexToggle?.setAttribute('aria-expanded', 'false');
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        chime(440);
      }
    });
  });

  document.getElementById('askJumpBtn')?.addEventListener('click', () => {
    document.getElementById('act-three')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    setTimeout(() => document.getElementById('askInput')?.focus(), 650);
  });

  /* ---------- 14. STANDARD VERSION ---------- */
  const standardToggle = document.getElementById('standardToggle');
  standardToggle?.addEventListener('click', () => {
    isStandard = !isStandard;
    body.classList.toggle('standard', isStandard);
    standardToggle.setAttribute('aria-pressed', String(isStandard));
    if (isStandard) {
      root.style.setProperty('--bg', '#F4EFE6');
      root.style.setProperty('--fg', '#1B1714');
      root.style.setProperty('--soft', '#5C5148');
      root.style.setProperty('--ac', '#9B4024');
      root.style.setProperty('--surface', '#ECE4D8');
      topClock.textContent = 'static day view';
      standardToggle.textContent = 'Resume story';
    } else {
      standardToggle.textContent = 'Standard version';
      activeId = '';
      onScroll();
    }
  });

  /* ---------- 15. EPILOGUE: ASK THE DOT ---------- */
  const KB = [
    { k: ['abhiyanta', 'pune', 'current', 'now', 'outlook', 'teams', 'miro', 'copilot'], a: 'At Abhiyanta India Solutions Pvt. Ltd., Pune (Nov 2026 – Present), I’m building an enterprise AI inbox-triage agent integrated with Outlook, Teams, OneDrive, and Copilot (in testing), and supporting SAP MIRO invoice-posting automation.', s: 'Résumé', u: 'assets/resume.pdf' },
    { k: ['runway', 'dti', 'berka', 'auc', 'roc', 'xgb', 'shap', 'outperform'], a: 'RunwayIQ replaces static DTI with 19 zero-leakage point-in-time features and calibrated XGBoost + TreeSHAP. Across 1.05M+ real PKDD’99 Berka transactions (4,500 accounts), it reached 0.87 ROC-AUC versus 0.58 DTI, 2.7× PR-AUC, and 74% lower ECE.', s: 'RunwayIQ repository', u: 'https://github.com/vedashri756/-RunwayIQ-' },
    { k: ['urban', 'triage', 'nyc', '311', 'dbscan', 'milp', 'photo', 'route'], a: 'Urban Triage fuses PyTorch CNN + NLP with Grad-CAM, merges 800 real NYC 311 logs into 716 incidents via DBSCAN, and optimizes dispatch with HiGHS MILP + 2-opt (+98.2% priority, 92.8 km vs. 242.8 km FIFO).', s: 'Urban Triage repository', u: 'https://github.com/vedashri756/-urban-triage-router' },
    { k: ['sap', 'joule', 'cert', 'degree', 'education', 'vit', 'cgpa', 'msc', 'bsc'], a: 'I hold SAP Certified – Joule Studio Developer (Dec 2026 – Dec 2027), IBM Machine Learning, J.P. Morgan Quant Research, and TCS GenAI. M.Sc. Data Science at VIT Chennai (8.54, 2025–2027) after B.Sc. Statistics (8.27).', s: 'Résumé', u: 'assets/resume.pdf' },
    { k: ['shamgar', 'chennai', 'crop', 'emg', 'eeg', '200'], a: 'At Shamgar Software Solutions (Nov 2025 – Apr 2026), I cut reporting turnaround by ~40% across 3 teams, reached 91% RF accuracy with ~30% less noise, and automated verification for 200+ records (~60% less manual effort, 14 inconsistencies flagged).', s: 'Internship repository', u: 'https://github.com/vedashri756/ds-ml-projects-internship-' }
  ];

  const askHistory = document.getElementById('askHistory');
  const askForm = document.getElementById('askForm');
  const askInput = document.getElementById('askInput');

  function askDot(q) {
    const clean = q.toLowerCase();
    let best = null, score = 0;
    KB.forEach((e) => { const s = e.k.reduce((acc, w) => acc + (clean.includes(w) ? 1 : 0), 0); if (s > score) { score = s; best = e; } });

    const qe = document.createElement('p'); qe.className = 'ask-q'; qe.textContent = `“${q}”`;
    askHistory.appendChild(qe);
    const re = document.createElement('p'); re.className = 'ask-reply';
    askHistory.appendChild(re);

    const text = best ? best.a : 'Ask about my Abhiyanta internship, RunwayIQ, Urban Triage, AegisChain, Shamgar work, or SAP Certified – Joule Studio Developer credential.';
    if (reducedMotion) {
      re.textContent = text;
    } else {
      let i = 0;
      const t = setInterval(() => {
        i += 3; re.textContent = text.slice(0, i);
        askHistory.scrollTop = askHistory.scrollHeight;
        if (i >= text.length) {
          clearInterval(t);
          if (best) {
            const a = document.createElement('a'); a.className = 'ask-src'; a.href = best.u; a.target = '_blank'; a.rel = 'noopener';
            a.textContent = `Source: ${best.s}`;
            askHistory.appendChild(a);
          }
        }
      }, 16);
    }
    if (best && reducedMotion) {
      const a = document.createElement('a'); a.className = 'ask-src'; a.href = best.u; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = `Source: ${best.s}`;
      askHistory.appendChild(a);
    }
    askHistory.scrollTop = askHistory.scrollHeight;
  }
  askForm?.addEventListener('submit', (e) => { e.preventDefault(); const q = askInput.value.trim(); if (q) { askDot(q); askInput.value = ''; } });
  document.querySelectorAll('.ask-sug').forEach((b) => b.addEventListener('click', () => askDot(b.dataset.q)));

  /* Copy email */
  document.getElementById('closeEmail')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('vedashridhaneshwar@gmail.com');
      document.getElementById('copyNote').textContent = 'Email copied — see you in your inbox.';
    } catch (_) {}
  });

  /* Init */
  applyThemeFromSection(document.getElementById('act-one'));
  resize();
  onScroll();
})();
