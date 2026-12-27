/* ==========================================================================
   Kaliber Lab — Interactive Lab Engines
   Safe client-side simulators for Web, Binary, Forensics, Crypto & Reverse
   ========================================================================== */

(function (global) {
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Safe inline formatter: escapes HTML first, then renders `code` and **bold** */
  function fmt(str) {
    return esc(str)
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  function safeAtob(s) {
    try {
      const bin = atob(s.trim());
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    } catch (e) {
      return null;
    }
  }

  function caesarShift(text, shift) {
    const s = ((shift % 26) + 26) % 26;
    return String(text).replace(/[a-zA-Z]/g, (ch) => {
      const base = ch >= 'a' ? 97 : 65;
      return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
    });
  }

  /* ======================================================================
     Virtual Terminal Filesystems & Command Handlers
     ====================================================================== */
  const TERMINALS = {
    P1: {
      title: 'kali@kaliber:~/pwn-01',
      quickCmds: ['ls -la', 'file vault_cek', 'strings vault_cek', './vault_cek'],
      files: {
        vault_cek: { perms: '-rwxr-xr-x', size: 16480, exec: true }
      },
      banner: 'Terminal simulasi siap. Ketik `help` untuk melihat daftar perintah.',
      run(cmd, state) {
        const parts = cmd.trim().split(/\s+/);
        const op = parts[0];
        const arg = parts[1] || '';

        if (op === 'help') {
          return 'Perintah tersedia: ls, ls -la, file <file>, chmod +x <file>, strings <file>, ./<file>, clear';
        }
        if (op === 'ls') {
          const f = state.files.vault_cek;
          return arg === '-la' || arg === '-l'
            ? `${f.perms} 1 kali kali ${f.size} Dec 27 10:00 vault_cek`
            : 'vault_cek';
        }
        if (op === 'file') {
          if (arg === 'vault_cek') return 'vault_cek: ELF 64-bit LSB pie executable, x86-64, dynamically linked, not stripped';
          return arg ? `file: ${esc(arg)}: tidak ditemukan.` : 'Usage: file <namafile>';
        }
        if (op === 'strings') {
          if (arg === 'vault_cek') {
            return [
              '/lib64/ld-linux-x86-64.so.2',
              'libc.so.6',
              'puts',
              'scanf',
              'strcmp',
              '=== VAULT CHECKER v1 ===',
              'Enter passcode:',
              '%31s',
              'k0d3_d4s4r_01',
              'Access granted!',
              'Kaliber{str1ngs_b1n4ry_t3rb4c4}',
              'Access denied.'
            ].join('\n');
          }
          return arg ? `strings: '${esc(arg)}': No such file` : 'Usage: strings <namafile>';
        }
        if (op === './vault_cek') {
          return arg === 'k0d3_d4s4r_01'
            ? '=== VAULT CHECKER v1 ===\nAccess granted!\nKaliber{str1ngs_b1n4ry_t3rb4c4}'
            : '=== VAULT CHECKER v1 ===\nEnter passcode: ' + (arg || '(kosong)') + '\nAccess denied. Coba cek isi file dengan `strings vault_cek`!';
        }
        if (op === 'chmod') {
          return 'File vault_cek sudah memiliki izin eksekusi (+x).';
        }
        return `bash: ${esc(op)}: perintah tidak dikenali. Ketik \`help\`.`;
      }
    },

    P2: {
      title: 'kali@kaliber:~/pwn-02',
      quickCmds: ['ls -la', 'file gatekeeper', 'strings gatekeeper', './gatekeeper test'],
      files: {
        gatekeeper: { perms: '-rwxr-xr-x', size: 17120, exec: true }
      },
      banner: 'Jalankan `strings gatekeeper` untuk mencari keyword validasi lalu uji `./gatekeeper <keyword>`.',
      run(cmd, state) {
        const parts = cmd.trim().split(/\s+/);
        const op = parts[0];
        const arg = parts[1] || '';

        if (op === 'help') {
          return 'Perintah tersedia: ls, ls -la, file <file>, strings <file>, ./gatekeeper <keyword>, clear';
        }
        if (op === 'ls') {
          const f = state.files.gatekeeper;
          return arg === '-la' || arg === '-l'
            ? `${f.perms} 1 kali kali ${f.size} Dec 27 10:05 gatekeeper`
            : 'gatekeeper';
        }
        if (op === 'file') {
          if (arg === 'gatekeeper') return 'gatekeeper: ELF 64-bit LSB executable, x86-64, stripped';
          return arg ? `file: ${esc(arg)}: tidak ditemukan.` : 'Usage: file <namafile>';
        }
        if (op === 'strings') {
          if (arg === 'gatekeeper') {
            return [
              'libc.so.6',
              'strcmp',
              'Usage: ./gatekeeper <keyword>',
              'umm_sentinel',
              'Memeriksa akses...',
              'Access granted! Membuka flag runtime...',
              'Access denied.'
            ].join('\n');
          }
          return arg ? `strings: '${esc(arg)}': No such file` : 'Usage: strings <namafile>';
        }
        if (op === './gatekeeper') {
          if (!arg) return 'Usage: ./gatekeeper <keyword>';
          if (arg === 'umm_sentinel') {
            return 'Memeriksa akses...\nAccess granted!\nOutput: Kaliber{l0g1k4_k0nd1s1_t3rbuk4}';
          }
          return `Memeriksa "${esc(arg)}"...\nAccess denied. Keyword tidak cocok dengan percabangan di binary.`;
        }
        return `bash: ${esc(op)}: perintah tidak dikenali. Ketik \`help\`.`;
      }
    },

    P3: {
      title: 'kali@kaliber:~/pwn-03',
      quickCmds: ['ls -la', 'file misteri', 'strings misteri', 'chmod +x misteri', './misteri'],
      files: {
        misteri: { perms: '-rw-r--r--', size: 18440, exec: false }
      },
      banner: 'Cek izin file dengan `ls -la`, inspeksi `strings misteri`, decode tokennya, lalu jalankan.',
      run(cmd, state) {
        const parts = cmd.trim().split(/\s+/);
        const op = parts[0];
        const arg = parts[1] || '';

        if (op === 'help') {
          return 'Perintah tersedia: ls, ls -la, file <file>, chmod +x <file>, strings <file>, echo <b64> | base64 -d, ./misteri <pass>, clear';
        }
        if (op === 'ls') {
          const f = state.files.misteri;
          return arg === '-la' || arg === '-l'
            ? `${f.perms} 1 kali kali ${f.size} Dec 27 10:12 misteri`
            : 'misteri';
        }
        if (op === 'file') {
          if (arg === 'misteri') return 'misteri: ELF 64-bit LSB pie executable, x86-64';
          return arg ? `file: ${esc(arg)}: tidak ditemukan.` : 'Usage: file <namafile>';
        }
        if (op === 'chmod' && parts[1] === '+x' && parts[2] === 'misteri') {
          state.files.misteri.exec = true;
          state.files.misteri.perms = '-rwxr-xr-x';
          return 'Izin eksekusi ditambahkan: -rwxr-xr-x misteri';
        }
        if (op === 'strings') {
          if (arg === 'misteri') {
            return [
              'libc.so.6',
              'base64_decode_stub',
              'Passcode (encoded):',
              'a3VuYzFfcHduXzAz',
              'Usage: ./misteri <passcode>',
              'Mantap! Verifikasi lolos.',
              'Passcode salah.'
            ].join('\n');
          }
          return arg ? `strings: '${esc(arg)}': No such file` : 'Usage: strings <namafile>';
        }
        if (cmd.includes('base64') && cmd.includes('-d')) {
          const m = cmd.match(/echo\s+['"]?([A-Za-z0-9+/=]+)['"]?\s*\|\s*base64\s+-d/);
          if (m) {
            const dec = safeAtob(m[1]);
            return dec !== null ? dec : 'base64: invalid input';
          }
          return 'Gunakan format: echo a3VuYzFfcHduXzAz | base64 -d';
        }
        if (op === './misteri') {
          if (!state.files.misteri.exec) {
            return 'bash: ./misteri: Permission denied\n(Hint: jalankan `chmod +x misteri` terlebih dahulu!)';
          }
          if (!arg) return 'Usage: ./misteri <passcode>';
          if (arg === 'kunc1_pwn_03') {
            return 'Mantap! Verifikasi lolos.\nFlag: Kaliber{b1n4ry_b4s1c_m4st3r}';
          }
          return `Passcode "${esc(arg)}" salah. Decode string Base64 dari \`strings misteri\` dulu!`;
        }
        return `bash: ${esc(op)}: perintah tidak dikenali. Ketik \`help\`.`;
      }
    },

    F1: {
      title: 'kali@kaliber:~/forensics-01',
      quickCmds: ['ls -la', 'file banner_kaliber.jpg', 'exiftool banner_kaliber.jpg'],
      files: { 'banner_kaliber.jpg': true },
      banner: 'Kamu juga bisa mengunduh file aslinya di bawah lalu drop ke Decoder & File Inspector!',
      run(cmd) {
        const parts = cmd.trim().split(/\s+/);
        const op = parts[0];
        const arg = parts[1] || '';
        if (op === 'help') return 'Perintah tersedia: ls, ls -la, file <file>, exiftool <file>, strings <file>, clear';
        if (op === 'ls') return arg === '-la' || arg === '-l' ? '-rw-r--r-- 1 kali kali 784 Dec 27 banner_kaliber.jpg' : 'banner_kaliber.jpg';
        if (op === 'file' && arg === 'banner_kaliber.jpg') return 'banner_kaliber.jpg: JPEG image data, JFIF standard 1.01';
        if (op === 'exiftool' && arg === 'banner_kaliber.jpg') {
          return [
            'File Name     : banner_kaliber.jpg',
            'MIME Type     : image/jpeg',
            'File Type     : JPEG',
            'Comment       : Author: Kaliber2027 | Note: Kaliber{m3t4d4t4_j4ng4n_lup4}'
          ].join('\n');
        }
        if (op === 'strings' && arg === 'banner_kaliber.jpg') {
          return 'JFIF\nAuthor: Kaliber2027 | Note: Kaliber{m3t4d4t4_j4ng4n_lup4}\n(Hint: metadata JPEG ini juga bisa dibaca rapi dengan `exiftool`!)';
        }
        return `bash: ${esc(cmd)}: tidak ada output / perintah tidak dikenali. Ketik \`help\`.`;
      }
    },

    F2: {
      title: 'kali@kaliber:~/forensics-02',
      quickCmds: ['ls -la', 'file catatan_aman.txt', 'xxd catatan_aman.txt', 'exiftool catatan_aman.txt'],
      files: { 'catatan_aman.txt': true },
      banner: 'Jangan tertipu ekstensi `.txt`! Cek header byte & tipe aslinya.',
      run(cmd) {
        const parts = cmd.trim().split(/\s+/);
        const op = parts[0];
        const arg = parts[1] || '';
        if (op === 'help') return 'Perintah tersedia: ls, ls -la, cat <file>, file <file>, xxd <file>, exiftool <file>, strings <file>, clear';
        if (op === 'ls') return arg === '-la' || arg === '-l' ? '-rw-r--r-- 1 kali kali 1280 Dec 27 catatan_aman.txt' : 'catatan_aman.txt';
        if (op === 'cat' && arg === 'catatan_aman.txt') return '.PNG\r\n\x1a\n....IHDR....(data biner tidak terbaca sebagai teks biasa!)';
        if (op === 'file' && arg === 'catatan_aman.txt') return 'catatan_aman.txt: PNG image data, 160 x 100, 8-bit/color RGB, non-interlaced';
        if (op === 'xxd' && arg === 'catatan_aman.txt') {
          return [
            '00000000: 8950 4e47 0d0a 1a0a 0000 000d 4948 4452  .PNG........IHDR',
            '00000010: 0000 00a0 0000 0064 0802 0000 00.. ....  .......d........',
            '(Magic bytes 89 50 4E 47 = File PNG asli!)'
          ].join('\n');
        }
        if (op === 'exiftool' && arg === 'catatan_aman.txt') {
          return [
            'File Name     : catatan_aman.txt',
            'MIME Type     : image/png',
            'Image Size    : 160 x 100',
            'Author        : LSO Kaliber Forensics Lab',
            'Comment       : Kaliber{m4g1c_byt3s_g4k_b0h0ng}'
          ].join('\n');
        }
        if (op === 'strings' && arg === 'catatan_aman.txt') {
          return 'IHDR\ntEXtAuthor\nLSO Kaliber Forensics Lab\ntEXtComment\nKaliber{m4g1c_byt3s_g4k_b0h0ng}\nIDAT\nIEND';
        }
        return `bash: ${esc(cmd)}: perintah tidak dikenali. Ketik \`help\`.`;
      }
    },

    F3: {
      title: 'kali@kaliber:~/forensics-03',
      quickCmds: ['ls -la', 'exiftool arsip_akhir.jpg', 'tail arsip_akhir.jpg', 'strings arsip_akhir.jpg'],
      files: { 'arsip_akhir.jpg': true },
      banner: 'Metadata JPEG bersih — periksa bagian akhir (ekor) file setelah EOF `FF D9`.',
      run(cmd) {
        const parts = cmd.trim().split(/\s+/);
        const op = parts[0];
        const arg = parts[1] || '';
        if (op === 'help') return 'Perintah tersedia: ls, ls -la, file <file>, exiftool <file>, tail <file>, strings <file>, clear';
        if (op === 'ls') return arg === '-la' || arg === '-l' ? '-rw-r--r-- 1 kali kali 854 Dec 27 arsip_akhir.jpg' : 'arsip_akhir.jpg';
        if (op === 'file' && arg === 'arsip_akhir.jpg') return 'arsip_akhir.jpg: JPEG image data, JFIF standard 1.01';
        if (op === 'exiftool' && arg === 'arsip_akhir.jpg') {
          return [
            'File Name     : arsip_akhir.jpg',
            'MIME Type     : image/jpeg',
            'Comment       : Poster acara resmi - tidak ada rahasia di metadata ini.'
          ].join('\n');
        }
        if ((op === 'tail' && cmd.includes('arsip_akhir.jpg')) || (op === 'strings' && arg === 'arsip_akhir.jpg')) {
          return [
            '... [FF D9 - Penanda Akhir JPEG] ...',
            '---DATA_EKOR_TERSEMBUNYI---',
            'Pesan rahasia: Kaliber{t3rs3mbuny1_d1_3k0r}'
          ].join('\n');
        }
        return `bash: ${esc(cmd)}: perintah tidak dikenali. Ketik \`help\`.`;
      }
    },

    R1: {
      title: 'kali@kaliber:~/reverse-01',
      quickCmds: ['ls -la', 'file cek_lisensi', 'strings cek_lisensi', './cek_lisensi test'],
      files: { cek_lisensi: { perms: '-rwxr-xr-x', size: 15920, exec: true } },
      banner: 'Periksa isi binary `cek_lisensi` untuk mencari logika validasi serial.',
      run(cmd) {
        const parts = cmd.trim().split(/\s+/);
        const op = parts[0];
        const arg = parts[1] || '';
        if (op === 'help') return 'Perintah tersedia: ls, ls -la, file <file>, strings <file>, ./cek_lisensi <serial>, clear';
        if (op === 'ls') return arg === '-la' || arg === '-l' ? '-rwxr-xr-x 1 kali kali 15920 Dec 27 cek_lisensi' : 'cek_lisensi';
        if (op === 'file' && arg === 'cek_lisensi') return 'cek_lisensi: ELF 64-bit LSB executable, x86-64';
        if (op === 'strings' && arg === 'cek_lisensi') {
          return [
            '=== LICENSE CHECK ===',
            'Masukkan serial:',
            'strcmp',
            'KAL-2027-REV',
            'Lisensi valid! Flag:',
            'Kaliber{r3v3rs3_d4s4r_str1ng}',
            'Lisensi tidak cocok.'
          ].join('\n');
        }
        if (op === './cek_lisensi') {
          if (arg === 'KAL-2027-REV') {
            return 'Lisensi valid!\nFlag: Kaliber{r3v3rs3_d4s4r_str1ng}';
          }
          return 'Lisensi tidak cocok. Coba cek perbandingan di `strings cek_lisensi`.';
        }
        return `bash: ${esc(cmd)}: perintah tidak dikenali. Ketik \`help\`.`;
      }
    }
  };

  /* Render Interactive Terminal Lab */
  function renderTerminalLab(ch) {
    const cfg = TERMINALS[ch.terminalId];
    return `
      <div class="lab-workbench" data-terminal="${ch.terminalId}">
        <div class="lab-toolbar">
          <div class="lab-toolbar-title">
            <span class="term-dots"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span></span>
            <span>${esc(cfg.title)}</span>
          </div>
          <div class="lab-toolbar-actions">
            <button type="button" class="lab-mini-btn" data-term-clear="${ch.terminalId}">Clear</button>
          </div>
        </div>
        <div class="lab-screen">
          <div class="lab-console-out" id="term-out-${ch.terminalId}"><span class="t-muted">${esc(cfg.banner)}</span></div>
          <form class="lab-input-row" data-term-form="${ch.terminalId}">
            <span class="lab-prompt">kali@kaliber:~$</span>
            <input type="text" class="lab-cmd-input" id="term-in-${ch.terminalId}" placeholder="ketik perintah (mis. help)" autocomplete="off" spellcheck="false" />
          </form>
          <div class="lab-quick-cmds">
            ${cfg.quickCmds.map((c) => `<button type="button" class="quick-chip" data-term-quick="${ch.terminalId}" data-cmd="${esc(c)}">${esc(c)}</button>`).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* Render Interactive Web Exploitation Labs */
  function renderWebLab(ch) {
    if (ch.labType === 'web-w1') {
      return `
        <div class="lab-workbench">
          <div class="lab-toolbar">
            <div class="lab-toolbar-title">
              <span class="term-dots"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span></span>
              <span>Simulasi Browser · portal-pengumuman.local</span>
            </div>
            <div class="lab-toolbar-actions">
              <button type="button" class="lab-mini-btn active" data-wtab="w1" data-view="preview">Preview</button>
              <button type="button" class="lab-mini-btn" data-wtab="w1" data-view="source">View Source (HTML)</button>
            </div>
          </div>
          <div class="lab-screen">
            <div id="w1-preview" class="mock-site">
              <h4>Portal Pengumuman Tim</h4>
              <p class="text-sm" style="color:var(--text-secondary);margin:0;">
                Halaman ini sedang dalam tahap migrasi. Semua informasi sensitif sudah dihapus dari tampilan utama browser.
              </p>
            </div>
            <pre id="w1-source" style="display:none;margin:0;white-space:pre-wrap;">&lt;!DOCTYPE html&gt;
&lt;html lang="id"&gt;
&lt;body&gt;
  &lt;main class="card"&gt;
    &lt;h1&gt;Portal Pengumuman Tim&lt;/h1&gt;
    &lt;p&gt;Halaman ini sedang dalam tahap migrasi...&lt;/p&gt;

    <span class="t-green">&lt;!--
      TODO (Hapus sebelum rilis!):
      Token arsip sementara: Kaliber{h7ml_c0mm3nt_t3rl1h4t}
    --&gt;</span>
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</pre>
          </div>
        </div>
      `;
    }

    if (ch.labType === 'web-w2') {
      return `
        <div class="lab-workbench">
          <div class="lab-toolbar">
            <div class="lab-toolbar-title">
              <span class="term-dots"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span></span>
              <span>Simulasi DevTools · login-rahasia.local</span>
            </div>
            <div class="lab-toolbar-actions">
              <button type="button" class="lab-mini-btn active" data-wtab="w2" data-view="preview">Preview</button>
              <button type="button" class="lab-mini-btn" data-wtab="w2" data-view="sources">Sources (app.js)</button>
              <button type="button" class="lab-mini-btn" data-wtab="w2" data-view="console">Console</button>
            </div>
          </div>
          <div class="lab-screen">
            <div id="w2-preview" class="mock-site">
              <h4>Login Dashboard Rahasia</h4>
              <p class="text-sm" style="color:var(--text-secondary);margin:0 0 10px;">
                Halaman ini memuat bundle <code>app.js</code>. Periksa tab <strong>Sources</strong> lalu decode di tab <strong>Console</strong>!
              </p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <input type="password" id="w2-pin" placeholder="PIN akses..." />
                <button type="button" class="btn-secondary" id="w2-login-btn">Masuk</button>
              </div>
              <div id="w2-login-msg" class="text-sm mono mt-12" style="color:var(--accent-amber);"></div>
            </div>
            <pre id="w2-sources" style="display:none;margin:0;white-space:pre-wrap;"><span class="t-muted">// app.js — dikirim utuh ke browser klien</span>
function getInternalBadge() {
  return atob('<span class="t-amber">S2FsaWJlcntiNHMzNjRfZDFfanNfYnVrNG5fM25rcjFwczF9</span>');
}

function checkLogin(pin) {
  if (pin === 'kaliber-2027') return 'Login OK! Cek getInternalBadge()';
  return 'PIN salah.';
}</pre>
            <div id="w2-console" style="display:none;">
              <div class="lab-console-out" id="w2-con-out"><span class="t-muted">// Mini JS Console — coba: getInternalBadge() atau atob('...')</span></div>
              <form class="lab-input-row" id="w2-con-form">
                <span class="lab-prompt" style="color:var(--accent-cyan);">&gt;</span>
                <input type="text" class="lab-cmd-input" id="w2-con-in" placeholder="atob('S2FsaWJlcnt...')" autocomplete="off" spellcheck="false" />
              </form>
              <div class="lab-quick-cmds">
                <button type="button" class="quick-chip" data-w2-quick="getInternalBadge()">getInternalBadge()</button>
                <button type="button" class="quick-chip" data-w2-quick="atob('S2FsaWJlcntiNHMzNjRfZDFfanNfYnVrNG5fM25rcjFwczF9')">atob('S2FsaWJl...')</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // web-w3
    return `
      <div class="lab-workbench">
        <div class="lab-toolbar">
          <div class="lab-toolbar-title">
            <span class="term-dots"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span></span>
            <span>Simulasi DevTools · klaim-sertifikat.local</span>
          </div>
          <div class="lab-toolbar-actions">
            <button type="button" class="lab-mini-btn active" data-wtab="w3" data-view="preview">Preview</button>
            <button type="button" class="lab-mini-btn" data-wtab="w3" data-view="elements">Elements (DOM)</button>
          </div>
        </div>
        <div class="lab-screen">
          <div id="w3-preview" class="mock-site">
            <h4>Portal Klaim Sertifikat</h4>
            <p class="text-sm" style="color:var(--text-secondary);margin:0 0 10px;">
              Hanya peran <code>admin</code> yang diizinkan mengambil token. Saat ini hidden input <code>role</code> bernilai <strong id="w3-role-display" style="color:var(--accent-amber);">guest</strong>.
            </p>
            <button type="button" class="btn-secondary" id="w3-submit-btn">Cek Hak Akses</button>
            <div id="w3-result" class="text-sm mono mt-12" style="color:var(--text-muted);">Menunggu pemeriksaan...</div>
          </div>
          <div id="w3-elements" style="display:none;">
            <div style="white-space:pre-wrap;line-height:1.8;">&lt;form id="claimForm"&gt;
  &lt;input type="text" name="username" value="peserta_umm" /&gt;
  <span class="t-amber">&lt;input type="hidden" name="role" value="</span><input id="w3-dom-role" type="text" value="guest" style="width:92px;background:#1a1e24;border:1px solid var(--accent-cyan);color:var(--accent-green);font-family:var(--font-mono);padding:2px 6px;border-radius:4px;" /><span class="t-amber">" /&gt;</span>
  &lt;button type="submit"&gt;Cek Hak Akses&lt;/button&gt;
&lt;/form&gt;</div>
            <p class="text-sm mt-12" style="color:var(--text-muted);margin-bottom:0;">
              ↑ Ubah nilai atribut <code>value</code> di atas (mis. jadi <code>admin</code>), lalu kembali ke tab <strong>Preview</strong> dan klik <strong>Cek Hak Akses</strong>!
            </p>
          </div>
        </div>
      </div>
    `;
  }

  /* Render Crypto / Misc Payload Labs */
  function renderPayloadLab(ch) {
    if (ch.labType === 'caesar') {
      return `
        <div class="lab-workbench">
          <div class="lab-toolbar">
            <div class="lab-toolbar-title">
              <span>${esc(ch.payloadLabel)}</span>
            </div>
            <div class="lab-toolbar-actions">
              <button type="button" class="lab-mini-btn" data-send-toolkit="${esc(ch.payload)}" data-toolkit-hint="caesar">Kirim ke Toolkit</button>
            </div>
          </div>
          <div class="lab-screen">
            <div class="cipher-box">${esc(ch.payload)}</div>
            <div style="display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap;">
              <label for="caesar-${ch.id}" class="text-sm mono" style="color:var(--accent-cyan);">Geser (Shift): <strong id="caesar-val-${ch.id}">0</strong></label>
              <input type="range" id="caesar-${ch.id}" min="-25" max="25" value="0" style="flex:1;min-width:160px;accent-color:var(--accent-coral);" data-caesar-id="${ch.id}" data-caesar-src="${esc(ch.payload)}" />
            </div>
            <div class="cipher-box mt-12" style="border-color:rgba(110,231,135,0.35);color:var(--accent-green);" id="caesar-out-${ch.id}">${esc(ch.payload)}</div>
          </div>
        </div>
      `;
    }

    return `
      <div class="lab-workbench">
        <div class="lab-toolbar">
          <div class="lab-toolbar-title">
            <span>${esc(ch.payloadLabel)}</span>
          </div>
          <div class="lab-toolbar-actions">
            <button type="button" class="lab-mini-btn" data-copy-text="${esc(ch.payload)}">Salin</button>
            <button type="button" class="lab-mini-btn active" data-send-toolkit="${esc(ch.payload)}" data-toolkit-hint="${ch.payloadMode || ''}">Kirim ke Toolkit →</button>
          </div>
        </div>
        <div class="lab-screen">
          <div class="cipher-box">${esc(ch.payload)}</div>
        </div>
      </div>
    `;
  }

  /* Render Reverse Engineering Black-box (R2) & Decompiler (R3) */
  function renderReverseLab(ch) {
    if (ch.labType === 're-blackbox') {
      return `
        <div class="lab-workbench">
          <div class="lab-toolbar">
            <div class="lab-toolbar-title">
              <span class="term-dots"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span></span>
              <span>Black-box Program · ./pin_box</span>
            </div>
          </div>
          <div class="lab-screen">
            <div class="lab-console-out" id="r2-out"><span class="t-muted">Masukkan kandidat kunci dan amati perbedaan respon program!</span></div>
            <form class="lab-input-row" id="r2-form">
              <span class="lab-prompt">Input &gt;</span>
              <input type="text" class="lab-cmd-input" id="r2-in" placeholder="contoh: hello" autocomplete="off" spellcheck="false" />
              <button type="submit" class="lab-mini-btn active">Uji Input</button>
            </form>
          </div>
        </div>
      `;
    }

    // re-decompiler (R3)
    const arrStr = ch.targetCodes.join(', ');
    return `
      <div class="lab-workbench">
        <div class="lab-toolbar">
          <div class="lab-toolbar-title">
            <span class="term-dots"><span class="term-dot r"></span><span class="term-dot y"></span><span class="term-dot g"></span></span>
            <span>Decompiler Pseudocode · verify(input)</span>
          </div>
          <div class="lab-toolbar-actions">
            <button type="button" class="lab-mini-btn active" id="r3-minus2-btn">Hitung target[i] - 2</button>
          </div>
        </div>
        <div class="lab-screen">
          <pre style="margin:0;white-space:pre-wrap;">int verify(char *input) {
  int target[] = { <span class="t-amber">${arrStr}</span> };
  int len = 29;

  if (strlen(input) != len) return 0;

  for (int i = 0; i &lt; len; i++) {
    <span class="t-cyan">if ((int)input[i] + 2 != target[i])</span> {
      return 0;
    }
  }
  return 1; <span class="t-green">// Valid! Input adalah flag.</span>
}</pre>
          <div id="r3-calc-out" class="mt-12" style="display:none;">
            <div class="cipher-box" style="color:var(--accent-cyan);border-color:var(--accent-cyan-border);" id="r3-dec-str"></div>
            <div class="mt-12">
              <button type="button" class="lab-mini-btn active" id="r3-send-toolkit">Kirim Angka Decimal ke Toolkit →</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderLabHTML(ch) {
    if (ch.labType === 'terminal') return renderTerminalLab(ch);
    if (ch.labType && ch.labType.startsWith('web-')) return renderWebLab(ch);
    if (ch.labType === 'payload' || ch.labType === 'caesar') return renderPayloadLab(ch);
    if (ch.labType === 're-blackbox' || ch.labType === 're-decompiler') return renderReverseLab(ch);
    return '';
  }

  /* Bind all dynamic lab event handlers after rendering a module */
  function bindLabEvents(root, appHooks) {
    const termStates = {};

    function execTerminal(tid, rawCmd) {
      const cmd = rawCmd.trim();
      const outEl = root.querySelector(`#term-out-${tid}`);
      if (!outEl) return;
      if (!termStates[tid]) {
        termStates[tid] = {
          files: JSON.parse(JSON.stringify(TERMINALS[tid].files))
        };
      }
      if (!cmd) return;
      if (cmd === 'clear') {
        outEl.innerHTML = '';
        return;
      }
      const res = TERMINALS[tid].run(cmd, termStates[tid]);
      outEl.innerHTML += `\n<span class="t-green">kali@kaliber:~$</span> <span class="t-cmd">${esc(cmd)}</span>\n${esc(res)}`;
      outEl.scrollTop = outEl.scrollHeight;
    }

    root.querySelectorAll('[data-term-form]').forEach((form) => {
      const tid = form.getAttribute('data-term-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = root.querySelector(`#term-in-${tid}`);
        execTerminal(tid, inp.value);
        inp.value = '';
      });
    });

    root.querySelectorAll('[data-term-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        execTerminal(btn.getAttribute('data-term-quick'), btn.getAttribute('data-cmd'));
      });
    });

    root.querySelectorAll('[data-term-clear]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const outEl = root.querySelector(`#term-out-${btn.getAttribute('data-term-clear')}`);
        if (outEl) outEl.innerHTML = '';
      });
    });

    // Web tabs (W1, W2, W3)
    root.querySelectorAll('[data-wtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prefix = btn.getAttribute('data-wtab');
        const target = btn.getAttribute('data-view');
        root.querySelectorAll(`[data-wtab="${prefix}"]`).forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        ['preview', 'source', 'sources', 'console', 'elements'].forEach((v) => {
          const el = root.querySelector(`#${prefix}-${v}`);
          if (el) el.style.display = v === target ? 'block' : 'none';
        });
      });
    });

    // W2 login & console
    const w2Btn = root.querySelector('#w2-login-btn');
    if (w2Btn) {
      w2Btn.addEventListener('click', () => {
        const pin = (root.querySelector('#w2-pin').value || '').trim();
        const msg = root.querySelector('#w2-login-msg');
        if (pin === 'kaliber-2027') {
          msg.style.color = 'var(--accent-green)';
          msg.textContent = 'Login OK! Cek fungsi getInternalBadge() di tab Sources / Console.';
        } else {
          msg.style.color = 'var(--accent-red)';
          msg.textContent = 'PIN salah. Coba inspeksi tab Sources (app.js) dan Console!';
        }
      });
    }

    const w2Out = root.querySelector('#w2-con-out');
    function runW2Console(raw) {
      const expr = raw.trim();
      if (!expr || !w2Out) return;
      let result = '';
      if (expr === 'clear') {
        w2Out.innerHTML = '';
        return;
      } else if (expr === 'getInternalBadge()' || expr === 'getInternalBadge') {
        result = `'${safeAtob('S2FsaWJlcntiNHMzNjRfZDFfanNfYnVrNG5fM25rcjFwczF9')}'`;
      } else if (/^atob\(\s*['"]([A-Za-z0-9+/=]+)['"]\s*\)$/.test(expr)) {
        const m = expr.match(/^atob\(\s*['"]([A-Za-z0-9+/=]+)['"]\s*\)$/);
        const decoded = safeAtob(m[1]);
        result = decoded !== null ? `'${decoded}'` : 'DOMException: Invalid base64 string';
      } else {
        result = "Gunakan: getInternalBadge() atau atob('STRING_BASE64')";
      }
      w2Out.innerHTML += `\n<span class="t-cmd">&gt; ${esc(expr)}</span>\n<span class="t-green">&lt; ${esc(result)}</span>`;
      w2Out.scrollTop = w2Out.scrollHeight;
    }

    const w2Form = root.querySelector('#w2-con-form');
    if (w2Form) {
      w2Form.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = root.querySelector('#w2-con-in');
        runW2Console(inp.value);
        inp.value = '';
      });
    }
    root.querySelectorAll('[data-w2-quick]').forEach((btn) => {
      btn.addEventListener('click', () => runW2Console(btn.getAttribute('data-w2-quick')));
    });

    // W3 DOM role tamper
    const w3Dom = root.querySelector('#w3-dom-role');
    const w3RoleDisp = root.querySelector('#w3-role-display');
    const w3Submit = root.querySelector('#w3-submit-btn');
    const w3Result = root.querySelector('#w3-result');
    if (w3Dom && w3RoleDisp) {
      w3Dom.addEventListener('input', () => {
        w3RoleDisp.textContent = w3Dom.value || '(kosong)';
      });
    }
    if (w3Submit && w3Dom && w3Result) {
      w3Submit.addEventListener('click', () => {
        const r = w3Dom.value.trim().toLowerCase();
        if (r === 'admin') {
          w3Result.style.color = 'var(--accent-green)';
          w3Result.textContent = 'Akses diterima (validasi klien berhasil dilewati!): Kaliber{cl13nt_v4l1d4t10n_l3m4h}';
        } else {
          w3Result.style.color = 'var(--accent-red)';
          w3Result.textContent = `Akses ditolak: role="${r}" bukan admin. Coba ubah di tab Elements (DOM)!`;
        }
      });
    }

    // Caesar sliders
    root.querySelectorAll('[data-caesar-id]').forEach((slider) => {
      slider.addEventListener('input', () => {
        const id = slider.getAttribute('data-caesar-id');
        const src = slider.getAttribute('data-caesar-src');
        const shift = parseInt(slider.value, 10) || 0;
        root.querySelector(`#caesar-val-${id}`).textContent = (shift > 0 ? '+' : '') + shift;
        root.querySelector(`#caesar-out-${id}`).textContent = caesarShift(src, shift);
      });
    });

    // Copy & Send to Toolkit buttons
    root.querySelectorAll('[data-copy-text]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appHooks.copyText(btn.getAttribute('data-copy-text'));
      });
    });

    root.querySelectorAll('[data-send-toolkit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appHooks.sendToToolkit(
          btn.getAttribute('data-send-toolkit'),
          btn.getAttribute('data-toolkit-hint')
        );
      });
    });

    // R2 Black-box tester
    const r2Form = root.querySelector('#r2-form');
    if (r2Form) {
      r2Form.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = root.querySelector('#r2-in');
        const out = root.querySelector('#r2-out');
        const val = inp.value.trim();
        if (!val) return;
        let msg = '';
        if (val.length !== 10) {
          msg = `[GAGAL] Panjang input ${val.length} karakter — program mengharapkan tepat 10 karakter!`;
        } else if (!val.startsWith('KAL-')) {
          msg = '[INFO] Panjang 10 karakter OK! Namun 4 karakter awal harus "KAL-".';
        } else if (!val.endsWith('-PRO')) {
          msg = '[INFO] Prefix "KAL-" OK! Namun 4 karakter akhir harus "-PRO".';
        } else if (val.slice(4, 6) !== '99') {
          msg = '[INFO] Format KAL-XX-PRO OK! Dua angka di tengah harus angka dua digit terbesar (99).';
        } else {
          msg = '[SUKSES] Kunci cocok! Output: Kaliber{p0l4_r3sp0n_t3rb4c4}';
        }
        out.innerHTML += `\n<span class="t-cmd">Input: ${esc(val)}</span>\n<span class="${val === 'KAL-99-PRO' ? 't-green' : 't-amber'}">${esc(msg)}</span>`;
        out.scrollTop = out.scrollHeight;
        inp.value = '';
      });
    }

    // R3 Decompiler -2 calculator
    const r3Btn = root.querySelector('#r3-minus2-btn');
    if (r3Btn) {
      r3Btn.addEventListener('click', () => {
        const target = [77, 99, 110, 107, 100, 103, 116, 125, 110, 50, 105, 51, 109, 54, 97, 102, 53, 101, 50, 111, 114, 51, 110, 53, 116, 97, 50, 109, 127];
        const minus2 = target.map((n) => n - 2).join(' ');
        root.querySelector('#r3-dec-str').textContent = minus2;
        root.querySelector('#r3-calc-out').style.display = 'block';
        const sendBtn = root.querySelector('#r3-send-toolkit');
        sendBtn.onclick = () => appHooks.sendToToolkit(minus2, 'decimal');
      });
    }
  }

  global.KALIBER_LABS = {
    esc,
    fmt,
    caesarShift,
    safeAtob,
    renderLabHTML,
    bindLabEvents
  };
})(window);
