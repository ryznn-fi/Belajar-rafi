/* ==========================================================================
   Kaliber Lab — Complete Indonesian CTF Curriculum Data
   Based on the 6 uploaded slides from CTF Kaliber 2027 · LSO Kaliber · UMM
   ========================================================================== */

window.KALIBER_DATA = {
  totalSteps: 24,
  totalChallenges: 18,

  roadmap: [
    {
      phase: 'FASE 1 · FONDASI',
      title: 'Pahami Pola & Encoding',
      desc: 'Mulai dari Cryptography & Miscellaneous: kenali ciri Decimal ASCII, Hexadecimal, Binary, dan Base64 serta biasakan pakai CyberChef / Toolkit.'
    },
    {
      phase: 'FASE 2 · INSPEKSI FILE',
      title: 'Bedah Metadata & Struktur',
      desc: 'Lanjut ke Forensics: jangan percaya nama file atau tampilan luar saja. Cek magic bytes, metadata Exif/COM, dan string tersembunyi di ekor file.'
    },
    {
      phase: 'FASE 3 · SISI KLIEN WEB',
      title: 'Eksplorasi Browser DevTools',
      desc: 'Masuki Web Exploitation: latih refleks membuka View Source, Inspector, Sources, dan Console untuk menemukan celah validasi sisi klien.'
    },
    {
      phase: 'FASE 4 · LOGIKA PROGRAM',
      title: 'Baca Alur Tanpa Source',
      desc: 'Tutup dengan Binary (Pwn dasar) & Reverse Engineering: amati output, string tertanam, dan percabangan logika untuk memahami cara kerja program.'
    }
  ],

  modules: [
    /* ======================================================================
       01 / 06 — WEB EXPLOITATION
       ====================================================================== */
    {
      id: 'web',
      num: '01 / 06',
      shortNum: '01',
      title: 'Web Exploitation',
      tagline: 'Cari celah pada tampilan, HTML, dan JavaScript sisi klien.',
      summary: 'Di level pemula, Web Exploitation berfokus pada apa yang dikirim server ke browser. Semua HTML, CSS, dan JavaScript sisi klien dapat dibaca dan dimodifikasi oleh pengguna.',
      whatToLook: [
        'Parameter tersembunyi (seperti input type="hidden", query URL, atau cookie)',
        'Komentar HTML (<!-- ... -->) atau variabel / fungsi JavaScript yang tertinggal',
        'Validasi lemah yang hanya dijalankan di browser tanpa pengecekan server'
      ],
      tools: ['DevTools', 'View Source', 'CyberChef'],
      slideRef: 'Slide 06 / 16 · web-explo (Inspect Sources / Console)',
      slideTitle: 'DevTools · Sources · index.js',
      slideCode: `// bundle JS
function checkAuth() {
  return atob(
    '<span class="t-amber">S2FsaWJlcntXM2JfRDN2VDAwbHNfQjRzMWN9</span>'
  );
}

<span class="t-cmd">&gt; atob('S2FsaWJlcntXM2JfRDN2VDAwbHNfQjRzMWN9')</span>
<span class="t-green">&lt; 'Kaliber{W3b_D3vT00ls_B4s1c}'</span>`,
      slideFlag: 'Kaliber{W3b_D3vT00ls_B4s1c}',
      slideWalkthrough: 'Pada contoh slide, developer membungkus teks sensitif dengan fungsi Base64 (`atob(...)`) di dalam `index.js`. Karena browser harus menjalankan file JS tersebut, pengguna cukup membuka DevTools → tab Sources untuk menemukan string-nya, lalu memanggil `atob(...)` di Console.',
      concepts: [
        {
          title: 'Prinsip Emas Keamanan Web',
          text: 'Jangan pernah mempercayai input atau validasi dari sisi klien (browser). Browser ada di kendali penuh pengguna — tombol yang disembunyikan, input `hidden`, dan pengecekan `if (role === "admin")` di JavaScript selalu bisa diubah lewat F12.'
        },
        {
          title: 'Base64 Bukan Enkripsi!',
          text: 'Banyak pemula salah mengira teks acak berakhiran `=` sudah aman. Padahal Base64 hanyalah encoding untuk mengubah biner menjadi teks ASCII agar mudah dikirim. Siapa pun bisa membalikkannya dalam 1 detik dengan `atob()` atau CyberChef.'
        }
      ],
      mistakes: [
        'Hanya melihat tampilan halaman utama tanpa membuka Ctrl+U atau F12.',
        'Melewatkan file eksternal di tab Sources / Network (mis. `app.js`, `config.js`).',
        'Mengira peringatan atau pesan error di layar tidak memberi petunjuk teknis.'
      ],
      defense: [
        'Pindahkan seluruh pengecekan hak akses, password, dan token ke backend (server).',
        'Bersihkan komentar internal, kredensial debug, dan endpoint sementara sebelum deploy.',
        'Gunakan otorisasi berbasis sesi/token bertanda tangan di server (mis. HttpOnly cookie).'
      ],
      commands: [
        { cmd: 'Ctrl + U', desc: 'Membuka View Page Source (HTML mentah dari server, termasuk komentar).' },
        { cmd: 'F12 / Ctrl+Shift+I', desc: 'Membuka Chrome/Edge/Firefox DevTools (Elements, Console, Sources, Network).' },
        { cmd: "atob('base64')", desc: 'Decode string Base64 langsung di tab Console browser.' },
        { cmd: "btoa('teks')", desc: 'Encode teks ke Base64 untuk pengujian cepat.' }
      ],
      steps: [
        {
          id: 'web-s1',
          title: 'Biasakan tekan Ctrl+U pada setiap halaman baru',
          desc: 'Pelajari struktur HTML dasar, terutama tag komentar `<!-- ... -->` dan atribut `type="hidden"`.',
          tip: 'Target: Temukan teks yang tidak dirender secara visual di browser.'
        },
        {
          id: 'web-s2',
          title: 'Pahami 4 tab inti DevTools',
          desc: 'Elements (edit DOM/atribut sementara), Console (eksekusi JS & `atob()`), Sources (baca file `.js`), dan Network (pantau request & parameter).',
          tip: 'Target: Navigasi antar tab DevTools tanpa bingung.'
        },
        {
          id: 'web-s3',
          title: 'Latih membaca fungsi validasi JS sederhana',
          desc: 'Cari nama fungsi mencurigakan seperti `checkAuth`, `verify`, `token`, `secret`, atau `flag`.',
          tip: 'Target: Mampu membedakan encoding (`atob`, hex) vs logika `if/else`.'
        },
        {
          id: 'web-s4',
          title: 'Selesaikan 3 Lab Web + coba halaman standalone F12',
          desc: 'Kerjakan simulasi di tab Arena Latihan, lalu buka juga file HTML asli di folder `labs/web/` untuk latihan pakai DevTools browser sungguhan.',
          tip: 'Target: 3/3 tantangan Web Exploitation hijau.'
        }
      ],
      challenges: [
        {
          id: 'W1',
          title: 'Komentar Rahasia di Halaman Migrasi',
          difficulty: 'Dasar',
          xp: 100,
          hash: '10179c4937c43217f1d1aa5f3df244d901e0b9fed2652ad2dd0ca589a2fdf86e',
          desc: 'Sebuah halaman pengumuman terlihat bersih di tampilan utama, tetapi developer lupa membersihkan komentar HTML sebelum rilis. Periksa tab Source HTML atau buka halaman standalone!',
          labType: 'web-w1',
          download: { label: 'Buka Lab F12 Asli (lab1-komentar.html)', href: 'labs/web/lab1-komentar.html', targetBlank: true },
          hints: [
            'Di tampilan Preview memang tidak ada flag. Klik tombol "View Source (HTML)" pada simulasi di atas.',
            'Cari blok komentar yang diawali `<!--` dan diakhiri `-->`.'
          ],
          lesson: 'Komentar HTML tetap dikirim ke browser pengguna dan terlihat oleh siapa saja lewat Ctrl+U atau Inspector. Jangan pernah menaruh kredensial, token, atau catatan sensitif di komentar kode front-end.'
        },
        {
          id: 'W2',
          title: 'Bundle JS & Encoding Base64',
          difficulty: 'Menengah',
          xp: 150,
          hash: '80a10c68175846f3d7879265f583bfe9776c46b46bbd967725c84dba24bdffa1',
          desc: 'Halaman login memuat `app.js` yang menyimpan fungsi `getInternalBadge()` berisi string Base64. Gunakan tab Sources untuk membaca kodenya, lalu decode di Console simulasi atau lewat F12 asli.',
          labType: 'web-w2',
          download: { label: 'Buka Lab F12 Asli (lab2-console.html)', href: 'labs/web/lab2-console.html', targetBlank: true },
          hints: [
            'Buka tab "Sources (app.js)" di simulasi untuk melihat nilai string Base64 di dalam fungsi `getInternalBadge()`.',
            'Beralih ke tab "Console" lalu ketik `atob("STRING_BASE64_NYA")` atau panggil `getInternalBadge()`.'
          ],
          lesson: 'Base64 adalah encoding, bukan enkripsi. Semua data yang dikirim ke JavaScript sisi klien harus dianggap publik.'
        },
        {
          id: 'W3',
          title: 'Parameter Tersembunyi & Validasi Lemah',
          difficulty: 'Menantang',
          xp: 200,
          hash: '3a37bbad83759bd360729f320ed6e19d392f93f67dc88abae0dc7a738efd158f',
          desc: 'Portal klaim sertifikat menolak kamu karena `role="guest"`. Inspeksi DOM/parameter tersembunyi pada tab Elements, ubah nilainya, lalu kirim ulang formulir.',
          labType: 'web-w3',
          download: { label: 'Buka Lab F12 Asli (lab3-validasi.html)', href: 'labs/web/lab3-validasi.html', targetBlank: true },
          hints: [
            'Buka tab "Elements (DOM)" untuk melihat tag `<input type="hidden" name="role" value="guest">`.',
            'Ubah atribut `value` dari `guest` menjadi `admin`, lalu klik "Cek Hak Akses" di tab Preview!'
          ],
          lesson: 'Hidden field (`type="hidden"`) bukan pengaman. Validasi otorisasi dan peran pengguna harus selalu diverifikasi ulang oleh server berdasarkan sesi terautentikasi.'
        }
      ]
    },

    /* ======================================================================
       02 / 06 — BINARY EXPLOITATION (PWN)
       ====================================================================== */
    {
      id: 'pwn',
      num: '02 / 06',
      shortNum: '02',
      title: 'Binary Exploitation (Pwn)',
      tagline: 'Amati perilaku file executable dan string di dalamnya.',
      summary: 'Pada tahap pengenalan CTF, tantangan Binary / Pwn dasar melatih kamu memeriksa tipe file executable, memberi izin jalan, membaca teks tertanam (strings), dan memahami percabangan input/output.',
      whatToLook: [
        'Pola input & output saat program dijalankan dengan berbagai masukan',
        'Percabangan logika (pesan sukses vs gagal, batas panjang input)',
        'Teks tertanam di dalam file binary (password, format flag, petunjuk)'
      ],
      tools: ['Terminal', 'strings', 'file', 'chmod'],
      slideRef: 'Slide 07 / 16 · File: check',
      slideTitle: 'kali@kali:~$ strings check',
      slideCode: `<span class="t-cmd">$ strings check</span>

Enter password:
%49s
<span class="t-amber">sentinel123</span>
<span class="t-green">Access granted!</span>
<span class="t-green">Kaliber{B1n4ry_B4s1c_P4ss}</span>
Access denied.`,
      slideFlag: 'Kaliber{B1n4ry_B4s1c_P4ss}',
      slideWalkthrough: 'Perintah `strings check` mengekstrak seluruh deretan teks ASCII yang bisa dibaca manusia dari dalam file binary. Karena developer menaruh password (`sentinel123`) dan output sukses langsung di kode tanpa hashing/proteksi server, informasi sensitif langsung terlihat bahkan sebelum program dijalankan.',
      concepts: [
        {
          title: 'Apa Itu File Binary Executable?',
          text: 'Saat kode C/C++/Go/Rust dikompilasi menjadi program (ELF di Linux, EXE di Windows), kodenya berubah menjadi instruksi mesin. Namun teks statis (string literal seperti pesan `"Enter password:"`) biasanya tetap tersimpan utuh di bagian data (`.rodata`) file tersebut.'
        },
        {
          title: 'Kenapa Analisis Statis Penting?',
          text: 'Sebelum menjalankan program asing di lingkungan lab, selalu jalankan `file namafile` untuk tahu tipe dan arsitekturnya, lalu `strings namafile` untuk mengintip teks di dalamnya secara aman tanpa mengeksekusinya.'
        }
      ],
      mistakes: [
        'Langsung bingung karena file tidak bisa dijalankan (`Permission denied`) akibat lupa `chmod +x`.',
        'Mengabaikan teks di sekitar pesan `"Access granted!"` atau `"Wrong password"` hasil `strings`.',
        'Menjalankan file tidak dikenal di komputer utama (selalu gunakan VM / WSL / lab terisolasi).'
      ],
      defense: [
        'Jangan pernah menanam password, API key, atau secret secara hardcoded di dalam binary klien.',
        'Validasi kredensial menggunakan hash kriptografis kuat di sisi server (bukan string literal lokal).',
        'Gunakan pemeriksaan batas input yang aman dan aktifkan proteksi kompilator modern (canary, ASLR, PIE).'
      ],
      commands: [
        { cmd: 'ls -la', desc: 'Melihat daftar file dan izin eksekusi (`-rwxr-xr-x`).' },
        { cmd: 'file namafile', desc: 'Mengetahui tipe asli file (mis. ELF 64-bit executable, ASCII text, PNG).' },
        { cmd: 'chmod +x namafile', desc: 'Memberi izin eksekusi agar program bisa dijalankan di Linux.' },
        { cmd: 'strings namafile', desc: 'Mengekstrak teks printable (minimal 4 karakter) yang tertanam di binary.' },
        { cmd: './namafile', desc: 'Menjalankan file executable di direktori saat ini.' }
      ],
      steps: [
        {
          id: 'pwn-s1',
          title: 'Pahami alur kerja triase binary',
          desc: 'Biasakan urutan aman: `ls -la` → `file` → `strings` → baru `chmod +x` dan `./program` (di lingkungan lab).',
          tip: 'Target: Hafal fungsi 4 perintah utama di atas.'
        },
        {
          id: 'pwn-s2',
          title: 'Kenali petunjuk di output `strings`',
          desc: 'Amati baris di dekat `"Enter password:"`, `"%49s"` (format `scanf`), `"Access granted!"`, dan format `Kaliber{...}`.',
          tip: 'Target: Bisa membedakan teks sistem vs string buatan developer.'
        },
        {
          id: 'pwn-s3',
          title: 'Uji variasi input pada executable',
          desc: 'Masukkan input kosong, pendek, atau keyword kandidat untuk mengamati perbedaan respon program.',
          tip: 'Target: Memetakan percabangan kondisi program.'
        },
        {
          id: 'pwn-s4',
          title: 'Selesaikan 3 Lab Terminal Binary',
          desc: 'Latih seluruh perintah langsung di terminal simulasi Linux yang ada pada tab Arena Latihan.',
          tip: 'Target: 3/3 tantangan Binary hijau.'
        }
      ],
      challenges: [
        {
          id: 'P1',
          title: 'Jejak String di `vault_cek`',
          difficulty: 'Dasar',
          xp: 100,
          hash: '74292bb8304e432092ba9195390503f72d3f7ba7f74a81614d1677c4b106414a',
          desc: 'Di direktori lab terdapat file executable bernama `vault_cek`. Periksa tipe filenya dan ekstrak string tertanam di dalamnya menggunakan terminal simulasi.',
          labType: 'terminal',
          terminalId: 'P1',
          hints: [
            'Mulai dengan mengetik `ls` lalu `file vault_cek` untuk memastikan jenis file.',
            'Jalankan `strings vault_cek` untuk membaca teks yang tertanam di dalam binary.'
          ],
          lesson: 'String literal di dalam binary kompilasi tetap tersimpan dalam bentuk teks biasa sehingga mudah dibaca siapa pun dengan `strings`.'
        },
        {
          id: 'P2',
          title: 'Percabangan Akses `gatekeeper`',
          difficulty: 'Menengah',
          xp: 150,
          hash: '090402067fee1ff5f5fda071a14ca74798be9cc1fdaf2837d79b3e73252fe7bb',
          desc: 'Kali ini flag tidak disimpan mentah di `strings`, melainkan hanya dicetak saat kamu memasukkan keyword yang benar ke program `./gatekeeper`. Temukan keyword-nya!',
          labType: 'terminal',
          terminalId: 'P2',
          hints: [
            'Coba jalankan `strings gatekeeper` untuk mencari kata yang mencurigakan di dekat pesan `Access granted!`.',
            'Masukkan keyword tersebut dengan perintah `./gatekeeper <keyword>` (contoh: `./gatekeeper rahasia`).'
          ],
          lesson: 'Sekalipun output flag dirangkai saat runtime, keyword pembanding yang hardcoded di binary tetap membocorkan logika akses.'
        },
        {
          id: 'P3',
          title: 'Izin Eksekusi & String Ter-encode',
          difficulty: 'Menantang',
          xp: 200,
          hash: 'df7da742a7b74720ea2d977158a42d3b03fa4c5a15fce9b97123c9331902071c',
          desc: 'File `misteri` belum memiliki izin eksekusi (`-rw-r--r--`), dan passcode di dalamnya disimpan dalam bentuk Base64. Beri izin jalan, pecahkan passcode-nya, lalu jalankan!',
          labType: 'terminal',
          terminalId: 'P3',
          hints: [
            'Cek `ls -la`, jalankan `strings misteri` untuk menemukan token Base64, lalu decode menggunakan Decoder Toolkit (atau `echo <token> | base64 -d`).',
            'Jangan lupa jalankan `chmod +x misteri` sebelum menjalankan `./misteri <passcode_hasil_decode>`.'
          ],
          lesson: 'Menggabungkan triase file (`ls -la`, `file`, `chmod +x`), inspeksi statis (`strings`), dan pemahaman encoding (Base64) adalah skill dasar wajib di CTF.'
        }
      ]
    },

    /* ======================================================================
       03 / 06 — CRYPTOGRAPHY
       ====================================================================== */
    {
      id: 'crypto',
      num: '03 / 06',
      shortNum: '03',
      title: 'Cryptography',
      tagline: 'Kenali pola encoding atau sandi klasik, lalu decode ke plaintext.',
      summary: 'Cryptography pemula berfokus pada mengenali representasi data (ASCII Decimal, Hex, Base64, Binary) dan membalikkan sandi klasik seperti Caesar/ROT13 untuk membaca pesan asli.',
      whatToLook: [
        'Jenis encoding (apakah deretan angka ASCII, Hex 0-9/a-f, Base64 berakhiran =, atau biner 0/1)',
        'Pola angka atau huruf berulang yang cocok dengan prefix format flag (`Kaliber{`)',
        'Format akhir `Kaliber{...}` sebagai petunjuk validasi (known-plaintext clue!)'
      ],
      tools: ['CyberChef', 'dCode', 'Python'],
      slideRef: 'Slide 08 / 16 · Deretan Angka ASCII',
      slideTitle: 'dCode / CyberChef · From Decimal',
      slideCode: `Input (Decimal):
<span class="t-amber">75 97 108 105 98 101 114 123</span>
<span class="t-amber">82 52 106 97 95 66 105 116</span>
<span class="t-amber">99 48 49 110 125</span>

75='K'  97='a'  108='l'  105='i' ...
<span class="t-green">Kaliber{R4ja_Bitc01n}</span>`,
      slideFlag: 'Kaliber{R4ja_Bitc01n}',
      slideWalkthrough: 'Angka desimal antara 32 sampai 126 hampir pasti adalah kode ASCII! Trik cepat: ingat `75 97 108` = `Kal`, `123` = `{`, dan `125` = `}`. Saat kamu melihat angka `123` di awal dan `125` di akhir, langsung ubah dengan *From Decimal* di CyberChef atau fungsi `chr()` di Python.',
      concepts: [
        {
          title: 'Bedakan Encoding vs Cipher vs Hash',
          text: '• **Encoding** (Base64, Hex, ASCII Decimal, Binary): tidak pakai kunci, tujuannya hanya ubah format.\n• **Cipher / Enkripsi** (Caesar, Vigenère, AES): pakai kunci/aturan geser untuk menyamarkan isi.\n• **Hash** (MD5, SHA-256): satu arah (tidak bisa di-decode balik secara langsung).'
        },
        {
          title: 'Trik Known-Plaintext (`Kaliber{...}`)',
          text: 'Karena kamu tahu flag diawali `Kaliber{` dan diakhiri `}`, kamu bisa langsung menghitung pergeseran sandi! Misal jika ciphertext diawali `Rhspily{`, lihat jarak `K` (75) ke `R` (82) → bergeser +7!'
        }
      ],
      mistakes: [
        'Mencoba decode Base64 padahal sebenarnya deretan Hex (atau sebaliknya).',
        'Lupa bahwa encoding bisa berlapis (mis. di-encode Base64 lalu di-encode Hex).',
        'Salah menyalin spasi atau kehilangan padding `=` di akhir Base64.'
      ],
      defense: [
        'Jangan pernah memakai encoding (Base64/Hex) atau sandi klasik (Caesar/ROT13) untuk melindungi data rahasia.',
        'Gunakan algoritma kriptografi standar modern yang teruji (mis. AES-GCM untuk enkripsi, Argon2/bcrypt untuk password hash).',
        'Kelola kunci enkripsi dengan aman di luar source code aplikasi.'
      ],
      commands: [
        { cmd: "chr(75) / ord('K')", desc: 'Di Python: konversi kode ASCII desimal ke huruf dan sebaliknya.' },
        { cmd: "bytes.fromhex('5434').decode()", desc: 'Di Python: ubah Hex string menjadi teks ASCII.' },
        { cmd: 'base64.b64decode(s)', desc: 'Di Python (import base64): decode data Base64.' },
        { cmd: 'CyberChef Magic', desc: 'Fitur auto-detect encoding di CyberChef untuk tebakan awal cepat.' }
      ],
      steps: [
        {
          id: 'crypto-s1',
          title: 'Hafalkan ciri visual 4 encoding utama',
          desc: 'Decimal ASCII (32–126), Hex (`0-9`, `a-f`), Binary (`0`/`1` per 8 bit), dan Base64 (`A-Z a-z 0-9 + / =`).',
          tip: 'Target: Bisa menebak jenis encoding dalam 5 detik.'
        },
        {
          id: 'crypto-s2',
          title: 'Kuasai sandi klasik Caesar / ROT13',
          desc: 'Uji pergeseran huruf alfabet (1–25) dengan bantuan Toolkit atau bandingkan huruf awal dengan `Kaliber{`.',
          tip: 'Target: Pahami kenapa angka/simbol tidak ikut bergeser pada Caesar standar.'
        },
        {
          id: 'crypto-s3',
          title: 'Latih membuka encoding berlapis',
          desc: 'Selalu amati hasil decode pertama! Jika masih terlihat acak seperti Base64, lanjut decode lapis kedua.',
          tip: 'Target: Biasakan berpikir bertahap (pipeline seperti CyberChef).'
        },
        {
          id: 'crypto-s4',
          title: 'Selesaikan 3 Lab Cryptography',
          desc: 'Gunakan tombol "Buka di Decoder Toolkit" atau pecahkan langsung lewat fitur interaktif di kartu soal.',
          tip: 'Target: 3/3 tantangan Cryptography hijau.'
        }
      ],
      challenges: [
        {
          id: 'C1',
          title: 'Deretan Angka ASCII',
          difficulty: 'Dasar',
          xp: 100,
          hash: 'cf06b7601540e3226c0562957d04e545c61e236513f1b682d3b7a92426f16c66',
          desc: 'Kami menemukan sebaris angka di catatan lama. Angka awalnya `75 97 108` dan diakhiri `125`. Ubah dari ASCII Decimal menjadi teks!',
          labType: 'payload',
          payloadMode: 'decimal',
          payload: '75 97 108 105 98 101 114 123 52 115 99 49 49 95 100 51 99 49 109 52 108 95 100 52 115 52 114 125',
          payloadLabel: 'Ciphertext · Decimal ASCII',
          hints: [
            'Setiap angka mewakili satu karakter ASCII. `75` = `K`, `97` = `a`, `123` = `{`.',
            'Klik tombol "Kirim ke Toolkit" lalu pilih tombol "Decimal → Teks".'
          ],
          lesson: 'ASCII Decimal bukan enkripsi; setiap bilangan langsung memetakan 1-ke-1 ke karakter alfabet.'
        },
        {
          id: 'C2',
          title: 'Sandi Geser Caesar',
          difficulty: 'Menengah',
          xp: 150,
          hash: '147fb16144b3e0de801b3493d5d2b5e1b4d203c834560ddd9ab1f48f171e8450',
          desc: 'Pesan ini memakai format `Kaliber{...}` tetapi seluruh huruf alfabetnya telah digeser. Gunakan slider pergeseran Caesar atau hitung jarak `K` ke `R`!',
          labType: 'caesar',
          payload: 'Rhspily{j43z4y_zo1ma_tbk4o}',
          payloadLabel: 'Ciphertext · Caesar Shift',
          hints: [
            'Lihat huruf pertamanya: `R` seharusnya `K`. Berapa langkah selisih dari `K` ke `R` di alfabet?',
            'Geser mundur 7 langkah (shift -7 atau +19) pada slider interaktif di atas.'
          ],
          lesson: 'Sandi Caesar hanya memiliki 25 kemungkinan kunci sehingga sangat mudah dibongkar dengan analisis huruf awal (known plaintext) atau mencoba seluruh pergeseran.'
        },
        {
          id: 'C3',
          title: 'Lapisan Encoding Ganda',
          difficulty: 'Menantang',
          xp: 200,
          hash: 'b0a6f8db2c7180f9da80a2528782ffa27eb926440d7aea836b145a0a6995186a',
          desc: 'Pesan rahasia ini dibungkus dua kali. Kenali lapisan luarnya terlebih dahulu, decode, lalu perhatikan bentuk outputnya untuk membuka lapisan kedua!',
          labType: 'payload',
          payloadMode: 'hex',
          payload: '53 32 46 73 61 57 4a 6c 63 6e 74 73 4e 48 41 78 63 7a 52 75 58 7a 4e 75 59 7a 42 6b 4d 57 35 6e 58 7a 4a 34 66 51 3d 3d',
          payloadLabel: 'Payload · Multi-layer',
          hints: [
            'Lapisan luar hanya berisi pasangan digit `0-9` dan huruf `a-f` → itu Hexadecimal. Decode dulu Hex → Teks.',
            'Output tahap pertama berakhiran `==` (`S2FsaWJl...`) → itu ciri khas Base64! Lanjutkan decode Base64 → Teks.'
          ],
          lesson: 'Menumpuk beberapa encoding (Hex + Base64) hanya menambah kerepotan sesaat, tetap bukan perlindungan keamanan sejati.'
        }
      ]
    },

    /* ======================================================================
       04 / 06 — FORENSICS
       ====================================================================== */
    {
      id: 'forensics',
      num: '04 / 06',
      shortNum: '04',
      title: 'Forensics',
      tagline: 'Temukan metadata atau data tersembunyi di dalam file digital.',
      summary: 'Digital Forensics di CTF mengajak kita menjadi detektif file: memeriksa metadata tersembunyi, memastikan tipe asli file dari byte pembukanya (magic bytes), dan mencari data tambahan yang disisipkan.',
      whatToLook: [
        'Metadata file (seperti Comment, Author, Artist, Description, GPS, Software)',
        'Embedded data / teks tersembunyi di tengah atau di akhir (ekor) file',
        'Tipe asli file (apakah ekstensi `.txt` atau `.jpg` cocok dengan isi header byte-nya?)'
      ],
      tools: ['ExifTool', 'file', 'strings'],
      slideRef: 'Slide 09 / 16 · File: Kaliber.jpeg',
      slideTitle: 'kali@kali:~$ exiftool Kaliber.jpeg',
      slideCode: `<span class="t-cmd">$ exiftool Kaliber.jpeg</span>

File Name   : Kaliber.jpeg
File Size   : 132 kB
MIME Type   : image/jpeg
Image Size  : 1280 x 720
<span class="t-green">Comment     : Kaliber{F14sH_Sh41e}</span>`,
      slideFlag: 'Kaliber{F14sH_Sh41e}',
      slideWalkthrough: 'Gambar yang tampak biasa saja tetap menyimpan data deskriptif (metadata) di dalam strukturnya. Perintah `exiftool Kaliber.jpeg` membaca seluruh field metadata dan langsung menampilkan field `Comment` yang menyimpan flag.',
      concepts: [
        {
          title: 'Magic Bytes (Tanda Tangan File)',
          text: 'Sistem operasi sering hanya melihat ekstensi nama file (`.jpg`, `.txt`), tetapi program analisis membaca beberapa byte pertama file:\n• JPEG: `FF D8 FF`\n• PNG: `89 50 4E 47`\n• PDF: `25 50 44 46` (`%PDF`)\n• ZIP/DOCX: `50 4B 03 04` (`PK`)\n• ELF Linux: `7F 45 4C 46`'
        },
        {
          title: 'Data di Ekor File (Trailing Data)',
          text: 'Viewer gambar berhenti membaca file JPEG begitu bertemu penanda akhir gambar `FF D9`. Artinya, teks atau file tambahan yang ditempel setelah `FF D9` tidak akan mengubah tampilan gambar, tetapi tetap ada di file dan terlihat oleh `strings` atau hex editor!'
        }
      ],
      mistakes: [
        'Hanya membuka file dengan Photo Viewer atau Notepad tanpa mengecek metadata / hex header.',
        'Percaya begitu saja pada ekstensi file (mis. `dokumen.txt` ternyata file PNG).',
        'Tidak memeriksa bagian paling akhir file (tail/EOF).'
      ],
      defense: [
        'Bersihkan metadata sensitif (EXIF, Comment, Author, koordinat GPS) sebelum mengunggah gambar ke publik.',
        'Validasi file upload di server berdasarkan magic bytes/konten asli (bukan ekstensi nama file saja).',
        'Lakukan re-encoding gambar upload di server agar data tambahan di luar piksel terhapus.'
      ],
      commands: [
        { cmd: 'file namafile', desc: 'Mendeteksi tipe asli file berdasarkan magic bytes.' },
        { cmd: 'exiftool namafile', desc: 'Menampilkan seluruh metadata gambar/dokumen (Comment, Author, dll).' },
        { cmd: 'strings namafile | grep Kaliber', desc: 'Mencari pola teks tertentu di dalam file biner.' },
        { cmd: 'xxd namafile | head', desc: 'Melihat byte header awal file dalam format hex.' },
        { cmd: 'tail -c 120 namafile', desc: 'Mengintip 120 byte terakhir file untuk mencari data tempelan.' }
      ],
      steps: [
        {
          id: 'for-s1',
          title: 'Cek tipe asli file terlebih dahulu',
          desc: 'Selalu jalankan `file namafile` untuk memastikan ekstensi tidak menipu.',
          tip: 'Target: Kenali minimal 5 magic bytes populer.'
        },
        {
          id: 'for-s2',
          title: 'Periksa metadata lengkap',
          desc: 'Gunakan `exiftool` (atau tab File Inspector di Toolkit web ini!) untuk membaca field `Comment` dan `Author`.',
          tip: 'Target: Biasakan cek metadata sebelum analisis yang rumit.'
        },
        {
          id: 'for-s3',
          title: 'Sisir string & ekor file',
          desc: 'Gunakan `strings` atau `tail` untuk menangkap data yang diselipkan di luar area konten normal (mis. setelah `FF D9`).',
          tip: 'Target: Mampu membedakan noise biner vs teks tersembunyi.'
        },
        {
          id: 'for-s4',
          title: 'Coba file Forensics ASLI yang bisa diunduh',
          desc: 'Unduh file asli dari folder `labs/forensics/`, lalu uji di tab **Decoder & File Inspector** (drag & drop file) atau pakai `exiftool` asli di komputermu!',
          tip: 'Target: 3/3 tantangan Forensics hijau.'
        }
      ],
      challenges: [
        {
          id: 'F1',
          title: 'Rahasia Metadata `banner_kaliber.jpg`',
          difficulty: 'Dasar',
          xp: 100,
          hash: 'c11e2f969e077134620dc8335d2929ad44a01cf916d20e780b0afa0df8b61299',
          desc: 'Periksa metadata gambar `banner_kaliber.jpg` di terminal simulasi — atau unduh file JPEG aslinya dan drag-and-drop ke tab **Decoder & File Inspector**!',
          labType: 'terminal',
          terminalId: 'F1',
          download: { label: 'Unduh File Asli: banner_kaliber.jpg', href: 'labs/forensics/banner_kaliber.jpg', isDownload: true },
          hints: [
            'Jalankan perintah `exiftool banner_kaliber.jpg` di terminal simulasi.',
            'Perhatikan baris `Comment` pada hasil output metadata!'
          ],
          lesson: 'Gambar JPEG dapat menyimpan segmen komentar (COM / `FF FE`) dan metadata EXIF yang tak terlihat saat foto dibuka di viewer biasa.'
        },
        {
          id: 'F2',
          title: 'Penyamaran Ekstensi `catatan_aman.txt`',
          difficulty: 'Menengah',
          xp: 150,
          hash: '73f0228c3693a858350c7d00883537712072e54035c04287125a2f648be0789f',
          desc: 'Seseorang menamai file `catatan_aman.txt`. Saat dibuka sebagai teks biasa isinya tampak acak! Periksa tipe aslinya, magic bytes-nya, dan baca metadata di dalamnya.',
          labType: 'terminal',
          terminalId: 'F2',
          download: { label: 'Unduh File Asli: catatan_aman.txt', href: 'labs/forensics/catatan_aman.txt', isDownload: true },
          hints: [
            'Cek dulu dengan `file catatan_aman.txt` atau `xxd catatan_aman.txt` untuk mengetahui tipe aslinya (magic bytes `89 50 4E 47` = PNG!).',
            'Lanjutkan dengan `exiftool catatan_aman.txt` atau `strings catatan_aman.txt` untuk menemukan teks di chunk `tEXt` PNG.'
          ],
          lesson: 'Mengubah ekstensi file tidak mengubah isi maupun magic bytes-nya. Selalu verifikasi tipe file dari header byte, bukan namanya.'
        },
        {
          id: 'F3',
          title: 'Data Tersembunyi di Ekor `arsip_akhir.jpg`',
          difficulty: 'Menantang',
          xp: 200,
          hash: '332420d9c0f22f4b582c65a38a8399d110ff0f575ddd67a93c6fa0e6bc80fe14',
          desc: 'Metadata `exiftool` pada `arsip_akhir.jpg` bersih. Curigai data tambahan yang diselipkan di bagian akhir file setelah penanda EOF JPEG (`FF D9`)!',
          labType: 'terminal',
          terminalId: 'F3',
          download: { label: 'Unduh File Asli: arsip_akhir.jpg', href: 'labs/forensics/arsip_akhir.jpg', isDownload: true },
          hints: [
            'Jalankan `exiftool arsip_akhir.jpg` untuk memastikan tidak ada di metadata, lalu gunakan `tail arsip_akhir.jpg`.',
            'Kamu juga bisa memakai `strings arsip_akhir.jpg` untuk melihat seluruh teks printable di file tersebut.'
          ],
          lesson: 'Viewer gambar mengabaikan byte tambahan setelah penanda akhir `FF D9`. Pemeriksaan byte akhir dan `strings` membantu mendeteksi data sisipan.'
        }
      ]
    },

    /* ======================================================================
       05 / 06 — MISCELLANEOUS (MISC)
       ====================================================================== */
    {
      id: 'misc',
      num: '05 / 06',
      shortNum: '05',
      title: 'Miscellaneous',
      tagline: 'Soal campuran berbasis ketelitian instruksi, konversi, dan logika.',
      summary: 'Kategori Misc menguji ketelitian membaca deskripsi soal, kemampuan konversi cepat (Hex, Binary, Base64), serta menggabungkan beberapa langkah dasar secara berurutan.',
      whatToLook: [
        'Petunjuk tersirat di judul, deskripsi, atau instruksi soal (mis. "balik hasilnya", "bungkus Kaliber{...}")',
        'Konversi format Hex / Binary / Base64 yang akurat',
        'Kombinasi konsep dasar dari berbagai kategori secara berurutan'
      ],
      tools: ['CyberChef', 'RapidTables', 'Base64'],
      slideRef: 'Slide 10 / 16 · File: kaliber.txt (Hex)',
      slideTitle: 'RapidTables · Hexadecimal to ASCII',
      slideCode: `From: Hexadecimal  -&gt;  To: ASCII

Input Hex:
<span class="t-amber">54 34 48 75 5f 42 75 6c 34 54</span>

Output:
<span class="t-amber">T4Hu_Bul4T</span>
<span class="t-green">-&gt; Kaliber{T4Hu_Bul4T}</span>`,
      slideFlag: 'Kaliber{T4Hu_Bul4T}',
      slideWalkthrough: 'Perhatikan betapa pentingnya ketelitian! Hasil konversi Hex adalah `T4Hu_Bul4T` (tanpa wrapper). Karena format flag kompetisi adalah `Kaliber{...}`, jangan lupa membungkus hasilnya menjadi `Kaliber{T4Hu_Bul4T}` sebelum submit!',
      concepts: [
        {
          title: 'Tabel Ciri Cepat Konversi',
          text: '• **Hexadecimal (basis 16)**: `0-9`, `a-f`. Tiap 2 karakter = 1 huruf ASCII (`41` = `A`, `61` = `a`).\n• **Binary (basis 2)**: hanya `0` dan `1`. Tiap 8 bit = 1 huruf ASCII (`01000001` = `A`).\n• **Base64**: `A-Z`, `a-z`, `0-9`, `+`, `/`, sering berakhiran `=` atau `==`.'
        },
        {
          title: 'Ketelitian Mengalahkan Kecepatan',
          text: 'Banyak peserta Misc gagal bukan karena tidak tahu caranya, tetapi karena huruf besar/kecil tertukar (`0` vs `O`, `1` vs `l`), lupa membalik string sesuai instruksi, atau lupa membungkus dengan `Kaliber{...}`.'
        }
      ],
      mistakes: [
        'Tidak membaca instruksi format flag (misal disuruh membungkus dengan `Kaliber{...}`).',
        'Salah membedakan huruf `O` dengan angka `0`, atau huruf `l` dengan angka `1` saat mengetik ulang.',
        'Melompati urutan langkah (mis. langsung Base64 sebelum Hex atau lupa reverse).'
      ],
      defense: [
        'Dalam engineering sehari-hari, dokumentasikan skema encoding dan format data secara eksplisit agar tidak terjadi bug parsing.',
        'Jangan mengandalkan obfuskasi langkah ganda (reverse + base64 + hex) sebagai pengaman konfigurasi produksi.',
        'Validasi input berbasis skema ketat (regex/type check) untuk menghindari kesalahan interpretasi karakter.'
      ],
      commands: [
        { cmd: 'Hex → ASCII', desc: 'Tiap 2 digit hex (mis. `54` = 84 desimal) menjadi 1 karakter (`T`).' },
        { cmd: 'Binary → ASCII', desc: 'Tiap 8 bit (mis. `01001011` = 75 desimal) menjadi 1 karakter (`K`).' },
        { cmd: 'Reverse String', desc: 'Di Python: `teks[::-1]` atau pakai tombol "Reverse Teks" di Toolkit.' },
        { cmd: 'Base64 Decode', desc: 'Mengembalikan teks Base64 ke representasi byte/karakter asalnya.' }
      ],
      steps: [
        {
          id: 'misc-s1',
          title: 'Baca ulang instruksi soal 2 kali',
          desc: 'Tandai kata kunci seperti: urutan langkah, *lowercase/uppercase*, reverse, atau aturan membungkus `Kaliber{...}`.',
          tip: 'Target: Nol kesalahan karena salah baca format.'
        },
        {
          id: 'misc-s2',
          title: 'Kuasai konversi Hex & Binary ke ASCII',
          desc: 'Kenali bahwa Hex bekerja per 2 digit (`54 34 ...`) dan Binary per 8 bit (`01010100 ...`).',
          tip: 'Target: Latih keduanya di Decoder Toolkit web ini.'
        },
        {
          id: 'misc-s3',
          title: 'Susun "resep" konversi berurutan',
          desc: 'Catat hasil setiap tahap (Tahap 1 → Tahap 2 → Tahap 3) agar mudah dilacak bila ada langkah terbalik.',
          tip: 'Target: Terbiasa dengan alur kerja pipeline seperti CyberChef.'
        },
        {
          id: 'misc-s4',
          title: 'Selesaikan 3 Lab Miscellaneous',
          desc: 'Tersedia juga file teks aslinya di folder `labs/misc/` bila ingin berlatih dengan CyberChef/Python lokal.',
          tip: 'Target: 3/3 tantangan Misc hijau.'
        }
      ],
      challenges: [
        {
          id: 'M1',
          title: 'Kode Hex Misterius (Edisi Kuliner)',
          difficulty: 'Dasar',
          xp: 100,
          hash: 'd474af9be7425e8be8a86a5c1139d85676dd21a64315999d23fb85001e4b7085',
          desc: 'Mirip contoh slide `T4Hu_Bul4T`! Ubah deretan Hexadecimal berikut ke ASCII, lalu **bungkus hasilnya dengan format `Kaliber{...}`**.',
          labType: 'payload',
          payloadMode: 'hex',
          payload: '62 34 6b 73 30 5f 6d 34 6c 34 6e 67',
          payloadLabel: 'kode_hex.txt · Bungkus dengan Kaliber{...}',
          download: { label: 'Unduh File: kode_hex.txt', href: 'labs/misc/kode_hex.txt', isDownload: true },
          hints: [
            'Klik "Kirim ke Toolkit" dan tekan tombol "Hex → Teks".',
            'Hasil konversinya belum memiliki wrapper `Kaliber{}` — tambahkan sendiri saat submit!'
          ],
          lesson: 'Membaca instruksi format flag dengan teliti adalah setengah kemenangan di kategori Misc.'
        },
        {
          id: 'M2',
          title: 'Bahasa Mesin Biner',
          difficulty: 'Menengah',
          xp: 150,
          hash: '25119b5a68d87e3220700e1bdc79764565cbc00e7fb4670bc898858a3209893c',
          desc: 'Konversikan blok biner 8-bit berikut ke teks ASCII, lalu **bungkus dengan `Kaliber{...}`**.',
          labType: 'payload',
          payloadMode: 'binary',
          payload: '01100010 00110001 01101110 00110011 01110010 01011111 01101011 00110011 01011111 01110100 00110011 01101011 01110011',
          payloadLabel: 'pesan_biner.txt · Bungkus dengan Kaliber{...}',
          download: { label: 'Unduh File: pesan_biner.txt', href: 'labs/misc/pesan_biner.txt', isDownload: true },
          hints: [
            'Setiap 8 angka `0`/`1` adalah 1 byte (1 huruf ASCII).',
            'Gunakan "Kirim ke Toolkit" → "Binary → Teks", lalu bungkus hasilnya dengan `Kaliber{...}`.'
          ],
          lesson: 'Seluruh teks di komputer pada akhirnya direpresentasikan sebagai deretan bit biner (0 dan 1).'
        },
        {
          id: 'M3',
          title: 'Detektif Instruksi 3 Lapis',
          difficulty: 'Menantang',
          xp: 200,
          hash: '35fd4af3379c8d231c8a46c7256545cefc93826ca389ded2a59da2cced5f88d6',
          desc: 'Ikuti resep dengan tepat secara berurutan:\n1. Decode **Hex → Teks**\n2. Lanjutkan **Base64 → Teks**\n3. **Balik urutan huruf (Reverse)** untuk membaca flag asli!',
          labType: 'payload',
          payloadMode: 'hex',
          payload: '66 57 4e 7a 4d 57 31 66 4d 57 4e 75 64 57 74 66 62 6a 51 78 64 44 46 73 4d 33 51 7a 61 33 74 79 5a 57 4a 70 62 47 46 4c',
          payloadLabel: 'instruksi_rahasia.txt · Hex → Base64 → Reverse',
          download: { label: 'Unduh File: instruksi_rahasia.txt', href: 'labs/misc/instruksi_rahasia.txt', isDownload: true },
          hints: [
            'Gunakan Decoder Toolkit: tekan "Hex → Teks", pindahkan output ke kotak input ("⇅ Pakai Output"), lalu tekan "Base64 → Teks".',
            'Setelah Base64 ter-decode, string akan terlihat seperti `}c...rebilaK`. Gunakan tombol "⇄ Reverse Teks"!'
          ],
          lesson: 'Mengurai data berlapis jadi mudah bila dikerjakan sistematis langkah demi langkah sambil memvalidasi ciri output tiap tahap.'
        }
      ]
    },

    /* ======================================================================
       06 / 06 — REVERSE ENGINEERING
       ====================================================================== */
    {
      id: 're',
      num: '06 / 06',
      shortNum: '06',
      title: 'Reverse Engineering',
      tagline: 'Pahami logika kerja program tanpa melihat source code aslinya.',
      summary: 'Reverse Engineering adalah seni membongkar alur logika sebuah program (baik secara dinamis lewat uji input maupun secara statis lewat `strings` dan decompiler) untuk tahu apa yang sebenarnya dilakukan program.',
      whatToLook: [
        'Alur & kondisi validasi (panjang input, urutan karakter, perbandingan `if`)',
        'Perbedaan respon input (pesan error berbeda membocorkan kondisi mana yang sudah lolos!)',
        'String tertanam & array/konstanta perbandingan di hasil decompiler'
      ],
      tools: ['Terminal', 'strings', 'Decompiler'],
      slideRef: 'Slide 11 / 16 · File: kaliber_lite3',
      slideTitle: 'kali@kali:~$ ./kaliber_lite3',
      slideCode: `<span class="t-cmd">$ chmod +x kaliber_lite3</span>
<span class="t-cmd">$ ./kaliber_lite3</span>

Input: hello
<span class="t-green">Kaliber{H4h4h44hh}</span>`,
      slideFlag: 'Kaliber{H4h4h44hh}',
      slideWalkthrough: 'Pada contoh slide, kita tidak punya source code `kaliber_lite3`. Langkah pertama adalah memberi izin eksekusi (`chmod +x`) lalu menguji perilakunya dengan input sederhana (`hello`). Terkadang analisis dinamis sederhana langsung mengungkap perilaku program sebelum kamu perlu membuka decompiler berat seperti Ghidra!',
      concepts: [
        {
          title: 'Analisis Statis vs Analisis Dinamis',
          text: '• **Analisis Dinamis**: menjalankan program dengan bermacam input untuk mengamati responnya (black-box testing).\n• **Analisis Statis**: membaca struktur binary tanpa menjalankannya memakai `strings`, disassembler (`objdump`), atau decompiler (Ghidra/IDA Free).'
        },
        {
          title: 'Cara Membaca Pseudocode Decompiler',
          text: 'Decompiler menerjemahkan instruksi mesin kembali menjadi kode mirip bahasa C. Cari fungsi `main()`, lacak variabel input pengguna, lalu perhatikan operasi sederhana seperti `char[i] + 2`, `XOR`, atau pembalikan urutan sebelum dibandingkan dengan target array.'
        }
      ],
      mistakes: [
        'Langsung menyerah saat tidak melihat file `.c` atau `.py` (memang itu inti Reverse Engineering!).',
        'Langsung melompat ke decompiler rumit sebelum mencoba menjalankan `./program` dan `strings`.',
        'Salah arah operasi balik saat membaca pseudocode (mis. program menambah `+2`, maka untuk membalik harus dikurang `-2`).'
      ],
      defense: [
        'Jangan menaruh logika lisensi, kunci enkripsi, atau validasi krusial hanya di aplikasi klien.',
        'Sadari bahwa obfuskasi hanya memperlambat analisis, bukan membuatnya mustahil (security through obscurity ≠ security).',
        'Pindahkan pemeriksaan penting/sensitif ke layanan server yang tidak bisa didekompilasi pengguna.'
      ],
      commands: [
        { cmd: 'chmod +x program', desc: 'Memberi izin eksekusi pada binary Linux.' },
        { cmd: './program', desc: 'Mengamati output program terhadap berbagai variasi input.' },
        { cmd: 'strings program', desc: 'Mencari pesan validasi, clue, dan teks perbandingan.' },
        { cmd: 'Ghidra / objdump', desc: 'Decompiler / disassembler untuk membaca alur kondisi jika strings tidak cukup.' }
      ],
      steps: [
        {
          id: 're-s1',
          title: 'Uji jalankan program lebih dulu (Dinamis)',
          desc: 'Coba beberapa input (`test`, `hello`, angka pendek/panjang) dan catat setiap perubahan pesan respon.',
          tip: 'Target: Lihat apakah error memberi tahu aturan panjang/awalan.'
        },
        {
          id: 're-s2',
          title: 'Gabungkan dengan `strings` (Statis ringan)',
          desc: 'Cek teks statis untuk memahami pesan cabang sukses vs gagal.',
          tip: 'Target: Temukan kunci hardcoded bila ada.'
        },
        {
          id: 're-s3',
          title: 'Latih membaca logika transformasi terbalik',
          desc: 'Jika pseudocode mengecek `ord(input[i]) + 2 == target[i]`, maka karakter asli adalah `chr(target[i] - 2)`.',
          tip: 'Target: Kuasai operasi invers (`+`↔`-`, `reverse`↔`reverse`).'
        },
        {
          id: 're-s4',
          title: 'Selesaikan 3 Lab Reverse Engineering',
          desc: 'Mulai dari `strings`, lanjut observasi beda respon input, lalu bedah pseudocode decompiler!',
          tip: 'Target: 3/3 tantangan Reverse Engineering hijau.'
        }
      ],
      challenges: [
        {
          id: 'R1',
          title: 'String Tertanam di `cek_lisensi`',
          difficulty: 'Dasar',
          xp: 100,
          hash: '93f5ef1c6863cd1accdc531745bb330e75aeb334be0a6783fcf7cb9bf9ed2445',
          desc: 'Binary `cek_lisensi` meminta kode serial sebelum memberi akses. Cek isi string tertanam dan jalankan programnya untuk membuktikan logika validasinya!',
          labType: 'terminal',
          terminalId: 'R1',
          hints: [
            'Jalankan `strings cek_lisensi` di terminal simulasi.',
            'Coba masukkan serial yang kamu temukan ke `./cek_lisensi <serial>`.'
          ],
          lesson: 'Pemeriksaan lisensi sederhana dengan `strcmp` terhadap string hardcoded sangat mudah dibaca melalui analisis statis ringan.'
        },
        {
          id: 'R2',
          title: 'Observasi Perbedaan Respon Input',
          difficulty: 'Menengah',
          xp: 150,
          hash: '856f5b6af9213fdd46c89fee9b06a05bbf6adfa33e668ad7a3d49dabb0f3406a',
          desc: 'Program black-box `pin_box` tidak menunjukkan kode aslinya. Cobalah masukkan beberapa kata berbeda dan **amati pesan responnya** — setiap pesan membocorkan 1 aturan validasi!',
          labType: 're-blackbox',
          hints: [
            'Mulai dengan input sembarang (mis. `hello`) untuk mengetahui panjang karakter yang diharapkan.',
            'Pesan berikutnya akan mengarahkan prefix dan akhiran (perhatikan setiap syarat yang lolos!).'
          ],
          lesson: 'Pesan error yang terlalu detail (verbose error) mempermudah penyerang menebak validasi langkah demi langkah. Gunakan pesan penolakan yang generik di aplikasi nyata.'
        },
        {
          id: 'R3',
          title: 'Bedah Logika Decompiler',
          difficulty: 'Menantang',
          xp: 200,
          hash: 'fe1e03d2ecce181956e06757eec17da066c4263f87950b7171ea374804e9c82d',
          desc: 'Kamu berhasil mendapatkan pseudocode hasil decompiler dari fungsi `verify()`. Pahami transformasi `ord(c) + 2` yang dilakukan program, lalu balikkan operasi tersebut untuk memulihkan flag!',
          labType: 're-decompiler',
          targetCodes: [77, 99, 110, 107, 100, 103, 116, 125, 110, 50, 105, 51, 109, 54, 97, 102, 53, 101, 50, 111, 114, 51, 110, 53, 116, 97, 50, 109, 127],
          hints: [
            'Program mengecek `ord(input[i]) + 2 == target[i]`. Untuk mencari `input[i]`, kurangi setiap angka di array `target` dengan `2`.',
            'Hasil pengurangan `2` adalah kode ASCII desimal! Klik tombol "Kirim Angka ke Toolkit" atau uji langsung di simulator decompiler.'
          ],
          lesson: 'Decompiler membuat alur kompilasi mudah dipahami manusia. Setiap operasi aritmetika sederhana (`+2`) dapat dibalik (`-2`) dengan cepat.'
        }
      ]
    }
  ],

  /* ======================================================================
     12 Conceptual Quiz Questions
     ====================================================================== */
  quiz: [
    {
      cat: 'Web Exploitation',
      q: 'Mengapa menyimpan password atau flag dalam Base64 (`atob(...)`) di file JavaScript sisi klien tidak aman?',
      options: [
        'Karena Base64 tidak dapat dijalankan di browser modern',
        'Karena Base64 hanyalah encoding tanpa kunci dan kode JS dikirim ke browser pengguna',
        'Karena server otomatis menghapus fungsi `atob`',
        'Karena ukuran file JS menjadi terlalu besar'
      ],
      ans: 1,
      explain: 'Base64 adalah encoding (bukan enkripsi) dan semua JavaScript sisi klien dapat dibaca siapa pun melalui DevTools → Sources/Console.'
    },
    {
      cat: 'Web Exploitation',
      q: 'Di mana seharusnya validasi hak akses seperti `role === "admin"` dilakukan agar tidak dapat dimanipulasi lewat F12?',
      options: [
        'Di tag `<input type="hidden">` HTML',
        'Di komentar HTML agar tidak tampil di layar',
        'Di sisi server (backend) berdasarkan sesi/token terautentikasi',
        'Di file CSS menggunakan `display: none`'
      ],
      ans: 2,
      explain: 'Pengguna memiliki kendali penuh atas DOM dan JS browser; validasi otorisasi wajib dijalankan dan diverifikasi di backend.'
    },
    {
      cat: 'Binary Exploitation',
      q: 'Perintah Linux mana yang paling tepat untuk melihat teks printable yang tertanam di dalam file binary?',
      options: [
        'chmod +x namafile',
        'strings namafile',
        'cd namafile',
        'mkdir namafile'
      ],
      ans: 1,
      explain: '`strings` mengekstrak deretan karakter ASCII yang dapat dibaca manusia dari dalam file biner/executable.'
    },
    {
      cat: 'Binary Exploitation',
      q: 'Apa fungsi perintah `chmod +x kaliber_lite3` sebelum menjalankan `./kaliber_lite3`?',
      options: [
        'Menghapus seluruh metadata gambar',
        'Mendekode Base64 menjadi plaintext',
        'Memberikan izin eksekusi (execute) pada file tersebut',
        'Mengubah file teks menjadi PDF'
      ],
      ans: 2,
      explain: 'Di Linux/Unix, sebuah file binary atau script membutuhkan izin `x` (execute) agar dapat dijalankan.'
    },
    {
      cat: 'Cryptography',
      q: 'Deretan angka `75 97 108 105 98 101 114 123` kemungkinan besar adalah encoding jenis apa?',
      options: [
        'Binary 8-bit',
        'Hash SHA-256',
        'Decimal ASCII',
        'ROT13'
      ],
      ans: 2,
      explain: 'Angka desimal dalam rentang 32–126 adalah kode ASCII: 75=K, 97=a, 108=l, 123={.'
    },
    {
      cat: 'Cryptography',
      q: 'Manakah perbedaan paling tepat antara Encoding dan Hashing?',
      options: [
        'Encoding membutuhkan kunci rahasia, sedangkan hashing tidak',
        'Encoding dapat dibalik tanpa kunci, sedangkan hashing bersifat satu arah',
        'Hashing hanya bisa digunakan untuk file gambar',
        'Tidak ada perbedaan, keduanya sama persis'
      ],
      ans: 1,
      explain: 'Encoding (Base64/Hex) bertujuan merepresentasikan data dan mudah dibalik. Hashing (SHA-256/bcrypt) dirancang satu arah untuk integritas/verifikasi.'
    },
    {
      cat: 'Forensics',
      q: 'Alat apa yang lazim digunakan untuk membaca metadata `Comment` dan `Author` pada file JPEG?',
      options: [
        'ExifTool',
        'Calculator',
        'ping',
        'chmod'
      ],
      ans: 0,
      explain: 'ExifTool membaca dan menganalisis metadata dari berbagai format file digital seperti JPEG, PNG, dan PDF.'
    },
    {
      cat: 'Forensics',
      q: 'Sebuah file bernama `catatan.txt` diawali byte `89 50 4E 47`. Apa tipe asli file tersebut?',
      options: [
        'JPEG Image',
        'PDF Document',
        'PNG Image',
        'ZIP Archive'
      ],
      ans: 2,
      explain: 'Magic bytes `89 50 4E 47` (`‰PNG`) adalah tanda tangan resmi file gambar PNG, meskipun ekstensinya diubah menjadi `.txt`.'
    },
    {
      cat: 'Miscellaneous',
      q: 'Setiap 1 karakter ASCII standar direpresentasikan oleh berapa digit Hexadecimal dan berapa bit Binary?',
      options: [
        '1 digit Hex dan 4 bit Binary',
        '2 digit Hex dan 8 bit Binary',
        '4 digit Hex dan 16 bit Binary',
        '8 digit Hex dan 2 bit Binary'
      ],
      ans: 1,
      explain: '1 byte = 8 bit biner = 2 digit hexadecimal (00 sampai FF).'
    },
    {
      cat: 'Miscellaneous',
      q: 'Hasil konversi Hex `54 34 48 75 5f 42 75 6c 34 54` adalah `T4Hu_Bul4T`. Apa langkah wajib terakhir sebelum submit jika format flag `Kaliber{...}`?',
      options: [
        'Mengubah semuanya menjadi huruf kecil',
        'Membungkus hasil menjadi `Kaliber{T4Hu_Bul4T}`',
        'Meng-encode ulang ke Base64',
        'Menghapus garis bawah `_`'
      ],
      ans: 1,
      explain: 'Pada kategori Misc, selalu patuhi instruksi format flag akhir (`Kaliber{...}`) tanpa mengubah karakter di dalamnya.'
    },
    {
      cat: 'Reverse Engineering',
      q: 'Saat menguji binary black-box tanpa source code, pesan error berbeda seperti "Panjang harus 11" lalu "Harus diawali KAL" disebut celah apa?',
      options: [
        'Kerusakan memori hardware',
        'Kebocoran informasi lewat perbedaan respon input (verbose error)',
        'Serangan DDoS',
        'Metadata EXIF'
      ],
      ans: 1,
      explain: 'Pesan error yang terlalu spesifik membocorkan logika validasi internal program langkah demi langkah.'
    },
    {
      cat: 'Reverse Engineering',
      q: 'Jika pseudocode hasil decompiler mengecek `ord(input[i]) + 2 == target[i]`, bagaimana memulihkan huruf asli?',
      options: [
        'Menambahkan 2 ke setiap angka `target[i]`',
        'Mengalikan setiap angka `target[i]` dengan 2',
        'Mengurangi 2 dari setiap angka `target[i]`, lalu ubah ke karakter ASCII',
        'Mengubah `target[i]` langsung ke Base64'
      ],
      ans: 2,
      explain: 'Lakukan operasi kebalikan (invers): jika program menambah `+2`, maka untuk membalik ke input asli kita kurangi `-2` lalu konversi `chr()`.'
    }
  ],

  magicBytes: [
    { type: 'JPEG / JPG', hex: 'FF D8 FF', ascii: 'ÿØÿ', note: 'Marker akhir gambar (EOF): FF D9' },
    { type: 'PNG', hex: '89 50 4E 47', ascii: '‰PNG', note: 'Metadata teks tersimpan di chunk tEXt / iTXt' },
    { type: 'PDF', hex: '25 50 44 46', ascii: '%PDF', note: 'Sering menyembunyikan info di Author/Creator' },
    { type: 'ZIP / DOCX / XLSX', hex: '50 4B 03 04', ascii: 'PK..', note: 'File Office modern sejatinya adalah arsip ZIP' },
    { type: 'GIF', hex: '47 49 46 38', ascii: 'GIF8', note: 'GIF87a atau GIF89a' },
    { type: 'ELF (Linux Binary)', hex: '7F 45 4C 46', ascii: '.ELF', note: 'File executable Linux (untuk Pwn / Reverse)' },
    { type: 'EXE (Windows PE)', hex: '4D 5A', ascii: 'MZ', note: 'File executable Windows' }
  ]
};
