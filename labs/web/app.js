// Bundle JavaScript sisi klien (Simulasi Lab Web 02)
// Di browser, seluruh kode JS yang dikirim ke klien bisa dibaca siapa saja!
function getInternalBadge() {
  return atob('S2FsaWJlcntiNHMzNjRfZDFfanNfYnVrNG5fM25rcjFwczF9');
}

function checkLogin(pin) {
  // Validasi hanya mengecek apakah input sama dengan nilai hardcoded
  if (pin === 'kaliber-2027') {
    return { ok: true, message: 'Login berhasil! Badge internal dimuat di fungsi getInternalBadge().' };
  }
  return { ok: false, message: 'PIN salah. Coba inspeksi file app.js di tab Sources / Console!' };
}
