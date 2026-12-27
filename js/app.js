/* ==========================================================================
   Kaliber Lab — Main SPA Application Controller
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'kaliber_lab_progress_v1';
  const DATA = window.KALIBER_DATA;
  const LABS = window.KALIBER_LABS;
  const esc = LABS.esc;
  const fmt = LABS.fmt;

  let state = loadState();
  let currentRoute = 'home';
  let activeModuleTab = 'materi'; // 'materi' | 'steps' | 'labs'
  let toolkitSeed = { text: '', mode: '' };

  function defaultState() {
    return {
      solved: {},      // { W1: true, ... }
      steps: {},       // { 'web-s1': true, ... }
      hints: {},       // { 'W1-0': true, ... }
      quiz: {},        // { 0: selectedOptionIndex, ... }
      xp: 0
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
    updateSidebarStats();
  }

  function getRank(xp) {
    if (xp >= 2400) return 'Kaliber Champion';
    if (xp >= 1500) return 'CTF Solver';
    if (xp >= 700) return 'Cyber Explorer';
    if (xp >= 200) return 'Apprentice';
    return 'Pemula';
  }

  function computeXP() {
    let xp = 0;
    DATA.modules.forEach((m) => {
      m.challenges.forEach((c) => {
        if (state.solved[c.id]) xp += c.xp;
      });
    });
    // Bonus XP for quiz correct answers (25 XP each)
    DATA.quiz.forEach((q, idx) => {
      if (state.quiz[idx] === q.ans) xp += 25;
    });
    return xp;
  }

  let toastTimer = null;
  function showToast(msg, isWarn = false) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('warn', isWarn);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast('Disalin ke clipboard!'),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Disalin ke clipboard!');
    } catch (e) {
      showToast('Gagal menyalin, salin manual.', true);
    }
    document.body.removeChild(ta);
  }

  function sendToToolkit(text, mode) {
    toolkitSeed = { text: text || '', mode: mode || '' };
    navigate('toolkit');
    showToast('Data dikirim ke Decoder Toolkit!');
  }

  function renderSidebarModules() {
    const list = document.getElementById('moduleNavList');
    if (!list) return;
    list.innerHTML = DATA.modules
      .map((m) => {
        const done = m.challenges.filter((c) => state.solved[c.id]).length;
        const total = m.challenges.length;
        const active = currentRoute === m.id ? 'active' : '';
        return `
          <button class="nav-btn ${active}" data-route="${m.id}">
            <span class="nav-num">${m.shortNum}</span>
            <span class="nav-label">${esc(m.title)}</span>
            <span class="nav-badge ${done === total ? 'complete' : ''}">${done}/${total}</span>
          </button>
        `;
      })
      .join('');
    list.querySelectorAll('[data-route]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.getAttribute('data-route')));
    });
  }

  function updateSidebarStats() {
    state.xp = computeXP();
    const solvedCount = Object.keys(state.solved).filter((k) => state.solved[k]).length;
    const stepsCount = Object.keys(state.steps).filter((k) => state.steps[k]).length;
    const quizAnswered = Object.keys(state.quiz).length;
    const pct = Math.round((solvedCount / DATA.totalChallenges) * 100);

    document.getElementById('sidebarRank').textContent = getRank(state.xp);
    document.getElementById('sidebarXP').textContent = `${state.xp} XP`;
    const fill = document.getElementById('sidebarProgressFill');
    fill.style.width = `${pct}%`;
    fill.classList.toggle('has-progress', pct > 0);
    document.getElementById('sidebarSolved').textContent = `${solvedCount} / ${DATA.totalChallenges} Latihan`;
    document.getElementById('sidebarSteps').textContent = `${stepsCount} / ${DATA.totalSteps} Langkah`;
    document.getElementById('quizNavBadge').textContent = `${quizAnswered}/${DATA.quiz.length}`;
    document.getElementById('quizNavBadge').classList.toggle('complete', quizAnswered === DATA.quiz.length);

    document.querySelectorAll('.nav-btn[data-route]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-route') === currentRoute);
    });
    renderSidebarModules();
  }

  function navigate(route, tabOverride) {
    currentRoute = route;
    if (tabOverride) activeModuleTab = tabOverride;
    else if (DATA.modules.some((m) => m.id === route)) activeModuleTab = 'materi';
    closeMobileMenu();
    renderCurrentView();
    updateSidebarStats();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function closeMobileMenu() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('open');
  }

  /* ======================================================================
     VIEW 1: HOME / DASHBOARD
     ====================================================================== */
  function renderHome(root) {
    const solvedCount = Object.keys(state.solved).filter((k) => state.solved[k]).length;
    const stepsCount = Object.keys(state.steps).filter((k) => state.steps[k]).length;
    const quizCorrect = DATA.quiz.filter((q, i) => state.quiz[i] === q.ans).length;

    root.innerHTML = `
      <section class="hero">
        <span class="eyebrow">CTF KALIBER 2027 · PANDUAN &amp; LAB INTERAKTIF</span>
        <h1 class="page-title">Belajar Cybersecurity dari Nol<br/>Langsung Praktik di Web</h1>
        <div class="accent-bar"></div>
        <p class="page-subtitle">
          Materi lengkap, langkah belajar terstruktur, terminal &amp; DevTools simulasi, Decoder Toolkit lokal, plus <strong>18 tantangan praktik</strong> dari 6 kategori CTF Kaliber (Web, Binary, Crypto, Forensics, Misc, Reverse).
        </p>
        <div class="hero-actions">
          <button class="btn-primary" data-go="web">Mulai dari Kategori 01 →</button>
          <button class="btn-secondary" data-go="toolkit">Buka Decoder &amp; File Inspector</button>
          <button class="btn-secondary" data-go="quiz">Uji Kuis Konsep</button>
        </div>
      </section>

      <div class="ethics-box">
        <span style="font-size:20px;line-height:1;">🛡️</span>
        <div>
          <strong>Aturan Etis &amp; Aman:</strong> Seluruh materi dan lab ini dirancang khusus untuk edukasi, CTF resmi, dan sistem yang memiliki izin. Gunakan pola pikir penyerang secara etis untuk memahami kelemahan sistem dan <em>cara memperbaikinya</em>.
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-label">Latihan Selesai</div>
          <div class="stat-value green">${solvedCount} / ${DATA.totalChallenges}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Langkah Belajar</div>
          <div class="stat-value cyan">${stepsCount} / ${DATA.totalSteps}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total XP</div>
          <div class="stat-value amber">${computeXP()}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Skor Kuis</div>
          <div class="stat-value coral">${quizCorrect} / ${DATA.quiz.length}</div>
        </div>
      </div>

      <div class="section-head">
        <div>
          <h2>6 Kategori CTF Kaliber</h2>
          <p>Pilih modul untuk membaca materi, mencentang langkah belajar, dan menyelesaikan 3 level latihan interaktif.</p>
        </div>
      </div>

      <div class="cat-grid">
        ${DATA.modules
          .map((m) => {
            const done = m.challenges.filter((c) => state.solved[c.id]).length;
            const total = m.challenges.length;
            const pct = Math.round((done / total) * 100);
            return `
              <button type="button" class="cat-card" data-go="${m.id}">
                <div class="cat-card-top">
                  <span class="cat-kicker">KATEGORI ${m.num}</span>
                  <span class="cat-progress-pill ${done === total ? 'done' : ''}">${done}/${total} selesai</span>
                </div>
                <h3>${esc(m.title)}</h3>
                <p>${esc(m.tagline)}</p>
                <div class="tool-pills" style="margin-top:2px;">
                  ${m.tools.slice(0, 3).map((t) => `<span class="tool-pill" style="font-size:11px;padding:3px 9px;">${esc(t)}</span>`).join('')}
                </div>
                <div class="cat-mini-bar"><div style="width:${pct}%"></div></div>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="section-head">
        <div>
          <h2>Urutan Belajar yang Disarankan</h2>
          <p>Ikuti 4 fase ini agar konsep dasar terasa nyambung dan tidak membingungkan.</p>
        </div>
      </div>

      <div class="roadmap-grid">
        ${DATA.roadmap
          .map(
            (r) => `
          <div class="roadmap-step">
            <div class="roadmap-phase">${esc(r.phase)}</div>
            <h4>${esc(r.title)}</h4>
            <p>${esc(r.desc)}</p>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    root.querySelectorAll('[data-go]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.getAttribute('data-go')));
    });
  }

  /* ======================================================================
     VIEW 2: MODULE PAGE (MATERI / LANGKAH BELAJAR / ARENA LATIHAN)
     ====================================================================== */
  function renderModule(root, mod) {
    const modIndex = DATA.modules.findIndex((m) => m.id === mod.id);
    const prevMod = DATA.modules[modIndex - 1] || null;
    const nextMod = DATA.modules[modIndex + 1] || null;
    const doneSteps = mod.steps.filter((s) => state.steps[s.id]).length;
    const doneCh = mod.challenges.filter((c) => state.solved[c.id]).length;

    let tabHTML = '';

    if (activeModuleTab === 'materi') {
      tabHTML = `
        <div class="slide-grid">
          <div class="card">
            <div class="sub-label" style="margin-top:0;">Ringkasan Konsep</div>
            <p style="margin:0 0 12px;color:var(--text-secondary);font-size:14.5px;">${fmt(mod.summary)}</p>

            <div class="sub-label">Yang Dicari</div>
            <ul class="look-list">
              ${mod.whatToLook.map((item) => `<li>${fmt(item)}</li>`).join('')}
            </ul>

            <div class="sub-label cyan">Tools Utama</div>
            <div class="tool-pills">
              ${mod.tools.map((t) => `<span class="tool-pill">${esc(t)}</span>`).join('')}
            </div>
          </div>

          <div>
            <div class="sub-label amber" style="margin-top:0;">Bedah Contoh · ${esc(mod.slideRef)}</div>
            <div class="term-window">
              <div class="term-bar">
                <div class="term-dots"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span></div>
                <span class="term-title">${esc(mod.slideTitle)}</span>
              </div>
              <div class="term-body">${mod.slideCode}</div>
            </div>
            <div class="flag-pill-box">${esc(mod.slideFlag)}</div>
            <p class="text-sm mt-12" style="color:var(--text-secondary);">${fmt(mod.slideWalkthrough)}</p>
          </div>
        </div>

        <div class="two-col">
          ${mod.concepts
            .map(
              (c) => `
            <div class="card">
              <h3 class="card-title">${fmt(c.title)}</h3>
              <p style="margin:0;font-size:13.8px;color:var(--text-secondary);white-space:pre-line;">${fmt(c.text)}</p>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="two-col">
          <div class="mistake-box">
            <h4>⚠️ Kesalahan Umum Pemula</h4>
            <ul style="padding-left:18px;margin:6px 0 0;">
              ${mod.mistakes.map((x) => `<li>${fmt(x)}</li>`).join('')}
            </ul>
          </div>
          <div class="defense-box">
            <h4>🛡️ Prinsip Keamanan &amp; Cara Mencegah</h4>
            <ul style="padding-left:18px;margin:6px 0 0;">
              ${mod.defense.map((x) => `<li>${fmt(x)}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="card mt-18">
          <h3 class="card-title">Referensi Perintah &amp; Teknik Cepat</h3>
          <div style="overflow-x:auto;">
            <table class="cmd-table">
              <thead>
                <tr><th>Perintah / Teknik</th><th>Fungsi</th></tr>
              </thead>
              <tbody>
                ${mod.commands
                  .map(
                    (c) => `<tr><td style="white-space:nowrap;"><code>${esc(c.cmd)}</code></td><td>${fmt(c.desc)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="mt-24 flex-between">
          <span class="text-sm text-muted">Sudah paham konsepnya? Lanjut cek langkah belajar atau langsung praktik!</span>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn-secondary" data-switch-tab="steps">Lihat Langkah Belajar →</button>
            <button class="btn-primary" data-switch-tab="labs">Mulai Arena Latihan (${doneCh}/3)</button>
          </div>
        </div>
      `;
    } else if (activeModuleTab === 'steps') {
      tabHTML = `
        <div class="card mb-0" style="margin-bottom:18px;">
          <div class="flex-between">
            <div>
              <h3 class="card-title" style="margin:0;">Checklist Langkah Belajar — ${esc(mod.title)}</h3>
              <p class="text-sm text-muted" style="margin:4px 0 0;">Klik setiap langkah untuk menandai progresmu. Tersimpan otomatis di browser.</p>
            </div>
            <span class="tag ${doneSteps === mod.steps.length ? 'tag-easy' : 'tag-cyan'}">${doneSteps} / ${mod.steps.length} Selesai</span>
          </div>
        </div>

        <div class="step-list">
          ${mod.steps
            .map((s, idx) => {
              const checked = !!state.steps[s.id];
              return `
                <div class="step-item ${checked ? 'checked' : ''}" data-toggle-step="${s.id}" role="checkbox" aria-checked="${checked}" tabindex="0">
                  <div class="step-check">${checked ? '✓' : ''}</div>
                  <div class="step-body">
                    <h4>Langkah ${idx + 1}: ${fmt(s.title)}</h4>
                    <p>${fmt(s.desc)}</p>
                    <div class="step-tip">${fmt(s.tip)}</div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="mt-24 flex-between">
          <button class="btn-secondary" data-switch-tab="materi">← Kembali ke Materi</button>
          <button class="btn-primary" data-switch-tab="labs">Lanjut ke Arena Latihan →</button>
        </div>
      `;
    } else {
      // LABS TAB
      tabHTML = `
        <div class="challenge-stack">
          ${mod.challenges
            .map((ch) => {
              const isSolved = !!state.solved[ch.id];
              const diffCls = ch.difficulty === 'Dasar' ? 'tag-easy' : ch.difficulty === 'Menengah' ? 'tag-medium' : 'tag-hard';
              return `
                <article class="challenge-card ${isSolved ? 'solved' : ''}" id="card-${ch.id}">
                  <div class="challenge-head">
                    <div>
                      <div class="challenge-meta">
                        <span class="tag tag-cyan">${ch.id}</span>
                        <span class="tag ${diffCls}">${esc(ch.difficulty)}</span>
                        ${isSolved ? '<span class="tag tag-easy">✓ Terpecahkan</span>' : ''}
                      </div>
                      <h3>${fmt(ch.title)}</h3>
                    </div>
                    <span class="challenge-xp">+${ch.xp} XP</span>
                  </div>
                  <div class="challenge-body">
                    <p class="challenge-desc" style="white-space:pre-line;">${fmt(ch.desc)}</p>

                    ${
                      ch.download
                        ? `<div style="margin-bottom:14px;">
                            <a class="btn-green" href="${esc(ch.download.href)}" ${ch.download.isDownload ? 'download' : ''} ${ch.download.targetBlank ? 'target="_blank" rel="noopener"' : ''}>
                              ${ch.download.isDownload ? '⬇ ' : '↗ '}${esc(ch.download.label)}
                            </a>
                          </div>`
                        : ''
                    }

                    ${LABS.renderLabHTML(ch)}

                    <div class="hints-row">
                      ${ch.hints
                        .map((_, hi) => {
                          const key = `${ch.id}-${hi}`;
                          const opened = !!state.hints[key];
                          return `<button type="button" class="lab-mini-btn ${opened ? 'active' : ''}" data-hint-toggle="${key}">${opened ? 'Sembunyikan' : 'Tampilkan'} Hint ${hi + 1}</button>`;
                        })
                        .join('')}
                    </div>
                    ${ch.hints
                      .map((hText, hi) => {
                        const key = `${ch.id}-${hi}`;
                        return state.hints[key]
                          ? `<div class="hint-panel"><strong>HINT ${hi + 1}:</strong> ${fmt(hText)}</div>`
                          : '';
                      })
                      .join('')}

                    <form class="flag-form" data-flag-form="${ch.id}">
                      <input type="text" class="flag-input ${isSolved ? 'ok' : ''}" placeholder="Masukkan flag: Kaliber{...}" value="${isSolved ? 'Sudah terpecahkan ✓' : ''}" ${isSolved ? 'disabled' : ''} autocomplete="off" spellcheck="false" />
                      ${isSolved ? `<button type="button" class="btn-secondary" data-retry-ch="${ch.id}">Ulangi</button>` : `<button type="submit" class="btn-primary">Submit Flag</button>`}
                    </form>
                    <div id="fb-${ch.id}">
                      ${
                        isSolved
                          ? `<div class="flag-feedback success"><strong>✓ Flag Benar! (+${ch.xp} XP)</strong><span>${fmt(ch.lesson)}</span></div>`
                          : ''
                      }
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="module-header">
        <span class="eyebrow">KATEGORI ${mod.num}</span>
        <h1 class="page-title">${esc(mod.title)}</h1>
        <div class="accent-bar"></div>
        <p class="page-subtitle">${esc(mod.tagline)}</p>
      </div>

      <div class="module-tabs" role="tablist">
        <button type="button" class="tab-btn ${activeModuleTab === 'materi' ? 'active' : ''}" data-switch-tab="materi">📘 Materi &amp; Konsep</button>
        <button type="button" class="tab-btn ${activeModuleTab === 'steps' ? 'active' : ''}" data-switch-tab="steps">✅ Langkah Belajar (${doneSteps}/${mod.steps.length})</button>
        <button type="button" class="tab-btn ${activeModuleTab === 'labs' ? 'active' : ''}" data-switch-tab="labs">🧪 Arena Latihan (${doneCh}/${mod.challenges.length})</button>
      </div>

      ${tabHTML}

      <div class="module-nav-footer">
        ${prevMod ? `<button class="btn-secondary" data-go-mod="${prevMod.id}">← ${prevMod.shortNum}. ${esc(prevMod.title)}</button>` : `<button class="btn-secondary" data-go-mod="home">← Kembali ke Beranda</button>`}
        ${nextMod ? `<button class="btn-primary" data-go-mod="${nextMod.id}">Lanjut: ${nextMod.shortNum}. ${esc(nextMod.title)} →</button>` : `<button class="btn-primary" data-go-mod="quiz">Lanjut ke Kuis Evaluasi →</button>`}
      </div>
    `;

    root.querySelectorAll('[data-switch-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        activeModuleTab = b.getAttribute('data-switch-tab');
        renderModule(root, mod);
      });
    });

    root.querySelectorAll('[data-go-mod]').forEach((b) => {
      b.addEventListener('click', () => navigate(b.getAttribute('data-go-mod')));
    });

    // Checklist toggles
    root.querySelectorAll('[data-toggle-step]').forEach((el) => {
      const toggle = () => {
        const sid = el.getAttribute('data-toggle-step');
        state.steps[sid] = !state.steps[sid];
        saveState();
        renderModule(root, mod);
      };
      el.addEventListener('click', toggle);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });

    if (activeModuleTab === 'labs') {
      LABS.bindLabEvents(root, { copyText, sendToToolkit });

      root.querySelectorAll('[data-hint-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-hint-toggle');
          state.hints[key] = !state.hints[key];
          saveState();
          renderModule(root, mod);
        });
      });

      root.querySelectorAll('[data-retry-ch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          delete state.solved[btn.getAttribute('data-retry-ch')];
          saveState();
          renderModule(root, mod);
        });
      });

      root.querySelectorAll('[data-flag-form]').forEach((form) => {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const cid = form.getAttribute('data-flag-form');
          const ch = mod.challenges.find((c) => c.id === cid);
          const input = form.querySelector('.flag-input');
          const fb = root.querySelector(`#fb-${cid}`);
          const val = (input.value || '').trim();
          if (!val || state.solved[cid]) return;

          const gotHash = window.kaliberHash(val);
          if (gotHash === ch.hash) {
            state.solved[cid] = true;
            saveState();
            showToast(`Flag ${cid} benar! +${ch.xp} XP`);
            renderModule(root, mod);
          } else {
            fb.innerHTML = `<div class="flag-feedback error"><strong>✗ Belum tepat!</strong>Pastikan format <code>Kaliber{...}</code>, perhatikan huruf besar/kecil serta angka (0 vs O, 1 vs l), lalu coba lagi.</div>`;
            showToast('Flag belum tepat, coba cek lagi.', true);
          }
        });
      });
    }
  }

  /* ======================================================================
     VIEW 3: SWISS ARMY TOOLKIT (DECODER + REAL FILE INSPECTOR)
     ====================================================================== */
  function renderToolkit(root) {
    root.innerHTML = `
      <span class="eyebrow">ALAT PRAKTIK LOKAL · OFFLINE</span>
      <h1 class="page-title">Decoder &amp; File Inspector</h1>
      <div class="accent-bar"></div>
      <p class="page-subtitle">Mini CyberChef &amp; triase file langsung di browser tanpa upload data ke server mana pun. Cocok untuk latihan Crypto, Misc, dan Forensics!</p>

      <div class="card mt-24">
        <h3 class="card-title">1. Decoder / Encoder Multi-Format</h3>
        <div class="toolkit-grid mt-12">
          <div>
            <div class="sub-label cyan" style="margin-top:0;">Input</div>
            <textarea id="tkIn" class="toolkit-textarea" placeholder="Tempel teks, Decimal ASCII, Hex, Binary, atau Base64 di sini...">${esc(toolkitSeed.text)}</textarea>
          </div>
          <div>
            <div class="sub-label green" style="margin-top:0;">Output</div>
            <textarea id="tkOut" class="toolkit-textarea" readonly placeholder="Hasil konversi akan muncul di sini..."></textarea>
          </div>
        </div>

        <div class="toolkit-controls">
          <button type="button" class="btn-secondary" data-tk="dec2txt">Decimal → Teks</button>
          <button type="button" class="btn-secondary" data-tk="hex2txt">Hex → Teks</button>
          <button type="button" class="btn-secondary" data-tk="bin2txt">Binary → Teks</button>
          <button type="button" class="btn-secondary" data-tk="b642txt">Base64 → Teks</button>
          <button type="button" class="btn-secondary" data-tk="reverse">⇄ Reverse Teks</button>
          <button type="button" class="btn-secondary" data-tk="txt2b64">Teks → Base64</button>
          <button type="button" class="btn-secondary" data-tk="txt2hex">Teks → Hex</button>
          <button type="button" class="btn-secondary" data-tk="txt2dec">Teks → Decimal</button>
          <button type="button" class="btn-secondary" data-tk="txt2bin">Teks → Binary</button>
          <button type="button" class="btn-secondary" data-tk="url2txt">URL Decode</button>
          <button type="button" class="btn-green" id="tkSwapBtn">⇅ Pakai Output sebagai Input</button>
          <button type="button" class="btn-secondary" id="tkCopyBtn">Salin Output</button>
        </div>

        <div style="display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--border-subtle);">
          <span class="mono text-sm" style="color:var(--accent-amber);">Caesar / ROT Shift: <strong id="tkShiftVal">0</strong></span>
          <input type="range" id="tkShift" min="-25" max="25" value="0" style="flex:1;min-width:180px;accent-color:var(--accent-coral);" />
          <button type="button" class="lab-mini-btn" id="tkRot13">ROT13</button>
        </div>
      </div>

      <div class="card mt-24">
        <h3 class="card-title">2. File Inspector Lokal (Magic Bytes · Metadata · Strings)</h3>
        <p class="text-sm text-muted" style="margin:0 0 14px;">Pilih atau tarik file latihan asli (mis. <code>labs/forensics/banner_kaliber.jpg</code>, <code>catatan_aman.txt</code>, <code>arsip_akhir.jpg</code>) untuk memeriksa struktur byte aslinya di browser.</p>

        <label class="dropzone" id="fiDropzone" for="fiFileInput" style="display:block;">
          <input type="file" id="fiFileInput" style="display:none;" />
          <div style="font-size:26px;margin-bottom:6px;">📂</div>
          <strong>Klik untuk memilih file atau seret ke sini</strong>
          <div class="text-sm text-muted" style="margin-top:4px;">100% diproses secara lokal di browser (tidak pernah diunggah).</div>
        </label>

        <div id="fiResult" style="display:none;">
          <div class="inspector-grid" id="fiMeta"></div>
          <div class="sub-label cyan">Header Byte Awal (16 byte pertama · ala <code>xxd | head</code>)</div>
          <div class="cipher-box" style="color:var(--accent-cyan);border-color:var(--accent-cyan-border);" id="fiHeader"></div>
          <div class="sub-label green">Metadata &amp; Temuan Khusus (JPEG COM / PNG tEXt / Trailing Data)</div>
          <div class="cipher-box" style="color:var(--accent-green);border-color:var(--accent-green-border);" id="fiSpecial"></div>
          <div class="flex-between mt-18">
            <div class="sub-label amber" style="margin:0;">Ekstraksi Printable Strings (ala <code>strings</code>)</div>
            <input type="text" id="fiFilter" placeholder="Filter kata (mis. Kaliber)" style="background:var(--bg-input);border:1px solid var(--border-strong);border-radius:6px;padding:5px 10px;font-size:12.5px;font-family:var(--font-mono);" />
          </div>
          <div class="term-window mt-12">
            <div class="term-body" id="fiStrings" style="max-height:240px;overflow-y:auto;"></div>
          </div>
        </div>
      </div>
    `;

    const tkIn = root.querySelector('#tkIn');
    const tkOut = root.querySelector('#tkOut');
    const tkShift = root.querySelector('#tkShift');
    const tkShiftVal = root.querySelector('#tkShiftVal');

    function runTransform(op) {
      const s = tkIn.value;
      try {
        if (op === 'dec2txt') {
          const nums = s.trim().split(/[\s,;]+/).filter(Boolean).map(Number);
          if (nums.some((n) => Number.isNaN(n) || n < 0 || n > 1114111)) throw new Error('Input harus angka ASCII desimal valid (mis. 75 97 108).');
          tkOut.value = String.fromCharCode(...nums);
        } else if (op === 'hex2txt') {
          const clean = s.replace(/0x/gi, '').replace(/[^0-9a-fA-F]/g, '');
          if (!clean || clean.length % 2 !== 0) throw new Error('Panjang digit Hex harus genap (0-9, a-f).');
          const bytes = new Uint8Array(clean.match(/.{2}/g).map((b) => parseInt(b, 16)));
          tkOut.value = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
        } else if (op === 'bin2txt') {
          const bits = s.replace(/[^01]/g, '');
          if (!bits || bits.length % 8 !== 0) throw new Error('Panjang bit biner harus kelipatan 8.');
          const bytes = new Uint8Array(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
          tkOut.value = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
        } else if (op === 'b642txt') {
          const decoded = LABS.safeAtob(s.replace(/\s+/g, ''));
          if (decoded === null) throw new Error('String Base64 tidak valid.');
          tkOut.value = decoded;
        } else if (op === 'reverse') {
          tkOut.value = Array.from(s).reverse().join('');
        } else if (op === 'txt2b64') {
          const bytes = new TextEncoder().encode(s);
          let bin = '';
          bytes.forEach((b) => (bin += String.fromCharCode(b)));
          tkOut.value = btoa(bin);
        } else if (op === 'txt2hex') {
          const bytes = new TextEncoder().encode(s);
          tkOut.value = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join(' ');
        } else if (op === 'txt2dec') {
          tkOut.value = Array.from(s).map((c) => c.charCodeAt(0)).join(' ');
        } else if (op === 'txt2bin') {
          const bytes = new TextEncoder().encode(s);
          tkOut.value = Array.from(bytes).map((b) => b.toString(2).padStart(8, '0')).join(' ');
        } else if (op === 'url2txt') {
          tkOut.value = decodeURIComponent(s);
        }
      } catch (err) {
        tkOut.value = '[ERROR] ' + err.message;
      }
    }

    root.querySelectorAll('[data-tk]').forEach((btn) => {
      btn.addEventListener('click', () => runTransform(btn.getAttribute('data-tk')));
    });

    root.querySelector('#tkSwapBtn').addEventListener('click', () => {
      if (!tkOut.value) return;
      tkIn.value = tkOut.value;
      tkOut.value = '';
      showToast('Output dipindahkan ke Input.');
    });

    root.querySelector('#tkCopyBtn').addEventListener('click', () => copyText(tkOut.value));

    tkShift.addEventListener('input', () => {
      const sh = parseInt(tkShift.value, 10) || 0;
      tkShiftVal.textContent = (sh > 0 ? '+' : '') + sh;
      tkOut.value = LABS.caesarShift(tkIn.value, sh);
    });
    root.querySelector('#tkRot13').addEventListener('click', () => {
      tkShift.value = 13;
      tkShiftVal.textContent = '+13';
      tkOut.value = LABS.caesarShift(tkIn.value, 13);
    });

    // Clear seed once loaded into UI
    if (toolkitSeed.mode === 'hex') runTransform('hex2txt');
    else if (toolkitSeed.mode === 'decimal') runTransform('dec2txt');
    else if (toolkitSeed.mode === 'binary') runTransform('bin2txt');
    toolkitSeed = { text: '', mode: '' };

    // Real File Inspector
    const dropzone = root.querySelector('#fiDropzone');
    const fileInput = root.querySelector('#fiFileInput');
    let extractedStrings = [];

    function detectMagic(bytes) {
      const hex = Array.from(bytes.slice(0, 8)).map((b) => b.toString(16).padStart(2, '0').toUpperCase());
      const hStr = hex.join(' ');
      if (hStr.startsWith('FF D8 FF')) return 'JPEG Image (image/jpeg)';
      if (hStr.startsWith('89 50 4E 47')) return 'PNG Image (image/png)';
      if (hStr.startsWith('25 50 44 46')) return 'PDF Document (application/pdf)';
      if (hStr.startsWith('50 4B 03 04')) return 'ZIP / Office Archive';
      if (hStr.startsWith('47 49 46 38')) return 'GIF Image';
      if (hStr.startsWith('7F 45 4C 46')) return 'ELF Binary Executable (Linux)';
      if (hStr.startsWith('4D 5A')) return 'PE / EXE Executable (Windows)';
      return 'Data Biner / Teks Biasa';
    }

    function parseSpecialFindings(bytes) {
      const findings = [];
      const dec = new TextDecoder('utf-8', { fatal: false });

      // JPEG COM (FF FE) & Trailing Data after FF D9
      if (bytes[0] === 0xff && bytes[1] === 0xd8) {
        let i = 2;
        while (i + 3 < bytes.length) {
          if (bytes[i] !== 0xff) {
            i++;
            continue;
          }
          const marker = bytes[i + 1];
          if (marker === 0xda || marker === 0xd9) break;
          const len = (bytes[i + 2] << 8) | bytes[i + 3];
          if (marker === 0xfe && len >= 2 && i + 2 + len <= bytes.length) {
            const comment = dec.decode(bytes.slice(i + 4, i + 2 + len));
            findings.push(`JPEG Comment (COM): ${comment}`);
          }
          i += 2 + len;
        }
        // Scan for last FF D9 marker
        let eofIdx = -1;
        for (let j = bytes.length - 2; j >= 2; j--) {
          if (bytes[j] === 0xff && bytes[j + 1] === 0xd9) {
            eofIdx = j;
            break;
          }
        }
        if (eofIdx !== -1 && eofIdx + 2 < bytes.length) {
          const tail = dec.decode(bytes.slice(eofIdx + 2));
          if (tail.trim().length > 0) {
            findings.push(`Trailing Data setelah EOF (FF D9):\n${tail.trim()}`);
          }
        }
      }

      // PNG tEXt chunks
      if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
        let i = 8;
        while (i + 8 <= bytes.length) {
          const len = ((bytes[i] << 24) >>> 0) + (bytes[i + 1] << 16) + (bytes[i + 2] << 8) + bytes[i + 3];
          const type = String.fromCharCode(bytes[i + 4], bytes[i + 5], bytes[i + 6], bytes[i + 7]);
          if (type === 'tEXt' && i + 8 + len <= bytes.length) {
            const raw = bytes.slice(i + 8, i + 8 + len);
            const nul = raw.indexOf(0);
            if (nul !== -1) {
              const k = dec.decode(raw.slice(0, nul));
              const v = dec.decode(raw.slice(nul + 1));
              findings.push(`PNG Metadata [${k}]: ${v}`);
            }
          }
          i += 12 + len;
          if (type === 'IEND') break;
        }
      }

      return findings.length > 0
        ? findings.join('\n\n')
        : 'Tidak ditemukan segmen metadata khusus / trailing data tambahan.';
    }

    function extractPrintableStrings(bytes) {
      const out = [];
      let cur = '';
      for (let i = 0; i < bytes.length; i++) {
        const b = bytes[i];
        if (b >= 32 && b <= 126) {
          cur += String.fromCharCode(b);
        } else {
          if (cur.length >= 4) out.push(cur);
          cur = '';
        }
      }
      if (cur.length >= 4) out.push(cur);
      return out;
    }

    function renderFilteredStrings() {
      const q = (root.querySelector('#fiFilter').value || '').trim().toLowerCase();
      const filtered = q
        ? extractedStrings.filter((s) => s.toLowerCase().includes(q))
        : extractedStrings;
      root.querySelector('#fiStrings').textContent = filtered.slice(0, 400).join('\n') || '(tidak ada kecocokan)';
    }

    function handleFile(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        const bytes = new Uint8Array(reader.result);
        const trueType = detectMagic(bytes);
        const headerBytes = Array.from(bytes.slice(0, 16))
          .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
          .join(' ');
        const headerAscii = Array.from(bytes.slice(0, 16))
          .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
          .join('');

        root.querySelector('#fiMeta').innerHTML = `
          <div class="inspector-kv"><span>Nama File</span>${esc(file.name)}</div>
          <div class="inspector-kv"><span>Ukuran</span>${bytes.length.toLocaleString('id-ID')} byte</div>
          <div class="inspector-kv"><span>Tipe Asli (Magic Bytes)</span><strong style="color:var(--accent-green);">${esc(trueType)}</strong></div>
          <div class="inspector-kv"><span>Ekstensi Klaim OS</span>${esc(file.type || '(tidak dikenali)')}</div>
        `;
        root.querySelector('#fiHeader').textContent = `${headerBytes}   |${headerAscii}|`;
        root.querySelector('#fiSpecial').textContent = parseSpecialFindings(bytes);

        extractedStrings = extractPrintableStrings(bytes);
        renderFilteredStrings();
        root.querySelector('#fiResult').style.display = 'block';
        showToast(`File "${file.name}" berhasil diinspeksi!`);
      };
      reader.readAsArrayBuffer(file);
    }

    fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      handleFile(e.dataTransfer.files[0]);
    });
    root.querySelector('#fiFilter').addEventListener('input', renderFilteredStrings);
  }

  /* ======================================================================
     VIEW 4: CONCEPTUAL QUIZ (12 SOAL)
     ====================================================================== */
  function renderQuiz(root) {
    const answered = Object.keys(state.quiz).length;
    const correct = DATA.quiz.filter((q, i) => state.quiz[i] === q.ans).length;

    root.innerHTML = `
      <span class="eyebrow">EVALUASI PEMAHAMAN · +25 XP / SOAL</span>
      <h1 class="page-title">Kuis Konsep Cybersecurity</h1>
      <div class="accent-bar"></div>
      <div class="flex-between">
        <p class="page-subtitle">Uji pemahamamu terhadap seluruh 6 kategori CTF Kaliber 2027 beserta pembahasannya.</p>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="tag tag-easy">Skor: ${correct} / ${DATA.quiz.length}</span>
          <span class="tag tag-cyan">Terjawab: ${answered}/${DATA.quiz.length}</span>
          ${answered > 0 ? '<button class="lab-mini-btn" id="quizResetBtn">Ulangi Kuis</button>' : ''}
        </div>
      </div>

      <div class="mt-24">
        ${DATA.quiz
          .map((q, idx) => {
            const picked = state.quiz[idx];
            const isAnswered = picked !== undefined;
            return `
              <div class="quiz-card">
                <div class="challenge-meta">
                  <span class="tag tag-cyan">Soal ${idx + 1}</span>
                  <span class="tag tag-medium">${esc(q.cat)}</span>
                </div>
                <h3 style="margin:6px 0 0;font-size:16.5px;">${fmt(q.q)}</h3>
                <div class="quiz-options">
                  ${q.options
                    .map((opt, oi) => {
                      let cls = '';
                      if (isAnswered) {
                        if (oi === q.ans) cls = 'correct';
                        else if (oi === picked) cls = 'wrong';
                      }
                      return `<button type="button" class="quiz-opt ${cls}" data-q="${idx}" data-opt="${oi}" ${isAnswered ? 'disabled' : ''}>${String.fromCharCode(65 + oi)}. ${fmt(opt)}</button>`;
                    })
                    .join('')}
                </div>
                ${
                  isAnswered
                    ? `<div class="quiz-explain"><strong>${picked === q.ans ? '✓ Benar!' : '✗ Kurang tepat.'}</strong> ${fmt(q.explain)}</div>`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      </div>
    `;

    root.querySelectorAll('[data-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qi = parseInt(btn.getAttribute('data-q'), 10);
        const oi = parseInt(btn.getAttribute('data-opt'), 10);
        state.quiz[qi] = oi;
        saveState();
        renderQuiz(root);
      });
    });

    const resetBtn = root.querySelector('#quizResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.quiz = {};
        saveState();
        renderQuiz(root);
      });
    }
  }

  /* ======================================================================
     VIEW 5: CHEATSHEET RINGKAS
     ====================================================================== */
  function renderCheatsheet(root) {
    root.innerHTML = `
      <span class="eyebrow">REFERENSI CEPAT 1 HALAMAN</span>
      <h1 class="page-title">Cheatsheet CTF Pemula</h1>
      <div class="accent-bar"></div>
      <p class="page-subtitle">Rangkuman alur triase cepat per kategori, tabel ciri encoding, dan daftar magic bytes yang paling sering muncul.</p>

      <div class="cheat-grid mt-24">
        <div class="card">
          <h3 class="card-title">Pola Mengenali Encoding dalam 5 Detik</h3>
          <table class="cmd-table">
            <thead><tr><th>Format</th><th>Ciri Utama</th><th>Contoh</th></tr></thead>
            <tbody>
              <tr><td><strong>ASCII Decimal</strong></td><td>Angka 32–126 dipisah spasi</td><td><code>75 97 108 123</code></td></tr>
              <tr><td><strong>Hexadecimal</strong></td><td>Pasangan <code>0-9</code> &amp; <code>a-f</code></td><td><code>54 34 48 75</code></td></tr>
              <tr><td><strong>Binary</strong></td><td>Hanya <code>0</code>/<code>1</code> (per 8 bit)</td><td><code>01001011</code></td></tr>
              <tr><td><strong>Base64</strong></td><td><code>A-Za-z0-9+/</code> akhir <code>=</code></td><td><code>S2FsaWJl...</code></td></tr>
              <tr><td><strong>Caesar / ROT13</strong></td><td>Huruf bergeser, <code>{}</code> &amp; angka tetap</td><td><code>Rhspily{...}</code></td></tr>
            </tbody>
          </table>
        </div>

        <div class="card">
          <h3 class="card-title">Alur Investigasi Cepat 6 Kategori</h3>
          <table class="cmd-table">
            <thead><tr><th>Kategori</th><th>Langkah Pertama</th></tr></thead>
            <tbody>
              <tr><td><strong>01 Web</strong></td><td><code>Ctrl+U</code> → F12 (Elements, Sources, Console)</td></tr>
              <tr><td><strong>02 Binary</strong></td><td><code>ls -la</code> → <code>file</code> → <code>strings</code> → <code>chmod +x</code></td></tr>
              <tr><td><strong>03 Crypto</strong></td><td>Cek ciri encoding / known-plaintext <code>Kaliber{</code></td></tr>
              <tr><td><strong>04 Forensics</strong></td><td><code>file</code> → <code>exiftool</code> → <code>strings</code> / cek ekor EOF</td></tr>
              <tr><td><strong>05 Misc</strong></td><td>Baca instruksi teliti → susun urutan konversi</td></tr>
              <tr><td><strong>06 Reverse</strong></td><td>Uji input dinamis → <code>strings</code> → decompiler</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card mt-18">
        <h3 class="card-title">Tabel Magic Bytes Populer (Tanda Tangan File Asli)</h3>
        <div style="overflow-x:auto;">
          <table class="cmd-table">
            <thead><tr><th>Tipe File</th><th>Header Hex</th><th>ASCII</th><th>Catatan Forensics</th></tr></thead>
            <tbody>
              ${DATA.magicBytes
                .map(
                  (m) => `<tr><td><strong>${esc(m.type)}</strong></td><td><code>${esc(m.hex)}</code></td><td><code>${esc(m.ascii)}</code></td><td>${esc(m.note)}</td></tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCurrentView() {
    const root = document.getElementById('appRoot');
    if (currentRoute === 'home') return renderHome(root);
    if (currentRoute === 'toolkit') return renderToolkit(root);
    if (currentRoute === 'quiz') return renderQuiz(root);
    if (currentRoute === 'cheatsheet') return renderCheatsheet(root);
    const mod = DATA.modules.find((m) => m.id === currentRoute);
    if (mod) return renderModule(root, mod);
    renderHome(root);
  }

  /* Inline safe reset confirmation (no browser confirm dialog) */
  function setupResetControl() {
    const wrap = document.getElementById('resetWrap');
    function showIdle() {
      wrap.innerHTML = `<button type="button" class="btn-ghost-sm" id="resetAskBtn">Reset Progres</button>`;
      document.getElementById('resetAskBtn').addEventListener('click', showConfirm);
    }
    function showConfirm() {
      wrap.innerHTML = `
        <button type="button" class="btn-ghost-sm" style="border-color:var(--accent-red);color:var(--accent-red);" id="resetYesBtn">Yakin Reset?</button>
        <button type="button" class="btn-ghost-sm" id="resetNoBtn">Batal</button>
      `;
      document.getElementById('resetYesBtn').addEventListener('click', () => {
        state = defaultState();
        saveState();
        renderCurrentView();
        showIdle();
        showToast('Progres telah direset.');
      });
      document.getElementById('resetNoBtn').addEventListener('click', showIdle);
    }
    showIdle();
  }

  /* Bootstrap */
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.sidebar-nav .nav-btn[data-route]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.getAttribute('data-route')));
    });
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebarBackdrop').classList.toggle('open');
    });
    document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileMenu);

    setupResetControl();
    updateSidebarStats();
    renderCurrentView();
  });
})();
