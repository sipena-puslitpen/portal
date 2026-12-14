/* SIPENA v1.38 · dibangun otomatis dari App.html — jangan diubah di GitHub, ubah sumbernya */
/* =========================================================
   SIPENA - tampilan (berjalan di browser)
   ========================================================= */
var S = { init: null, view: '', f: {}, cache: {} };

function run(fn) {
  var args = Array.prototype.slice.call(arguments, 1);
  if (S.lihat) return Promise.reject(new Error('Lihat sebagai Peneliti hanya tersedia di SIPENA versi GitHub.'));   // v1.33
  return new Promise(function (resolve, reject) {
    google.script.run.withSuccessHandler(resolve).withFailureHandler(function (e) { reject(e); })[fn].apply(null, args);
  });
}
function h(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function ada(id) { return document.getElementById(id); }
// Elemen yang sudah tidak ada (pindah halaman sebelum data selesai dimuat) diganti elemen kosong, agar tidak muncul galat
function $(id) { return document.getElementById(id) || document.createElement('div'); }
function toast(msg, err) {
  var t = $('toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : '');
  clearTimeout(S.tt); S.tt = setTimeout(function () { t.className = 'toast hidden'; }, err ? 6000 : 3200);
}
function gagal(e) { toast((e && e.message) ? e.message : String(e), true); }
function bukaModal(judul, html) { $('modal-title').textContent = judul; $('modal-body').innerHTML = html; $('modal').classList.remove('hidden'); }
function tutupModal() { $('modal').classList.add('hidden'); }
function collect(root) {
  var o = {};
  (root || document).querySelectorAll('[data-k]').forEach(function (el) {
    o[el.getAttribute('data-k')] = el.type === 'checkbox' ? (el.checked ? 'YA' : 'TIDAK') : el.value;
  });
  return o;
}
function opsi(list, val, kosong) {
  return (kosong !== undefined ? '<option value="">' + h(kosong) + '</option>' : '') +
    (list || []).map(function (x) { return '<option value="' + h(x) + '"' + (String(x) === String(val) ? ' selected' : '') + '>' + h(x) + '</option>'; }).join('');
}
function st(status) {
  var m = { 'Menunggu': 'warn', 'Disetujui': 'ok', 'Sebagian diterima': 'warn', 'Ditolak': 'err', 'Ditahan': 'err', 'Selesai': 'ok', 'Kontrak': 'info', 'Pelaksanaan': 'warn', 'Output': 'pub', 'Outcome': 'pub', 'Lulus seleksi': 'abu', 'Proposal': 'abu' };
  var label = { 'Menunggu': 'Menunggu verifikasi', 'Ditahan': 'Ditahan: Outcome lewat batas' };   // v1.16 · v1.19
  return '<span class="st ' + (m[status] || 'abu') + '">' + h(label[status] || status || '-') + '</span>';
}
function setMain(html) { $('view').innerHTML = html; }
function loading() { setMain('<div class="loading"><div class="spinner" style="margin:0 auto 10px"></div>Memuat…</div>'); }
function unduh(jenis, format, filter) {
  toast('Menyiapkan file ' + format.toUpperCase() + '…');
  run('ekspor', jenis, filter || {}, format).then(function (r) { simpanKePerangkat(r); }).catch(gagal);
}
/* v1.10: file langsung tersimpan di perangkat (tanpa Google Drive, tanpa email) */
function simpanKePerangkat(r) {
  if (r && r.b64) {
    var bin = atob(r.b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], { type: r.mime || 'application/octet-stream' }));
    var a = document.createElement('a'); a.href = url; a.download = r.nama || 'unduhan'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
  } else if (r && r.url) window.open(r.url, '_blank');
  toast('File tersimpan: ' + (r && r.nama || ''));
}
function tombolUnduh(jenis, filterExpr) {
  return '<button class="btn xls" onclick="unduh(\'' + jenis + '\',\'xlsx\',' + filterExpr + ')">Unduh Excel</button>' +
    '<button class="btn pdf" onclick="unduh(\'' + jenis + '\',\'pdf\',' + filterExpr + ')">Unduh PDF</button>';
}

/* ---------------- MULAI ---------------- */
function mulai(lanjut) {
  run('initApp', { lanjut: !!lanjut }).then(function (d) {
    S.init = d;
    var p = d.user.peran;
    S.mode = '';
    if (p === 'Super Admin' || p === 'Admin') { tataLetak(MENU_ADMIN, 'MENU ADMIN'); buka('beranda'); layarSambutan(); }
    else if (p === 'Peneliti') { tataLetak(MENU_PENELITI, 'MENU PENELITI'); buka('pberanda'); layarSambutan(); }
    else if (p === 'Lengkapi') halamanLengkapi(d);
    else halamanTamu(d);
  }).catch(function (e) { $('app').innerHTML = '<div class="center-page"><div class="card"><h2>SIPENA</h2><div class="note err">' + h(e.message || e) + '</div></div></div>'; });
}
window.addEventListener('load', function () { mulai(false); });

/* ===== v1.17: sambutan selamat datang ===== */
function salamWaktu() { var j = new Date().getHours(); return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam'; }
function ikonWaktu() { var j = new Date().getHours(); return (j >= 5 && j < 18) ? '☀' : '☾'; }
function tglHariIni() { try { return new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
function namaSambut() { return (S.init && (S.init.namaGelar || S.init.user.nama)) || ''; }
/** Layar sambutan, sekali setiap kali masuk. v1.18: motto tampil sesaat kemudian; ±7 detik atau tombol Lanjut ke Beranda */
var MOTTO_SIPENA = ['\u201CKehebatan sebuah penelitian tidak diukur dari seberapa besar klaim kebaruan yang dikemukakan, melainkan dari seberapa nyata pengetahuan yang dihasilkannya memberikan manfaat bagi peradaban.\u201D', 'Syaikhuna Tabrani ZA Al-Asyhi'];
var LAMA_SAMBUT = 7;
function layarSambutan() {
  if (S.sudahSambut) return;
  S.sudahSambut = 1;
  var d = document.createElement('div'), sisa = LAMA_SAMBUT, jam = null, selesai = false;
  d.className = 'sambut-layar';
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Selamat datang');
  d.innerHTML = (S.init.logo ? '<img src="' + S.init.logo + '" alt="Logo UIN Ar-Raniry">' : '') +
    '<div class="sb-salam">' + salamWaktu() + ',</div><div class="sb-nama">' + h(namaSambut()) + '</div>' +
    '<div class="sb-teks">Selamat datang di SIPENA - PUSLITPEN LP2M UIN Ar-Raniry</div>' +
    '<blockquote class="sb-motto"><p>' + h(MOTTO_SIPENA[0]) + '</p><footer>— ' + h(MOTTO_SIPENA[1]) + '</footer></blockquote>' +
    '<button type="button" class="sb-lanjut">Lanjut ke Beranda →</button>' +
    '<div class="sb-hitung" aria-live="polite">Otomatis masuk dalam <b>' + sisa + '</b> detik</div>' +
    '<div class="sb-garis"><i style="animation-duration:' + LAMA_SAMBUT + 's"></i></div>';
  document.body.appendChild(d);
  function tutup() {
    if (selesai) return;
    selesai = true; clearInterval(jam);
    d.classList.add('pergi');
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 500);
  }
  var tb = d.querySelector('.sb-lanjut'), hb = d.querySelector('.sb-hitung b');
  tb.onclick = tutup;
  setTimeout(function () { try { tb.focus(); } catch (e) { } }, 50);
  jam = setInterval(function () { sisa--; if (hb) hb.textContent = Math.max(sisa, 0); if (sisa <= 0) tutup(); }, 1000);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });
}
/** Kotak sambutan di atas Beranda */
function kotakSambutan(ringkas) {
  return '<div class="sambut-kotak"><div class="sk-ikon" aria-hidden="true">' + ikonWaktu() + '</div><div><div class="sk-judul">' + salamWaktu() + ', ' + h(namaSambut()) + '</div>' +
    '<div class="sk-teks">' + h(tglHariIni()) + (ringkas ? ' · ' + ringkas : '') + '</div></div></div>';   // ringkas sudah berupa HTML aman
}
function gabungKalimat(list) {
  list = list.filter(String);
  if (!list.length) return '';
  return list.length === 1 ? list[0] : list.length === 2 ? list[0] + ' dan ' + list[1] : list.slice(0, -1).join(', ') + ', dan ' + list[list.length - 1];
}
function ringkasPeneliti(d) {
  var rw = d.riwayatSemua || [];
  var jalan = rw.filter(berjalan_).length;
  var tunggu = rw.filter(function (r) { return r.so === 'tunggu' || r.sc === 'tunggu'; }).length;
  var pb = (d.perbaikan || []).length;
  var b = function (n, t) { return n ? '<b>' + n + ' ' + t + '</b>' : ''; };
  var isi = gabungKalimat([b(jalan, 'penelitian berjalan'), b(tunggu, 'penyerahan menunggu verifikasi'), b(pb, 'berkas perlu diperbaiki')]);
  return isi ? 'Anda punya ' + isi + '.' : 'Semua penyerahan Anda sudah beres. Terima kasih.';
}
function ringkasAdmin(d) {
  return (d.pending ? 'Ada <b>' + d.pending + ' pengajuan menunggu verifikasi</b> dan ' : 'Tidak ada pengajuan yang menunggu verifikasi. Ada ') + '<b>' + d.totalTahun + ' penelitian</b> tahun ' + h(d.tahun) + '.';
}

var MENU_ADMIN = [['beranda', 'Beranda'], ['penelitian', 'Data Penelitian'], ['peneliti', 'Data Peneliti'], ['riwayat', 'Riwayat Peneliti'], ['pengajuan', 'Pengajuan Masuk'],
  ['surat', 'Surat, SK & Kontrak'], ['luaran', 'Output & Outcome'], ['artikel', 'Artikel Jurnal'], ['impor', 'Impor Data Lama'], ['pengguna', 'Pengguna & Log'], ['pengaturan', 'Pengaturan']];
var MENU_PENELITI = [['pberanda', 'Beranda'], ['ppenelitian', 'Penelitian Litapdimas'], ['pmandiri', 'Penelitian Mandiri'], ['plain', 'Penelitian Lainnya'],
  ['partikel', 'Artikel/Publikasi Saya'], ['pajukan', 'Ajukan Surat'], ['priwayatpen', 'Riwayat Penelitian Saya'], ['priwayat', 'Dokumen Saya'], ['pformat', 'Unduh Format Laporan'], ['pprofil', 'Profil Saya']];

function tataLetak(menu, label) {
  var d = S.init;
  S.menu = menu;
  $('app').innerHTML = '<div class="layout"><nav class="side" id="side">' +
    '<div class="brand">' + (d.logo ? '<img src="' + d.logo + '" alt="Logo UIN Ar-Raniry">' : '') +
    '<div><strong>' + h(d.appName) + '</strong><span>' + h(d.appSub) + '</span></div></div>' +
    '<span class="label">' + label + '</span><div id="menu"></div>' +
    '<div class="side-foot"><div><strong style="color:#fff">' + h(d.user.nama || '') + '</strong><br><span style="color:#C9DCCF">' + h(d.user.email) + '</span><br><span style="color:#C9DCCF">' + h(S.lihat ? 'Peneliti · dilihat Tim Puslitpen' : S.mode === 'peneliti' ? 'Peneliti · mode admin' : d.user.peran) + '</span></div>' +
    (d.bisaPeneliti ? '<button class="mode-btn" onclick="gantiMode()">⇄ ' + (S.mode === 'peneliti' ? 'Kembali ke Dasbor Admin' : 'Beralih ke Dasbor Peneliti') + '</button>' : '') +
    (d.portalUrl ? '<a href="' + h(d.portalUrl) + '" target="_blank">Buka Portal Publik →</a>' : '') +
    '<button class="keluar-btn" onclick="keluarSipena()">⎋ Keluar dari SIPENA</button></div></nav>' +
    '<main class="main"><div class="top"><div class="top-kiri" style="display:flex;gap:12px;align-items:center"><button class="burger" onclick="$(\'side\').classList.toggle(\'open\')" aria-label="Buka menu">☰</button>' +
    '<div style="min-width:0"><div class="kecil">SIPENA · PUSLITPEN LP2M UIN AR-RANIRY</div><h1 id="judul"></h1></div>' +
    '<button class="keluar-top" onclick="keluarSipena()" aria-label="Keluar dari SIPENA">⎋ Keluar</button></div><div id="top-kanan"></div></div>' + pitaLihat() + '<div id="view"></div></main></div>';
  gambarMenu();
  var mn = document.querySelector('.main');
  mn.addEventListener('scroll', function () { document.querySelector('.top').classList.toggle('geser', mn.scrollTop > 4); });
}
/* ===== v1.33: Lihat sebagai Peneliti (hanya lihat) — berbeda dari ⇄ Beralih ke Dasbor Peneliti (dasbor sendiri) ===== */
var API_LIHAT = ['berandaPeneliti', 'detailPenelitian', 'profilSaya', 'formatLaporanSaya', 'artikelSayaLengkap', 'penelitianLainSaya', 'unduhDokumenSaya', 'unduhSuratKetOutput', 'unduhSuratKetOutcome', 'berkasLuaran', 'unduhBerkasLuaran', 'luaranDiserahkan', 'arsipOutput'];
var API_LIHAT_BEBAS = ['mulaiLihatSebagai', 'selesaiLihatSebagai', 'keluarSipena', 'initApp'];
var PESAN_LIHAT = 'Mode hanya lihat: tindakan ini dinonaktifkan saat melihat dasbor peneliti.';
var AKSI_LIHAT_MATI = /^\s*(bukaForm\w*|bukaPerbaikan|bukaPbSerah|cekSiapOutput|lanjutSiap|kirim\w*|simpan\w*|formPenelitianLain|formAbstrak|unggah\w*|lengkapiInfoArtikel|bukaRingkasan|bookmarkSinta|cekSinta|gantiMode|halamanLengkapi)\(/;
function tombolLihat(email, kecil) {
  return email ? '<button class="btn kecil mata-lihat" title="Lihat dasbor peneliti ini (hanya lihat)" onclick="event.stopPropagation();lihatSebagai(\'' + h(email) + '\')">👁 Lihat' + (kecil ? '' : ' dasbor') + '</button>' : '';
}
function pitaLihat() {
  if (!S.lihat) return '';
  return '<div class="pita-lihat" role="status"><span>👁 Anda melihat dasbor <b>' + h(S.lihat.namaGelar || S.lihat.nama) + '</b> (' + h(S.lihat.email) + '). <b>Mode hanya lihat</b>: tidak ada data yang bisa diubah atau dikirim. Unduh dokumen tetap bisa.</span>' +
    '<button class="btn kecil" onclick="selesaiLihat()">✕ Kembali ke Dasbor Admin</button></div>';
}
function lihatSebagai(email) {
  if (typeof window.api !== 'function') { toast('Lihat sebagai Peneliti hanya tersedia di SIPENA versi GitHub.', true); return; }
  toast('Membuka dasbor peneliti…');
  run('mulaiLihatSebagai', email).then(function (t) {
    tutupModal();
    S.lihatAsal = { init: S.init, view: S.view, mode: S.mode };
    S.lihat = t; S.pd = null; S.cacheK = {};
    S.init = Object.assign({}, S.init, { user: { email: t.email, peran: 'Peneliti', nidn: t.nidn, nama: t.nama }, namaGelar: t.namaGelar, bisaPeneliti: false, pending: 0 });
    S.mode = 'lihat';
    tataLetak(MENU_PENELITI, 'MENU PENELITI · HANYA LIHAT');
    pasangPengamatLihat();
    buka('pberanda');
  }).catch(gagal);
}
function selesaiLihat() {
  var t = S.lihat, a = S.lihatAsal || {};
  if (!t) return;
  S.lihat = null; S.lihatAsal = null; S.pd = null; S.cacheK = {};
  run('selesaiLihatSebagai', t.email).catch(function () { });
  S.init = a.init || S.init; S.mode = a.mode || '';
  tutupModal();
  tataLetak(MENU_ADMIN, 'MENU ADMIN');
  buka(MENU_ADMIN.some(function (m) { return m[0] === a.view; }) ? a.view : 'beranda');
  toast('Anda kembali di Dasbor Admin.');
}
/* Tombol yang mengubah/mengirim dibuat abu-abu dan tidak bisa diklik (server juga menolaknya) */
function tandaiLihat() {
  if (!S.lihat) return;
  var mati = function (el) { if (!el.classList.contains('mati-lihat')) { el.classList.add('mati-lihat'); el.setAttribute('aria-disabled', 'true'); el.title = PESAN_LIHAT; } };
  document.querySelectorAll('#view [onclick], #modal [onclick]').forEach(function (el) { if (AKSI_LIHAT_MATI.test(el.getAttribute('onclick') || '')) mati(el); });
  document.querySelectorAll('#view a[href*="docs.google.com/forms"], #view a[href*="forms.gle"], #modal a[href*="docs.google.com/forms"], #modal a[href*="forms.gle"]').forEach(mati);
  if (S.view === 'pprofil') document.querySelectorAll('#view input, #view select, #view textarea').forEach(function (el) { el.disabled = true; });
  document.querySelectorAll('#view textarea, #modal textarea').forEach(function (el) { el.disabled = true; });
}
function pasangPengamatLihat() {
  if (S.pengamatLihat) return;
  var antre = false;
  S.pengamatLihat = new MutationObserver(function () { if (!S.lihat || antre) return; antre = true; setTimeout(function () { antre = false; tandaiLihat(); }, 0); });
  S.pengamatLihat.observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', function (e) {
    if (!S.lihat) return;
    var el = e.target.closest && e.target.closest('.mati-lihat');
    if (el) { e.preventDefault(); e.stopPropagation(); toast(PESAN_LIHAT, true); }
  }, true);
}
/* Admin yang juga peneliti: beralih Dasbor Admin ⇄ Dasbor Peneliti tanpa masuk ulang */
function gantiMode() {
  if (S.mode === 'peneliti') { S.mode = ''; tataLetak(MENU_ADMIN, 'MENU ADMIN'); buka('beranda'); }
  else { S.mode = 'peneliti'; tataLetak(MENU_PENELITI, 'MENU PENELITI'); buka('pberanda'); }
  toast(S.mode === 'peneliti' ? 'Anda sekarang di Dasbor Peneliti.' : 'Anda kembali di Dasbor Admin.');
}
function gambarMenu() {
  $('menu').innerHTML = S.menu.map(function (m) {
    var badge = m[0] === 'pengajuan' && S.init.pending ? '<span class="badge">' + S.init.pending + '</span>' : '';
    return '<button class="menu-btn' + (S.view === m[0] ? ' aktif' : '') + '" onclick="buka(\'' + m[0] + '\')"><span>' + h(m[1]) + '</span>' + badge + '</button>';
  }).join('');
}
function buka(v) {
  S.view = v; gambarMenu();
  var m = S.menu.filter(function (x) { return x[0] === v; })[0];
  $('judul').textContent = m ? m[1] : '';
  $('top-kanan').innerHTML = '';
  setTimeout(aturTinggiJudul, 0);
  var s = $('side'); if (s) s.classList.remove('open');
  $('view').parentNode.scrollTop = 0;
  (VIEWS[v] || function () { setMain('<div class="kosong">Halaman tidak ditemukan.</div>'); })();
}
function aturTinggiJudul() {
  var top = document.querySelector('.top');
  if (top) document.documentElement.style.setProperty('--toph', top.offsetHeight + 'px');
}
window.addEventListener('resize', aturTinggiJudul);
var VIEWS = {};

/* ---------------- TAMU: MASUK PERTAMA & MASUK BERIKUTNYA ---------------- */
function kartuMasuk(d, isi) {
  $('app').innerHTML = '<div class="lg"><aside class="lg-kiri"><div class="lg-titik"></div><div class="lg-cincin"></div><div class="lg-cincin b"></div>' +
    '<div class="lg-atas"><b>SIPENA</b><small>Sistem Informasi Penelitian</small></div>' +
    '<div class="lg-logo">' + (d.logo ? '<img src="' + d.logo + '" alt="Logo UIN Ar-Raniry">' : '<span>UIN</span>') + '</div>' +
    '<div class="lg-bawah"><i></i><span>PUSAT PENELITIAN DAN PENERBITAN</span><span>LP2M UIN AR-RANIRY BANDA ACEH</span></div></aside>' +
    '<section class="lg-kanan"><div class="lg-kartu" id="lg-kartu">' + isi + '</div>' +
    (d.portalUrl ? '<a class="lg-portal" href="' + h(d.portalUrl) + '" target="_blank">Kunjungi Portal Publik →</a>' : '') + '</section></div>';
}
function lgPesan() { var p = S.pesanMasuk; S.pesanMasuk = ''; return p ? '<div class="lg-ok">✓ ' + h(p) + '</div>' : ''; }
function lgAkun(email) {
  return '<div class="lg-akun"><div class="lg-av">' + h((email || '?').charAt(0).toUpperCase()) + '</div><div style="min-width:0"><div class="lg-email">' + h(email || '(tidak terbaca)') +
    '</div><div class="lg-det"><span class="lg-dot"></span>Akun Google terdeteksi</div></div></div>';
}
function urlGantiAkun(d) {
  var app = d.appUrl || '';
  return app ? 'https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(app) : 'https://accounts.google.com/AccountChooser';
}
function halamanTamu(d) {
  var u = d.user;
  if (!u.email) return kartuMasuk(d, '<p class="lg-eye">MASUK KE SIPENA</p><h2>Akun tidak terbaca</h2><p class="lg-sub">Pastikan Anda masuk ke Google dengan akun @ar-raniry.ac.id.</p>' +
    '<a class="lg-btn2" href="' + urlGantiAkun(d) + '" target="_top">Gunakan akun Google lain</a>');
  if (u.peran === 'Nonaktif') return kartuMasuk(d, '<p class="lg-eye">MASUK KE SIPENA</p><h2>Akun dinonaktifkan</h2>' + lgAkun(u.email) +
    '<p class="lg-sub" style="margin-top:14px">Hubungi Tim Puslitpen untuk mengaktifkan kembali.</p><a class="lg-btn2" href="' + urlGantiAkun(d) + '" target="_top">Gunakan akun Google lain</a>');
  kartuMasuk(d, lgPesan() + '<p class="lg-eye">MASUK KE SIPENA</p><h2>Selamat datang</h2><p class="lg-sub">Hubungkan akun kampus Anda untuk melanjutkan.</p>' + lgAkun(u.email) +
    '<div id="t-err" class="lg-err"></div>' +
    '<button class="lg-btn" id="t-btn" onclick="lgHubung()">Hubungkan dan masuk <span>→</span></button>' +
    '<a class="lg-btn2" href="' + urlGantiAkun(d) + '" target="_top">Gunakan akun Google lain</a>' +
    '<p class="lg-catatan">🔒 Hanya akun @ar-raniry.ac.id. Keluar dari SIPENA tidak mengeluarkan akun Google Anda.</p>');
}
function lgHubung() {
  var d = S.init, u = d.user;
  if (u.peran === 'Masuk' && u.jenis === 'admin') {
    $('t-btn').disabled = true; $('t-btn').innerHTML = 'Memproses…';
    run('masukAdmin').then(function () { mulai(true); }).catch(function (e) { lgGagal(e, 'Hubungkan dan masuk <span>→</span>'); });
    return;
  }
  var baru = u.peran === 'Tamu';
  kartuMasuk(d, (baru ? '<div class="lg-langkah"><i class="on"></i><i></i></div>' : '') +
    '<p class="lg-eye">' + (baru ? 'LANGKAH 1 DARI 2' : 'VERIFIKASI') + '</p><h2>' + (baru ? 'Hubungkan data peneliti' : 'Konfirmasi identitas') + '</h2>' +
    '<p class="lg-sub">' + h(u.email) + '</p>' +
    '<label class="lg-f">NIDN / NUPTK<input id="t-nidn" inputmode="numeric" maxlength="16" placeholder="10 atau 16 digit"></label>' +
    '<label class="lg-f">4 digit terakhir NIP<input id="t-nip" inputmode="numeric" maxlength="4" placeholder="contoh 2001" onkeydown="if(event.key===\'Enter\')$(\'t-btn\').click()"></label>' +
    '<label class="lg-f hidden" id="t-nipl-w">NIP lengkap<input id="t-nipl" inputmode="numeric" maxlength="20"></label>' +
    (baru ? '<p class="lg-catatan" style="margin-top:8px">Peneliti tanpa NIP cukup mengisi NIDN.</p>' : '') +
    '<div id="t-err" class="lg-err"></div>' +
    '<button class="lg-btn" id="t-btn" onclick="masukPeneliti(\'' + (baru ? 'hubungkanAkun' : 'verifikasiMasuk') + '\')">' + (baru ? 'Hubungkan akun' : 'Masuk') + ' <span>→</span></button>' +
    '<button class="lg-btn2" onclick="halamanTamu(S.init)">Batal</button>');
  $('t-nidn').focus();
}
function lgGagal(e, label) {
  var err = $('t-err'), msg = (e && e.message) ? e.message : String(e);
  if (msg.indexOf('PERLU_NIP_LENGKAP') >= 0) {
    msg = msg.replace(/^.*PERLU_NIP_LENGKAP:\s*/, '');
    $('t-nipl-w').classList.remove('hidden'); $('t-nipl').focus(); err.className = 'lg-err info';
  } else err.className = 'lg-err';
  err.textContent = msg; err.style.display = 'block';
  $('t-btn').disabled = false; $('t-btn').innerHTML = label;
}
function masukPeneliti(fn) {
  var err = $('t-err'); err.style.display = 'none';
  if (!$('t-nidn').value.trim()) { err.className = 'lg-err'; err.textContent = 'Isi NIDN Anda.'; err.style.display = 'block'; return; }
  var label = $('t-btn').innerHTML;
  $('t-btn').disabled = true; $('t-btn').innerHTML = 'Memproses…';
  var nipl = ada('t-nipl') ? $('t-nipl').value : '';
  run(fn, $('t-nidn').value, $('t-nip').value, nipl).then(function () { mulai(true); }).catch(function (e) { lgGagal(e, label); });
}
function keluarSipena() {
  run('keluarSipena').then(function () { S.pesanMasuk = 'Anda sudah keluar dari SIPENA. Akun Google Anda tetap login.'; mulai(false); }).catch(gagal);
}

/* ---------------- PROFIL PENELITI (dipakai di Lengkapi Profil dan menu Profil Saya) ---------------- */
var FIELD_PROFIL = [
  ['Identitas', [['Nama', 'Nama (tanpa gelar)'], ['Nama_Gelar', 'Nama dengan gelar'], ['Jenis_Kelamin', 'Jenis kelamin', 'jk'], ['NIP', 'NIP'], ['NIPN', 'NIPN / ID Peneliti'],
    ['No_HP', 'No. HP / WhatsApp'], ['Jabatan_Fungsional', 'Jabatan fungsional'], ['Golongan', 'Golongan'], ['Fakultas', 'Fakultas'], ['Program_Studi', 'Program studi']]],
  ['Profil akademik', [['ID_SINTA', 'ID SINTA'], ['ID_Scopus', 'ID Scopus'], ['Google_Scholar', 'Tautan Google Scholar']]],
  ['Rekening dan pajak · hanya terlihat oleh Anda dan Tim Puslitpen', [['Nama_Bank', 'Nama bank'], ['No_Rekening', 'No. rekening'], ['Rek_Atas_Nama', 'Rekening atas nama'], ['NPWP', 'NPWP']]]
];
function formProfilHtml(m) {
  var wajib = {}; (m.wajib || []).forEach(function (k) { wajib[k] = 1; });
  var kurang = (m.kurang || []).length ? '<div class="note">' + m.kurang.length + ' kolom wajib masih kosong: ' + h(m.kurang.join(', ')) + '</div>' : '';
  return kurang + '<div class="form-grid"><label class="f">NIDN / NUPTK<input class="i" value="' + h(m.NIDN) + '" readonly style="background:var(--latar)"></label>' +
    '<label class="f">Email kampus<input class="i" value="' + h(m.Email) + '" readonly style="background:var(--latar)"></label></div>' +
    '<div id="fprof">' + FIELD_PROFIL.map(function (sec) {
      return '<div style="font-weight:700;margin:18px 0 8px;padding-top:12px;border-top:1px solid var(--garis)">' + h(sec[0]) + '</div><div class="form-grid">' +
        sec[1].map(function (f) {
          var lbl = f[1] + (wajib[f[0]] ? ' <span style="color:var(--err)">*</span>' : '');
          if (f[2] === 'jk') return '<label class="f">' + lbl + '<select class="i" data-k="' + f[0] + '">' + opsi(['Laki-Laki', 'Perempuan'], m[f[0]], 'Pilih') + '</select></label>';
          return '<label class="f">' + lbl + '<input class="i" data-k="' + f[0] + '" value="' + h(m[f[0]]) + '"></label>';
        }).join('') + '</div>';
    }).join('') + '</div>' +
    '<p class="muted" style="font-size:13px;margin:12px 0 0">Tanda <span style="color:var(--err)">*</span> wajib diisi. Email terkunci ke akun yang sedang login; NIDN hanya bisa diubah oleh Tim Puslitpen. Perubahan dipakai untuk surat dan kontrak berikutnya; kontrak yang sudah terbit tidak berubah.</p>' +
    '<div id="prof-err" class="note err" style="display:none;margin-top:12px"></div>';
}
function simpanProfil(lalu) {
  var err = $('prof-err'); err.style.display = 'none';
  var o = collect($('fprof'));
  var kosong = (S.profil.wajib || []).filter(function (k) { return !String(o[k] || '').trim(); });
  if (kosong.length) {
    var lbl = {}; FIELD_PROFIL.forEach(function (s) { s[1].forEach(function (f) { lbl[f[0]] = f[1]; }); });
    err.textContent = 'Kolom wajib belum diisi: ' + kosong.map(function (k) { return lbl[k]; }).join(', ') + '.'; err.style.display = 'block'; return;
  }
  $('prof-btn').disabled = true;
  run('simpanProfilSaya', o).then(function () { toast('Profil tersimpan.'); lalu(); })
    .catch(function (e) { $('prof-btn').disabled = false; err.textContent = (e && e.message) ? e.message : String(e); err.style.display = 'block'; });
}
function halamanLengkapi(d) {
  $('app').innerHTML = '<div class="center-page" style="align-items:flex-start"><div class="card" style="max-width:860px"><div class="loading">Memuat…</div></div></div>';
  run('profilSaya').then(function (m) {
    S.profil = m;
    $('app').innerHTML = '<div class="center-page" style="align-items:flex-start"><div class="card" style="max-width:860px;display:block">' +
      '<div class="kecil" style="color:var(--aksen);font-weight:700;font-size:12px">SIPENA · SISTEM INFORMASI PENELITIAN</div>' +
      '<h2 style="margin:4px 0 6px">Periksa dan lengkapi data Anda</h2>' +
      '<p class="muted" style="margin:0 0 12px;line-height:1.6">Data di bawah berasal dari arsip Puslitpen. Betulkan yang keliru, lalu simpan untuk membuka dasbor.</p>' +
      formProfilHtml(m) + '<div style="margin-top:14px"><button class="btn primer" id="prof-btn" onclick="simpanProfil(function(){mulai(true);})">Simpan dan buka dasbor</button> <button class="btn" onclick="keluarSipena()">Keluar</button></div></div></div>';
  }).catch(gagal);
}

/* =================== ADMIN: BERANDA =================== */
VIEWS.beranda = function () {
  loading();
  run('berandaAdmin', S.f.tahunBeranda || '').then(function (d) {
    S.f.tahunBeranda = d.tahun;
    var max = Math.max.apply(null, d.perTahun.map(function (x) { return x.n; }).concat([1]));
    var fmax = Math.max.apply(null, d.perFakultas.map(function (x) { return x.n; }).concat([1]));
    var sa = S.init.user.peran === 'Super Admin';
    setMain('<div class="stack">' + kotakSambutan(ringkasAdmin(d)) +
      '<div class="grid">' +
      statCard('Total penelitian', d.total, 'semua tahun', "buka('penelitian')") +
      statCard('Penelitian ' + d.tahun, d.totalTahun, 'Rp ' + rp(d.danaTahun), "S.f.pen={tahun:'" + d.tahun + "'};buka('penelitian')") +
      statCard('Pengajuan menunggu', d.pending, 'dari Google Form', "buka('pengajuan')") +
      statCard('Luaran terverifikasi', d.luaranVerif, d.luaranPublik + ' tampil di portal publik', "buka('luaran')") +
      '</div>' +   // v1.26: kartu Output/Outcome dihapus
      kotakAntre(d) +
'<div class="card"><h2 class="sec">Jumlah penelitian per tahun</h2><div class="chart">' +
      d.perTahun.map(function (x) { return '<div class="c" data-tip="' + h(x.t + ': ' + x.n + ' penelitian · Rp ' + rp(x.dana)) + '" onclick="this.parentNode.querySelectorAll(\'.c\').forEach(function(e){e.classList.remove(\'on\')});this.classList.add(\'on\')"><span>' + x.n + '</span><div class="b" style="height:' + Math.round(x.n / max * 140) + 'px;' + (x.t === d.tahun ? 'background:var(--aksen)' : '') + '"></div></div>'; }).join('') +
      '</div><div class="chart-x">' + d.perTahun.map(function (x) { return '<span>' + x.t + '</span>'; }).join('') + '</div></div>' +
      '<div class="card"><div class="bar" style="justify-content:space-between"><h2 class="sec" style="margin:0">Sebaran per fakultas</h2><select class="i" onchange="S.f.tahunBeranda=this.value;VIEWS.beranda()">' + opsi(S.init.tahunList, d.tahun) + '</select></div>' +
      d.perFakultas.map(function (x) { return '<div class="hbar"><span class="n">' + h(x.nama) + '</span><span class="t"><i style="width:' + Math.round(x.n / fmax * 100) + '%"></i></span><b>' + x.n + '</b></div>'; }).join('') + '</div>' +
      '<div id="rk-klaster"></div><div id="rk-serah"></div>' + grafikLuaran(d.luaranPerTahun || []) + '<div id="rk-jenis"></div>' + grafikGender(d.gender) +
      '<div class="card"><div class="bar" style="justify-content:space-between"><div><h2 class="sec" style="margin:0">Rekap & unduhan</h2><span class="muted">File langsung tersimpan di perangkat · PDF memakai kop Puslitpen</span></div>' +
      '<label class="f" style="max-width:200px">Tahun rekap<select class="i" id="rk-thn" onchange="S.f.rekapTahun=this.value">' + opsi(S.init.tahunList, S.f.rekapTahun || '', 'Semua tahun') + '</select></label>' +
      (sa ? '<button class="btn primer" onclick="unduhSemua()">Unduh seluruh database (Excel)</button>' : '') + '</div><div class="grid">' +
      [['rekap_tahun', 'Rekap penelitian per tahun'], ['rekap_fakultas', 'Rekap per fakultas'], ['rekap_klaster', 'Rekap per klaster & dana'], ['rekap_luaran', 'Rekap Output dan Outcome'], ['rekap_gender', 'Rekap gender peneliti']].map(function (r) {
        return '<div class="card lift" style="padding:14px"><b>' + r[1] + '</b><div style="display:flex;gap:8px;margin-top:10px">' + tombolUnduh(r[0], '{tahun:S.f.rekapTahun||\'\'}') + '</div></div>';
      }).join('') + '</div></div></div>');
    muatRekapSerah(); muatRekapJenis(); muatRekapKlaster();
  }).catch(gagal);
};
/* v1.15: grafik penelitian per klaster (warna tetap per klaster, pilihan Jumlah/Dana) */
function muatRekapKlaster() {
  var t = S.f.thKlaster || String(new Date().getFullYear()), mode = S.f.klMode || 'n';
  if (!ada('rk-klaster')) return;
  runSegar('rekapKlaster', [t], function (r) {
    if (!ada('rk-klaster')) return;
    var rows = r.rows.slice().sort(function (a, b) { return mode === 'n' ? b.n - a.n : b.dana - a.dana; });
    S.klRows = rows;
    var val = function (x) { return mode === 'n' ? x.n : x.dana; }, mx = Math.max.apply(null, rows.map(val).concat([1]));
    var lbl = function (x) { return mode === 'n' ? String(x.n) : (x.dana >= 1e9 ? (x.dana / 1e9).toFixed(1).replace('.', ',') + ' M' : Math.round(x.dana / 1e6) + ' jt'); };
    var tip = function (x) { return h(x.nama + ': ' + x.n + ' penelitian (' + Math.round(x.n / (r.total || 1) * 100) + '%) · Rp ' + rp(x.dana)); };
    $('rk-klaster').innerHTML = '<div class="card"><div class="bar" style="justify-content:space-between;margin:0 0 4px;flex-wrap:wrap;gap:8px"><h2 class="sec" style="margin:0">Penelitian per klaster</h2>' +
      '<div style="display:flex;gap:8px;align-items:center"><div class="seg"><button class="' + (mode === 'n' ? 'on' : '') + '" onclick="S.f.klMode=\'n\';muatRekapKlaster()">Jumlah</button><button class="' + (mode === 'd' ? 'on' : '') + '" onclick="S.f.klMode=\'d\';muatRekapKlaster()">Dana</button></div>' +
      '<select class="i" style="max-width:110px" onchange="S.f.thKlaster=this.value;muatRekapKlaster()">' + opsi(S.init.tahunList, r.tahun) + '</select></div></div>' +
      '<div class="muted" style="font-size:12.5px">' + rows.length + ' klaster · ' + r.total + ' penelitian · Rp ' + rp(r.dana) + ' · tahun ' + h(r.tahun) + ' (Litapdimas)</div>' +
      (rows.length ? '<div class="chart" style="height:200px">' + rows.map(function (x, i) {
        return '<div class="c" data-tip="' + tip(x) + '" onclick="this.parentNode.querySelectorAll(\'.c\').forEach(function(e){e.classList.remove(\'on\')});this.classList.add(\'on\')"><span>' + lbl(x) + '</span><div class="b" style="height:' + Math.max(4, Math.round(val(x) / mx * 150)) + 'px;max-width:46px;margin:0 auto;background:' + x.warna + ';animation-delay:' + (i * 0.05) + 's"></div></div>';
      }).join('') + '</div><div class="chart-x">' + rows.map(function (x, i) { return '<span style="font-weight:700">K' + (i + 1) + '</span>'; }).join('') + '</div>' +
        '<div class="kl-daftar">' + rows.map(function (x, i) { return '<div><i style="background:' + x.warna + '"></i><b>K' + (i + 1) + '</b><span>' + h(x.nama) + '</span><em>' + x.n + ' · Rp ' + rp(x.dana) + '</em></div>'; }).join('') + '</div>'
        : '<div class="kosong">Belum ada penelitian pada tahun ini.</div>') + '</div>';
  }, function () { });
}
/* v1.14: grafik Output & Outcome per jenis (batang tegak bertumpuk; LoA dan HKI dalam pengurusan = belum) */
function muatRekapJenis() {
  var t = S.f.thJenis || String(new Date().getFullYear());
  if (!ada('rk-jenis')) return;
  runSegar('rekapLuaranJenis', [t], function (r) {
    if (!ada('rk-jenis')) return;
    var pilih = '<select class="i" style="max-width:110px" onchange="S.f.thJenis=this.value;muatRekapJenis()">' + opsi(S.init.tahunList, r.tahun) + '</select>';
    var grafik = function (rows, judul, lebar) {
      var bt = rows.map(function (x) {
        var tot = x.total || 1, ttl = h(x.nama + ': ' + x.ok + ' diterima, ' + x.wt + ' menunggu, ' + x.no + ' belum (dari ' + x.total + ')');
        return '<div class="c" data-tip="' + ttl + '" onclick="this.parentNode.querySelectorAll(\'.c\').forEach(function(e){e.classList.remove(\'on\')});this.classList.add(\'on\')"><span style="font-size:11px">' + x.ok + '/' + x.total + '</span>' +
          '<div style="height:' + Math.max(6, Math.round(x.total / (r.n || 1) * 140)) + 'px;width:100%;max-width:' + lebar + 'px;display:flex;flex-direction:column-reverse;border-radius:4px 4px 0 0;overflow:hidden">' +
          [['ok', WARNA_TINGKAT.lengkap], ['wt', WARNA_TINGKAT.sebagian], ['no', WARNA_TINGKAT.belum]].map(function (k) { return x[k[0]] ? '<i style="display:block;height:' + (x[k[0]] / tot * 100) + '%;background:' + k[1] + '"></i>' : ''; }).join('') + '</div></div>';
      }).join('');
      return '<div class="card"><div class="bar" style="justify-content:space-between;margin:0 0 4px"><h2 class="sec" style="margin:0">' + judul + ' per jenis</h2><span class="muted" style="font-size:12.5px">' + r.n + ' penelitian · ' + h(r.tahun) + '</span></div>' +
        '<div class="chart">' + bt + '</div><div class="chart-x">' + rows.map(function (x) { return '<span style="font-size:11px;line-height:1.25">' + h(x.singkat) + '</span>'; }).join('') + '</div>' +
        legenda([['Diterima', WARNA_TINGKAT.lengkap], ['Menunggu verifikasi', WARNA_TINGKAT.sebagian], ['Belum', WARNA_TINGKAT.belum]]) +
        (judul === 'Outcome' ? '<div class="muted" style="font-size:12px;margin-top:6px">Artikel Jurnal dihitung bila sudah terbit (LoA tidak dihitung). HKI dihitung bila sertifikat sudah ada.</div>' : '') + '</div>';
    };
    $('rk-jenis').innerHTML = '<div class="bar" style="justify-content:flex-end;margin:0 0 -6px">' + pilih + '</div><div class="row">' + grafik(r.output, 'Output', 30) + grafik(r.outcome, 'Outcome', 90) + '</div>';
  }, function () { });
}
/* v1.13: rekap penyerahan per tahun + pengingat manual */
function muatRekapSerah() {
  var t = S.f.thSerah || String(new Date().getFullYear());
  if (!ada('rk-serah')) return;
  runSegar('rekapPenyerahan', [t], function (r) {
    if (!ada('rk-serah')) return;
    S.rkSerah = r;
    var g = r.grup, kirim = { belumOutput: 1, perbaikan: 1, ocBelum: 1, ocPerbaikan: 1 }, warna = { perbaikan: 'var(--merah,#B91C1C)', ocPerbaikan: 'var(--merah,#B91C1C)', outLengkap: 'var(--hijau)', ocLengkap: 'var(--hijau)' };
    // v1.34.2: dua baris (Output, Outcome); setiap penelitian masuk tepat satu kartu per baris
    var baris = function (judul, keys) {
      return '<div class="serah-judul"><b>' + judul + '</b><span class="muted">' + r.total + ' penelitian</span></div><div class="grid serah-grid">' + keys.filter(function (k) { return g[k]; }).map(function (k) {
        return '<div class="card stat serah"><div class="lbl">' + h(g[k].label) + '</div><a href="#" class="val" style="color:' + (warna[k] || 'inherit') + '" onclick="event.preventDefault();daftarSerah(\'' + k + '\')">' + g[k].n + '</a>' +
          (kirim[k] && g[k].n ? '<button class="btn kecil" onclick="pengingat(\'' + k + '\')">Kirim pengingat</button>' : '') + '</div>';
      }).join('') + '</div>';
    };
    $('rk-serah').innerHTML = '<div class="card"><div class="bar" style="justify-content:space-between;margin:0 0 10px"><div><h2 class="sec" style="margin:0">Penyerahan Output dan Outcome (DIPA UIN Ar-Raniry)</h2>' +
      '<div class="muted" style="font-size:13px;margin-top:2px"><b>' + (r.total || 0) + '</b> penelitian DIPA UIN Ar-Raniry ' + h(r.tahun) + '</div></div>' +
      '<select class="i" style="max-width:120px" onchange="S.f.thSerah=this.value;muatRekapSerah()">' + opsi(S.init.tahunList, t) + '</select></div>' +
      baris('Output', ['belumOutput', 'menunggu', 'perbaikan', 'outLengkap']) + baris('Outcome', ['ocBelum', 'ocMenunggu', 'ocPerbaikan', 'ocLengkap']) + '<div id="rk-serah-msg"></div><div class="muted" style="font-size:12.5px;margin-top:8px">Pengingat hanya dikirim saat tombol diklik. Klik angka untuk melihat daftar penelitiannya.</div></div>';
  }, function () { });
}
function prefSerah(k, label) { var oc = /^oc/.test(k); return (oc ? /outcome/i : /output/i).test(label) ? '' : (oc ? 'Outcome · ' : 'Output · '); }
function daftarSerah(k) {
  var x = S.rkSerah.grup[k];
  bukaModal(prefSerah(k, x.label) + x.label + ' · ' + S.rkSerah.tahun + ' (' + x.n + ')', x.list.length ? '<table class="t"><tbody>' + x.list.map(function (p) {
    return '<tr class="klik" onclick="tutupModal();detailPen(\'' + p.ID + '\')"><td><b>' + h(p.Judul) + '</b><br><span class="muted">' + h(p.Ketua) + ' · ' + h(p.No_Registrasi) + '</span></td></tr>';
  }).join('') + '</tbody></table>' : '<p class="muted">Tidak ada.</p>');
}
function pengingat(k) {
  var x = S.rkSerah.grup[k];
  $('rk-serah-msg').innerHTML = '<div class="note warn" style="margin-top:10px">Kirim email pengingat ke <b>' + x.n + '</b> penelitian (' + prefSerah(k, x.label) + h(x.label) + ')? ' +
    '<button class="btn kecil primer" id="pg-ya" onclick="kirimPengingatKlik(\'' + k + '\')">Ya, kirim</button> <button class="btn kecil" onclick="$(\'rk-serah-msg\').innerHTML=\'\'">Batal</button></div>';
}
function kirimPengingatKlik(k) {
  $('pg-ya').disabled = true; $('pg-ya').textContent = 'Mengirim…';
  run('kirimPengingat', S.rkSerah.tahun, k).then(function (r) {
    $('rk-serah-msg').innerHTML = '<div class="note ok" style="margin-top:10px">Pengingat terkirim ke ' + r.terkirim + ' penelitian.' + (r.tanpaEmail.length ? ' Tanpa email: ' + r.tanpaEmail.map(h).join(', ') + '.' : '') + '</div>';
  }).catch(function (e) { $('rk-serah-msg').innerHTML = ''; gagal(e); });
}
/* v1.13: tampilkan data terakhir seketika, lalu perbarui di belakang */
S.cacheK = S.cacheK || {};
function runSegar(fn, args, render, onErr) {
  var key = fn + '|' + JSON.stringify(args || []), view = S.view, c = S.cacheK[key];
  if (c) { try { render(c.d, true); } catch (e) { } }
  return run.apply(null, [fn].concat(args || [])).then(function (d) {
    var js = JSON.stringify(d);
    if (c && c.js === js) return;
    S.cacheK[key] = { d: d, js: js };
    if (S.view === view) render(d, false);
  }).catch(function (e) { if (!c) (onErr || gagal)(e); });
}
/* v1.13: tabel panjang ditampilkan bertahap (50 baris), sisanya saat digulir */
function tabelBertahap(wadahId, kepala, rows, baris, per) {
  per = per || 50;
  var w = $(wadahId); if (!w) return;
  var n = Math.min(per, rows.length);
  w.innerHTML = kepala + rows.slice(0, n).map(baris).join('') + '</tbody></table>' + (rows.length > n ? '<div class="lagi-baris" id="' + wadahId + '-lagi">Menampilkan ' + n + ' dari ' + rows.length + ' · gulir untuk melihat lainnya</div>' : '');
  if (rows.length <= n) return;
  var tb = w.querySelector('tbody'), info = $(wadahId + '-lagi');
  var tambah = function () {
    if (n >= rows.length) return;
    var m = Math.min(rows.length, n + per);
    tb.insertAdjacentHTML('beforeend', rows.slice(n, m).map(function (r, i) { return baris(r, n + i); }).join(''));
    n = m;
    if (info) info.textContent = n >= rows.length ? 'Semua ' + rows.length + ' data ditampilkan' : 'Menampilkan ' + n + ' dari ' + rows.length + ' · gulir untuk melihat lainnya';
  };
  if ('IntersectionObserver' in window && info) {
    var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) tambah(); if (n >= rows.length) ob.disconnect(); }); }, { root: w.classList.contains('tbl-wrap') ? w : null, rootMargin: '200px' });
    ob.observe(info);
  } else if (info) { info.textContent += ' (klik untuk menampilkan)'; info.onclick = tambah; }
}
/* v1.10: grafik Output/Outcome per tahun (bertumpuk) dan gender peneliti */
var WARNA_TINGKAT = { lengkap: '#15803D', sebagian: '#F59E0B', belum: '#DC2626' };
function batangTumpuk(r, key, max) {
  var x = r[key], tot = x.lengkap + x.sebagian + x.belum || 1, tinggi = Math.max(4, Math.round(r.n / max * 140));
  return '<div class="c" data-tip="' + h(r.t + ' · ' + (key === 'out' ? 'Output' : 'Outcome') + ': ' + x.lengkap + ' lengkap, ' + x.sebagian + ' sebagian, ' + x.belum + ' belum') + '">' +
    '<span style="font-size:11px">' + x.lengkap + '/' + r.n + '</span><div style="height:' + tinggi + 'px;width:100%;max-width:26px;display:flex;flex-direction:column-reverse;border-radius:4px 4px 0 0;overflow:hidden">' +
    ['lengkap', 'sebagian', 'belum'].map(function (k) { return x[k] ? '<i style="display:block;height:' + (x[k] / tot * 100) + '%;background:' + WARNA_TINGKAT[k] + '"></i>' : ''; }).join('') + '</div></div>';
}
function legenda(daftar) {
  return '<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;margin-top:8px">' + daftar.map(function (x) { return '<span style="display:inline-flex;gap:6px;align-items:center"><i style="width:11px;height:11px;border-radius:3px;background:' + x[1] + '"></i>' + h(x[0]) + '</span>'; }).join('') + '</div>';
}
function grafikLuaran(rows) {
  if (!rows.length) return '';
  var max = Math.max.apply(null, rows.map(function (r) { return r.n; }).concat([1]));
  var satu = function (key, judul) {
    return '<div class="card"><h2 class="sec">' + judul + ' per tahun</h2><div class="chart">' + rows.map(function (r) { return batangTumpuk(r, key, max); }).join('') + '</div>' +
      '<div class="chart-x">' + rows.map(function (r) { return '<span>' + r.t + '</span>'; }).join('') + '</div>' +
      legenda([['Lengkap', WARNA_TINGKAT.lengkap], ['Sebagian', WARNA_TINGKAT.sebagian], ['Belum', WARNA_TINGKAT.belum]]) + '</div>';
  };
  return '<div class="row">' + satu('out', 'Output') + satu('oc', 'Outcome') + '</div>';
}
var WARNA_JK = { 'Laki-laki': '#1D4ED8', 'Perempuan': '#DB2777', 'Belum diisi': '#9CA3AF' };
function grafikGender(g) {
  if (!g) return '';
  var t = g.total, tot = t['Laki-laki'] + t['Perempuan'] + t['Belum diisi'] || 1;
  var a = t['Laki-laki'] / tot * 360, b = a + t['Perempuan'] / tot * 360;
  var donat = '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><div style="width:140px;height:140px;border-radius:50%;background:conic-gradient(' + WARNA_JK['Laki-laki'] + ' 0 ' + a + 'deg,' + WARNA_JK['Perempuan'] + ' ' + a + 'deg ' + b + 'deg,' + WARNA_JK['Belum diisi'] + ' ' + b + 'deg 360deg);display:grid;place-items:center">' +
    '<div style="width:82px;height:82px;border-radius:50%;background:var(--kartu,#fff);display:grid;place-items:center;text-align:center;font-size:12px"><b style="font-size:18px">' + tot + '</b>dosen</div></div>' +
    '<div style="font-size:13.5px;line-height:1.9">' + ['Laki-laki', 'Perempuan', 'Belum diisi'].map(function (k) { return '<div><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:' + WARNA_JK[k] + ';margin-right:6px"></i>' + k + ': <b>' + t[k] + '</b> (' + Math.round(t[k] / tot * 100) + '%)</div>'; }).join('') + '</div></div>';
  var per = g.perTahun || [], max = Math.max.apply(null, per.map(function (r) { return r['Laki-laki'] + r['Perempuan'] + r['Belum diisi']; }).concat([1]));
  var batang = '<div class="chart">' + per.map(function (r) {
    var n = r['Laki-laki'] + r['Perempuan'] + r['Belum diisi'] || 1;
    return '<div class="c" data-tip="' + h(r.t + ': ' + r['Laki-laki'] + ' laki-laki, ' + r['Perempuan'] + ' perempuan, ' + r['Belum diisi'] + ' belum diisi') + '"><span style="font-size:11px">' + n + '</span><div style="height:' + Math.max(4, Math.round(n / max * 140)) + 'px;width:100%;max-width:26px;display:flex;flex-direction:column-reverse;border-radius:4px 4px 0 0;overflow:hidden">' +
      ['Laki-laki', 'Perempuan', 'Belum diisi'].map(function (k) { return r[k] ? '<i style="display:block;height:' + (r[k] / n * 100) + '%;background:' + WARNA_JK[k] + '"></i>' : ''; }).join('') + '</div></div>';
  }).join('') + '</div><div class="chart-x">' + per.map(function (r) { return '<span>' + r.t + '</span>'; }).join('') + '</div>';
  return '<div class="row"><div class="card"><h2 class="sec">Gender seluruh dosen di Data Peneliti</h2>' + donat + '</div>' +
    '<div class="card"><h2 class="sec">Gender dosen per tahun (ketua & anggota)</h2>' + batang + legenda([['Laki-laki', WARNA_JK['Laki-laki']], ['Perempuan', WARNA_JK['Perempuan']], ['Belum diisi', WARNA_JK['Belum diisi']]]) + '</div></div>';
}
/* v1.25: kartu Output/Outcome terverifikasi lengkap */
function kartuLengkap(jenis, d) {
  var x = d.lengkapTahun || { n: 0, output: 0, outcome: 0 }, v = jenis === 'Output' ? x.output : x.outcome, pct = x.n ? Math.round(v / x.n * 100) : 0;
  return '<button class="card stat stat-baru" onclick="S.f.lr={kategori:\'' + jenis + '\',tahun:\'' + d.tahun + '\',sar:\'semua\'};buka(\'luaran\')"><span class="l">' + jenis + ' ' + h(d.tahun) + '</span><span class="v">' + v + ' <small>/ ' + x.n + '</small></span><span class="n">terverifikasi lengkap ' + v + ' dari ' + x.n + ' penelitian</span><span class="stat-bar"><i style="width:' + pct + '%"></i></span></button>';
}
/* v1.25: kotak pengajuan Output & Outcome dan Surat; hilang bila kosong */
function kotakAntre(d) {
  var kotak = function (judul, a, tombol) {
    if (!a || !a.n) return '';
    return '<div class="card"><div class="bar" style="justify-content:space-between;margin:0 0 4px"><h2 class="sec" style="margin:0">' + judul + '</h2><span class="st warn">' + a.n + ' ' + (tombol === 'Tangani' ? 'perlu ditangani' : 'menunggu verifikasi') + '</span></div>' +
      '<p class="muted" style="margin:0 0 4px;font-size:12.5px">Urutan: <b>terlama di atas</b>' + (a.n > 10 ? ' · tampil 10 dari ' + a.n : '') + '.</p>' +
      a.list.map(function (g, i) {
        return '<div class="antre"><div style="display:flex;align-items:flex-start;gap:8px"><span class="antre-no">' + (i + 1) + '</span><div><b>' + h(g.jenis) + (i === 0 ? ' <span class="antre-lama">terlama</span>' : '') + (g.tanda ? ' <span class="antre-lama" style="background:#FEF3C7;color:#92400E">' + h(g.tanda) + '</span>' : '') + '</b><br><span class="muted">' + h(g.pemohon) + ' · ' + h(g.waktu) + '</span></div></div>' +
          '<button class="btn kecil primer" onclick="bukaPgMenunggu(\'' + h(g.kode) + '\',\'' + h(g.ID) + '\')">' + tombol + ' →</button></div>';
      }).join('') +
      '<div style="margin-top:10px"><button class="btn kecil" onclick="S.f.pg={jenis:\'\',tahun:\'\',status:\'\'};buka(\'pengajuan\')">Lihat semua riwayat pengajuan →</button></div></div>';
  };
  var b = [kotak('Pengajuan Terbaru Output &amp; Outcome', d.pengajuanOO, 'Verifikasi'), kotak('Pengajuan Terbaru Surat &amp; Konfirmasi Kelulusan', d.pengajuanSurat, 'Tangani')].filter(String);
  return b.length ? '<div class="row">' + b.join('') + '</div>' : '';
}
function statCard(l, v, n, onclick) { return '<button class="card stat" onclick="' + onclick + '"><span class="l">' + h(l) + '</span><span class="v">' + h(v) + '</span><span class="n">' + h(n) + '</span></button>'; }
function rp(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function unduhSemua() { toast('Menyiapkan seluruh database…'); run('eksporSeluruhDatabase').then(simpanKePerangkat).catch(gagal); }

/* =================== ADMIN: DATA PENELITIAN =================== */
/* v1.19: tab Data Penelitian | Rekap Belum Selesai (isi Data Penelitian tetap) */
function tabPen(aktif) {
  return '<div class="tabs"><button class="tab' + (aktif === 'data' ? ' aktif' : '') + '" onclick="S.f.penTab=\'data\';VIEWS.penelitian()">Data Penelitian</button>' +
    '<button class="tab' + (aktif === 'rekap' ? ' aktif' : '') + '" onclick="S.f.penTab=\'rekap\';VIEWS.penelitian()">Rekap Belum Selesai</button>' +
    '<button class="tab' + (aktif === 'rangkap' ? ' aktif' : '') + '" onclick="S.f.penTab=\'rangkap\';VIEWS.penelitian()">Cek Rangkap</button></div>';   // v1.35
}
/* v1.35: Cek Rangkap — satu orang di lebih dari satu penelitian DIPA pada tahun yang sama */
function cekRangkapView() {
  var t = S.f.rk = S.f.rk || String(S.init.tahunAktif || new Date().getFullYear());
  setMain(tabPen('rangkap') + '<div class="card"><div class="bar" style="justify-content:space-between"><div style="display:flex;gap:8px;align-items:end;flex-wrap:wrap"><label class="f">Tahun<select class="i" onchange="S.f.rk=this.value;cekRangkapView()">' + opsi(S.init.tahunList, t) + '</select></label></div>' +
    '<button class="btn xls" onclick="unduh(\'rangkap\',\'xlsx\',{tahun:S.f.rk})">Unduh Excel</button></div><div id="rkv"><div class="loading">Memeriksa…</div></div></div>');
  run('cekRangkap', t).then(function (r) {
    if (!ada('rkv')) return;
    S.rk = r;
    var pasti = r.baris.filter(function (b) { return !b.kemungkinan; }).length, mungkin = r.baris.length - pasti;
    $('rkv').innerHTML = '<p class="muted" style="font-size:13px;margin:0 0 8px">Hanya penelitian DIPA UIN Ar-Raniry. Dosen dicocokkan lewat <b>NIDN</b>, mahasiswa lewat <b>NIM</b>. Kecocokan nama saja diberi tanda <span class="rangkap-k">kemungkinan</span> (tidak ditolak/ditahan otomatis). ' +
      'Aturan penolakan otomatis berlaku untuk penelitian tahun <b>' + h(r.mulai) + '</b> ke atas' + (Number(r.tahun) < Number(r.mulai) ? '; tahun ' + h(r.tahun) + ' hanya ditampilkan sebagai informasi.' : '.') + '</p>' +
      '<div class="grid" style="margin-bottom:10px">' + statCard('Orang rangkap (pasti)', pasti, 'NIDN/NIM sama', '') + statCard('Kemungkinan', mungkin, 'nama sama, belum pasti', '') + statCard('Penelitian terlibat', r.jumlahPenelitian, r.ditahan + ' ditahan · ' + r.ditolak + ' ditolak', '') + '</div>' +
      (r.baris.length ? '<div class="tbl-wrap"><table class="t" style="min-width:900px"><thead><tr><th>Nama</th><th>Penelitian</th><th></th></tr></thead><tbody>' + r.baris.map(function (b, i) {
        return '<tr><td style="min-width:200px"><b>' + h(b.nama) + '</b><br><span class="muted" style="font-size:12.5px">' + h(b.jenis) + (b.nomor ? ' · ' + h(b.label) + ' ' + h(b.nomor) : '') + '</span>' + (b.kemungkinan ? '<br><span class="rangkap-k">kemungkinan</span>' : '') + '</td><td>' +
          b.penelitian.map(function (x) { return '<div style="padding:4px 0"><span class="st ' + (x.peran === 'Ketua' ? 'ok' : 'info') + '">' + h(x.peran) + '</span> <a href="#" onclick="detailPen(\'' + h(x.pid) + '\');return false"><b>' + h(x.judul) + '</b></a><br><span class="muted" style="font-size:12.5px">' + h(x.reg) + ' · ' + h(x.klaster) + ' · Ketua ' + h(x.ketua) + ' · Konfirmasi Kelulusan: ' + h(x.konf) + '</span></div>'; }).join('') +
          '</td><td>' + (b.kemungkinan ? '<button class="btn kecil" onclick="bukanRangkap(' + i + ',this)">Bukan orang yang sama</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="kosong">Tidak ada rangkap pada tahun ' + h(r.tahun) + '. ✓</div>');
  }).catch(gagal);
}
function bukanRangkap(i, btn) {
  var b = S.rk.baris[i];
  if (!confirm('Tandai "' + b.nama + '" sebagai orang yang berbeda (bukan rangkap)?')) return;
  btn.disabled = true;
  run('tandaiBukanRangkap', b.kunci, S.rk.tahun).then(function () { toast('Ditandai bukan orang yang sama.'); cekRangkapView(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
/* v1.35: ubah rincian tahap Pelaksanaan (kasus khusus) per penelitian atau sekaligus */
function formSubTahap() {
  var t = (S.f.pen && S.f.pen.tahun) || String(S.init.tahunAktif || new Date().getFullYear());
  bukaModal('Ubah tahap Pelaksanaan', '<div class="loading">Memuat…</div>');
  run('daftarPenelitian', { tahun: t, tahap: 'Pelaksanaan' }).then(function (d) {
    var rows = d.rows.filter(function (x) { return Number(x.Tahun) >= 2026; });
    $('modal-body').innerHTML = '<p class="muted" style="margin-top:0;font-size:13px">Biasanya tahap berpindah otomatis: Kontrak bertanda tangan diunggah → <b>Pengumpulan Data</b>; pada Tanggal Seminar Antara/Hasil (Pengaturan Tahun) → <b>Seminar Antara</b>/<b>Seminar Hasil</b>. Gunakan ini hanya untuk kasus khusus. Penelitian tahun ' + h(t) + ' di tahap Pelaksanaan: ' + rows.length + '.</p>' +
      (rows.length ? '<label style="display:flex;gap:6px;align-items:center;font-size:13px;margin-bottom:6px"><input type="checkbox" onchange="[].forEach.call(document.querySelectorAll(\'.csub\'),function(c){c.checked=this.checked}.bind(this));hitSub()"> Pilih semua</label><div class="pel-daftar" style="max-height:46vh;overflow:auto">' + rows.map(function (x) {
        return '<label class="pel-baris"><input type="checkbox" class="csub" value="' + x.ID + '" onchange="hitSub()"><span><b>' + h(x.Judul) + '</b><br><span class="muted">' + h(x.Nama_Ketua) + ' · ' + h(x.No_Registrasi) + ' · sekarang: ' + h(x.Sub_Tahap || 'ikut tanggal') + '</span></span></label>';
      }).join('') + '</div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px"><span class="muted" id="nsub">0 dipilih</span><select class="i" id="sub-ke" style="max-width:260px"><option value="Pengumpulan Data">Pindahkan ke: Pengumpulan Data</option><option value="Seminar Antara">Pindahkan ke: Seminar Antara</option><option value="Seminar Hasil">Pindahkan ke: Seminar Hasil</option><option value="">Kembalikan: ikut tanggal</option></select><button class="btn primer" id="sub-btn" onclick="simpanSubTahap()">Pindahkan</button></div>'
        : '<div class="kosong">Tidak ada penelitian ' + h(t) + ' (2026 ke atas) di tahap Pelaksanaan.</div>');
  }).catch(gagal);
}
function hitSub() { $('nsub').textContent = document.querySelectorAll('.csub:checked').length + ' dipilih'; }
function simpanSubTahap() {
  var ids = [].map.call(document.querySelectorAll('.csub:checked'), function (c) { return c.value; });
  if (!ids.length) { toast('Centang penelitian terlebih dahulu.', true); return; }
  $('sub-btn').disabled = true;
  run('ubahSubTahap', ids, $('sub-ke').value).then(function (r) { tutupModal(); toast(r.diubah + ' penelitian dipindahkan.'); if (S.view === 'penelitian') muatPen(); })
    .catch(function (e) { $('sub-btn').disabled = false; gagal(e); });
}
VIEWS.penelitian = function () {
  if (S.f.penTab === 'rekap') return rekapBelumView();
  if (S.f.penTab === 'rangkap') return cekRangkapView();   // v1.35
  var f = S.f.pen = S.f.pen || {};
  setMain(tabPen('data') + '<div class="card"><div class="bar">' +
    '<label class="f grow">Cari judul, nama ketua, No. Registrasi, NIDN<input class="i" id="pq" value="' + h(f.q || '') + '" onkeydown="if(event.key===\'Enter\')cariPen()"></label>' +
    '<label class="f">Tahun<select class="i" id="pt">' + opsi(S.init.tahunList, f.tahun, 'Semua tahun') + '</select></label>' +
    '<label class="f">Fakultas<select class="i" id="pf">' + opsi(S.init.ref['Fakultas'], f.fakultas, 'Semua fakultas') + '</select></label>' +
    '<label class="f">Klaster<select class="i" id="pk"><option value="">Semua klaster</option></select></label>' +
    '<label class="f">Tahap<select class="i" id="ph">' + opsi(['Proposal', 'Lulus seleksi', 'Kontrak', 'Pelaksanaan', 'Output', 'Outcome', 'Selesai'], f.tahap, 'Semua tahap') + '</select></label>' +
    '<button class="btn primer" onclick="cariPen()">Cari</button></div>' +
    '<div class="bar" style="justify-content:space-between"><span class="muted" id="pinfo"></span><div style="display:flex;gap:8px;flex-wrap:wrap">' +
    '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="plengkap"> sertakan data rekening/NPWP</label>' +
    '<button class="btn xls" onclick="unduhPen(\'xlsx\')">Unduh Excel</button><button class="btn pdf" onclick="unduhPen(\'pdf\')">Unduh PDF</button>' +
    '<button class="btn" onclick="buka(\'impor\')">Impor Excel</button><button class="btn aksen" onclick="formPelaksanaan()">Ubah ke Pelaksanaan</button><button class="btn" onclick="formSubTahap()">Ubah tahap Pelaksanaan</button><button class="btn primer" onclick="formPenelitian()">+ Tambah Penelitian</button></div></div>' +
    '<div id="ptabel" class="tbl-wrap"></div></div>');
  muatPen();
  bannerRevisi();   // v1.37.1
};
/* v1.37.1: Revisi Judul berisi "-"/"tidak ada" → dikosongkan sekali */
function bannerRevisi() {
  run('daftarRevisiJudulKosong').then(function (l) {
    if (!l.length || !ada('ptabel') || ada('rv-banner')) return;
    S.rvList = l;
    var b = document.createElement('div'); b.id = 'rv-banner'; b.className = 'note';
    b.style.cssText = 'margin-bottom:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;background:#FFF7E6;border:1px solid #F5C77E';
    b.innerHTML = '<span><b>' + l.length + ' penelitian</b> punya Revisi Judul berisi "-", "tidak ada", atau sejenisnya, sehingga tulisan itu tampil sebagai judul.</span><button class="btn primer" onclick="lihatRevisi()">Lihat & rapikan</button>';
    var c = $('ptabel').closest('.card'); c.parentNode.insertBefore(b, c);
  }).catch(function () { });
}
function lihatRevisi() {
  var l = S.rvList || [];
  bukaModal('Rapikan Revisi Judul (' + l.length + ')', '<p class="muted" style="margin-top:0;font-size:13px">Revisi Judul berikut akan dikosongkan sehingga <b>judul asli</b> tampil lagi di dasbor, surat, dan portal. Tercatat di Log.</p>' +
    '<div class="tbl-wrap" style="max-height:50vh;overflow:auto"><table class="t"><thead><tr><th>Tahun</th><th>No. Registrasi · Ketua</th><th>Revisi Judul sekarang</th><th>Judul yang akan tampil</th></tr></thead><tbody>' +
    l.map(function (x) { return '<tr><td>' + h(x.Tahun) + '</td><td>' + h(x.reg) + '<br><span class="muted">' + h(x.ketua) + '</span></td><td><span class="st err">' + h(x.revisi) + '</span></td><td>' + h(x.judul) + '</td></tr>'; }).join('') +
    '</tbody></table></div><div style="margin-top:12px"><button class="btn primer" id="rv-btn" onclick="rapikanRv()">Rapikan ' + l.length + ' Revisi Judul</button></div>');
}
function rapikanRv() {
  $('rv-btn').disabled = true;
  run('rapikanRevisiJudul').then(function (r) { tutupModal(); toast(r.dirapikan + ' Revisi Judul dirapikan.'); var b = ada('rv-banner'); if (b) b.remove(); muatPen(); })
    .catch(function (e) { $('rv-btn').disabled = false; gagal(e); });
}
function cariPen() { S.f.pen = { q: $('pq').value, tahun: $('pt').value, fakultas: $('pf').value, klaster: $('pk').value, tahap: $('ph').value }; muatPen(); }
function unduhPen(fmt) { var f = Object.assign({}, S.f.pen, { lengkap: $('plengkap').checked }); unduh('penelitian', fmt, f); }
function muatPen() {
  $('ptabel').innerHTML = '<div class="loading">Memuat…</div>';
  runSegar('daftarPenelitian', [S.f.pen], function (d) {
    if (!ada('ptabel')) return;
    S.rows = d.rows;
    $('pk').innerHTML = opsi(d.klasterList, S.f.pen.klaster, 'Semua klaster');
    $('pinfo').textContent = d.total + ' data ditemukan' + (d.total > 500 ? ' (ditampilkan 500 teratas; unduhan memuat semuanya)' : '') + ' · unduhan mengikuti filter';
    if (!d.rows.length) { $('ptabel').innerHTML = '<div class="kosong">Tidak ada data untuk filter ini.</div>'; return; }
    tabelBertahap('ptabel', '<p class="muted" style="margin:0 0 8px;font-size:13px">Klik baris atau tombol <b>Detail</b> untuk melihat dan mengubah data. Status: ✓ tervalidasi · ⏳ menunggu validasi · – belum diserahkan. Baris hijau = Output dan Outcome lengkap.</p>' +
      '<table class="t" style="min-width:1500px"><thead><tr><th>Tahun</th><th>Judul</th><th>Ketua</th><th>Fakultas</th><th>Klaster</th><th>Dana (Rp)</th><th>Tahap</th><th>Status Output</th><th>Status Outcome</th><th></th></tr></thead><tbody>',
      d.rows, function (p, i) { var sl = p.SL || {}; return '<tr class="klik' + (sl.outLengkap && sl.ocLengkap ? ' lengkap' : '') + '" onclick="detailPen(\'' + p.ID + '\')"><td>' + h(p.Tahun) + '</td><td style="max-width:380px"><b class="jd" title="' + h(p.Judul) + '">' + h(p.Judul) + '</b><br><span class="muted">' + h(p.No_Registrasi) + '</span></td><td>' + h(p.Nama_Ketua) + '</td><td>' + h(p.Fakultas) + '</td><td>' + h(p.Klaster) + '</td><td style="white-space:nowrap">' + h(p.Jumlah_Biaya) + '</td><td>' + st(p.Tahap) + '</td><td style="min-width:330px">' + chipsLuaran(sl, 'output', p.ID) + '</td><td style="min-width:200px">' + chipsLuaran(sl, 'outcome', p.ID) +
        '</td><td><button class="btn kecil" onclick="event.stopPropagation();detailPen(\'' + p.ID + '\')">Detail</button></td></tr>'; });
  });
}
function rekapBelumView() {
  var f = S.f.rb = S.f.rb || { sub: 'output' };
  setMain(tabPen('rekap') + '<div class="card"><div id="rbv"><div class="loading">Memuat…</div></div></div>');
  run('rekapBelumSelesai', f).then(function (r) { S.rb = r; gambarRekapBelum(); }).catch(gagal);
}
function saringRb(k, v) { S.f.rb[k] = v; if (k !== 'sub') rekapBelumView(); else gambarRekapBelum(); }
function gambarRekapBelum() {
  var r = S.rb, f = S.f.rb, out = f.sub !== 'outcome';
  if (!ada('rbv')) return;
  var rows = out ? r.output : r.outcome, butir = out ? r.butirOut : r.butirOc;
  var sel = function (k, label, list) { return '<label class="f" style="max-width:210px">' + label + '<select class="i" style="max-width:210px" onchange="saringRb(\'' + k + '\',this.value)">' + opsi(list, f[k] || '', 'Semua') + '</select></label>'; };
  var kls = { '✓': 'ok', '⏳': 'wt', '✗': 'no', '–': 'na' };
  var kd = function (x) { var c = x.tingkat === 'lewat' ? 'lewat' : x.tingkat === 'merah' ? 'merah' : x.tingkat === 'kuning' ? 'kuning' : 'abu'; return '<span class="kd ' + c + '">' + h(x.keadaan) + '</span>'; };
  var orang = function (o) {
    var x = function (n, pr, fk) { return '<b>' + h(n) + '</b>' + (pr || fk ? '<br><span class="muted" style="font-size:12px">' + h([pr, fk].filter(String).join(' · ')) + '</span>' : ''); };
    return '<div style="font-size:12.5px"><span class="st ok" style="font-size:11px">Ketua</span> ' + x(o.ketua, o.ketuaProdi, o.ketuaFak) + '</div>' +
      o.anggota.map(function (a) { return '<div style="font-size:12.5px;margin-top:4px"><span class="st info" style="font-size:11px">Anggota</span> ' + x(a.nama, a.prodi, a.fakultas) + '</div>'; }).join('');
  };
  $('rbv').innerHTML = '<div class="pills" style="margin:0 0 10px">' +
    '<button class="pill' + (out ? ' aktif' : '') + '" onclick="saringRb(\'sub\',\'output\')">Output belum lengkap (' + r.output.length + ')</button>' +
    '<button class="pill' + (!out ? ' aktif' : '') + '" onclick="saringRb(\'sub\',\'outcome\')">Outcome belum selesai (' + r.outcome.length + ')</button></div>' +
    '<div class="bar">' + sel('tahun', 'Tahun', r.tahunList) + sel('klaster', 'Klaster', r.klasterList) + sel('fakultas', 'Fakultas', r.fakultasList) + sel('prodi', 'Program studi', r.prodiList) +
    (out ? '' : sel('keadaan', 'Keadaan', r.keadaanList)) + sel('butir', 'Butir belum', butir) +
    '<label class="f grow">Cari judul, nama, No. Registrasi<input class="i" id="rbq" value="' + h(f.q || '') + '" onkeydown="if(event.key===\'Enter\')saringRb(\'q\',this.value)"></label></div>' +
    '<div class="bar" style="justify-content:space-between"><span class="muted" style="font-size:13px">Penelitian tahun ' + h(r.mulai) + ' dan seterusnya (DIPA UIN Ar-Raniry), satu baris per Nomor Registrasi. ✓ diterima · ⏳ menunggu verifikasi / dalam pengurusan · ✗ belum · – tidak wajib.</span>' +
    '<div style="display:flex;gap:8px">' + tombolUnduh(out ? 'rekap_output' : 'rekap_outcome', 'S.f.rb') + '</div></div>' +
    (rows.length ? '<div class="tbl-wrap"><table class="t rekap" style="min-width:' + (out ? 1500 : 1250) + 'px"><thead><tr><th>Tahun</th><th>Penelitian</th><th>Ketua dan Anggota</th>' +
      butir.map(function (b) { return '<th class="tb">' + h(b) + '</th>'; }).join('') + (out ? '' : '<th>Batas</th><th>Keadaan</th>') + '<th>Yang belum</th></tr></thead><tbody>' +
      rows.map(function (x) {
        return '<tr class="klik" onclick="detailPen(\'' + x.ID + '\')"><td>' + h(x.Tahun) + '</td><td style="max-width:320px"><b class="jd" title="' + h(x.Judul) + '">' + h(x.Judul) + '</b><br><span class="muted">' + h(x.No_Registrasi) + ' · ' + h(x.Klaster) + '</span>' + (x.kodeSpo ? '<br><span class="muted" style="font-size:12px">Kode surat: <code class="kode-spo">' + h(x.kodeSpo) + '</code></span>' : '') + '</td><td style="min-width:230px">' + orang(x.orang) + '</td>' +
          butir.map(function (b) { var t = x.tanda[b] || '–'; return '<td class="tb ' + kls[t] + '">' + t + '</td>'; }).join('') +
          (out ? '' : '<td style="white-space:nowrap">' + h(x.batas) + '</td><td>' + kd(x) + '</td>') + '<td style="min-width:220px;font-size:12.5px">' + h(x.belum) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="kosong">' + (out ? 'Semua Output sudah lengkap' : 'Semua Outcome sudah selesai') + ' untuk saringan ini.</div>');
}
var FIELD_PEN = [['Tahun', 'Tahun'], ['Sumber_Dana', 'Sumber dana', 'sd'], ['No_Registrasi', 'No. Registrasi'], ['Judul', 'Judul', 'ta'], ['Revisi_Judul', 'Revisi judul', 'ta'], ['Klaster', 'Klaster'],
  ['Jumlah_Biaya', 'Jumlah biaya (Rp)'], ['Tahap', 'Tahap', 'tahap'], ['NIDN_Ketua', 'NIDN ketua'], ['Nama_Ketua', 'Nama ketua (dengan gelar)'], ['NIP_Ketua', 'NIP'],
  ['NIPN_Ketua', 'NIPN / ID Peneliti'], ['Jabatan_Fungsional', 'Jabatan fungsional'], ['Golongan', 'Golongan'], ['Fakultas', 'Fakultas'], ['Program_Studi', 'Program studi'],
  ['Nama_Bank', 'Nama bank'], ['No_Rekening', 'No. rekening'], ['Rek_Atas_Nama', 'Rekening atas nama'], ['NPWP', 'NPWP'], ['Tim_Teks', 'Tim (teks)', 'ta'],
  ['Abstrak', 'Abstrak', 'ta'], ['Keywords', 'Keywords'], ['Publik', 'Tampil di Portal Publik', 'yn'], ['Catatan', 'Catatan', 'ta']];
function inputField(f, v) {
  if (f[2] === 'ta') return '<label class="f" style="grid-column:1/-1">' + f[1] + '<textarea class="i" data-k="' + f[0] + '">' + h(v) + '</textarea></label>';
  if (f[2] === 'tahap') return '<label class="f">' + f[1] + '<select class="i" data-k="' + f[0] + '">' + opsi(['Proposal', 'Lulus seleksi', 'Kontrak', 'Pelaksanaan', 'Output', 'Outcome', 'Selesai'], v) + '</select></label>';
  if (f[2] === 'sd') return '<label class="f">' + f[1] + '<select class="i" data-k="' + f[0] + '">' + opsi(SUMBER_DANA_LIT, v || SUMBER_DANA_LIT[0]) + '</select></label>';
  if (f[2] === 'yn') return '<label class="f">' + f[1] + '<select class="i" data-k="' + f[0] + '">' + opsi(['YA', 'TIDAK'], v || 'YA') + '</select></label>';
  if (f[2] === 'masa') return '<label class="f">' + f[1] + '<select class="i" data-k="' + f[0] + '"><option value="">Tidak diatur (tanpa pengingat)</option>' + [1, 2, 3].map(function (n) { return '<option value="' + n + '"' + (String(v) === String(n) ? ' selected' : '') + '>' + n + ' tahun</option>'; }).join('') + '</select></label>';   // v1.19
  if (f[2] === 'date') return '<label class="f">' + f[1] + '<input class="i" data-k="' + f[0] + '" value="' + h(v) + '" placeholder="contoh: 20 Mei"></label>';
  return '<label class="f">' + f[1] + '<input class="i" data-k="' + f[0] + '" value="' + h(v) + '"></label>';
}
function formPenelitian(p) {
  p = p || {};
  var dt = p.ID && S.detail && S.detail.p && S.detail.p.ID === p.ID ? S.detail : null;
  S.tim = dt ? siapkanTim(p, dt.anggota || []) : null;
  S.ketuaLama = p.ID ? { nidn: String(p.NIDN_Ketua || ''), nama: p.Nama_Ketua || '' } : null;
  bukaModal(p.ID ? 'Ubah Penelitian' : 'Tambah Penelitian', '<div class="form-grid" id="fpen">' + FIELD_PEN.map(function (f) { return inputField(f, f[0] === 'Jumlah_Biaya' && p.Jumlah_Biaya ? rp(p.Jumlah_Biaya) : p[f[0]]); }).join('') + '</div>' +
    (p.ID ? '<div id="ketua-ganti" class="tim-sek" style="display:none"></div>' : '') +
    (S.tim ? '<div class="tim-sek"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><b>Anggota tim</b><div class="muted" style="font-size:12.5px">Ubah langsung di tabel. Perubahan baru tersimpan saat klik Simpan.</div></div>' +
      '<button class="btn primer kecil" onclick="bukaPilihOrang(\'tambah\')">+ Tambah anggota</button></div><div id="tim-panel"></div><div id="tim-tb"></div>' + riwayatTimHtml(dt.riwayatTim || []) + '</div>'
      : (p.ID ? '' : '<p class="muted" style="font-size:12.5px;margin:0">Anggota tim dapat ditambahkan setelah penelitian disimpan (buka Detail → Ubah data penelitian).</p>')) +
    '<div style="display:flex;gap:10px"><button class="btn primer" id="pen-simpan" onclick="simpanPen(\'' + (p.ID || '') + '\')">Simpan</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
  if (S.tim) gambarTim();
  var ni = document.querySelector('#fpen [data-k="NIDN_Ketua"]');
  if (ni && p.ID) ni.addEventListener('change', nidnKetuaBerubah);
}
function simpanPen(id) {
  var o = collect($('fpen')); if (id) o.ID = id;
  if (S.tim) { ambilTim(); o._tim = { rows: S.tim.rows.map(function (r) { var c = Object.assign({}, r); delete c._lama; return c; }), hapus: S.tim.hapus }; }
  if (id && S.ketuaLama && S.ketuaLama.nidn && String(o.NIDN_Ketua || '').trim() !== S.ketuaLama.nidn) {
    var md = document.querySelector('input[name="kg-mode"]:checked');
    if (!md) { toast('NIDN ketua berubah: pilih dulu "Penggantian ketua" atau "Koreksi salah ketik".'); $('ketua-ganti').scrollIntoView({ block: 'center' }); return; }
    o._gantiKetua = { mode: md.value, alasan: alasanDari('kg'), tgl: ($('kg-tgl') || {}).value || '' };
    if (md.value === 'ganti' && !o._gantiKetua.alasan) { toast('Isi alasan penggantian ketua.'); return; }
  }
  $('pen-simpan').disabled = true;
  run('simpanPenelitian', o).then(function () { toast('Tersimpan.'); tutupModal(); if (S.view === 'penelitian') muatPen(); }).catch(function (e) { if (ada('pen-simpan')) $('pen-simpan').disabled = false; gagal(e); });
}
/* ---------- v1.29: anggota tim (khusus Admin) ---------- */
var KOLOM_TIM = [['Nama', 'Nama (dengan gelar)', 150], ['NIP_NIM', 'NIP / NIM', 105], ['Fakultas', 'Fakultas', 120], ['Program_Studi', 'Prodi', 110], ['Email', 'Email', 160]];
var ALASAN_GANTI = ['Meninggal dunia', 'Mengundurkan diri', 'Pindah tugas / studi', 'Lainnya'];
function kunciNm(n) { return String(n || '').toLowerCase().split(',')[0].replace(/\b(dr|prof|drs|dra|ir|h|hj|tgk)\.?\s+/g, '').replace(/[^a-z]/g, ''); }
function siapkanTim(p, ang) {
  var rows = ang.slice().sort(function (a, b) { return (Number(a.Urutan) || 99) - (Number(b.Urutan) || 99); }).map(function (a) {
    var r = { ID: a.ID, NIDN_Tautan: String(a.NIDN_Tautan || '') };
    KOLOM_TIM.forEach(function (k) { r[k[0]] = a[k[0]] || ''; }); r.Jenis_Kelamin = a.Jenis_Kelamin || ''; r.Keterangan = a.Keterangan || ''; r.Universitas = a.Universitas || ''; r.No_HP = a.No_HP || '';
    return r;
  });
  var kn = String(p.NIDN_Ketua || ''), kk = kunciNm(p.Nama_Ketua);
  var ki = -1; rows.forEach(function (r, i) { if (ki < 0 && ((kn && r.NIDN_Tautan.replace(/^X/, '') === kn) || (kk && kunciNm(r.Nama) === kk))) ki = i; });
  if (ki >= 0) { var kr = rows.splice(ki, 1)[0]; kr.ketua = true; rows.unshift(kr); }
  return { rows: rows, hapus: [] };
}
function jenisOrang(r) {
  if (r.ketua) return '<span class="st ok">Ketua</span>';
  if (/^\d+$/.test(String(r.NIDN_Tautan || ''))) return '<span class="st ok">Dosen</span>';
  if (/mahasiswa/i.test(r.Keterangan) || /student/i.test(r.Email) || /^\d{8,12}$/.test(String(r.NIP_NIM || ''))) return '<span class="st info">Mahasiswa</span>';
  return '<span class="st abu">Lainnya</span>';
}
function ambilTim() {
  document.querySelectorAll('#tim-tb [data-ti]').forEach(function (el) { var r = S.tim.rows[Number(el.getAttribute('data-ti'))]; if (r && !r.ketua) r[el.getAttribute('data-tk')] = el.value; });
}
function gambarTim() {
  if (!ada('tim-tb')) return;
  var R = S.tim.rows;
  $('tim-tb').innerHTML = R.length ? '<div class="tbl-wrap" style="max-height:none"><table class="t tim-t" style="min-width:820px"><thead><tr><th>#</th><th>Status / aksi</th>' + KOLOM_TIM.map(function (k) { return '<th>' + k[1] + '</th>'; }).join('') + '</tr></thead><tbody>' + R.map(function (r, i) {
    if (r.ketua) return '<tr><td>' + (i + 1) + '</td><td>' + jenisOrang(r) + '</td><td colspan="' + KOLOM_TIM.length + '"><b>' + h(r.Nama) + '</b> <span class="muted" style="font-size:12px">· mengikuti data ketua di atas</span></td></tr>';
    return '<tr><td>' + (i + 1) + '</td><td style="min-width:150px">' + jenisOrang(r) + (r.ganti ? '<div class="tim-gt">menggantikan ' + h(r._lama.Nama) + '<br>' + h(r.ganti.alasan) + (r.ganti.tgl ? ' · ' + h(r.ganti.tgl) : '') + '</div>' : '') +
      '<div class="tim-ak"><button class="btn kecil" title="Naik" onclick="geserTim(' + i + ',-1)"' + (i === 0 || (R[i - 1] && R[i - 1].ketua) ? ' disabled' : '') + '>▲</button><button class="btn kecil" title="Turun" onclick="geserTim(' + i + ',1)"' + (i === R.length - 1 ? ' disabled' : '') + '>▼</button> ' +
      (r.ganti ? '<button class="btn kecil" onclick="batalGanti(' + i + ')">Batalkan ganti</button>' : (r.ID ? '<button class="btn kecil" onclick="bukaPilihOrang(\'ganti\',' + i + ')">Ganti</button> ' : '') + '<button class="btn kecil" style="color:var(--err)" onclick="hapusTim(' + i + ')">Hapus</button>') + '</div></td>' +
      KOLOM_TIM.map(function (k) { return '<td><input class="i" style="min-width:' + k[2] + 'px" data-ti="' + i + '" data-tk="' + k[0] + '" value="' + h(r[k[0]]) + '"></td>'; }).join('') + '</tr>';
  }).join('') + '</tbody></table></div>' : '<p class="muted" style="margin:8px 0 0">Belum ada anggota tim.</p>';
}
function geserTim(i, d) { ambilTim(); var R = S.tim.rows, j = i + d; if (j < 0 || j >= R.length || R[j].ketua) return; var t = R[i]; R[i] = R[j]; R[j] = t; gambarTim(); }
function hapusTim(i) {
  ambilTim(); var r = S.tim.rows[i];
  if (r.ID && !confirm('Hapus ' + (r.Nama || 'anggota ini') + ' dari tim?\n\nGunakan Hapus hanya untuk data yang salah input. Untuk anggota yang meninggal dunia atau mengundurkan diri, gunakan tombol Ganti agar riwayatnya tersimpan.')) return;
  if (r.ID) S.tim.hapus.push(r.ID);
  S.tim.rows.splice(i, 1); gambarTim();
}
function batalGanti(i) { ambilTim(); S.tim.rows[i] = S.tim.rows[i]._lama; gambarTim(); }
function alasanDari(px) { var a = ($(px + '-alasan') || {}).value || '', l = ($(px + '-lain') || {}).value || ''; return a === 'Lainnya' ? String(l).trim() : a; }
function pilihAlasanHtml(px) {
  return '<label class="f">Alasan *<select class="i" id="' + px + '-alasan" onchange="$(\'' + px + '-lain\').style.display=this.value===\'Lainnya\'?\'\':\'none\'"><option value="">Pilih alasan</option>' + ALASAN_GANTI.map(function (a) { return '<option>' + a + '</option>'; }).join('') + '</select>' +
    '<input class="i" id="' + px + '-lain" style="display:none;margin-top:6px" placeholder="Tulis alasannya"></label>' +
    '<label class="f">Berlaku sejak<input class="i" type="date" id="' + px + '-tgl" value="' + new Date().toISOString().substring(0, 10) + '"></label>';
}
/** mode 'tambah' | 'ganti' (i = indeks baris yang diganti) */
function bukaPilihOrang(mode, i) {
  ambilTim();
  S.pilih = { mode: mode, i: i };
  var lama = mode === 'ganti' ? S.tim.rows[i] : null;
  $('tim-panel').innerHTML = '<div class="tim-panel"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + (lama ? 'Ganti anggota: ' + h(lama.Nama) : 'Tambah anggota') + '</b><button class="btn kecil" onclick="$(\'tim-panel\').innerHTML=\'\'">✕</button></div>' +
    (lama ? '<div class="muted" style="font-size:12.5px;margin:2px 0 8px">Anggota lama tidak dihapus: dipindah ke riwayat, lalu tidak tampil lagi di portal, dokumen, dan dasbor.</div><div class="form-grid">' + pilihAlasanHtml('tg') + '</div>' : '') +
    '<div class="form-grid"><label class="f">' + (lama ? 'Pengganti' : 'Jenis') + '<select class="i" id="po-jenis" onchange="gantiJenisOrang()"><option value="dosen">Dosen UIN Ar-Raniry (dari Data Peneliti)</option><option value="mhs">Mahasiswa</option><option value="luar">Pihak luar / lainnya</option></select></label>' +
    '<label class="f" id="po-cari-w">Cari nama / NIDN dosen<input class="i" id="po-cari" placeholder="Ketik minimal 3 huruf…" oninput="cariOrang()"></label>' +
    '<label class="f" id="po-nama-w" style="display:none">Nama lengkap *<input class="i" id="po-nama"></label></div>' +
    '<div id="po-hasil"></div><div id="po-manual" style="display:none;margin-top:8px"><button class="btn primer kecil" onclick="pakaiOrangManual()">' + (lama ? 'Ganti' : 'Tambahkan') + '</button> <span class="muted" style="font-size:12px">Data lain (NIM, fakultas, email) bisa dilengkapi di tabel.</span></div></div>';
  $('tim-panel').scrollIntoView({ block: 'nearest' });
}
function gantiJenisOrang() {
  var d = $('po-jenis').value === 'dosen';
  $('po-cari-w').style.display = d ? '' : 'none'; $('po-nama-w').style.display = d ? 'none' : ''; $('po-manual').style.display = d ? 'none' : ''; $('po-hasil').innerHTML = '';
}
var _cariT = null;
function cariOrang() {
  clearTimeout(_cariT);
  var q = $('po-cari').value.trim();
  if (q.length < 3) { $('po-hasil').innerHTML = ''; return; }
  _cariT = setTimeout(function () {
    $('po-hasil').innerHTML = '<div class="muted" style="font-size:12.5px;margin-top:6px">Mencari…</div>';
    run('daftarPeneliti', { q: q }).then(function (L) {
      if (!ada('po-hasil')) return;
      var sudah = {}; S.tim.rows.forEach(function (r) { var n = String(r.NIDN_Tautan || '').replace(/^X/, ''); if (n) sudah[n] = 1; });
      var kn = (document.querySelector('#fpen [data-k="NIDN_Ketua"]') || {}).value; if (kn) sudah[kn] = 1;
      $('po-hasil').innerHTML = L.length ? '<div class="po-list">' + L.slice(0, 12).map(function (m) {
        var x = sudah[String(m.NIDN)];
        return '<button class="po-item" ' + (x ? 'disabled' : 'onclick="pakaiDosen(\'' + h(m.NIDN) + '\')"') + '><b>' + h(m.Nama_Gelar || m.Nama) + '</b><span class="muted"> · NIDN ' + h(m.NIDN) + ' · ' + h(m.Fakultas || '') + (x ? ' · sudah di tim' : '') + '</span></button>';
      }).join('') + (L.length > 12 ? '<div class="muted" style="font-size:12px;padding:4px 8px">' + (L.length - 12) + ' lainnya, ketik lebih lengkap</div>' : '') + '</div>' : '<div class="muted" style="font-size:12.5px;margin-top:6px">Tidak ditemukan di Data Peneliti. Pilih "Pihak luar / lainnya" untuk mengisi manual.</div>';
    }).catch(gagal);
  }, 350);
}
function masukkanOrang(r) {
  var P = S.pilih;
  if (P.mode === 'ganti') {
    var al = alasanDari('tg');
    if (!al) { toast('Pilih alasan penggantian.'); return; }
    var lama = S.tim.rows[P.i];
    r.ganti = { id: lama.ID, alasan: al, tgl: ($('tg-tgl') || {}).value || '' }; r._lama = lama;
    S.tim.rows[P.i] = r;
  } else S.tim.rows.push(r);
  $('tim-panel').innerHTML = ''; gambarTim();
}
function pakaiDosen(nidn) {
  run('detailPeneliti', nidn).then(function (d) {
    var m = d.m;
    masukkanOrang({ NIDN_Tautan: String(m.NIDN), Nama: m.Nama_Gelar || m.Nama, NIP_NIM: m.NIP || '', Jenis_Kelamin: m.Jenis_Kelamin || '', Fakultas: m.Fakultas || '', Program_Studi: m.Program_Studi || '', Universitas: 'UIN Ar-Raniry', Email: m.Email || '', No_HP: m.No_HP || '', Keterangan: '' });
  }).catch(gagal);
}
function pakaiOrangManual() {
  var nm = $('po-nama').value.trim();
  if (!nm) { toast('Isi nama lengkap.'); return; }
  var mhs = $('po-jenis').value === 'mhs';
  masukkanOrang({ Nama: nm, NIP_NIM: '', Jenis_Kelamin: '', Fakultas: '', Program_Studi: '', Universitas: mhs ? 'UIN Ar-Raniry' : '', Email: '', No_HP: '', Keterangan: mhs ? 'Mahasiswa' : '' });
}
function riwayatTimHtml(L) {
  if (!L.length) return '';
  return '<div class="tim-riw"><b>Riwayat penggantian</b>' + L.map(function (r) {
    return '<div>' + h(r.Peran) + ': <s>' + h(r.Nama) + '</s> → ' + h(r.Pengganti || '-') + ' <span class="muted">· ' + h(r.Alasan) + (r.Tgl_Berlaku ? ' · sejak ' + h(r.Tgl_Berlaku) : '') + ' · dicatat ' + h(String(r.Dicatat || '').substring(0, 10)) + '</span></div>';
  }).join('') + '</div>';
}
var PETA_KETUA = { Nama_Gelar: 'Nama_Ketua', NIP: 'NIP_Ketua', NIPN: 'NIPN_Ketua', Jabatan_Fungsional: 'Jabatan_Fungsional', Golongan: 'Golongan', Fakultas: 'Fakultas', Program_Studi: 'Program_Studi', Nama_Bank: 'Nama_Bank', No_Rekening: 'No_Rekening', Rek_Atas_Nama: 'Rek_Atas_Nama', NPWP: 'NPWP' };
function nidnKetuaBerubah() {
  var v = this.value.trim(), box = $('ketua-ganti');
  if (!S.ketuaLama || !S.ketuaLama.nidn || v === S.ketuaLama.nidn) { box.style.display = 'none'; box.innerHTML = ''; return; }
  box.style.display = '';
  box.innerHTML = '<b>NIDN ketua berubah</b> <span class="muted" style="font-size:12.5px">(sebelumnya ' + h(S.ketuaLama.nama) + ' · ' + h(S.ketuaLama.nidn) + ')</span><div id="kg-info" class="muted" style="font-size:12.5px;margin:4px 0 8px">Mencari data di Data Peneliti…</div>' +
    '<label class="kg-op"><input type="radio" name="kg-mode" value="ganti" onchange="$(\'kg-f\').style.display=\'\'"> <b>Penggantian ketua</b> (meninggal dunia, mengundurkan diri, dll.): ketua lama dicatat di riwayat</label>' +
    '<label class="kg-op"><input type="radio" name="kg-mode" value="koreksi" onchange="$(\'kg-f\').style.display=\'none\'"> <b>Koreksi salah ketik</b>: orangnya sama, tidak dicatat sebagai penggantian</label>' +
    '<div id="kg-f" class="form-grid" style="display:none;margin-top:6px">' + pilihAlasanHtml('kg') + '</div>';
  run('detailPeneliti', v).then(function (d) {
    var m = d.m, isi = [];
    Object.keys(PETA_KETUA).forEach(function (k) { var el = document.querySelector('#fpen [data-k="' + PETA_KETUA[k] + '"]'); if (el && m[k]) { el.value = m[k]; isi.push(PETA_KETUA[k]); } });
    if (ada('kg-info')) $('kg-info').innerHTML = '✓ Data ketua baru diisi otomatis dari Data Peneliti: <b>' + h(m.Nama_Gelar || m.Nama) + '</b>. Periksa sebelum menyimpan.';
  }).catch(function () { if (ada('kg-info')) $('kg-info').innerHTML = '<span style="color:var(--err)">NIDN ' + h(v) + ' belum ada di Data Peneliti. Tambahkan dulu di menu Data Peneliti, atau isi data ketua secara manual.</span>'; });
}
/* v1.15: Kontrak → Pelaksanaan (manual; hanya penelitian tahun berjalan yang masih tahap Kontrak) */
function formPelaksanaan() {
  bukaModal('Ubah ke Pelaksanaan', '<div class="loading">Memuat…</div>');
  run('daftarSiapPelaksanaan').then(function (r) {
    S.siapPel = r.rows;
    $('modal-body').innerHTML = '<p class="muted" style="margin:0 0 8px">Penelitian tahun <b>' + h(r.tahun) + '</b> yang masih tahap Kontrak. Centang yang kontrak bertanda tangannya sudah diserahkan ke Puslitpen. Setelah diubah, penelitian tampil di Portal Publik dengan label "Tahap Pelaksanaan".</p>' +
      (r.rows.length ? '<div class="bar" style="margin:0 0 6px"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" onchange="document.querySelectorAll(\'.cpel\').forEach(function(c){c.checked=event.target.checked});hitPel()"> Pilih semua</label><span class="muted" id="npel">0 dipilih</span></div>' +
        '<div style="max-height:52vh;overflow:auto">' + r.rows.map(function (x) {
          return '<label class="pel-baris"><input type="checkbox" class="cpel" value="' + x.ID + '" onchange="hitPel()"><span><b>' + h(x.Judul) + '</b><br><span class="muted">' + h(x.Ketua) + ' · ' + h(x.No_Registrasi) + (x.No_Kontrak ? ' · Kontrak ' + h(x.No_Kontrak) : '') + (x.Diberitahu ? ' · diberitahu ' + h(x.Diberitahu) : '') + '</span></span></label>';
        }).join('') + '</div><div id="pel-err" style="color:var(--err);font-size:13px;margin-top:6px"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn primer" id="pel-btn" onclick="simpanPelaksanaan()">Ubah ke Pelaksanaan</button><button class="btn" onclick="tutupModal()">Batal</button></div>'
        : '<div class="kosong">Tidak ada penelitian tahun ' + h(r.tahun) + ' yang masih tahap Kontrak.</div>');
  }).catch(gagal);
}
function hitPel() { $('npel').textContent = document.querySelectorAll('.cpel:checked').length + ' dipilih'; $('pel-err').textContent = ''; }
function simpanPelaksanaan(ids) {
  ids = ids || [].map.call(document.querySelectorAll('.cpel:checked'), function (c) { return c.value; });
  if (!ids.length) { $('pel-err').textContent = 'Centang penelitian terlebih dahulu.'; return; }
  if (ada('pel-btn')) { $('pel-btn').disabled = true; $('pel-btn').textContent = 'Menyimpan…'; }
  run('ubahKePelaksanaan', ids).then(function (r) {
    tutupModal(); toast(r.diubah + ' penelitian diubah ke Pelaksanaan dan kini tampil di Portal Publik.');
    if (S.view === 'penelitian') muatPen(); if (S.view === 'surat') muatKontrak();
  }).catch(function (e) { if (ada('pel-btn')) { $('pel-btn').disabled = false; $('pel-btn').textContent = 'Ubah ke Pelaksanaan'; } gagal(e); });
}
function detailPen(id) {
  bukaModal('Detail Penelitian', '<div class="loading">Memuat…</div>');
  run('detailPenelitian', id).then(function (d) {
    S.detail = d;
    var p = d.p, dk = d.dk || {};
    var admin = S.init.user.peran !== 'Peneliti' && S.mode !== 'peneliti';
    $('modal-body').innerHTML =
      '<div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' + st(p.Tahap) + '<span class="st abu">' + h(p.Tahun) + '</span><span class="st info">' + h(p.Klaster) + '</span></div>' +
      '<h3 style="margin:0 0 4px;font-size:17px">' + h(p.Revisi_Judul || p.Judul) + '</h3><span class="muted">No. Registrasi ' + h(p.No_Registrasi) + '</span></div>' +
      '<div class="kv"><div><span>Ketua</span>' + h(p.Nama_Ketua) + (admin && d.akunTim && d.akunTim.ketua ? '<div style="margin-top:4px">' + tombolLihat(d.akunTim.ketua) + '</div>' : '') + '</div><div><span>NIDN</span>' + h(p.NIDN_Ketua) + '</div><div><span>Fakultas / Prodi</span>' + h(p.Fakultas) + ' / ' + h(p.Program_Studi) + '</div>' +
      '<div><span>Dana</span>Rp ' + h(p.Jumlah_Biaya_Teks) + '</div><div><span>Jabatan / Gol.</span>' + h(p.Jabatan_Fungsional) + ' (' + h(p.Golongan) + ')</div>' +
      (admin ? '<div><span>Rekening</span>' + h(p.Nama_Bank) + ' ' + h(p.No_Rekening) + ' a.n. ' + h(p.Rek_Atas_Nama) + '</div><div><span>NPWP</span>' + h(p.NPWP) + '</div>' : '') + '</div>' +
      (admin && (d.bedaKetua || []).length ? '<div class="beda-k"><b>⚠ Data ketua berbeda dengan Data Peneliti</b> <span class="muted" style="font-size:12.5px">(diperbarui di profil peneliti)</span>' +
        d.bedaKetua.map(function (b) { return '<div>' + h(b.label) + ': <s>' + h(b.lama || '(kosong)') + '</s> → <b>' + h(b.baru) + '</b></div>'; }).join('') +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px"><button class="btn primer kecil" onclick="samakanKetua(this,\'' + p.ID + '\')">Samakan dengan Data Peneliti</button><span class="muted" style="font-size:12px">Lalu buat ulang PDF Kontrak/BAST bila perlu. Tidak ada yang berubah sebelum tombol ini diklik.</span></div></div>' : '') +   // v1.29.1
      (p.Tim_Teks ? '<div><b>Tim:</b> ' + h(p.Tim_Teks) + '</div>' : '') +
      (d.anggota.length ? '<div><b>Anggota tim</b><table class="t"><tbody>' + d.anggota.slice().sort(function (a, b) { return (Number(a.Urutan) || 99) - (Number(b.Urutan) || 99); }).map(function (a) { return '<tr><td>' + h(a.Urutan) + '</td><td>' + h(a.Nama) + '</td><td>' + h(a.Fakultas || a.Universitas) + '</td><td>' + h(a.Email) + '</td>' + (admin && d.akunTim ? '<td>' + tombolLihat(d.akunTim.anggota[a.ID]) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>' : '') + (admin ? riwayatTimHtml(d.riwayatTim || []) : '') +
      '<div class="card" style="padding:14px"><b>Dokumen kontrak</b><div class="kv" style="margin-top:8px"><div><span>No. Kontrak</span>' + h(dk.No_Kontrak || '-') + ' ' + h(dk.Tgl_Kontrak || '') + '</div><div><span>No. BAPP</span>' + h(dk.No_BAPP || '-') + '</div><div><span>No. BAP</span>' + h(dk.No_BAP || '-') + (dk.No_BAP_Tahap2 ? ' / ' + h(dk.No_BAP_Tahap2) : '') + '</div><div><span>No. BAST</span>' + h(dk.No_BAST || '-') + '</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' + (d.pdf.kontrak ? '<a class="btn kecil" target="_blank" href="' + d.pdf.kontrak + '">Lihat PDF Kontrak</a>' : '') + (d.pdf.bast ? '<a class="btn kecil" target="_blank" href="' + d.pdf.bast + '">Lihat PDF BAST</a>' : '') + (d.pdf.lembar && !d.dokLuaran ? '<a class="btn kecil" target="_blank" href="' + d.pdf.lembar + '">Lembar Penyerahan Output</a>' : '') +
      (admin ? '<button class="btn kecil" onclick="formDokumen(\'' + p.ID + '\')">Ubah nomor & tanggal</button><button class="btn kecil aksen" onclick="pdfDok(\'' + p.ID + '\',\'kontrak\')">Buat PDF Kontrak</button><button class="btn kecil aksen" onclick="pdfDok(\'' + p.ID + '\',\'bast\')">Buat PDF BAST</button>' : '') + '</div>' + blokDokLuaran(d.dokLuaran, p.ID) + '</div>' +
      (admin && d.SL ? blokStatusLuaran(d.SL, p) : '') +
      (d.luaran.length ? '<div><b>Luaran</b><table class="t"><tbody>' + d.luaran.map(function (l) {   // v1.35: Lihat / Unduh / Terbitan
        var ids = String(l.File_IDs || '').split(/[,;\s]+/).filter(String), link = l.Link_Jurnal || l.Sumber_URL || '';
        return '<tr><td>' + h(l.Kategori) + '</td><td>' + h(l.Jenis) + '</td><td>' + h(l.Judul) + '</td><td>' + (String(l.Publik) === 'YA' ? '<span class="st pub">Publik</span>' : '<span class="st abu">Internal</span>') + '</td><td style="white-space:nowrap">' +
          ids.map(function (fid, k) { return '<button class="btn kecil" onclick="aksiBerkas(this,\'' + h(fid) + '\',\'' + h(p.ID) + '\',1)">👁 Lihat' + (ids.length > 1 ? ' ' + (k + 1) : '') + '</button> <button class="btn kecil" onclick="aksiBerkas(this,\'' + h(fid) + '\',\'' + h(p.ID) + '\',0)">⬇ Unduh' + (ids.length > 1 ? ' ' + (k + 1) : '') + '</button> '; }).join('') +
          (link ? '<a class="btn kecil" target="_blank" rel="noopener" href="' + h(link) + '">🔗 Terbitan</a>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '') +
      (String(p.Tahun) === '2025' && (!p.Sumber_Dana || p.Sumber_Dana === 'DIPA UIN Ar-Raniry') ? '<div class="arsip-kotak"><span>📁 <b>Arsip Output 2025</b> (Laporan Lengkap, Laporan Keuangan, Executive Summary): tanpa verifikasi, bisa diunggah ketua, anggota, atau Tim Puslitpen.</span><button class="btn kecil" onclick="bukaArsip(\'' + h(p.ID) + '\',1)">📁 Unggah / ganti arsip</button></div>' : '') +   // v1.36
      (p.Abstrak ? '<div><b>Abstrak</b><p style="margin:4px 0;line-height:1.6">' + h(p.Abstrak) + '</p></div>' : '') +
      (admin ? '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primer" onclick="formPenelitian(S.detail.p)">Ubah data penelitian</button>' +
        (p.Tahap === 'Kontrak' ? '<button class="btn aksen" onclick="if(confirm(\'Ubah tahap penelitian ini ke Pelaksanaan? Pastikan kontrak bertanda tangan sudah diserahkan.\'))simpanPelaksanaan([S.detail.p.ID])">Ubah ke Pelaksanaan</button>' : '') + '</div>' : '');
  }).catch(gagal);
}
function samakanKetua(btn, id) {   // v1.29.1
  btn.disabled = true;
  run('samakanDataKetua', id).then(function (r) {
    toast(r.diubah.length ? 'Data ketua disamakan: ' + r.diubah.join(', ') + '. Buat ulang PDF Kontrak/BAST bila perlu.' : 'Data sudah sama.');
    detailPen(id);
  }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function pdfDok(id, jenis) {
  toast('Membuat PDF ' + jenis + '… (sekitar 10 detik)');
  run('buatPdfDokumen', id, jenis).then(function (r) { toast('PDF selesai.'); window.open(r.url, '_blank'); if (S.view === 'surat') muatKontrak(); }).catch(gagal);
}
var FIELD_DOK = [['No_Kontrak', 'No. Kontrak'], ['Tgl_Kontrak', 'Tgl. Kontrak', 'date'], ['No_BAPP', 'No. BAPP'], ['Tgl_BAPP', 'Tgl. BAPP', 'date'], ['No_BAP', 'No. BAP'], ['Tgl_BAP', 'Tgl. BAP', 'date'],
  ['No_BAP_Tahap2', 'No. BAP Tahap 2'], ['No_SPTJM', 'No. SPTJM'], ['Tgl_Pernyataan', 'Tgl. Pernyataan', 'date'], ['Tgl_SPTJB', 'Tgl. SPTJB', 'date'], ['Tgl_SPTJM', 'Tgl. SPTJM', 'date'],
  ['No_BAST', 'No. BAST'], ['Tgl_BAST', 'Tgl. BAST', 'date']];
function formDokumen(id) {
  var dk = (S.detail && S.detail.p.ID === id ? S.detail.dk : (S.kontrak || []).filter(function (x) { return x.ID === id; })[0]) || {};
  bukaModal('Nomor & Tanggal Dokumen', '<p class="muted" style="margin:0">Tanggal ditulis seperti di kontrak lama, contoh <b>20 Mei</b> (tahun mengikuti tahun anggaran). Kosongkan untuk memakai tanggal baku di Pengaturan Tahun.</p><div class="form-grid" id="fdok">' +
    FIELD_DOK.map(function (f) { return inputField(f, dk[f[0]]); }).join('') + '</div><div style="display:flex;gap:10px"><button class="btn primer" onclick="simpanDok(\'' + id + '\')">Simpan</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
}
function simpanDok(id) { run('simpanDokumenKontrak', id, collect($('fdok'))).then(function () { toast('Tersimpan.'); tutupModal(); if (S.view === 'surat') muatKontrak(); }).catch(gagal); }

/* =================== ADMIN: DATA PENELITI =================== */
VIEWS.peneliti = function () {
  var f = S.f.pnl = S.f.pnl || {};
  setMain('<div class="card"><div class="bar"><label class="f grow">Cari nama, NIDN, email<input class="i" id="nq" value="' + h(f.q || '') + '" onkeydown="if(event.key===\'Enter\')cariPnl()"></label>' +
    '<label class="f">Fakultas<select class="i" id="nf">' + opsi(S.init.ref['Fakultas'], f.fakultas, 'Semua fakultas') + '</select></label><button class="btn primer" onclick="cariPnl()">Cari</button>' +
    tombolUnduh('peneliti', 'S.f.pnl') + '<button class="btn" onclick="formPeneliti({})">+ Tambah Peneliti</button><button class="btn" onclick="periksaGanda()">Periksa nama ganda</button></div><div id="ntabel" class="tbl-wrap"></div></div>');
  muatPnl();
};
/* v1.10: nama peneliti ganda (mis. satu dengan gelar, satu tanpa gelar). Tidak ada penggabungan otomatis. */
function periksaGanda() {
  bukaModal('Periksa nama peneliti ganda', '<div class="loading">Memeriksa…</div>');
  Promise.all([run('daftarNamaGanda'), run('daftarNidnTidakCocok').catch(function () { return []; })]).then(function (hs) {
    var grup = hs[0], tc = hs[1] || [];
    S.ganda = grup;
    $('modal-body').innerHTML = (tc.length ? '<div class="v126 kuning" style="margin:0 0 12px"><b>⚠ ' + tc.length + ' penelitian dengan NIDN ketua milik orang lain</b> (nama ketua di penelitian tidak cocok dengan Data Peneliti NIDN itu). Penelitian ini muncul di akun orang yang salah. Klik untuk membuka, lalu perbaiki NIDN Ketua.' +
      '<ul>' + tc.map(function (t) { return '<li><a href="#" onclick="tutupModal();detailPen(\'' + h(t.ID) + '\');return false"><b>' + h(t.reg) + '</b> (' + h(t.tahun) + ')</a> · ketua: <b>' + h(t.namaKetua) + '</b> · NIDN ' + h(t.nidn) + ' tercatat milik <b>' + h(t.milik) + '</b></li>'; }).join('') + '</ul></div>' : '') +
      (grup.length ? '<p style="margin:0 0 8px;line-height:1.6">Ditemukan ' + grup.length + ' kelompok nama yang mirip. Pilih data yang <b>dipertahankan</b>, lalu klik <b>Gabungkan</b>: penelitian, keanggotaan tim, artikel, dan akun dipindahkan ke data itu. Bila memang orang berbeda, klik <b>Bukan orang yang sama</b>.</p>' +
      grup.map(function (g, i) {
        return '<div class="card" style="margin-bottom:10px" id="gd-' + i + '">' + (g[0] && g[0].alasan ? '<div class="muted" style="font-size:12.5px;margin-bottom:4px">Dikelompokkan karena: <b>' + h(g[0].alasan) + '</b></div>' : '') + g.map(function (m, j) {
          return '<label style="display:flex;gap:10px;align-items:flex-start;padding:6px 0;border-bottom:1px solid var(--garis);cursor:pointer"><input type="radio" name="gd' + i + '" value="' + h(m.NIDN) + '"' + (j === 0 ? ' checked' : '') + '>' +
            '<span><b>' + h(m.Nama_Gelar || m.Nama) + '</b><br><span class="muted" style="font-size:13px">NIDN ' + (m.NIDN_Tampil ? h(m.NIDN_Tampil) : 'belum ada') + ' · ' + h(m.Email || 'tanpa email') + ' · ' + h(m.Fakultas || '-') + ' · ketua ' + m.ketua + ', anggota ' + m.anggota + '</span></span></label>';
        }).join('') + '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn primer kecil" onclick="gabungGanda(' + i + ', this)">Gabungkan ke yang dipilih</button><button class="btn kecil" onclick="bukanGanda(' + i + ', this)">Bukan orang yang sama</button></div></div>';
      }).join('') : '<p class="muted">Tidak ada nama ganda.</p>');
  }).catch(function (e) { tutupModal(); gagal(e); });
}
function gabungGanda(i, btn) {
  var g = S.ganda[i], tetap = document.querySelector('input[name="gd' + i + '"]:checked').value;
  var hapus = g.filter(function (m) { return m.NIDN !== tetap; });
  if (!confirm('Gabungkan ' + hapus.length + ' data ke "' + (g.filter(function (m) { return m.NIDN === tetap; })[0].Nama_Gelar || '') + '"? Langkah ini tidak bisa dibatalkan.')) return;
  btn.disabled = true;
  hapus.reduce(function (p, m) { return p.then(function () { return run('gabungPeneliti', tetap, m.NIDN); }); }, Promise.resolve())
    .then(function () { $('gd-' + i).innerHTML = '<span class="st ok">Sudah digabung</span>'; toast('Data digabung.'); muatPnl(); })
    .catch(function (e) { btn.disabled = false; gagal(e); });
}
function bukanGanda(i, btn) {
  btn.disabled = true;
  run('tandaiBukanGanda', S.ganda[i].map(function (m) { return m.NIDN; })).then(function () { $('gd-' + i).innerHTML = '<span class="st abu">Ditandai bukan orang yang sama</span>'; }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function cariPnl() { S.f.pnl = { q: $('nq').value, fakultas: $('nf').value }; muatPnl(); }
function muatPnl() {
  $('ntabel').innerHTML = '<div class="loading">Memuat…</div>';
  runSegar('daftarPeneliti', [S.f.pnl], function (rows) {
    if (!ada('ntabel')) return;
    if (!rows.length) { $('ntabel').innerHTML = '<p class="muted">0 peneliti</p><div class="kosong">Belum ada data.</div>'; return; }
    tabelBertahap('ntabel', '<p class="muted">' + rows.length + ' peneliti</p><table class="t" style="min-width:820px"><thead><tr><th>Nama</th><th>NIDN</th><th>Email</th><th>Fakultas</th><th>Prodi</th><th>Jabatan</th><th style="text-align:center">Penelitian</th><th>Akun</th></tr></thead><tbody>',
      rows, function (m) { return '<tr class="klik" onclick="detailPnl(\'' + h(m.NIDN) + '\')"><td><b>' + h(m.Nama_Gelar || m.Nama) + '</b></td><td>' + nidnTampil(m.NIDN) + '</td><td>' + h(m.Email || '-') + '</td><td>' + h(m.Fakultas) + '</td><td>' + h(m.Program_Studi) + '</td><td>' + h(m.Jabatan_Fungsional) + '</td><td style="text-align:center"><b>' + m.jumlah + '</b></td><td>' + (m.akun ? tombolLihat(m.akun, true) : '<span class="muted" style="font-size:12px">Belum punya akun</span>') + '</td></tr>'; });
  });
}
var FIELD_PNL = [['NIDN', 'NIDN'], ['NIP', 'NIP'], ['NIPN', 'NIPN'], ['Nama', 'Nama (tanpa gelar)'], ['Nama_Gelar', 'Nama dengan gelar'], ['Jenis_Kelamin', 'Jenis kelamin'], ['Email', 'Email kampus'],
  ['No_HP', 'No. HP'], ['Jabatan_Fungsional', 'Jabatan fungsional'], ['Golongan', 'Golongan'], ['Fakultas', 'Fakultas'], ['Program_Studi', 'Program studi'], ['ID_SINTA', 'ID SINTA'],
  ['ID_Scopus', 'ID Scopus'], ['Google_Scholar', 'Google Scholar'], ['Nama_Bank', 'Nama bank'], ['No_Rekening', 'No. rekening'], ['Rek_Atas_Nama', 'Atas nama'], ['NPWP', 'NPWP']];
function nidnTampil(k) { return /^P\d+$/.test(String(k || '')) ? '<span class="st warn">belum ada</span>' : h(k); }
function formPeneliti(m) {
  S.nidnLama = m.NIDN || '';
  bukaModal(m.NIDN ? 'Ubah Peneliti' : 'Tambah Peneliti', '<div class="form-grid" id="fpnl">' + FIELD_PNL.map(function (f) { return inputField(f, m[f[0]]); }).join('') + '</div>' +
    (m.Scan_Rekening || m.Scan_NPWP ? '<div>' + (m.Scan_Rekening ? '<a target="_blank" href="' + h(String(m.Scan_Rekening).split(' ')[0]) + '">Scan rekening</a> ' : '') + (m.Scan_NPWP ? '<a target="_blank" href="' + h(String(m.Scan_NPWP).split(' ')[0]) + '">Scan NPWP</a>' : '') + '</div>' : '') +
    (m.NIDN ? '<div class="card" style="background:var(--latar);padding:14px;margin:0"><label class="f">Terapkan perubahan nama, NIP, NIPN, jabatan, golongan, fakultas, prodi, bank, rekening, dan NPWP ke Data Penelitian' +
      '<select class="i" id="pnl-terapkan"><option value="semua">Semua penelitian peneliti ini (semua tahun) — untuk membetulkan data yang salah</option>' +
      '<option value="terbaru">Penelitian tahun terbaru saja — misalnya rekening atau jabatan baru</option>' +
      '<option value="tidak">Data Peneliti saja (penelitian berikutnya)</option></select></label>' +
      '<p class="muted" style="margin:6px 0 0;font-size:13px">Perubahan NIDN selalu diterapkan ke semua tahun. PDF kontrak/BAST yang sudah pernah dibuat perlu dibuat ulang agar ikut berubah.</p></div>' : '') +
    '<div style="display:flex;gap:10px"><button class="btn primer" id="pnl-btn" onclick="simpanPnl()">Simpan</button><button class="btn" onclick="tutupModal()">Batal</button>' +
    (m.NIDN ? '<button class="btn" onclick="riwayatDetail(\'' + h(m.NIDN) + '\')">Lihat riwayat lengkap</button>' : '') + '</div>');
  if (/^P\d+$/.test(String(m.NIDN || ''))) {
    var el = document.querySelector('#fpnl [data-k="NIDN"]');
    if (el) { el.value = ''; el.placeholder = 'Belum ada (tercatat sebagai anggota). Isi bila sudah diketahui'; }
  }
}
function simpanPnl() {
  var o = collect($('fpnl')); o.NIDN_Lama = S.nidnLama || ''; o.Terapkan = ada('pnl-terapkan') ? $('pnl-terapkan').value : 'tidak';
  $('pnl-btn').disabled = true;
  // v1.26: peringatan bila NIDN baru kemungkinan milik peneliti yang sudah ada (email/NIP sama, atau beda 1 angka + nama mirip)
  var nidnBaru = String(o.NIDN || '').replace(/\D/g, ''), cek = nidnBaru && nidnBaru !== String(S.nidnLama || '') ? run('cekNidnPeneliti', o) : Promise.resolve([]);
  cek.then(function (mirip) {
    if (mirip && mirip.length && !confirm('Perhatian: NIDN ' + nidnBaru + ' kemungkinan milik peneliti yang sudah ada:\n\n' +
      mirip.map(function (m) { return '• ' + m.nama + ' · NIDN ' + (m.nidn || 'belum ada') + ' (' + m.alasan + ')'; }).join('\n') +
      '\n\nBila orang yang sama, klik Batal lalu perbaiki NIDN (atau pakai "Periksa nama ganda"). Tetap simpan?')) { $('pnl-btn').disabled = false; return null; }
    return run('simpanPeneliti', o);
  }).then(function (r) {
    if (r === null) return;
    var pesan = 'Tersimpan.';
    if (r && r.nidn) pesan += ' NIDN diganti di ' + r.nidn.penelitian + ' penelitian.';
    if (r && r.penelitian) pesan += ' ' + r.penelitian + ' data penelitian ikut diperbarui.';
    toast(pesan); tutupModal(); muatPnl();
  }).catch(function (e) { $('pnl-btn').disabled = false; gagal(e); });
}
function detailPnl(nidn) {
  run('detailPeneliti', nidn).then(function (d) {
    formPeneliti(d.m);
    if (d.akun) $('modal-body').insertAdjacentHTML('afterbegin', '<div class="lihat-baris">' + tombolLihat(d.akun) + '<span class="muted" style="font-size:12px">Buka Dasbor Peneliti ini dalam mode hanya lihat.</span></div>');   // v1.33
    $('modal-body').insertAdjacentHTML('beforeend', '<div><b>Riwayat penelitian (' + d.penelitian.length + ')</b><table class="t"><tbody>' + d.penelitian.map(function (p) { return '<tr class="klik" onclick="detailPen(\'' + p.ID + '\')"><td>' + h(p.Tahun) + '</td><td>' + h(p.Judul) + '</td><td>' + st(p.Tahap) + '</td></tr>'; }).join('') + '</tbody></table></div>');
  }).catch(gagal);
}

/* =================== ADMIN: PENGAJUAN =================== */
var JENIS = [['', 'Semua'], ['izin', 'Surat Izin'], ['tugas', 'Surat Tugas'], ['kelulusan', 'Konfirmasi Kelulusan'], ['output', 'Penyerahan Output'], ['outcome', 'Penyerahan Outcome'], ['ringkasan', 'Ringkasan/Intisari'], ['abstrak', 'Abstrak']];   // v1.27
VIEWS.pengajuan = function () {
  S.f.pg = S.f.pg || { jenis: '', tahun: '', status: '' };
  loading();
  run('daftarPengajuan', { semua: true, paket: true }).then(function (all) { S.pgAll = all; gambarPengajuan(); fokusPengajuan(); }).catch(gagal);
};
function gambarPengajuan() {
  var f = S.f.pg, all = S.pgAll;
  var tahunSet = {}; all.forEach(function (g) { tahunSet[String(g.Waktu).substring(0, 4)] = 1; });
  var list = all.filter(function (g) { return (!f.jenis || g.Jenis === f.jenis) && (!f.tahun || String(g.Waktu).substring(0, 4) === f.tahun) && cocokStatusPg(g, f.status); });   // v1.27.2
  S.pgList = list;
  if (f.jenis === 'lain') return gambarPenelitianLain();
  setMain('<div id="pgwrap"><div class="pg-kembali"><button class="btn" onclick="tutupFokusPg()">← Kembali ke daftar</button> <span class="muted" style="font-size:12.5px">Pengajuan lain disembunyikan selama verifikasi.</span></div><div class="pg-daftar-saja"><div class="tabs">' + tabLain() + JENIS.map(function (j) {
    var n = all.filter(function (g) { return g.Status === 'Menunggu' && (!j[0] || g.Jenis === j[0]); }).length;
    return '<button class="tab' + (f.jenis === j[0] ? ' aktif' : '') + '" onclick="S.f.pg.jenis=\'' + j[0] + '\';gambarPengajuan()">' + j[1] + (n ? ' <span class="badge">' + n + '</span>' : '') + '</button>';
  }).join('') + '</div>' +
    '<div class="bar" style="justify-content:space-between"><div class="pills" style="margin:0">' + [''].concat(Object.keys(tahunSet).sort().reverse()).map(function (t) {
      return '<button class="pill' + (f.tahun === t ? ' aktif' : '') + '" onclick="S.f.pg.tahun=\'' + t + '\';gambarPengajuan()">' + (t || 'Semua tahun') + '</button>';
    }).join('') + '<select class="i" style="min-height:34px" onchange="S.f.pg.status=this.value;gambarPengajuan()">' + '<option value="">Perlu ditindaklanjuti</option>' + [['riwayat', 'Riwayat (sudah diverifikasi)'], ['Menunggu', 'Menunggu verifikasi'], ['Disetujui', 'Disetujui'], ['Sebagian diterima', 'Sebagian diterima'], ['Ditolak', 'Ditolak'], ['Ditolak otomatis', 'Ditolak otomatis (ganda / bukan tim)'], ['Ditahan', 'Ditahan (Outcome lewat batas / rangkap)']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === f.status ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
    '<div style="display:flex;gap:8px">' + tombolUnduh('pengajuan', 'S.f.pg') + '</div></div></div>' +
    (list.length ? list.map(function (g, i) {
      return '<div class="card pg-kartu" id="pgk' + i + '" style="margin-bottom:12px"><div class="bar" style="justify-content:space-between;margin:0"><div><b>' + h(g.jenisLabel) + '</b> <span class="st abu">' + (g.Jenis === 'ringkasan' || g.Jenis === 'abstrak' ? 'via Dasbor SIPENA' : 'via Google Form') + '</span>' + (g.paketN ? ' <span class="st info">' + g.paketButir.length + ' butir · ' + g.paketN + ' kiriman</span><div class="muted" style="font-size:12.5px;margin-top:3px">' + h(g.paketButir.join(', ')) + ' · dikirim ' + h(String(g.Waktu).substring(0, 16)) + ' s.d. ' + h(String(g.WaktuAkhir).substring(0, 16)) + '</div>' : '') + tandaV126(g) + '<br>' + h(g.pemohon) + '<br><span class="muted">' + h(g.judul) + ' · ' + h(g.No_Registrasi) + ' · masuk ' + h(g.Waktu) + '</span>' +
        (g.peringatan ? '<br><span class="st err">' + h(g.peringatan) + '</span>' : '') + '</div><div style="display:flex;gap:8px;align-items:center">' + (g.tahanRangkap && g.Status === 'Ditahan' ? '<span class="st err">Ditahan: anggota rangkap</span>' : st(g.Status)) + '<button class="btn" onclick="detailPg(' + i + ')">Lihat Detail</button></div></div>' +
        (g.Status === 'Ditahan' && g.tahanRangkap ? '<div class="tahan-box"><b>Ditahan sementara: ada anggota tim yang rangkap.</b><br>' + h(g.Alasan) + '<div class="muted" style="font-size:12px;margin-top:6px">Lepas otomatis setelah anggota yang rangkap diganti. Periksa di Data Penelitian → Cek Rangkap.</div></div>'
          : g.Status === 'Ditahan' ? '<div class="tahan-box"><b>Ditahan otomatis: Outcome lewat batas.</b><br>' + h(g.Alasan) + '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn kecil aksen" onclick="izinkanKel(' + i + ')">Izinkan lanjut</button><span class="muted" style="font-size:12px">Penahanan lepas otomatis bila Outcome sudah lengkap.</span></div></div>'
          : g.Alasan ? '<div class="note err" style="margin-top:10px"><b>' + (g.otomatis ? 'Ditolak otomatis oleh sistem:' : 'Alasan penolakan:') + '</b> ' + h(g.Alasan) + (g.bisaPulih ? '<div style="margin-top:8px"><button class="btn kecil" onclick="pulihkanPg(' + i + ', this)">↺ Pulihkan ke Menunggu</button></div>' : '') +
            (g.tolakOc && !g.izinOc ? '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn kecil aksen" onclick="izinKirimUlang(' + i + ')">Izinkan kirim ulang</button><span class="muted" style="font-size:12px">Selama belum diizinkan, kiriman ulang tetap ditolak.</span></div>' : '') +
            (g.izinOc ? '<div class="note" style="margin-top:8px">✓ Kirim ulang diizinkan oleh ' + h(g.izinOc.oleh) + ' (' + h(g.izinOc.waktu) + '): ' + h(g.izinOc.alasan) + '</div>' : '') + '</div>' : '') +
        kotakV126(g, i) +
        (g.izin ? '<div class="note" style="margin-top:10px">Diizinkan lanjut oleh ' + h(g.izin.oleh) + ' (' + h(g.izin.waktu) + '): ' + h(g.izin.alasan) + '</div>' : '') +
        (g.lembar ? '<div style="margin-top:10px"><a class="btn kecil" target="_blank" rel="noopener" href="' + h(g.lembar) + '">📄 Lembar Penyerahan Output (PDF)</a></div>' : '') + '<div id="pgd' + i + '"></div></div>';
    }).join('') : '<div class="kosong">' + (f.status ? 'Tidak ada pengajuan pada tab, tahun, dan status ini.' : 'Tidak ada pengajuan yang perlu ditindaklanjuti pada tab dan tahun ini.') + '</div>') + '</div>');
}
/* v1.27.2: Pengajuan Masuk hanya yang perlu ditindaklanjuti (Menunggu / Ditahan); yang sudah diverifikasi ada di "Riwayat" */
function cocokStatusPg(g, s) {
  if (!s) return g.Status === 'Menunggu' || g.Status === 'Ditahan';
  if (s === 'riwayat') return g.Status !== 'Menunggu' && g.Status !== 'Ditahan';
  if (s === 'Ditolak otomatis') return !!g.otomatis;
  return g.Status === s;
}
/* ===== v1.27: Detail Output & Outcome — tombol Publik hanya untuk Abstrak, HKI, Artikel Jurnal terbit ===== */
function infoLr(l, g, kat) {
  var baris = [], j = String(l.Jenis || '');
  if (/artikel jurnal|^bukti submit/i.test(j)) {
    if (l.Judul && l.Judul !== g.judul && !/^bukti submit/i.test(j)) baris.push(h(l.Judul));
    if (l.Nama_Jurnal) baris.push('<b style="color:var(--teks)">' + h(l.Nama_Jurnal) + '</b>');
    var r2 = [l.Status_Jurnal, /^bukti submit/i.test(j) ? 'jurnal tujuan' : (/loa/i.test(j) ? 'belum terbit' : l.DOI)].filter(String);
    if (r2.length) baris.push(h(r2.join(' · ')));
  } else if (/hki/i.test(j)) {
    var r3 = [l.Jenis_HKI, l.Nomor_HKI].filter(String); if (r3.length) baris.push(h(r3.join(' · ')));
  } else if (/policy brief|artikel populer/i.test(j)) {
    if (l.Judul && l.Judul !== g.judul) baris.push(h(l.Judul));
    baris.push(String(l.Abstrak || '').trim() ? 'Ringkasan/Intisari ✓ <span class="muted">(tampil di portal; file internal)</span>' : 'Ringkasan/Intisari belum ada');
  } else if (kat === 'outcome' && l.Judul && l.Judul !== g.judul) baris.push(h(l.Judul));
  return baris.length ? '<div class="muted" style="font-size:12px;line-height:1.45">' + baris.join('<br>') + '</div>' : '';
}
function tombolLr(l) {
  var j = String(l.Jenis || ''), t = [], link = l.Link_Jurnal || l.URL || '';
  if (/^artikel jurnal$/i.test(j) && !l.files.length) {
    if (link) t.push('<a class="btn kecil" target="_blank" rel="noopener" href="' + h(link) + '">Buka artikel ↗</a>');
    if (l.DOI) t.push('<a class="btn kecil" target="_blank" rel="noopener" href="https://doi.org/' + h(String(l.DOI).replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')) + '">DOI ↗</a>');
    return t.join('');
  }
  if (/^bukti submit/i.test(j) && link) t.push('<a class="btn kecil" target="_blank" rel="noopener" href="' + h(link) + '">Buka jurnal ↗</a>');
  if (l.files.length) l.files.forEach(function (u, k) { t.push('<a class="btn kecil" target="_blank" rel="noopener" href="' + u + '">👁 Lihat file' + (l.files.length > 1 ? ' ' + (k + 1) : '') + '</a>'); });
  else if (link && !/^bukti submit/i.test(j)) t.push('<a class="btn kecil" target="_blank" rel="noopener" href="' + h(link) + '">👁 Lihat link</a>');
  return t.join('');
}
function itemLr(l, g, kat) {
  var pub = l.Publik === 'YA', idx = S.lrAll.indexOf(l), boleh = l.bolehPublik !== false && !/keuangan/i.test(l.Jenis);
  var tg = boleh ? '<button class="up-tg' + (pub ? ' on' : '') + '" onclick="setLrId(' + idx + ',{Publik:\'' + (pub ? 'TIDAK' : 'YA') + '\'})"><i></i>' + (pub ? 'Publik' : 'Internal') + '</button>' : '<span class="st abu" title="Hanya untuk internal">🔒 Internal</span>';
  var oto = pub && /"publikOto"/.test(String(l.Rincian || ''));   // v1.37
  return '<div class="lr-it"><div class="lr-kiri"><b>' + h(l.Jenis) + '</b>' + infoLr(l, g, kat) + '<div style="margin-top:4px"><span class="st ok">Terverifikasi</span>' + (oto ? ' <span class="st pub">Publik otomatis</span>' : '') + '</div></div>' +
    '<div class="lr-ak">' + tombolLr(l) + tg + '</div></div>';
}
function barisAbsLr(g) {
  var x = null; g.it.forEach(function (l) { if (l.penAbs && !x) x = l.penAbs; });
  if (!x) return '';
  S.absLr = S.absLr || {}; S.absLr[x.id] = x;
  return '<div class="lr-it"><div class="lr-kiri"><b>Abstrak &amp; Keyword</b><div class="muted" style="font-size:12px">' + (String(x.a).trim() ? 'Tampil di halaman penelitian' : 'Abstrak belum ada') + '</div><div style="margin-top:4px"><span class="st ok">Terverifikasi</span></div></div>' +
    '<div class="lr-ak">' + (String(x.a).trim() ? '<button class="btn kecil" onclick="lihatAbsLr(\'' + h(x.id) + '\')">Lihat teks</button><button class="up-tg' + (x.publik ? ' on' : '') + '" onclick="setAbsPub(\'' + h(x.id) + '\',' + (x.publik ? 'false' : 'true') + ')"><i></i>' + (x.publik ? 'Publik' : 'Internal') + '</button>' : '') + '</div></div>';
}
function lihatAbsLr(id) {
  var x = S.absLr[id];
  bukaModal('Abstrak & Keyword', '<p style="line-height:1.6;white-space:pre-wrap;margin-top:0">' + h(x.a) + '</p><p class="muted" style="font-size:13px"><b>Keyword:</b> ' + h(x.kw || '-') + '</p><div><button class="btn" onclick="tutupModal()">Tutup</button></div>');
}
function setAbsPub(id, ya) {
  run('setAbstrakPublik', id, ya).then(function () {
    (S.lrAll || []).forEach(function (l) { if (l.penAbs && l.penAbs.id === id) l.penAbs.publik = ya; });
    toast(ya ? 'Abstrak tampil di Portal Publik.' : 'Abstrak disembunyikan dari Portal Publik.'); gambarLrDaftar();
  }).catch(gagal);
}
/* ===== v1.27: Ringkasan/Intisari Policy Brief & Artikel Populer (Dasbor Peneliti) ===== */
function kartuRingkasan(d) {
  var L = (d.ringkasan || []).filter(function (x) { return !x.ada || (x.aju && x.aju.status !== 'Disetujui'); });
  S.rgList = L;
  if (!L.length) return '';
  return L.map(function (x, i) {
    var aj = x.aju;
    if (aj && aj.status === 'Menunggu') return '<div class="card"><b>Ringkasan/Intisari ' + h(x.jenis) + '</b> <span class="st warn">Menunggu verifikasi Tim Puslitpen</span><div class="muted" style="font-size:13px;margin-top:4px">' + h(x.tahun) + ' · ' + h(x.judul) + ' · tersimpan ' + h(String(aj.waktu).substring(0, 16)) + '. Anda masih bisa mengubahnya sebelum diverifikasi.</div><button class="btn kecil" style="margin-top:8px" onclick="bukaRingkasan(' + i + ')">Ubah</button><div id="rg' + i + '"></div></div>';
    return '<div class="card peringatan abs-kartu rg-kartu"><div class="pw-judul">📝 ' + (aj && aj.status === 'Ditolak' ? 'Perbaiki' : 'Lengkapi') + ' Ringkasan/Intisari ' + h(x.jenis) + ' Anda</div>' +
      '<div class="muted" style="font-size:13px">Agar tampil di Portal Publik. 130–250 kata, satu paragraf.</div>' +
      '<div style="margin:8px 0 4px;font-size:13.5px"><b>' + h(x.tahun) + ' · ' + h(x.jenis) + ':</b> ' + h(x.judul) + '</div>' +
      (aj && aj.status === 'Ditolak' ? '<div style="color:var(--err);font-size:13px;margin-bottom:6px">Alasan Tim Puslitpen: ' + h(aj.alasan) + '</div>' : '') +
      '<div id="rg' + i + '"></div></div>';
  }).join('') + (setTimeout(isiRingkasanKartu, 0) ? '' : '');
}
function isiRingkasanKartu() {
  (S.rgList || []).forEach(function (x, i) { if (!(x.aju && x.aju.status === 'Menunggu')) bukaRingkasan(i); });
}
function bukaRingkasan(i) {
  var x = S.rgList[i], box = ada('rg' + i);
  if (!box) return;
  box.innerHTML = '<textarea class="i" id="rgT' + i + '" style="min-height:140px;margin-top:6px;width:100%;box-sizing:border-box" oninput="hitungRg(' + i + ')" placeholder="Tulis ringkasan/intisari ' + h(x.jenis) + ' (130–250 kata)…">' + h(x.aju ? x.aju.teks : '') + '</textarea>' +
    '<div class="rg-hit" id="rgN' + i + '"></div><div style="margin-top:8px"><button class="btn primer kecil" id="rgB' + i + '" onclick="simpanRg(' + i + ')">Simpan Ringkasan/Intisari</button></div>';
  hitungRg(i);
}
function hitungRg(i) {
  var n = (String($('rgT' + i).value).trim().match(/\S+/g) || []).length, ok = n >= 130 && n <= 250, e = $('rgN' + i);
  e.textContent = n + ' kata · 130–250 kata' + (ok ? ' ✓' : n < 130 ? ' (kurang ' + (130 - n) + ')' : ' (lebih ' + (n - 250) + ')');
  e.className = 'rg-hit ' + (ok ? 'ok' : 'no');
  $('rgB' + i).disabled = !ok;
}
function simpanRg(i) {
  var b = $('rgB' + i); b.disabled = true; b.textContent = 'Menyimpan…';
  run('simpanRingkasan', S.rgList[i].luaranId, $('rgT' + i).value).then(function () {
    toast('Ringkasan/Intisari tersimpan dan menunggu verifikasi Tim Puslitpen.'); S.pd = null; buka(S.view);
  }).catch(function (e) { b.disabled = false; b.textContent = 'Simpan Ringkasan/Intisari'; gagal(e); });
}
/* ===== v1.26.2: baris tahun/klaster/No. Reg, tanggal diserahkan, Tim Penelitian, penulis artikel ===== */
function kepalaIsian(g) {
  var I = g.info;
  if (!I) return '<div><span>Email pengirim</span>' + h(g.Email) + '</div>';
  return '<div><span>Tahun Penelitian</span>' + (I.thForm ? h(I.thForm) : h(I.thData || '-') + (I.thData ? ' <small class="muted" style="display:block;font-size:11.5px">dari Data Penelitian</small>' : '')) + '</div>' +   // v1.26.3
    '<div class="kv-klas"><span>Klaster</span><b>' + h(I.klaster || '-') + '</b></div>' +
    '<div><span>No. Registrasi</span>' + h(I.reg) + '</div>' +
    '<div class="kv-th' + (I.beda ? ' beda' : '') + '"><span>' + I.label + ' Penelitian Tahun</span><b>' + h(I.thData || '-') + '</b>' + (I.beda ? ' <span class="st warn">berbeda dengan isian peneliti (' + h(I.thForm) + ')</span>' : '') + '</div>' +
    '<div class="kv-th"><span>Diserahkan pada</span><b>' + h(I.diserahkan) + '</b></div>' +
    '<div><span>Email pengirim</span>' + h(g.Email) + '</div>' +
    '<div class="kv-tim"><span>Tim Penelitian (dari Data Penelitian)</span><ul>' + I.tim.map(function (t) {
      return '<li><span class="peran">' + h(t.peran) + '</span> <b>' + h(t.nama) + '</b>' + (t.ket ? ' <span class="muted">· ' + h(t.ket) + '</span>' : '') + (t.pengirim ? ' <span class="st ok">pengirim</span>' : '') + '</li>';
    }).join('') + '</ul></div>';
}
function muatPenulisArtikel(i) {
  var g = S.pgList[i], box = ada('pgpa' + i);
  if (!box) return;
  box.innerHTML = '<div class="loading">Mencocokkan penulis artikel dengan tim…</div>';
  run('cocokPenulisArtikel', g.ID).then(function (r) {
    if (!r || !r.ada) { box.innerHTML = ''; return; }
    var info = r.sumber === 'isian' ? '<div class="pa-info">ⓘ ' + h(r.alasanIsian) + '. Pencocokan memakai isian "Semua Penulis" dari peneliti.</div>' : '';
    var beda = r.sumber === 'doi' && r.bedaIsian ? (r.samaIsian ? ' · isian "Semua Penulis" peneliti: sama ✓' :
      ' · <b>isian "Semua Penulis" berbeda</b>' + (r.bedaIsian.tidakDiDoi.length ? ': tidak ada di DOI → ' + h(r.bedaIsian.tidakDiDoi.join(', ')) : '') + (r.bedaIsian.tidakDiIsian.length ? '; di DOI tetapi tidak diisi → ' + h(r.bedaIsian.tidakDiIsian.join(', ')) : '')) : '';
    box.innerHTML = '<div class="pa"><b style="color:var(--hijau)">Penulis Artikel vs Tim Penelitian</b>' +
      '<div class="pa-st ' + r.status + '"><b>' + h(r.pesan) + '</b></div>' + info +
      '<div class="pa-dua"><div><div class="pa-lbl">' + (r.sumber === 'doi' ? 'PENULIS DI ARTIKEL (dari DOI)' : 'PENULIS (dari isian peneliti)') + '</div><ol>' +
      r.penulis.map(function (x) { return '<li>' + h(x.nama) + ' ' + (x.cocok ? '<span class="st ok">✓ ' + h(x.cocok) + '</span>' : '<span class="st abu">bukan tim penelitian</span>') + '</li>'; }).join('') + '</ol></div>' +
      '<div><div class="pa-lbl">TIM PENELITIAN (dari Data Penelitian)</div><ul>' +
      r.tim.map(function (t) { return '<li><span class="peran">' + h(t.peran) + '</span> ' + h(t.nama) + ' ' + (t.hadir ? '<span class="st ok">✓ tercantum</span>' : '<span class="st err">✗ tidak tercantum</span>') + '</li>'; }).join('') + '</ul></div></div>' +
      '<div class="muted" style="font-size:12px">Sumber: ' + (r.sumber === 'doi' ? 'data DOI ' + h(r.doi) + ' (' + h(r.sumberNama) + ')' + beda : 'isian "Semua Penulis" peneliti') + '</div></div>';
  }).catch(function (e) { box.innerHTML = '<div class="muted" style="font-size:12.5px">Penulis artikel belum bisa dicocokkan: ' + h(e.message || e) + '</div>'; });
}
/* v1.26.1: link & DOI di isian bisa diklik (tab baru) */
function nilaiTautan(v) {
  var t = String(v == null ? '' : v).trim(), m;
  if (/^https?:\/\/\S+$/i.test(t)) return '<a class="tautan-isi" target="_blank" rel="noopener" href="' + h(t) + '">' + h(t) + ' ↗</a>';
  if ((m = t.match(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)?(10\.\d{4,9}\/\S+)$/i))) return '<a class="tautan-isi" target="_blank" rel="noopener" href="https://doi.org/' + h(m[1]) + '">' + h(t) + ' ↗</a>';
  return h(v);
}
/* ===== v1.26: cek tim pengirim, salah pilih penelitian, NIDN perlu dicek, pulihkan ===== */
function tandaV126(g) {
  var x = g.v126; if (!x) return '';
  if (x.tipe === 'nidn') return ' <span class="st warn">NIDN perlu dicek</span>';
  return x.kode === 'bukan' ? ' <span class="st err">pengirim bukan tim</span>' : ' <span class="st warn">pengirim perlu dicek</span>';
}
function kotakV126(g, i) {
  var x = g.v126; if (!x) return '';
  if (x.tipe === 'nidn') {
    return '<div class="v126 kuning"><b>⚠ NIDN perlu dicek.</b><br>NIDN yang diisi peneliti: <b>' + h(x.nidn) + '</b> ' + (x.ada ? '(sudah ada di Data Peneliti)' : '(belum ada di Data Peneliti)') + '. Data peneliti yang kemungkinan orang yang sama:' +
      '<ul>' + x.saran.map(function (s) { return '<li><b>' + h(s.nama) + '</b> · NIDN ' + h(s.nidn || 'belum ada') + (s.email ? ' · ' + h(s.email) : '') + ' <span class="muted">(' + h(s.alasan) + ')</span></li>'; }).join('') + '</ul>' +
      '<div class="v126-aksi">' + x.saran.filter(function (s) { return s.nidn; }).map(function (s) { return '<button class="btn kecil primer" onclick="pakaiNidn(' + i + ',\'' + h(s.nidn) + '\', this)">Pakai NIDN data lama (' + h(s.nidn) + ')</button>'; }).join('') +
      '<button class="btn kecil" onclick="nidnBenar(' + i + ', this)">NIDN baru ini benar</button></div></div>';
  }
  var merah = x.kode === 'bukan';
  return '<div class="v126 ' + (merah ? 'merah' : 'kuning') + '"><b>⚠ ' + (merah ? 'Pengirim bukan tim penelitian ini.' : x.catatan ? 'NIDN ketua penelitian ini kemungkinan salah.' : 'Email pengirim belum tercatat di tim penelitian ini.') + '</b><br>' +
    'Dikirim oleh <b>' + h(x.pengirim.email) + '</b>' + (x.pengirim.nama ? ' (' + h(x.pengirim.nama) + ')' : '') + '. Tim penelitian ini:' +
    '<ul>' + x.tim.map(function (t) { return '<li>' + h(t.nama) + ' (' + t.peran + ')' + (t.email ? ' · <span class="muted">' + h(t.email) + '</span>' : '') + '</li>'; }).join('') + '</ul>' +
    (x.catatan ? '<div><b>' + h(x.catatan) + '</b> Periksa di Data Penelitian.</div>' : '') +
    (x.mirip ? '<div>Nama mirip ' + x.mirip.peran + ' <b>' + h(x.mirip.nama) + '</b>' + (x.mirip.email ? ', tetapi email yang tercatat: <i>' + h(x.mirip.email) + '</i>' : ', emailnya belum tercatat') + '.</div>' : '') +
    (x.milik && x.milik.length ? '<div style="margin-top:4px">Penelitian milik pengirim: ' + x.milik.map(function (m) { return '<b>' + h(m.reg) + '</b> (' + h(m.tahun) + ', ' + m.peran + ') · ' + h(m.judul); }).join('<br>') + '</div>' : '') +
    '<div class="v126-aksi"><button class="btn kecil bahaya" onclick="formSalahPilih(' + i + ')">✗ Salah pilih penelitian</button>' +
    (x.mirip ? '<button class="btn kecil primer" onclick="benarTim(' + i + ', this)">✓ Benar anggota tim' + (x.mirip.peran === 'anggota' ? ', perbarui emailnya' : '') + '</button>' : '<button class="btn kecil" onclick="benarTim(' + i + ', this)">Tetap verifikasi seperti biasa</button>') + '</div></div>';
}
function formSalahPilih(i) {
  var g = S.pgList[i], x = g.v126 || {}, m = (x.milik || [])[0], kat = g.Jenis === 'output' ? 'Output' : 'Outcome';
  var pesan = 'Kiriman Anda memilih penelitian yang bukan milik Anda. Silakan kirim ulang Form ' + kat + ' dengan memilih ' + (m ? 'Tahun ' + m.tahun + ' dan penelitian Anda sendiri (No. Reg. ' + m.reg + ').' : 'tahun dan penelitian Anda sendiri.');
  bukaModal('Tolak: salah pilih penelitian', '<p class="muted" style="margin-top:0">Pengajuan ini ditolak seluruhnya. <b>Tidak ada catatan perbaikan</b> yang dibuat untuk penelitian ' + h(g.pemohon) + ', dan pengajuan ini tidak dihitung sebagai ' + kat + ' penelitian mana pun.</p>' +
    '<label class="f">Pesan untuk pengirim (bisa diubah)<textarea class="i" id="spPesan" style="min-height:100px">' + h(pesan) + '</textarea></label>' +
    '<p class="muted" style="font-size:12.5px">Email dikirim ke: ' + h(g.Email) + ' (pengirim). Ketua penelitian <b>tidak</b> menerima email.</p>' +
    '<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" onclick="tutupModal()">Batal</button><button class="btn bahaya" id="spBtn" onclick="kirimSalahPilih(' + i + ')">Tolak &amp; kirim email</button></div>');
}
function kirimSalahPilih(i) {
  var v = $('spPesan').value.trim();
  if (!v) { toast('Pesan untuk pengirim wajib diisi.', true); return; }
  $('spBtn').disabled = true;
  run('tolakSalahPilih', S.pgList[i].ID, v).then(function (r) { tutupModal(); toast('Pengajuan ditolak (salah pilih penelitian). ' + (r && r.email ? r.email : '')); S.init.pending = Math.max(0, S.init.pending - 1); gambarMenu(); VIEWS.pengajuan(); })
    .catch(function (e) { $('spBtn').disabled = false; gagal(e); });
}
function benarTim(i, btn) { btn.disabled = true; run('benarAnggotaTim', S.pgList[i].ID).then(function (r) { toast('Ditandai benar anggota tim' + (r && r.ket ? ': ' + r.ket : '') + '.'); VIEWS.pengajuan(); }).catch(function (e) { btn.disabled = false; gagal(e); }); }
function pakaiNidn(i, nidn, btn) {
  if (!confirm('Ganti NIDN pada isian Konfirmasi Kelulusan ini menjadi ' + nidn + '? Data peneliti lama akan dipakai saat pengajuan disetujui.')) return;
  btn.disabled = true; run('pakaiNidnKelulusan', S.pgList[i].ID, nidn).then(function () { toast('NIDN diganti menjadi ' + nidn + '.'); VIEWS.pengajuan(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function nidnBenar(i, btn) { btn.disabled = true; run('nidnKelulusanBenar', S.pgList[i].ID).then(function () { toast('NIDN ditandai benar.'); VIEWS.pengajuan(); }).catch(function (e) { btn.disabled = false; gagal(e); }); }
function pulihkanPg(i, btn) {
  if (!confirm('Kembalikan kiriman ini ke daftar Menunggu verifikasi?')) return;
  btn.disabled = true; run('pulihkanPengajuan', S.pgList[i].ID).then(function () { toast('Dipulihkan ke Menunggu.'); S.init.pending = (S.init.pending || 0) + 1; gambarMenu(); VIEWS.pengajuan(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
/* v1.25: verifikasi fokus — saat detail dibuka, hanya pengajuan itu yang tampil */
function fokusPg(i) {
  var w = ada('pgwrap'); if (!w) return;
  document.querySelectorAll('#pgwrap .pg-kartu').forEach(function (k) { k.classList.toggle('aktif', k.id === 'pgk' + i); });
  w.classList.add('pg-fokus');
  var k = ada('pgk' + i); if (k) { var p = $('view').parentNode; p.scrollTop = 0; }
}
function tutupFokusPg() {
  var w = ada('pgwrap'); if (!w) return;
  w.classList.remove('pg-fokus');
  document.querySelectorAll('#pgwrap .pg-kartu').forEach(function (k) { k.classList.remove('aktif'); var d = k.querySelector('[id^="pgd"]'); if (d) d.innerHTML = ''; });
}
/* v1.24: dari Beranda → buka pengajuan yang menunggu verifikasi */
function bukaPgMenunggu(kode, id) {
  S.f.pg = { jenis: kode || '', tahun: '', status: 'Menunggu' }; S.pgFokus = id; buka('pengajuan');
}
function fokusPengajuan() {
  if (!S.pgFokus || !S.pgList) return;
  var fk = S.pgFokus, i = -1; S.pgList.forEach(function (g, n) { if (i < 0 && (g.ID === fk || (g.paket && g.paket.indexOf(fk) >= 0))) i = n; }); S.pgFokus = null;   // v1.30: bisa di dalam paket
  if (i < 0) return;
  try { detailPg(i); } catch (e) { }
  setTimeout(function () { var el = ada('pgd' + i); if (el && el.parentNode) el.parentNode.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 300);
}
/* v1.35: Konfirmasi Kelulusan ditolak karena Outcome lewat batas → izinkan peneliti mengisi ulang */
function izinKirimUlang(i) {
  var g = S.pgList[i];
  bukaModal('Izinkan kirim ulang Konfirmasi Kelulusan', '<p class="muted" style="margin-top:0">' + h(g.pemohon) + ' · No. Reg. ' + h(g.No_Registrasi) + '</p><div class="note err" style="margin-bottom:10px">' + h(g.Alasan) + '</div>' +
    '<label class="f">Alasan diizinkan (wajib, tercatat)<textarea class="i" id="izu" rows="3" placeholder="Contoh: Outcome sudah LoA, sedang menunggu terbit."></textarea></label>' +
    '<p class="muted" style="font-size:12.5px">Izin berlaku untuk orang dan penelitian lama yang disebut di atas. Ketua menerima email untuk mengisi ulang Form Konfirmasi Kelulusan, dan kiriman ulangnya tidak ditolak lagi karena penelitian lama tersebut.</p>' +
    '<div style="margin-top:12px"><button class="btn primer" id="izub" onclick="kirimIzinUlang(\'' + h(g.ID) + '\')">Izinkan kirim ulang</button></div>');
}
function kirimIzinUlang(id) {
  var a = $('izu').value.trim();
  if (!a) { toast('Alasan wajib diisi.', true); return; }
  $('izub').disabled = true;
  run('izinkanKirimUlang', id, a).then(function () { tutupModal(); toast('Izin dicatat. Ketua sudah dikirimi email untuk mengisi ulang.'); VIEWS.pengajuan(); })
    .catch(function (e) { $('izub').disabled = false; gagal(e); });
}
/* v1.19: Konfirmasi Kelulusan yang ditahan karena Outcome lewat batas */
function izinkanKel(i) {
  var g = S.pgList[i];
  bukaModal('Izinkan Konfirmasi Kelulusan diproses', '<p class="muted" style="margin-top:0">' + h(g.pemohon) + ' · No. Reg. ' + h(g.No_Registrasi) + '</p><div class="note err" style="margin-bottom:10px">' + h(g.Alasan) + '</div>' +
    '<label class="f">Alasan diizinkan (wajib)<textarea class="i" id="izk" rows="3" placeholder="Contoh: Outcome sedang dalam proses terbit, sudah ada LoA."></textarea></label>' +
    '<div style="margin-top:12px"><button class="btn primer" id="izkb" onclick="kirimIzinKel(\'' + h(g.ID) + '\')">Izinkan lanjut</button></div>');
}
function kirimIzinKel(id) {
  var a = $('izk').value.trim();
  if (!a) { toast('Alasan wajib diisi.', true); return; }
  $('izkb').disabled = true;
  run('izinkanKelulusan', id, a).then(function () { tutupModal(); toast('Konfirmasi Kelulusan diizinkan dan kembali menunggu verifikasi.'); VIEWS.pengajuan(); })
    .catch(function (e) { $('izkb').disabled = false; gagal(e); });
}
function detailPg(i) {
  var box = $('pgd' + i);
  if (box.innerHTML) { tutupFokusPg(); return; }
  tutupFokusPg(); fokusPg(i);
  var g = S.pgList[i];
  var I = g.info, sembunyi = I ? ['Tahun Penelitian', 'Nomor Registrasi'] : [];   // v1.26.2: dipindah ke baris pertama
  var data = Object.keys(g.data).filter(function (k) { return k.charAt(0) !== '_' && sembunyi.indexOf(k) < 0 && !Array.isArray(g.data[k]) && g.data[k] !== '' && typeof g.data[k] !== 'object'; });   // v1.26: tanpa '_v' dan penanda sistem
  box.innerHTML = '<div style="background:#F8FAF7;border:1px solid var(--garis);border-radius:12px;padding:16px;margin-top:12px;display:flex;flex-direction:column;gap:14px">' +
    '<b style="color:var(--hijau)">Isian Google Form</b><div class="kv' + (I ? ' kv3' : '') + '">' + kepalaIsian(g) + data.map(function (k) { return '<div><span>' + h(k) + '</span>' + nilaiTautan(g.data[k]) + '</div>'; }).join('') + '</div>' +
    (I && g.Jenis === 'outcome' ? '<div id="pgpa' + i + '"></div>' : '') +
    (g.lampiran.length ? '<div style="display:flex;gap:8px;flex-wrap:wrap"><b style="font-size:12px;color:var(--teks2)">Lampiran:</b>' + g.lampiran.map(function (l) { return '<a class="btn kecil" target="_blank" href="https://drive.google.com/file/d/' + h(l.id) + '/view">' + h(l.judul) + '</a>'; }).join('') + '</div>' : '<span class="muted">Tidak ada lampiran.</span>') +
    (g.v11 ? '<div id="pgb' + i + '"><div class="loading">Memuat butir…</div></div>' :
    (g.Status === 'Menunggu' ? '<div id="pga' + i + '" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn bahaya" onclick="formTolak(' + i + ')">Tolak</button><button class="btn primer" onclick="setujui(' + i + ')">Verifikasi</button></div>' : '')) + '</div>';
  if (g.v11) muatButir(i);
  if (I && g.Jenis === 'outcome') muatPenulisArtikel(i);
}
/* v1.12: verifikasi Output/Outcome per file (butir) */
function muatButir(i) {
  var g = S.pgList[i];
  (g.paket ? run('butirPaket', g.paket) : run('butirPengajuan', g.ID)).then(function (r) {   // v1.30
    S.pgButir = S.pgButir || {}; S.pgButir[i] = r.butir;
    var tunggu = g.Status === 'Menunggu';
    $('pgb' + i).innerHTML = '<b style="color:var(--hijau)">Verifikasi per file</b>' + (r.paket ? ' <span class="st info">Satu paket · ' + h(r.perbaikan) + '</span>' : r.perbaikan ? ' <span class="st info">Perbaikan ' + h(r.perbaikan) + '</span>' : '') +
      '<div style="margin-top:8px">' + r.butir.map(function (b, k) {
        var kp = b.keputusan;
        return '<div class="butir-v" id="bv' + i + '_' + k + '"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><div><b>' + h(b.jenis) + '</b> ' +
          b.file.map(function (f, n) { return '<a class="btn kecil" target="_blank" href="' + h(f.url) + '">lihat file' + (b.file.length > 1 ? ' ' + (n + 1) : '') + ' ↗</a>'; }).join(' ') +
          (b.pid ? '<div class="muted" style="font-size:12px;margin-top:3px">' + (b.perbaikan ? 'Perbaikan · ' : '') + 'dikirim ' + h(b.waktu) + (b.alasanLama ? '<br>Ditolak sebelumnya: ' + h(b.alasanLama) : '') + '</div>' : '') +   // v1.30
          (b.info.length ? '<div class="muted" style="font-size:12.5px;margin-top:4px">' + b.info.map(function (x) { return h(x[0]) + ': ' + (x[1].length > 220 ? h(x[1].substring(0, 220) + '…') : nilaiTautan(x[1])); }).join('<br>') + '</div>' : '') + kotakKodeSpo(b.kode) + '</div>' +
          (tunggu ? '<div class="bv-aksi" id="bvk' + i + '_' + k + '">' + tombolButir(i, k) + '</div>'
            : (kp ? (kp.ok ? '<span class="tanda-bv ok">✓ Diterima</span>' : '<span class="tanda-bv tolak">✗ Ditolak</span><div class="muted" style="font-size:12.5px;margin-top:4px">Alasan: ' + h(kp.alasan) + '</div>') : '')) + '</div>' +
          '<div id="bva' + i + '_' + k + '"></div></div>';
      }).join('') + '</div>' +
      (tunggu ? '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="btn" id="bvt' + i + '" onclick="terimaSemuaButir(' + i + ')">Terima semua yang belum diperiksa</button><button class="btn primer" id="bvs' + i + '" onclick="simpanButir(' + i + ')">Simpan verifikasi dan kirim email</button></div><div class="muted" id="bvr' + i + '" style="font-size:12.5px;margin-top:6px"></div>' : '');
    S.pgKep = S.pgKep || {}; S.pgKep[i] = {};
    S.pgLengkap = S.pgLengkap || {}; S.pgLengkap[i] = r.lengkap && r.lengkap.bila ? (r.lengkap.jenis === 'outcome' ? 'Outcome' : 'Output') : '';   // v1.30.1
    ringkasButir(i);
  }).catch(function (e) { $('pgb' + i).innerHTML = '<div class="note err">' + h(e.message || e) + '</div>'; });
}
/* v1.17: setelah Terima/Tolak, tombol berganti tanda terkunci; "ubah" hanya sebelum disimpan */
function tombolButir(i, k) {
  return '<button class="btn kecil bv-t" onclick="pilihButir(' + i + ',' + k + ',true)">✓ Terima</button><button class="btn kecil bv-x" onclick="pilihButir(' + i + ',' + k + ',false)">✗ Tolak</button>';
}
function kunciBv(b) { return b.kunci || b.jenis; }   // v1.30: dalam paket, butir dibedakan per kiriman
function pilihButir(i, k, ok) {
  var b = kunciBv(S.pgButir[i][k]), el = $('bv' + i + '_' + k);
  if (S.pgKep[i][b]) return;   // sudah diputuskan: tidak bisa diklik dua kali
  S.pgKep[i][b] = { ok: ok, alasan: '' };
  el.classList.toggle('ok', ok); el.classList.toggle('tolak', !ok);
  $('bvk' + i + '_' + k).innerHTML = '<span class="tanda-bv ' + (ok ? 'ok' : 'tolak') + '">' + (ok ? '✓ Diterima' : '✗ Ditolak') + '</span>' +
    '<button class="btn-ubah" onclick="ubahButir(' + i + ',' + k + ')" title="Batalkan pilihan sebelum disimpan">✎ ubah</button>';
  $('bva' + i + '_' + k).innerHTML = ok ? '' : '<input class="i" style="margin-top:6px" placeholder="Alasan penolakan (wajib, dikirim ke peneliti)" oninput="S.pgKep[' + i + '][kunciBv(S.pgButir[' + i + '][' + k + '])].alasan=this.value">';
  if (!ok) { var inp = $('bva' + i + '_' + k).querySelector('input'); if (inp) inp.focus(); }
  ringkasButir(i);
}
function ubahButir(i, k) {
  var b = kunciBv(S.pgButir[i][k]), el = $('bv' + i + '_' + k);
  delete S.pgKep[i][b];
  el.classList.remove('ok'); el.classList.remove('tolak');
  $('bvk' + i + '_' + k).innerHTML = tombolButir(i, k);
  $('bva' + i + '_' + k).innerHTML = '';
  ringkasButir(i);
}
function terimaSemuaButir(i) { S.pgButir[i].forEach(function (b, k) { if (!S.pgKep[i][kunciBv(b)]) pilihButir(i, k, true); }); }
function ringkasButir(i) {
  if (!ada('bvr' + i)) return;
  var n = S.pgButir[i].length, kp = S.pgKep[i], t = 0, x = 0;
  Object.keys(kp).forEach(function (b) { if (kp[b].ok) t++; else x++; });
  var belum = n - t - x;
  var lk = !belum && !x && S.pgLengkap && S.pgLengkap[i];   // v1.30.1: semua sisa butir diterima → Output/Outcome lengkap
  $('bvr' + i).innerHTML = h(t + ' diterima · ' + x + ' ditolak · ' + belum + ' belum diperiksa') + (lk ? '<div class="bv-lengkap">✓ Ini butir terakhir. Setelah disimpan, ' + lk + ' penelitian ini <b>LENGKAP</b>' + (lk === 'Output' ? ' (BAST dan Surat Keterangan terbit)' : '') + '.</div>' : '');
  if (ada('bvs' + i)) { $('bvs' + i).textContent = belum ? 'Simpan verifikasi (' + belum + ' belum diperiksa)' : lk ? 'Simpan Verifikasi dan Kirim Email ' + lk + ' Lengkap' : 'Simpan verifikasi dan kirim email'; $('bvs' + i).classList.toggle('redup', !!belum); $('bvs' + i).classList.toggle('lengkap', !!lk); }
  if (ada('bvt' + i)) $('bvt' + i).style.display = belum ? '' : 'none';
}
function simpanButir(i) {
  var bl = S.pgButir[i], kp = S.pgKep[i];
  var belum = bl.filter(function (b) { return !kp[kunciBv(b)]; });
  if (belum.length) { toast('Masih ada ' + belum.length + ' file yang belum diperiksa.', true); return; }
  var kosong = bl.filter(function (b) { var x = kp[kunciBv(b)]; return !x.ok && !String(x.alasan || '').trim(); });
  if (kosong.length) { toast('Alasan penolakan wajib diisi: ' + kosong.map(function (b) { return b.jenis; }).join(', '), true); return; }
  $('bvs' + i).disabled = true; $('bvs' + i).textContent = 'Menyimpan…';
  document.querySelectorAll('#pgb' + i + ' .btn-ubah').forEach(function (b) { b.remove(); });
  var gP = S.pgList[i], kirim;
  if (gP.paket) {   // v1.30: satu paket, satu email
    var per = {}; bl.forEach(function (b) { (per[b.pid] = per[b.pid] || {})[b.jenis] = kp[kunciBv(b)]; });
    kirim = run('verifikasiPaket', gP.paket, per);
  } else kirim = run('verifikasiPerButir', gP.ID, kp);
  kirim.then(function (r) {
    toast(r.diterima + ' diterima, ' + r.ditolak + ' ditolak' + (r.kiriman ? ' (' + r.kiriman + ' kiriman, 1 email)' : '') + '. ' + (r.email || ''));
    S.init.pending = Math.max(0, S.init.pending - 1); gambarMenu(); VIEWS.pengajuan();
  }).catch(function (e) { $('bvs' + i).disabled = false; ringkasButir(i); gagal(e); });
}
function formTolak(i) {
  var kel = S.pgList[i].Jenis === 'kelulusan';
  $('pga' + i).innerHTML = '<label class="f grow" style="width:100%">Alasan penolakan (wajib, dikirim ke email peneliti dan tampil di dasbor)<textarea class="i" id="alasan' + i + '" placeholder="' + (kel ? 'Nomor rekening tidak sesuai dengan scan buku rekening; nama ketua belum ditulis lengkap dengan gelar.' : '') + '"></textarea></label>' +
    (kel ? '<label class="f">Batas waktu perbaikan<input class="i" type="date" id="batas' + i + '"></label>' : '') +
    '<button class="btn" onclick="gambarPengajuan()">Batal</button><button class="btn bahaya" onclick="tolak(' + i + ')">Simpan Penolakan</button>';
}
function tolak(i) {
  var a = $('alasan' + i).value.trim();
  if (!a) { toast('Alasan penolakan wajib diisi.', true); return; }
  var bt = ada('batas' + i) ? $('batas' + i).value : '';
  if (ada('batas' + i) && !bt) { toast('Isi batas waktu perbaikan.', true); return; }
  run('tolakPengajuan', S.pgList[i].ID, a, bt).then(function (r) { toast('Pengajuan ditolak.' + (r && r.email ? ' ' + r.email : '')); S.init.pending = Math.max(0, S.init.pending - 1); gambarMenu(); VIEWS.pengajuan(); }).catch(gagal);
}
function setujui(i) {
  run('verifikasiPengajuan', S.pgList[i].ID).then(function (r) {
    var j = S.pgList[i].Jenis;
    toast(j === 'izin' || j === 'tugas' ? 'Disetujui. Lengkapi nomor surat di menu Surat, SK & Kontrak.' : j === 'ringkasan' || j === 'abstrak' ? 'Diterima. Teks tampil di Portal Publik.' : 'Pengajuan disetujui dan data sudah masuk database.' + (r && r.email ? ' ' + r.email : ''));
    S.init.pending = Math.max(0, S.init.pending - 1); gambarMenu(); VIEWS.pengajuan();
  }).catch(gagal);
}

/* =================== ADMIN: SURAT PEMBUKAAN BLOKIR (v1.38) =================== */
function muatBlokir() {
  var f = S.f.srt; f.blTahun = f.blTahun || S.init.tahunList[0] || '';
  $('sisi').innerHTML = '<div class="loading">Memuat…</div>';
  run('daftarBlokir', f.blTahun).then(function (d) { S.blokir = d; S.blPilih = S.blPilih || {}; gambarBlokir(); }).catch(gagal);
}
function blPilihan() { return S.blokir.rows.filter(function (r) { return r.bast && S.blPilih[r.pid] !== false; }); }
function gambarBlokir() {
  var d = S.blokir, f = S.f.srt;
  var thn = '<select onchange="S.f.srt.blTahun=this.value;S.blPilih={};muatBlokir()">' + S.init.tahunList.map(function (t) { return '<option' + (String(t) === String(f.blTahun) ? ' selected' : '') + '>' + h(t) + '</option>'; }).join('') + '</select>';
  var tpl = d.template ? '' : '<div class="card bl-peringatan"><b>Template belum dipasang.</b> Unggah file <code>Format-Surat_Pembukaan_Blokir.docx</code> ke folder <b>02 TEMPLATE DOKUMEN</b> di Drive, lalu klik <button class="btn" onclick="pasangTplBlokir(this)">Pasang template</button></div>';
  var nB = d.rows.filter(function (r) { return r.bast; }).length;
  var baris = d.rows.map(function (r, i) {
    var merah = r.kurang.length, ket = merah ? '<div class="bl-salah">Belum lengkap: ' + h(r.kurang.join(', ')) + ' — lengkapi di Data Penelitian.</div>' : (r.peringatan.length ? '<div class="bl-awas">' + h(r.peringatan.join('. ')) + '</div>' : '');
    var cek = '<label class="bl-cek"><input type="checkbox"' + (r.bast ? ' checked' : '') + ' onchange="centangBast(\'' + r.pid + '\',this)"> BAST diterima</label>' + (r.bast ? '<div class="muted bl-kecil">' + h(r.bast.waktu) + ' · ' + h(String(r.bast.oleh || '').split('@')[0]) + '</div>' : '');
    var ikut = r.bast ? '<input type="checkbox"' + (S.blPilih[r.pid] !== false && !merah ? ' checked' : '') + (merah ? ' disabled title="Lengkapi data dulu"' : ' title="Masukkan ke surat"') + ' onchange="S.blPilih[\'' + r.pid + '\']=this.checked;ringkasBlokir()">' : '';
    return '<tr' + (merah ? ' class="bl-merah"' : '') + '><td>' + ikut + '</td><td>' + (i + 1) + '</td><td><b>' + h(r.nama) + '</b><br><span class="muted">' + h(r.reg) + ' · ' + h(r.klaster) + '</span>' + ket + '</td>' +
      '<td>' + h(r.nip || '-') + '</td><td>' + h(r.rek || '-') + '<br><span class="muted">' + h(r.atas || '') + '</span></td><td class="kanan">' + rp(r.t2) + '</td><td>' + cek + '</td></tr>';
  }).join('');
  var tabel = d.rows.length ? '<div class="tbl-wrap"><table class="tbl bl-tbl"><thead><tr><th title="Masuk surat"></th><th>No</th><th>Nama Ketua</th><th>NIP</th><th>Rekening</th><th class="kanan">Dana Tahap II (30%)</th><th>BAST di kantor</th></tr></thead><tbody>' + baris + '</tbody></table></div>'
    : '<div class="kosong">Belum ada penelitian ' + h(d.tahun) + ' (DIPA UIN Ar-Raniry) dengan Output lengkap yang belum masuk surat.</div>';
  var ttd = d.ttd ? h(d.ttd.nama) : '<span class="bl-salah">Koordinator Puslitpen belum diisi di Pengaturan → Penandatangan</span>';
  var form = '<div class="card bl-form"><h3>Buat Surat Tahap ' + d.tahapBerikut + '</h3>' +
    '<div class="bl-grid"><label>Nomor Surat<input id="blNomor" value="' + h(d.nomorSaran) + '" placeholder="836/Un.08/LP2M.1/Kp.01/12/2026"></label>' +
    '<label>Tanggal Surat<input id="blTgl" type="date" value="' + h(d.hariIni) + '"></label>' +
    '<label>Penandatangan<div class="bl-isi">' + ttd + '<br><span class="muted">An. Ketua LP2M · Koordinator Puslitpen</span></div></label></div>' +
    '<div id="blRingkas" class="bl-ringkas"></div><button class="btn primer" id="blBuat" onclick="buatBlokir(this)">Buat Surat Tahap ' + d.tahapBerikut + ' (PDF)</button></div>';
  var rw = d.riwayat.length ? '<div class="card"><h3>Riwayat Surat ' + h(d.tahun) + '</h3><table class="tbl"><thead><tr><th>Tahap</th><th>Nomor & Tanggal</th><th>Penelitian</th><th class="kanan">Total Tahap II</th><th></th></tr></thead><tbody>' +
    d.riwayat.map(function (s) {
      var batal = s.status !== 'Aktif';
      return '<tr' + (batal ? ' class="bl-batal"' : '') + '><td><b>Tahap ' + s.tahap + '</b>' + (batal ? '<br><span class="badge">Dibatalkan</span>' : '') + '</td><td>' + h(s.nomor) + '<br><span class="muted">' + h(s.tanggal) + ' · dibuat ' + h(s.dibuat) + '</span></td>' +
        '<td><details><summary>' + s.jumlah + ' penelitian</summary>' + s.nama.map(function (n) { return '<div class="bl-kecil">' + h(n.nama) + ' <span class="muted">(' + h(n.reg) + ')</span></div>'; }).join('') + '</details></td><td class="kanan">' + rp(s.t2) + '</td>' +
        '<td class="bl-aksi">' + (batal ? '' : '<button class="btn pdf" onclick="unduhBlokir(\'' + s.id + '\',this)">Unduh PDF</button>') + (s.bisaBatal ? '<button class="btn bahaya" onclick="batalBlokir(\'' + s.id + '\',' + s.tahap + ')">Batalkan</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table><p class="muted bl-kecil">Hanya tahap terakhir yang bisa dibatalkan. Nama dari tahap yang dibatalkan kembali ke daftar.</p></div>' : '';
  $('sisi').innerHTML = '<div class="bl-kepala"><div><h2>Surat Pembukaan Blokir</h2><p class="muted">Penelitian DIPA UIN Ar-Raniry dengan Output lengkap. Centang <b>BAST diterima</b> bila BAST fisik sudah diserahkan ke kantor Puslitpen. Yang sudah masuk surat tahap sebelumnya tidak tampil lagi.</p></div><div>Tahun Anggaran ' + thn + '</div></div>' +
    tpl + '<div class="card"><div class="bl-info">' + d.rows.length + ' penelitian · <b>' + nB + '</b> BAST diterima</div>' + tabel + '</div>' + (nB ? form : '') + rw;
  ringkasBlokir();
}
function ringkasBlokir() {
  var el = $('blRingkas'); if (!el) return;
  var p = blPilihan(), bisa = p.filter(function (r) { return !r.kurang.length; }), salah = p.length - bisa.length, t2 = 0;
  bisa.forEach(function (r) { t2 += r.t2; });
  el.innerHTML = '<b>' + bisa.length + '</b> penelitian masuk surat · Total Tahap II <b>Rp ' + rp(t2) + '</b>' + (salah ? '<div class="bl-salah">' + salah + ' penelitian berdata merah belum bisa dimasukkan.</div>' : '');
  var b = $('blBuat'); if (b) b.disabled = !bisa.length || !S.blokir.template || !S.blokir.ttd;
}
function centangBast(pid, el) {
  el.disabled = true;
  run('tandaiBastBlokir', pid, el.checked).then(function (x) {
    var r = S.blokir.rows.filter(function (z) { return z.pid === pid; })[0];
    r.bast = el.checked ? x : null; gambarBlokir();
  }).catch(function (e) { el.disabled = false; el.checked = !el.checked; gagal(e); });
}
function buatBlokir(btn) {
  var d = S.blokir, p = blPilihan().filter(function (r) { return !r.kurang.length; });
  var o = { tahun: d.tahun, nomor: $('blNomor').value.trim(), tanggal: $('blTgl').value, pid: p.map(function (r) { return r.pid; }) };
  if (!o.nomor) return toast('Isi Nomor Surat.', true);
  if (!confirm('Buat Surat Pembukaan Blokir Tahap ' + d.tahapBerikut + ' untuk ' + p.length + ' penelitian?\n\nNama-nama ini tidak akan tampil lagi di tahap berikutnya.')) return;
  btn.disabled = true; btn.textContent = 'Membuat surat… (±1 menit)';
  run('buatSuratBlokir', o).then(function (r) {
    toast('Surat Tahap ' + r.tahap + ' dibuat (' + r.jumlah + ' penelitian).'); S.blPilih = {};
    return run('unduhSuratBlokir', r.id).then(simpanKePerangkat);
  }).then(muatBlokir).catch(function (e) { btn.disabled = false; btn.textContent = 'Buat Surat Tahap ' + d.tahapBerikut + ' (PDF)'; gagal(e); });
}
function unduhBlokir(id, btn) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('unduhSuratBlokir', id).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function batalBlokir(id, tahap) {
  if (!confirm('Batalkan Surat Tahap ' + tahap + '?\n\nPDF dipindahkan ke Sampah Drive dan nama-namanya kembali ke daftar.')) return;
  run('batalSuratBlokir', id).then(function () { toast('Surat Tahap ' + tahap + ' dibatalkan.'); muatBlokir(); }).catch(gagal);
}
function pasangTplBlokir(btn) {
  btn.disabled = true; btn.textContent = 'Memasang…';
  run('pasangTemplateBlokir').then(function () { toast('Template Surat Pembukaan Blokir terpasang.'); muatBlokir(); }).catch(function (e) { btn.disabled = false; btn.textContent = 'Pasang template'; gagal(e); });
}

/* =================== ADMIN: SURAT, SK & KONTRAK =================== */
VIEWS.surat = function () {
  S.f.srt = S.f.srt || { tab: 'surat', tahun: S.init.tahunList[0] || '' };
  var f = S.f.srt;
  setMain('<div class="tabs"><button class="tab' + (f.tab === 'surat' ? ' aktif' : '') + '" onclick="S.f.srt.tab=\'surat\';VIEWS.surat()">Surat Izin & Surat Tugas</button>' +
    '<button class="tab' + (f.tab === 'kontrak' ? ' aktif' : '') + '" onclick="S.f.srt.tab=\'kontrak\';VIEWS.surat()">Kontrak & BAST</button>' +
    '<button class="tab' + (f.tab === 'blokir' ? ' aktif' : '') + '" onclick="S.f.srt.tab=\'blokir\';VIEWS.surat()">Pembukaan Blokir</button></div><div id="sisi"></div>');
  if (f.tab === 'surat') muatSurat(); else if (f.tab === 'blokir') muatBlokir(); else muatKontrakView();
};
function muatSurat() {
  $('sisi').innerHTML = '<div class="loading">Memuat…</div>';
  Promise.all([run('daftarSurat', {}), run('dataPengaturan')]).then(function (r) {
    S.surat = r[0]; S.ttd = r[1].ttd.filter(function (t) { return t.Aktif === 'YA'; });
    var ttdOpt = function (v) { return '<option value="">Pilih penandatangan</option>' + S.ttd.map(function (t) { return '<option value="' + t.ID + '"' + (t.ID === v ? ' selected' : '') + '>' + h(t.Nama + ' - ' + (t.Jabatan || t.Peran)) + '</option>'; }).join(''); };
    $('sisi').innerHTML = '<div class="card"><p class="muted" style="margin-top:0">Surat muncul di sini setelah pengajuan Surat Izin/Surat Tugas diverifikasi. Nomor diketik manual sesuai agenda lembaga; nomor ganda ditolak otomatis.</p>' +
      (S.surat.length ? '<div class="tbl-wrap"><table class="t" style="min-width:1000px"><thead><tr><th>Jenis</th><th>Pemohon / Penelitian</th><th>Tujuan</th><th>Nomor surat</th><th>Tanggal</th><th>Penandatangan</th><th>Aksi</th></tr></thead><tbody>' +
        S.surat.map(function (s, i) {
          return '<tr><td>' + h(s.jenisLabel) + '</td><td><b>' + h(s.pemohon) + '</b><br><span class="muted">' + h(s.No_Registrasi) + '</span></td><td>' + h(s.Tujuan) + '</td>' +
            '<td><input class="i" id="sn' + i + '" value="' + h(s.Nomor) + '" style="min-width:160px"></td><td><input class="i" type="date" id="st' + i + '" value="' + h(String(s.Tanggal).substring(0, 10)) + '"></td>' +
            '<td><select class="i" id="ss' + i + '">' + ttdOpt(s.Penandatangan_ID) + '</select></td><td style="white-space:nowrap"><button class="btn kecil" onclick="simpanSrt(' + i + ')">Simpan</button> <button class="btn kecil aksen" onclick="pdfSrt(' + i + ')">Buat PDF</button>' +
            (s.pdf ? ' <a class="btn kecil" target="_blank" href="' + s.pdf + '">Lihat</a>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="kosong">Belum ada surat. Verifikasi pengajuan surat izin/tugas di menu Pengajuan Masuk.</div>') + '</div>';
  }).catch(gagal);
}
function simpanSrt(i, lanjut) {
  return run('simpanSurat', S.surat[i].ID, { Nomor: $('sn' + i).value.trim(), Tanggal: $('st' + i).value, Penandatangan_ID: $('ss' + i).value }).then(function () { if (!lanjut) toast('Tersimpan.'); }).catch(function (e) { gagal(e); throw e; });
}
function pdfSrt(i) {
  simpanSrt(i, true).then(function () { toast('Membuat PDF surat…'); return run('buatPdfSurat', S.surat[i].ID); }).then(function (r) { toast('PDF selesai.'); window.open(r.url, '_blank'); muatSurat(); }).catch(function () { });
}
function muatKontrakView() {
  var f = S.f.srt, lama = Number(f.tahun) < Number(S.init.kontrakMulai || 2026);
  f.cari = f.cari || ''; f.sar = f.sar || 'semua';
  var thSel = '<label class="f">Tahun anggaran<select class="i" id="kt" onchange="S.f.srt.tahun=this.value;S.f.srt.cari=\'\';S.f.srt.sar=\'semua\';muatKontrakView()">' + opsi(S.init.tahunList, f.tahun) + '</select></label>';
  var tUnduh = '<button class="b4 s" onclick="unduhSemuaKttd(this)"><i>⬇</i><span>Unduh Kontrak<small>Bertanda Tangan (ZIP)</small></span></button>';
  var cari = '<div class="bar" style="margin:0;align-items:center"><input class="kc-cari" id="kcari" placeholder="🔍 Cari nama ketua, No. Registrasi, atau judul penelitian…" value="' + h(f.cari) + '" oninput="S.f.srt.cari=this.value;gambarKontrak()">' +
    '<div class="seg">' + [['semua', 'Semua'], ['belum', 'Belum diunggah'], ['sudah', 'Sudah diunggah']].map(function (x) { return '<button class="' + (f.sar === x[0] ? 'on' : '') + '" onclick="S.f.srt.sar=\'' + x[0] + '\';[].forEach.call(this.parentNode.children,function(b){b.className=\'\'});this.className=\'on\';gambarKontrak()">' + x[1] + '</button>'; }).join('') + '</div></div>';
  if (lama) {
    $('sisi').innerHTML = '<div class="card stack"><div class="bar" style="align-items:flex-end">' + thSel + '</div>' +
      '<div class="kc-info"><div style="font-size:20px">🗂️</div><div><b>Tahun ' + h(f.tahun) + ': arsip kontrak lama.</b> Kontrak tahun ini tidak dibuat di SIPENA, jadi cukup unggah PDF kontrak bertanda tangan. Daftar penerima diambil dari Data Penelitian tahun ' + h(f.tahun) + '. Klik <b>⬆ Unggah Kontrak Bertandatangan</b> pada tiap baris. Kontrak yang sudah diunggah langsung tampil di portal (<b>Download → Unduh Kontrak</b>) dan di Dokumen Saya peneliti. Data penelitian tidak diubah.<br>Penerima yang belum ada: tambahkan lewat <b>Data Penelitian → + Tambah Penelitian</b> (Tahun ' + h(f.tahun) + '), lalu muncul otomatis di sini.</div></div>' +
      '<div id="kprogres"></div><div class="b4-baris">' + tUnduh + '</div>' + cari +
      '<div id="ktabel" class="tbl-wrap tbl-dok"></div></div>';
    muatKontrak(); return;
  }
  $('sisi').innerHTML = '<div class="card stack"><div class="bar">' + thSel +
    '<label class="f">No. awal kontrak<input class="i" id="na1" style="width:120px"></label><label class="f">No. awal BAPP<input class="i" id="na2" style="width:120px"></label>' +
    '<label class="f">No. awal BAP<input class="i" id="na3" style="width:120px"></label><label class="f">No. awal BAST<input class="i" id="na4" style="width:120px"></label>' +
    '<button class="btn primer" onclick="nomorOtomatis()">Isi Nomor Otomatis</button></div>' +
    '<p class="muted" style="margin:0">Ketik nomor awal secara manual, misalnya 102; penerima berikutnya otomatis 103, 104, dst. Hanya nomor yang masih kosong yang diisi, jadi nomor data lama tidak berubah. Tanggal dokumen diambil dari Pengaturan Tahun.</p>' +
    '<div class="b4-baris"><button class="b4 p" onclick="pilihMassal(\'kontrak\')"><i>📄</i><span>Buat PDF<small>Kontrak massal</small></span></button>' +
    '<button class="b4 p" onclick="pilihMassal(\'bast\')"><i>📄</i><span>Buat PDF<small>BAST massal</small></span></button><span class="b4-sep"></span>' + tUnduh +
    '<button class="b4 s" onclick="unduhSemuaSket(this)"><i>⬇</i><span>Unduh Surat Ket.<small>Output (ZIP)</small></span></button></div>' +
    '<p class="muted" style="margin:0;font-size:12.5px">Untuk <b>mengunggah</b> Kontrak bertanda tangan, klik <b>⬆ Unggah Kontrak Bertandatangan</b> pada baris penelitian di tabel bawah. Kontrak yang sudah bertanda tangan dikunci: tidak ikut dibuat ulang (satu per satu maupun massal) sampai tanda tangannya dibatalkan.</p>' +
    '<div id="kprog"></div>' +
    '<div class="note" style="margin:0"><b>Beritahu peneliti (kontrak siap ditandatangani)</b><div class="bar" style="margin:6px 0 0;align-items:flex-end"><label class="f">Batas penyerahan kontrak<input class="i" type="date" id="kbatas"></label>' +
    '<button class="btn primer" onclick="beritahuSemua()">Beritahu semua yang PDF-nya sudah dibuat</button><span class="muted" style="font-size:12.5px">Email berisi petunjuk mengunduh Paket Kontrak di menu Dokumen Saya. Kontrak tidak dilampirkan.</span></div><div id="kber"></div></div>' +
    '<div id="kprogres"></div>' + cari + '<div id="ktabel" class="tbl-wrap tbl-dok"></div></div>';
  muatKontrak();
  cekMassal();
}
/* v1.18: tanggal "05/12/2026" → "5 Des" */
function tglPendek(s) {
  var m = String(s || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/), i = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m && i) m = [0, i[3], i[2], i[1]];
  if (!m) return h(s);
  return Number(m[1]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(m[2]) - 1];
}
function selNomor(r) {
  var n = function (l, v) { return '<span><span class="muted">' + l + '</span> ' + (v ? '<b>' + h(v) + '</b>' : '<span class="muted">–</span>') + '</span>'; };
  return '<div class="dk-nomor">' + n('Kontrak', r.No_Kontrak) + n('BAPP', r.No_BAPP) + n('BAP', r.No_BAP) + n('BAST', r.No_BAST) +
    '<button class="tautan-kecil" onclick="formDokumen(\'' + r.ID + '\')">✎ Ubah nomor</button></div>';
}
function selDokumen(r) {
  var chipK = r.ttd ? '<span class="st ok">✔ Bertanda tangan ' + tglPendek(r.ttd) + '</span>' : r.Diberitahu ? '<span class="st ok">Diberitahu ' + tglPendek(r.Diberitahu) + '</span>' : r.pdfKontrak ? '<span class="st info">PDF siap</span>' : '<span class="st abu">Belum dibuat</span>';
  var chipB = !r.outLengkap ? '<span class="st warn">Output belum lengkap</span>' : r.pdfBast ? '<span class="st info">PDF siap</span>' : '<span class="st abu">Belum dibuat</span>';
  var lihat = function (u) { return u ? '<a class="btn kecil" target="_blank" href="' + u + '">👁 Lihat PDF</a>' : ''; };
  return '<div class="dk-dua"><div class="dk-kotak"><div class="dk-kepala"><b>Paket Kontrak</b>' + chipK + '</div><div class="dk-aksi">' +
      (r.ttd ? '<button class="btn kecil" onclick="unduhDok(this,\'kontrak\',\'' + r.ID + '\')">⬇ Unduh</button><button class="btn kecil" onclick="unggahKttd(\'' + r.ID + '\')">⬆ Ganti file</button><button class="btn kecil" onclick="batalKttd(\'' + r.ID + '\')">Batalkan tanda tangan</button>' :
      '<button class="btn kecil aksen" onclick="pdfDok(\'' + r.ID + '\',\'kontrak\')">' + (r.pdfKontrak ? '↻ Buat ulang PDF' : 'Buat PDF') + '</button>' + lihat(r.pdfKontrak) +
      (r.pdfKontrak ? '<button class="btn kecil primer" onclick="beritahu([\'' + r.ID + '\'])">✉ ' + (r.Diberitahu ? 'Beritahu lagi' : 'Beritahu peneliti') + '</button><button class="btn kecil unggah-ttd" onclick="unggahKttd(\'' + r.ID + '\')">⬆ Unggah Kontrak Bertandatangan</button>' : '')) + '</div></div>' +
    '<div class="dk-kotak"><div class="dk-kepala"><b>BAST</b>' + chipB + '</div><div class="dk-aksi">' +
      '<button class="btn kecil aksen" onclick="pdfDok(\'' + r.ID + '\',\'bast\')">' + (r.pdfBast ? '↻ Buat ulang PDF' : 'Buat PDF') + '</button>' + lihat(r.pdfBast) +
      (r.suratKet ? '<button class="btn kecil" onclick="unduhSket(\'' + r.ID + '\',this)">⬇ Surat Keterangan Output</button>' : '') + '</div></div></div>';
}
/* v1.20: Kontrak bertanda tangan & Surat Keterangan Output */
function unggahKttd(pid) {
  var r = (S.kontrak || []).filter(function (x) { return x.ID === pid; })[0] || {};
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf,.pdf';
  inp.onchange = function () {
    var f = inp.files[0]; if (!f) return;
    if (f.size > 25 * 1024 * 1024) { toast('Ukuran PDF melebihi 25 MB. Pindai ulang dengan resolusi lebih kecil (mis. 150 dpi).', true); return; }
    if (!confirm('Unggah "' + f.name + '" sebagai Paket Kontrak bertanda tangan ' + (r.Nama_Ketua || '') + '?\n\n' + (r.lama ? 'Kontrak tahun lama: file disimpan di arsip Kontrak tahun ' + (S.f.srt.tahun || '') + ' (folder Bertanda tangan)' : 'File ini menggantikan PDF Kontrak lama (PDF lama disimpan di subfolder Draf)') + ', dapat diunduh peneliti, dan tampil di portal publik (Download → Unduh Kontrak).')) return;
    var rd = new FileReader();
    rd.onload = function () {
      toast('Mengunggah ' + Math.round(f.size / 1024) + ' KB…');
      run('unggahKontrakTtd', pid, { nama: f.name, mime: 'application/pdf', b64: String(rd.result).split(',')[1] })
        .then(function (x) { toast('Kontrak bertanda tangan tersimpan.' + (x.publik ? '' : ' Catatan: file belum dapat dibagikan ke publik (aturan berbagi Google Workspace).'), !x.publik); muatKontrak(); }).catch(gagal);
    };
    rd.readAsDataURL(f);
  };
  inp.click();
}
function batalKttd(pid) {
  if (!confirm('Batalkan status bertanda tangan?\n\nFile bertanda tangan dipindah ke subfolder "Dibatalkan" (tidak dihapus), PDF draf dikembalikan, dan Kontrak dapat dibuat ulang lagi.')) return;
  run('batalKontrakTtd', pid).then(function () { toast('Status bertanda tangan dibatalkan.'); muatKontrak(); }).catch(gagal);
}
function unduhSket(pid, btn) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('unduhSuratKetOutput', pid).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function unduhSemuaKttd(btn) {
  var t = ada('kt') ? $('kt').value : S.f.srt.tahun, l = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<i>⏳</i><span>Menyiapkan<small>ZIP…</small></span>';
  run('unduhSemuaKontrakTtd', t).then(function (r) {
    btn.disabled = false; btn.innerHTML = l;
    unduhZipKontrak(r.files, t);
    toast(r.jumlah + ' Kontrak bertanda tangan ' + t + ' diunduh (folder per klaster).');
  }).catch(function (e) { btn.disabled = false; btn.innerHTML = l; gagal(e); });
}
/* v1.21: unduh langsung dari tautan (tanpa membuka halaman Google Drive) */
function unduhUrl(url) { var a = document.createElement('a'); a.href = url; a.rel = 'noopener'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 2000); }
function unduhZipKontrak(files, t) {
  if (!files || !files.length) return;
  if (files.length === 1) { unduhUrl(files[0].url); return; }
  bukaModal('Unduh Kontrak bertanda tangan ' + h(t), '<div class="stack"><p class="muted" style="margin:0">Ukurannya besar, jadi dibagi menjadi ' + files.length + ' file ZIP. Setiap ZIP berisi folder per klaster. Klik satu per satu:</p>' +
    files.map(function (f) { return '<button class="b4 s" onclick="unduhUrl(\'' + f.url + '\')"><i>⬇</i><span>' + h(f.nama) + '<small>' + f.jumlah + ' Kontrak</small></span></button>'; }).join('') + '</div>');
}
function unduhSemuaSket(btn) {
  var t = ada('kt') ? $('kt').value : S.f.srt.tahun, l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan surat…';
  run('unduhSemuaSuratKet', t).then(function (r) {
    btn.disabled = false; btn.textContent = l; simpanKePerangkat(r);
    toast(r.jumlah + ' surat diunduh.' + (r.sisa ? ' ' + r.sisa + ' surat lagi belum sempat dibuat; klik lagi untuk melanjutkan.' : '') + (r.gagal && r.gagal.length ? ' Gagal: ' + r.gagal.join('; ') : ''), !!(r.sisa || (r.gagal && r.gagal.length)));
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function muatKontrak() {
  if (!ada('ktabel')) return;
  var t = ada('kt') ? $('kt').value : S.f.srt.tahun;
  $('ktabel').innerHTML = '<div class="loading">Memuat…</div>';
  run('daftarKontrak', t).then(function (rows) { S.kontrak = rows; gambarKontrak(); }).catch(gagal);
}
/* v1.21: pencarian, saringan, progres, kelompok per klaster */
function tandai(teks, q) {
  var s = h(teks); if (!q) return s;
  var e = h(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return s.replace(new RegExp('(' + e + ')', 'gi'), '<mark>$1</mark>');
}
function gambarKontrak() {
  if (!ada('ktabel')) return;
  var rows = S.kontrak || [], f = S.f.srt, q = String(f.cari || '').trim(), ql = q.toLowerCase(), lama = Number(f.tahun) < Number(S.init.kontrakMulai || 2026);
  var n = rows.length, s = rows.filter(function (r) { return r.ttd; }).length, pct = n ? Math.round(s / n * 100) : 0;
  $('kprogres').innerHTML = n ? '<div class="bar" style="justify-content:space-between;margin:0"><b style="font-size:14px">' + s + ' dari ' + n + ' kontrak sudah diunggah bertanda tangan (' + pct + '%)</b><span class="muted" style="font-size:12.5px">' + (s ? 'Tampil di portal: ' + s + ' kontrak.' : 'Tahun ini belum tampil di portal (belum ada kontrak bertanda tangan).') + '</span></div><div class="kc-bar"><i style="width:' + pct + '%"></i></div>' : '';
  var L = rows.filter(function (r) {
    if (f.sar === 'sudah' && !r.ttd) return false;
    if (f.sar === 'belum' && r.ttd) return false;
    return !ql || [r.Nama_Ketua, r.No_Registrasi, r.Judul].join(' ').toLowerCase().indexOf(ql) >= 0;
  });
  if (!n) { $('ktabel').innerHTML = '<div class="kosong">Belum ada penerima pada tahun ini.' + (lama ? ' Tambahkan lewat Data Penelitian → + Tambah Penelitian.' : '') + '</div>'; tinggiLimaBaris('ktabel'); return; }
  var kl = {}, urut = [];
  L.forEach(function (r) { var k = r.Klaster || 'Tanpa Klaster'; if (!kl[k]) { kl[k] = []; urut.push(k); } kl[k].push(r); });
  urut.sort();
  var tot = {}; rows.forEach(function (r) { var k = r.Klaster || 'Tanpa Klaster'; tot[k] = tot[k] || [0, 0]; tot[k][1]++; if (r.ttd) tot[k][0]++; });
  var kolom = lama ? 3 : 3;
  var penerima = function (r) {
    var jk = r.Jenis_Kegiatan && r.Jenis_Kegiatan !== 'Penelitian' ? ' · ' + h(r.Jenis_Kegiatan === 'Publikasi' ? 'Publikasi Ilmiah' : r.Jenis_Kegiatan) : '';
    return '<td><b>' + tandai(r.Nama_Ketua, q) + '</b><div class="muted" style="font-size:12.5px;line-height:1.5">' + tandai(r.No_Registrasi, q) + (lama ? '' : '<br>' + h(r.Klaster) + jk + '<br>Rp ' + h(r.Jumlah_Biaya)) + '</div><span class="kc-judul">' + tandai(r.Judul, q) + '</span></td>';
  };
  var tbody = urut.map(function (k) {
    return '<tr class="kc-kl"><td colspan="' + kolom + '">' + h(k) + '<small>' + tot[k][0] + '/' + tot[k][1] + ' diunggah</small></td></tr>' + kl[k].map(function (r) {
      if (lama) return '<tr>' + penerima(r) + '<td>' + (r.ttd ? '<span class="st ok">✔ Sudah diunggah ' + tglPendek(r.ttd) + '</span>' : '<span class="st err">● Belum diunggah</span>') + '</td><td><div class="dk-aksi">' +
        (r.ttd ? '<button class="btn kecil" onclick="unduhDok(this,\'kontrak\',\'' + r.ID + '\')">⬇ Unduh</button><button class="btn kecil" onclick="unggahKttd(\'' + r.ID + '\')">⬆ Ganti file</button><button class="btn kecil" onclick="batalKttd(\'' + r.ID + '\')">Batalkan</button>'
          : '<button class="btn kecil unggah-ttd" onclick="unggahKttd(\'' + r.ID + '\')">⬆ Unggah Kontrak Bertandatangan</button>') + '</div></td></tr>';
      return '<tr>' + penerima(r) + '<td>' + selNomor(r) + '</td><td>' + selDokumen(r) + '</td></tr>';
    }).join('');
  }).join('');
  $('ktabel').innerHTML = (q ? '<div class="muted" style="padding:8px 4px"><b>' + L.length + ' hasil</b> untuk "' + h(q) + '" · <button class="tautan-kecil" onclick="S.f.srt.cari=\'\';$(\'kcari\').value=\'\';gambarKontrak()">✕ Hapus pencarian</button></div>' : '') +
    (L.length ? '<table class="t" style="min-width:' + (lama ? 760 : 980) + 'px"><thead><tr>' + (lama ? '<th style="min-width:320px">Penerima</th><th style="min-width:170px">Kontrak bertanda tangan</th><th style="min-width:260px"></th>' : '<th style="min-width:230px">Penerima</th><th style="min-width:170px">Nomor</th><th style="min-width:560px">Dokumen</th>') + '</tr></thead><tbody>' + tbody + '</tbody></table>'
      : '<div class="kosong">Tidak ada yang cocok.</div>');
  tinggiLimaBaris('ktabel');
}
/* v1.18: tinggi tabel menyesuaikan 5 baris */
function tinggiLimaBaris(id) {
  var w = $(id), tb = w && w.querySelector('table'); if (!tb) { if (w) w.style.maxHeight = ''; return; }
  var tr = tb.querySelectorAll('tbody tr'), hh = tb.querySelector('thead').offsetHeight;
  for (var i = 0; i < Math.min(5, tr.length); i++) hh += tr[i].offsetHeight;
  w.style.maxHeight = (hh + 2) + 'px';
}
/* v1.18: PDF massal (pilih sasaran, berjalan di latar belakang, bisa dihentikan) */
function pilihMassal(jenis) {
  var nm = jenis === 'bast' ? 'BAST' : 'Kontrak', t = $('kt').value;
  bukaModal('Buat PDF ' + nm + ' massal · ' + h(t), '<div class="loading">Menghitung…</div>');
  run('hitungSasaranMassal', t, jenis).then(function (n) {
    var lb = jenis === 'bast' ? 'Hanya penelitian yang Output-nya lengkap (dan belum punya PDF BAST)' : 'Hanya yang belum punya PDF Kontrak';
    $('modal-body').innerHTML = '<div class="stack">' +
      '<label class="pilih-massal"><input type="radio" name="sas" value="baru" checked><span><b>' + lb + '</b><br><span class="muted">' + n.baru + ' penelitian</span></span></label>' +
      '<label class="pilih-massal"><input type="radio" name="sas" value="semua"><span><b>Semua (buat ulang)</b><br><span class="muted">' + n.semua + ' penelitian. PDF lama diganti yang baru dan masuk Sampah Google Drive.</span></span></label>' +
      '<p class="muted" style="margin:0;font-size:13px">Proses berjalan di latar belakang: halaman ini boleh ditutup. Email dikirim ke akun Anda bila selesai.</p>' +
      '<div style="display:flex;gap:10px"><button class="btn primer" onclick="mulaiMassal(\'' + jenis + '\')">Mulai</button><button class="btn" onclick="tutupModal()">Batal</button></div></div>';
  }).catch(function (e) { tutupModal(); gagal(e); });
}
function mulaiMassal(jenis) {
  var el = document.querySelector('input[name="sas"]:checked'), sas = el ? el.value : 'baru';
  run('mulaiPdfMassal', $('kt').value, jenis, sas).then(function (st) { tutupModal(); toast('Pembuatan PDF dimulai di latar belakang.'); gambarMassal(st); }).catch(gagal);
}
function cekMassal() { run('statusPdfMassal').then(gambarMassal).catch(function () { }); }
function gambarMassal(st) {
  if (!ada('kprog')) return;
  clearTimeout(S.tMassal);
  if (!st || !st.ada) { $('kprog').innerHTML = ''; return; }
  var nm = st.jenis === 'bast' ? 'BAST' : 'Kontrak', pr = st.total ? Math.round(st.selesaiN * 100 / st.total) : 0;
  var sisa = st.sisaDetik > 90 ? '±' + Math.round(st.sisaDetik / 60) + ' menit lagi' : st.sisaDetik > 0 ? 'kurang dari 2 menit lagi' : '';
  var gg = st.gagal && st.gagal.length ? '<details style="margin-top:6px"><summary>' + st.gagal.length + ' gagal</summary><div class="muted" style="font-size:12.5px">' + st.gagal.map(h).join('<br>') + '</div></details>' : '';
  if (st.berjalan) {
    $('kprog').innerHTML = '<div class="massal"><div class="massal-kepala"><b>Membuat PDF ' + nm + ' ' + h(st.tahun) + (st.berhenti ? ' · menghentikan…' : '') + '</b><span><b>' + st.selesaiN + '</b> dari ' + st.total + ' selesai' + (sisa ? ' · ' + sisa : '') + '</span></div>' +
      '<div class="massal-bar"><i style="width:' + pr + '%"></i></div><div class="massal-kaki"><span class="muted">Berjalan di latar belakang. Halaman ini boleh ditutup; email dikirim bila selesai.</span>' +
      (st.berhenti ? '' : '<button class="btn kecil" onclick="hentikanMassal()">■ Hentikan</button>') + '</div>' + gg + '</div>';
    S.tMassal = setTimeout(function () { if (ada('kprog')) run('statusPdfMassal').then(function (x) { var dulu = S.lastMassal || 0; S.lastMassal = x.selesaiN; if (x.selesaiN !== dulu || !x.berjalan) muatKontrak(); gambarMassal(x); }).catch(function () { }); }, 8000);
  } else {
    var baru = st.selesaiPada && Date.now() - st.selesaiPada < 6 * 3600000;
    $('kprog').innerHTML = baru ? '<div class="note ' + (st.gagal.length ? 'warn' : 'ok') + '" style="margin:0">PDF ' + nm + ' ' + h(st.tahun) + ' ' + (st.berhenti ? 'dihentikan' : 'selesai') + ': <b>' + st.ok + '</b> berhasil dari ' + st.total + '.' + gg + '</div>' : '';
  }
}
function hentikanMassal() {
  if (!confirm('Hentikan pembuatan PDF? PDF yang sudah jadi tetap tersimpan.')) return;
  run('hentikanPdfMassal').then(function (st) { toast('Dihentikan setelah dokumen yang sedang dibuat selesai.'); gambarMassal(st); }).catch(gagal);
}
function beritahu(ids) {
  var b = $('kbatas').value;
  if (!b) { toast('Isi Batas penyerahan kontrak terlebih dahulu.', true); $('kbatas').focus(); return; }
  if (!ids.length) { toast('Belum ada kontrak yang PDF-nya dibuat.', true); return; }
  if (!confirm('Kirim email "Kontrak siap ditandatangani" ke ' + ids.length + ' peneliti dengan batas ' + tglID(b) + '?')) return;
  $('kber').innerHTML = '<div class="muted" style="margin-top:6px">Mengirim email…</div>';
  run('beritahuKontrak', ids, b).then(function (r) {
    $('kber').innerHTML = '<div class="note ok" style="margin-top:6px">Email terkirim ke ' + r.terkirim + ' peneliti.' + (r.tanpaPdf.length ? ' PDF belum dibuat: ' + r.tanpaPdf.map(h).join(', ') + '.' : '') + (r.tanpaEmail.length ? ' Tanpa email: ' + r.tanpaEmail.map(h).join(', ') + '.' : '') + '</div>';
    muatKontrak();
  }).catch(function (e) { $('kber').innerHTML = ''; gagal(e); });
}
function beritahuSemua() { beritahu((S.kontrak || []).filter(function (r) { return r.pdfKontrak && !r.Diberitahu; }).map(function (r) { return r.ID; })); }
function nomorOtomatis() {
  var a = { kontrak: $('na1').value, bapp: $('na2').value, bap: $('na3').value, bast: $('na4').value };
  if (!a.kontrak && !a.bapp && !a.bap && !a.bast) { toast('Isi minimal satu nomor awal.', true); return; }
  run('isiNomorOtomatis', $('kt').value, a).then(function (n) { toast(n + ' penerima diberi nomor.'); muatKontrak(); }).catch(gagal);
}
/* =================== ADMIN: OUTPUT & OUTCOME =================== */
/* v1.35: Unduh Berkas sekaligus (ZIP disiapkan di latar belakang) */
function formUnduhBerkas() {
  var f = S.ub = S.ub || { tahun: (S.f.lr && S.f.lr.tahun) || String(S.init.tahunAktif || new Date().getFullYear()), kategori: (S.f.lr && S.f.lr.kategori) || 'Output', status: 'ok', susunan: 'jenis', jenis: null };
  bukaModal('⬇ Unduh Berkas ' + f.kategori + ' ' + f.tahun, '<div class="loading">Memuat…</div>');
  Promise.all([run('jenisBerkasTersedia', f.tahun), run('statusUnduhBerkas')]).then(function (r) {
    var jt = r[0][f.kategori] || [];
    if (!f.jenis) f.jenis = jt.map(function (x) { return x.n; });
    var rb = function (nm, v, label, cur) { return '<label><input type="radio" name="' + nm + '" value="' + v + '"' + (cur === v ? ' checked' : '') + ' onchange="ubahUb(\'' + nm + '\',this.value)"> ' + label + '</label>'; };
    $('modal-body').innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end"><label class="f">Tahun<select class="i" onchange="S.ub.tahun=this.value;S.ub.jenis=null;formUnduhBerkas()">' + opsi(S.init.tahunList, f.tahun) + '</select></label>' +
      '<label class="f">Kategori<select class="i" onchange="S.ub.kategori=this.value;S.ub.jenis=null;formUnduhBerkas()">' + opsi(['Output', 'Outcome'], f.kategori) + '</select></label></div>' +
      '<b style="display:block;margin-top:12px">Jenis berkas</b>' + (jt.length ? '<div class="ub-jenis">' + jt.map(function (x) { return '<label><input type="checkbox" class="ubj" value="' + h(x.n) + '"' + (f.jenis.indexOf(x.n) >= 0 ? ' checked' : '') + ' onchange="ubahUbJenis()"> ' + h(x.n) + ' <span class="muted">(' + x.jumlah + ')</span></label>'; }).join('') + '</div>'
        : '<p class="muted">Belum ada berkas ' + h(f.kategori) + ' yang diterima untuk tahun ' + h(f.tahun) + '.</p>') +
      '<b style="display:block;margin-top:10px">Status berkas</b><div class="ub-pilih">' + rb('status', 'ok', 'Hanya yang sudah diterima', f.status) + rb('status', 'semua', 'Semua (termasuk menunggu verifikasi)', f.status) + '</div>' +
      '<b style="display:block;margin-top:10px">Susunan folder di dalam ZIP</b><div class="ub-pilih">' + rb('susunan', 'jenis', 'Per jenis → per peneliti', f.susunan) + rb('susunan', 'klaster-jenis', 'Per klaster → per jenis', f.susunan) + rb('susunan', 'klaster-peneliti', 'Per klaster → per peneliti', f.susunan) + '</div>' +
      '<div class="note" id="ub-kira" style="margin-top:12px">Menghitung perkiraan…</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn primer" id="ub-btn" onclick="pesanUb()"' + (jt.length ? '' : ' disabled') + '>Siapkan ZIP</button></div>' +
      '<p class="muted" style="font-size:12px">Hanya berkas terakhir yang diterima per butir. Berkas asli di Drive tidak diubah. ZIP dibagi per ±40 MB, disiapkan di latar belakang; email dikirim bila selesai. ZIP hanya dapat dibuka akun Tim Puslitpen dan dipindah ke Sampah setelah 7 hari. Di dalam ZIP ada <b>Daftar isi.csv</b>.</p>' +
      '<h3 style="margin:16px 0 4px;font-size:15px">Pesanan terakhir</h3><div id="ub-daftar">' + daftarUb(r[1]) + '</div>';
    kiraUb();
    if (r[1].some(function (j) { return j.status === 'Antre' || j.status === 'Proses'; })) pantauUb();
  }).catch(gagal);
}
function ubahUb(k, v) { S.ub[k] = v; kiraUb(); }
function ubahUbJenis() { S.ub.jenis = [].map.call(document.querySelectorAll('.ubj:checked'), function (c) { return c.value; }); kiraUb(); }
function kiraUb() {
  var f = S.ub;
  if (!ada('ub-kira')) return;
  if (!f.jenis || !f.jenis.length) { $('ub-kira').textContent = 'Pilih minimal satu jenis berkas.'; return; }
  $('ub-kira').textContent = 'Menghitung perkiraan…';
  var tanda = S.ubT = Date.now();
  run('perkiraanBerkas', f).then(function (k) {
    if (S.ubT !== tanda || !ada('ub-kira')) return;
    $('ub-kira').innerHTML = 'Perkiraan: <b>' + k.jumlah + ' file</b> dari ' + k.penelitian + ' penelitian · ±' + ukuranTeks(k.ukuran) + ' · ' + k.bagian + ' bagian ZIP';
  }).catch(function (e) { if (ada('ub-kira')) $('ub-kira').textContent = e.message || String(e); });
}
function pesanUb() {
  $('ub-btn').disabled = true;
  run('mintaUnduhBerkas', S.ub).then(function (r) {
    toast(r.ulang ? 'Pesanan yang sama sudah ada; memakai pesanan itu.' : 'ZIP sedang disiapkan. Bagian yang sudah siap bisa langsung diunduh.');
    $('ub-btn').disabled = false; pantauUb(true);
  }).catch(function (e) { $('ub-btn').disabled = false; gagal(e); });
}
function daftarUb(list) {
  if (!list.length) return '<p class="muted">Belum ada pesanan.</p>';
  return list.map(function (j) {
    var pr = j.total ? Math.round(j.diproses / j.total * 100) : 0, jalan = j.status === 'Antre' || j.status === 'Proses';
    return '<div class="ub-job"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span><b>' + h(j.kategori + ' ' + j.tahun) + '</b> · ' + h(j.jenis.join(', ')) + '<br><span class="muted" style="font-size:12px">' + h(j.susunan) + ' · ' + h(j.statusFile) + ' · dipesan ' + h(String(j.waktu).substring(0, 16)) + ' oleh ' + h(j.oleh) + '</span></span>' +
      '<span>' + (jalan ? '<span class="st warn">' + (j.status === 'Antre' ? 'Antre' : 'Diproses ' + pr + '%') + '</span> <button class="btn kecil" onclick="batalUb(\'' + h(j.id) + '\',this)">Batal</button>' : j.status === 'Selesai' ? '<span class="st ok">Selesai</span>' : '<span class="st abu">' + h(j.status) + '</span>') + '</span></div>' +
      (jalan ? '<div class="ub-bar"><i style="width:' + pr + '%"></i></div>' : '') +
      (j.bagian.length && j.status !== 'Kedaluwarsa' && j.status !== 'Dibatalkan' ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' + j.bagian.map(function (b) { return '<a class="btn kecil primer" target="_blank" rel="noopener" href="' + h(b.url) + '">⬇ ' + h(b.nama) + ' <span style="opacity:.8">(' + b.jumlah + ' file, ' + ukuranTeks(b.ukuran) + ')</span></a>'; }).join('') + '</div>' : '') +
      (j.simpanSampai && j.status === 'Selesai' ? '<div class="muted" style="font-size:12px;margin-top:4px">Disimpan sampai ' + h(j.simpanSampai) + '</div>' : '') + (j.pesan ? '<div class="muted" style="font-size:12px;color:var(--err)">' + h(j.pesan) + '</div>' : '') + '</div>';
  }).join('');
}
function pantauUb(segera) {
  clearTimeout(S.ubPantau);
  S.ubPantau = setTimeout(function () {
    if (!ada('ub-daftar')) return;
    run('statusUnduhBerkas').then(function (l) {
      if (!ada('ub-daftar')) return;
      $('ub-daftar').innerHTML = daftarUb(l);
      if (l.some(function (j) { return j.status === 'Antre' || j.status === 'Proses'; })) pantauUb();
    }).catch(function () { });
  }, segera ? 1500 : 20000);
}
function batalUb(id, btn) {
  if (!confirm('Batalkan pesanan ZIP ini?')) return;
  btn.disabled = true;
  run('batalUnduhBerkas', id).then(function () { pantauUb(true); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
VIEWS.luaran = function () {
  S.f.lr = S.f.lr || { kategori: 'Output', tahun: '' };
  loading();
  Promise.all([run('daftarLuaran', {}), run('daftarLuaranDitolak')]).then(function (r) { S.lrAll = r[0]; S.lrTolak = r[1] || []; gambarLuaran(); }).catch(gagal);   // v1.25
};
function gambarLuaran() {
  // v1.25: Semua | Terverifikasi (hanya yang sudah diterima) | Masih Perbaikan-Ditolak; dikelompokkan per klaster
  var f = S.f.lr; f.cari = f.cari || ''; f.sar = f.sar || 'semua'; S.lrBuka = S.lrBuka || {};
  var ver = S.lrAll.filter(function (l) { return l.Kategori === f.kategori && l.Terverifikasi === 'YA'; });
  var tol = (S.lrTolak || []).filter(function (r) { return r.Kategori === f.kategori; });
  var th = {}; ver.concat(tol).forEach(function (l) { if (l.Tahun) th[l.Tahun] = 1; });
  var tahun = Object.keys(th).sort().reverse();
  if (!f.tahun || !th[f.tahun]) f.tahun = tahun[0] || '';
  var kelompok = function (src, kunci) {
    var g = {}, urut = [];
    src.forEach(function (l) {
      if (String(l.Tahun) !== String(f.tahun)) return;
      var k = l.Penelitian_ID || l.reg || ('L-' + l.ID);
      if (!g[k]) { g[k] = { k: kunci + k, reg: l.reg, ketua: l.peneliti, judul: l.judulPen || l.Judul, klaster: l.klaster || 'Tanpa Klaster', it: [] }; urut.push(k); }
      g[k].it.push(l);
    });
    return urut.map(function (k) { return g[k]; });
  };
  S.lrVer = kelompok(ver, 'v:'); S.lrTol = kelompok(tol, 't:');
  var nPen = function (kat, tolak) { var o = {}; (tolak ? (S.lrTolak || []) : S.lrAll.filter(function (l) { return l.Terverifikasi === 'YA'; })).forEach(function (l) { if (l.Kategori === kat) o[l.Penelitian_ID || l.reg || l.ID] = 1; }); return Object.keys(o).length; };
  setMain('<div class="tabs">' + ['Output', 'Outcome'].map(function (k) { return '<button class="tab' + (f.kategori === k ? ' aktif' : '') + '" onclick="S.f.lr={kategori:\'' + k + '\',tahun:\'\',sar:S.f.lr.sar};S.lrBuka={};gambarLuaran()">' + k + ' (' + nPen(k) + ' penelitian)</button>'; }).join('') +
    '</div><div class="bar" style="justify-content:space-between"><div class="pills" style="margin:0">' +
    tahun.map(function (t) { return '<button class="pill' + (f.tahun === String(t) ? ' aktif' : '') + '" onclick="S.f.lr.tahun=\'' + t + '\';S.lrBuka={};gambarLuaran()">' + t + '</button>'; }).join('') +
    '</div><div style="display:flex;gap:8px">' + tombolUnduh('luaran', 'S.f.lr') + '<button class="btn primer" onclick="formUnduhBerkas()">⬇ Unduh Berkas</button></div></div>' +
    '<div class="card"><div class="lr-seg">' + [['semua', 'Semua', S.lrVer.length], ['verif', 'Terverifikasi', S.lrVer.length], ['tolak', 'Masih Perbaikan-Ditolak', S.lrTol.length]].map(function (x) {
      return '<button class="' + (f.sar === x[0] ? 'on' : '') + (x[0] === 'tolak' ? ' merah' : '') + '" onclick="S.f.lr.sar=\'' + x[0] + '\';S.lrBuka={};gambarLuaran()">' + x[1] + '<span class="n">' + x[2] + '</span></button>';
    }).join('') + '</div>' +
    '<p class="muted" style="margin:0 0 8px;font-size:12.5px">' + (f.sar === 'tolak' ? 'Hanya butir yang <b>ditolak</b> dan belum selesai diperbaiki. Setelah perbaikannya diterima, butir itu hilang dari tab ini dan pindah ke Semua/Terverifikasi.' : 'Hanya butir yang sudah <b>diverifikasi diterima</b>. Yang bisa tampil di Portal Publik hanya <b>Abstrak, HKI, dan Artikel Jurnal terbit</b> (Ringkasan/Intisari PB/AP tampil otomatis); butir lain 🔒 Internal.') + ' Dikelompokkan per klaster; klik baris atau <b>Detail</b>.</p>' +
    '<input class="kc-cari" style="width:100%;margin-bottom:6px" placeholder="🔍 Cari No. Registrasi, nama ketua, atau judul…" value="' + h(f.cari) + '" oninput="S.f.lr.cari=this.value;gambarLrDaftar()">' +
    '<div id="lr-daftar"></div></div>');
  gambarLrDaftar();
  bannerPublikLama();   // v1.37
}
/* v1.37: data lama yang memenuhi syarat tampil otomatis tetapi masih Internal */
function bannerPublikLama() {
  run('ringkasPublikLama').then(function (n) {
    if (!n.total || !ada('lr-daftar') || ada('pl-banner')) return;
    var b = document.createElement('div'); b.id = 'pl-banner'; b.className = 'note ok';
    b.style.cssText = 'margin-bottom:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center';
    b.innerHTML = '<span>Data lama yang memenuhi syarat tampil di Portal Publik tetapi masih Internal: <b>' + [[n.hki, 'HKI bersertifikat'], [n.artikel, 'Artikel terbit'], [n.es, 'Executive Summary'], [n.video, 'Video']].filter(function (x) { return x[0]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join(' · ') + '</b>. Yang pernah disembunyikan manual tidak ikut.</span>' +
      '<button class="btn primer" onclick="terapkanPl(this,' + n.total + ')">Tampilkan semua yang memenuhi syarat (' + n.total + ')</button>';
    var c = $('lr-daftar').closest('.card'); c.parentNode.insertBefore(b, c);
  }).catch(function () { });
}
function terapkanPl(btn, n) {
  if (!confirm('Tampilkan ' + n + ' luaran ini di Portal Publik? Masing-masing tetap bisa disembunyikan lagi.')) return;
  btn.disabled = true; btn.textContent = 'Memproses…';
  run('terapkanPublikLama').then(function (r) { toast(r.diterapkan + ' luaran kini tampil di Portal Publik.'); VIEWS.luaran(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function gambarLrDaftar() {
  var f = S.f.lr, q = String(f.cari || '').toLowerCase().trim(), kat = f.kategori.toLowerCase(), tolak = f.sar === 'tolak';
  var L = (tolak ? S.lrTol : S.lrVer).filter(function (g) { return !q || [g.reg, g.ketua, g.judul].join(' ').toLowerCase().indexOf(q) >= 0; });
  var kl = {}, urut = [];
  L.forEach(function (g) { if (!kl[g.klaster]) { kl[g.klaster] = []; urut.push(g.klaster); } kl[g.klaster].push(g); });
  urut.sort();
  $('lr-daftar').innerHTML = urut.length ? urut.map(function (k) {
    var G = kl[k].sort(function (a, b) { return String(a.reg).localeCompare(String(b.reg)); });
    return '<div class="lr-kl">' + h(k) + ' <small>' + G.length + ' penelitian</small></div>' + G.map(function (g, i) {
      var n = g.it.length, p = g.it.filter(function (l) { return l.Publik === 'YA' && l.bolehPublik !== false; }).length, b = !!S.lrBuka[g.k];   // v1.27
      var ring = tolak ? '<span class="m">' + n + ' ditolak, belum selesai diperbaiki</span>' : '<span class="h">' + n + ' ' + kat + ' terverifikasi</span><span class="b">' + p + ' tampil di portal</span>';
      return '<div class="lr-pn' + (b ? ' buka' : '') + '"><div class="lr-k" onclick="bukaLr(\'' + h(g.k) + '\')"><div class="lr-no">' + (i + 1) + '.</div><div><span class="lr-reg">' + h(g.reg || '-') + '</span> · <b>' + h(g.ketua || '-') + '</b><div class="lr-ring">' + ring + '</div></div>' +
        '<div><button class="btn kecil' + (b ? ' primer' : '') + '">' + (b ? 'Tutup' : 'Detail') + ' <span class="lr-ch">▸</span></button></div></div>' +
        (b ? '<div class="lr-det"><p style="margin:0 0 10px;font-size:13px;line-height:1.5"><b>' + h(g.judul) + '</b><br><span class="muted">' + h(g.klaster) + ' · Tahun ' + h(f.tahun) + '</span></p>' +
          (!tolak && kat === 'output' ? barisAbsLr(g) : '') + g.it.map(function (l) {
            if (tolak) return '<div class="lr-it"><div><b>' + h(l.Butir) + '</b><div style="font-size:12.5px;color:#B3261E;margin-top:3px">Alasan: ' + h(l.Alasan) + '</div><div class="muted" style="font-size:12px">Ditolak ' + h(String(l.Dibuat || '').substring(0, 16)) + '</div></div>' +
              '<div class="lr-ak"><span class="st ' + (l.Status === 'Diperbaiki' ? 'info' : 'err') + '">' + (l.Status === 'Diperbaiki' ? 'Perbaikan dikirim · menunggu verifikasi' : 'Menunggu perbaikan peneliti') + '</span></div></div>';
            return itemLr(l, g, kat);   // v1.27
          }).join('') + '</div>' : '') + '</div>';
    }).join('');
  }).join('') : '<div class="kosong">' + (tolak ? '✔ Tidak ada ' + f.kategori + ' yang ditolak pada tahun ini.' : 'Belum ada ' + f.kategori + ' terverifikasi pada tahun ini.') + '</div>';
}
function bukaLr(k) { S.lrBuka[k] = !S.lrBuka[k]; gambarLrDaftar(); }
function setLrId(idx, patch) {
  var l = S.lrAll[idx];
  run('setLuaran', l.ID, patch).then(function () { Object.assign(l, patch); toast('Tersimpan.'); gambarLuaran(); }).catch(gagal);
}
function setLr(i, patch) {
  run('setLuaran', S.lrList[i].ID, patch).then(function () { Object.assign(S.lrList[i], patch); toast('Tersimpan.'); gambarLuaran(); }).catch(gagal);
}

/* =================== ADMIN: IMPOR =================== */
VIEWS.impor = function () {
  setMain('<div class="stack"><div class="card"><h2 class="sec">Impor data lama</h2><p class="muted" style="margin-top:0;line-height:1.6">Letakkan file Excel tahunan di folder <b>01 IMPOR DATA LAMA</b> (di dalam folder DATABASE PUSLITPEN UINAR APP). Sistem membaca sheet DATA UNTUK KONTRAK (atau DATA BASE PENELITIAN / DATA PENERIMA), melewati baris merah dan No. Registrasi ganda, lalu mencatat yang perlu dicek. Data yang sudah ada tidak diimpor dua kali. File yang namanya memuat kata <b>Konfirmasi</b> (hasil Google Form konfirmasi tahun lama) dipakai untuk menambahkan anggota tim dan melengkapi email kampus.</p><div id="ifile"><div class="loading">Memuat daftar file…</div></div></div>' +
    '<div class="card"><h2 class="sec">Penyalinan berkas luaran dari Litapdimas</h2><div id="isalin"><div class="loading">Memuat…</div></div></div>' +
    '<div class="card"><h2 class="sec">Catatan impor yang perlu dicek</h2><div id="icek" class="tbl-wrap"></div></div></div>');
  muatSalin();
  run('daftarFileImpor').then(function (files) {
    S.ifiles = files;
    $('ifile').innerHTML = files.length ? '<table class="t"><thead><tr><th>File</th><th>Tahun (bila kolom Tahun kosong)</th><th>Status</th><th></th></tr></thead><tbody>' + files.map(function (f, i) {
      return '<tr><td><b>' + h(f.nama) + '</b></td><td><input class="i" id="it' + i + '" value="' + h(f.tahunTebakan) + '" style="width:100px"></td><td>' + (f.litapdimas ? '<span class="st info">Data Litapdimas</span>' : f.konfirmasi ? '<span class="st info">File konfirmasi</span>' : (f.sudah ? '<span class="st ok">Sudah: ' + h(f.sudah) + '</span>' : '<span class="st abu">Belum</span>')) + '</td><td>' + (f.litapdimas ?
        '<button class="btn aksen kecil" id="ib' + i + '" onclick="imporLit(' + i + ')">Impor data Litapdimas</button>' + (f.sudahKonf ? '<div class="muted" style="font-size:12px;margin-top:4px">Terakhir: ' + h(f.sudahKonf) + '</div>' : '') :
        f.konfirmasi ?
        '<button class="btn aksen kecil" id="ib' + i + '" onclick="imporKonf(' + i + ')">Impor anggota & email</button>' + (f.sudahKonf ? '<div class="muted" style="font-size:12px;margin-top:4px">Terakhir: ' + h(f.sudahKonf) + '</div>' : '') :
        '<button class="btn primer kecil" id="ib' + i + '" onclick="imporSatu(' + i + ')">Impor</button>') + '</td></tr>';
    }).join('') + '</tbody></table>' : '<div class="kosong">Belum ada file Excel di folder 01 IMPOR DATA LAMA.</div>';
  }).catch(gagal);
  muatCek();
};
/* v1.26: setelah impor, beri tahu bila ada data peneliti yang kemungkinan orang yang sama */
function cekGandaSetelahImpor() {
  run('daftarNamaGanda').then(function (g) {
    var n = (g || []).filter(function (x) { return x[0] && /email|NIP|NIDN/.test(x[0].alasan || ''); }).length;
    if (!n) return;
    var pesan = 'Saat ini ada ' + n + ' kelompok data peneliti yang kemungkinan orang yang sama (email/NIP sama atau NIDN beda 1 angka). Periksa di Data Peneliti → Periksa nama ganda.';
    var mb = ada('modal-body');
    if (mb && !$('modal').classList.contains('hidden')) mb.insertAdjacentHTML('beforeend', '<div class="note" style="margin-top:4px">⚠ ' + h(pesan) + ' <button class="btn kecil" onclick="tutupModal();buka(\'peneliti\');setTimeout(periksaGanda,600)">Periksa sekarang</button></div>');
    else toast(pesan);
  }).catch(function () { });
}
function imporLit(i) {
  var b = $('ib' + i); b.disabled = true; b.textContent = 'Mengimpor…';
  run('imporLitapdimas', S.ifiles[i].id).then(function (r) {
    var kv = function (l, v) { return '<div><span>' + l + '</span>' + v + '</div>'; };
    var isi = r.jenis === 'perbaikan' ? kv('NIDN diisi', r.nidn) + kv('Data ganda digabung', r.gabung) + kv('NIP diisi', r.nip) + kv('NIPN diisi', r.nipn) + kv('Dilewati (Terapkan = TIDAK)', r.dilewati) + kv('Tidak ditemukan', r.tidakAda) :
      r.jenis === 'tim' ? kv('Penelitian', r.penelitian) + kv('Anggota cocok', r.cocok) + kv('Anggota baru ditambahkan', r.baru) + kv('Hanya di SIPENA (diberi tanda)', r.hanyaSipena) + kv('Anggota kosong dihapus', r.kosongDihapus) + kv('Dosen anggota ber-NIDN', r.dosenNidn) :
      kv('Berkas dicatat', r.dicatat) + kv('Sudah pernah dicatat', r.sudahAda) + kv('No. Registrasi tidak dikenal', r.tidakAda);
    bukaModal('Hasil impor ' + h(r.file), '<div class="kv">' + isi + '</div>' +
      (r.lanjut ? '<div class="note">Waktu proses habis sebelum semua baris selesai. Klik Impor sekali lagi untuk melanjutkan; baris yang sudah diproses tidak diulang.</div>' : '') +
      (r.jenis === 'luaran' ? '<p class="muted" style="margin:0;font-size:13px">Berkas disalin ke Google Drive secara otomatis setiap 10 menit (sekitar 2 GB, bisa memakan waktu beberapa jam). Laporan keuangan selalu internal.</p>' : '') +
      '<div><button class="btn primer" onclick="tutupModal()">Selesai</button></div>');
    VIEWS.impor(); cekGandaSetelahImpor();
  }).catch(function (e) { gagal(e); b.disabled = false; b.textContent = 'Impor data Litapdimas'; });
}
function muatSalin() {
  run('statusSalinLuaran').then(function (s) {
    if (!ada('isalin')) return;
    if (!s.total) { $('isalin').innerHTML = '<p class="muted" style="margin:0">Belum ada berkas Litapdimas. Impor file LITAPDIMAS_LUARAN terlebih dahulu.</p>'; return; }
    var pr = Math.round(s.tersalin / s.total * 100);
    $('isalin').innerHTML = '<div class="kv"><div><span>Total berkas</span>' + s.total + '</div><div><span>Tersalin</span>' + s.tersalin + ' (' + pr + '%)</div><div><span>Menunggu</span>' + s.menunggu + '</div><div><span>Gagal 3x</span>' + s.gagal + '</div></div>' +
      '<div style="height:10px;background:#EEF1EC;border-radius:6px;margin:12px 0"><div style="height:10px;width:' + pr + '%;background:var(--hijau);border-radius:6px"></div></div>' +
      '<p class="muted" style="margin:0 0 10px;font-size:13px">' + (s.sedangBerjalan ? '<b>Penyalinan sedang berjalan.</b> ' : '') + (s.menunggu ? (s.terjadwal ? 'Penyalinan otomatis berjalan setiap 10 menit, halaman ini boleh ditutup.' : 'Penyalinan otomatis belum terjadwal.') : 'Semua berkas sudah diproses.') + '</p>' +
      (s.galat ? '<div class="note err" style="margin-bottom:10px">' + (s.dicobaUlang ? s.dicobaUlang + ' berkas gagal dan akan dicoba ulang. ' : '') + 'Pesan terakhir: ' + h(s.galat) + '</div>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (s.menunggu ? '<button class="btn primer kecil" id="bsalin" onclick="salinSekarang()">Salin sekarang</button>' : '') +
      (s.gagal ? '<button class="btn kecil" onclick="run(\'ulangiLuaranGagal\').then(function(n){toast(n+\' berkas dijadwalkan ulang.\');muatSalin();}).catch(gagal)">Ulangi yang gagal</button>' : '') +
      '<button class="btn kecil" onclick="muatSalin()">Muat ulang status</button></div>';
  }).catch(function () { });
}
function salinSekarang() {
  var b = $('bsalin'); if (b) { b.disabled = true; b.textContent = 'Menyalin… (±4 menit)'; }
  run('salinLuaranSekarang').then(function (s) { toast(s.sedangBerjalan ? 'Penyalinan otomatis sedang berjalan; status diperbarui setelah selesai.' : s.baruDisalin + ' berkas tersalin.'); muatSalin(); }).catch(function (e) { gagal(e); muatSalin(); });
}
function imporKonf(i) {
  var b = $('ib' + i); b.disabled = true; b.textContent = 'Mengimpor…';
  run('imporKonfirmasi', S.ifiles[i].id).then(function (r) {
    bukaModal('Hasil impor konfirmasi', '<div class="kv">' +
      '<div><span>Penelitian cocok</span>' + r.cocok + '</div><div><span>Anggota ditambahkan</span>' + r.anggota + '</div>' +
      '<div><span>Email kampus dilengkapi</span>' + r.email + '</div><div><span>Data peneliti dilengkapi</span>' + r.pesertaDiperbarui + '</div>' +
      '<div><span>Dosen anggota baru di Data Peneliti</span>' + r.dosenBaru + '</div><div><span>No. Registrasi tidak dikenal</span>' + r.tidakAda + '</div></div>' +
      '<p class="muted" style="margin:0;font-size:13px">Data yang sudah ada tidak ditimpa. Anggota hanya ditambahkan ke penelitian yang belum punya data anggota, jadi file ini aman diimpor ulang. Kecocokan nama yang meragukan bisa dikonfirmasi di menu Riwayat Peneliti.</p>' +
      '<div><button class="btn primer" onclick="tutupModal()">Selesai</button></div>');
    VIEWS.impor(); cekGandaSetelahImpor();
  }).catch(function (e) { gagal(e); b.disabled = false; b.textContent = 'Impor anggota & email'; });
}
function imporSatu(i) {
  var b = $('ib' + i); b.disabled = true; b.textContent = 'Mengimpor…';
  run('imporFile', S.ifiles[i].id, $('it' + i).value).then(function (r) {
    toast('Tahun ' + r.tahun + ': ' + r.diimpor + ' data diimpor, ' + r.catatan + ' catatan.');
    S.init.tahunList = Array.from(new Set(S.init.tahunList.concat([r.tahun]))).sort().reverse();
    VIEWS.impor(); cekGandaSetelahImpor();
  }).catch(function (e) { gagal(e); b.disabled = false; b.textContent = 'Impor'; });
}
function formNidn(row) {
  var c = (S.cek || []).filter(function (x) { return x._row === row; })[0] || {};
  bukaModal('Perbaiki NIDN', '<p class="muted" style="margin:0">No. Registrasi <b>' + h(c.No_Registrasi) + '</b> · ' + h(c.Masalah) + '</p>' +
    '<label class="f">NIDN yang benar (10 digit, atau 16 digit bila NUPTK)<input class="i" id="nidn-baru" inputmode="numeric" maxlength="16"></label>' +
    '<p class="muted" style="margin:0;font-size:13px">NIDN akan diganti di Data Penelitian (semua tahun), Data Peneliti, dan Pengguna. Jika NIDN ini sudah terdaftar, datanya otomatis digabung.</p>' +
    '<div style="display:flex;gap:10px"><button class="btn primer" id="nidn-btn" onclick="kirimNidn(' + row + ')">Simpan Perbaikan</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
  $('nidn-baru').focus();
}
function kirimNidn(row) {
  $('nidn-btn').disabled = true;
  run('perbaikiNidnImpor', row, $('nidn-baru').value).then(function (r) {
    tutupModal(); toast('NIDN diperbaiki: ' + r.penelitian + ' penelitian; ' + r.peneliti + '.'); muatCek();
  }).catch(function (e) { $('nidn-btn').disabled = false; gagal(e); });
}
function muatCek() {
  run('daftarCekImpor').then(function (rows) {
    S.cek = rows;
    $('icek').innerHTML = rows.length ? '<table class="t" style="min-width:820px"><thead><tr><th>File</th><th>Tahun</th><th>Baris</th><th>No. Registrasi</th><th>Masalah</th><th>Status</th></tr></thead><tbody>' + rows.map(function (c, i) {
      return '<tr><td>' + h(c.File) + '</td><td>' + h(c.Tahun) + '</td><td>' + h(c.Baris) + '</td><td>' + h(c.No_Registrasi) + '</td><td>' + h(c.Masalah) + '</td><td>' + (c.Status === 'Perlu dicek' ? '<button class="btn kecil" onclick="run(\'tandaiCekImpor\',' + c._row + ',\'Sudah dicek\').then(muatCek)">Tandai sudah dicek</button>' : '<span class="st abu">' + h(c.Status) + '</span>') +
        (/^NIDN/.test(String(c.Masalah)) ? '<button class="btn kecil primer" style="margin-top:6px" onclick="formNidn(' + c._row + ')">Perbaiki NIDN</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>' : '<div class="kosong">Belum ada catatan.</div>';
  }).catch(gagal);
}

/* =================== ADMIN: RIWAYAT PENELITI =================== */
VIEWS.riwayat = function () {
  var f = S.f.rw = S.f.rw || {};
  setMain('<div class="card"><div class="bar"><label class="f grow">Cari nama, NIDN, NIP, email<input class="i" id="rq" value="' + h(f.q || '') + '" onkeydown="if(event.key===\'Enter\')cariRw()"></label>' +
    '<label class="f">Fakultas<select class="i" id="rf">' + opsi(S.init.ref['Fakultas'], f.fakultas, 'Semua fakultas') + '</select></label>' +
    '<label class="f">Tampilkan<select class="i" id="rh">' + '<option value="">Semua peneliti</option><option value="konfirmasi"' + (f.hanya === 'konfirmasi' ? ' selected' : '') + '>Perlu konfirmasi anggota</option></select></label>' +
    '<button class="btn primer" onclick="cariRw()">Cari</button>' + tombolUnduh('riwayat_rekap', 'S.f.rw') + '</div>' +
    '<p class="muted" style="margin:0 0 10px;font-size:13px">Peran anggota dikenali dari NIP/NIDN, email kampus, atau tautan Admin. Kecocokan nama saja ditandai <b>perlu konfirmasi</b>.</p>' +
    '<div id="rinfo" class="muted" style="margin-bottom:8px"></div><div id="rtabel" class="tbl-wrap"></div></div>');
  muatRw();
};
function cariRw() { S.f.rw = { q: $('rq').value, fakultas: $('rf').value, hanya: $('rh').value }; muatRw(); }
function muatRw() {
  $('rtabel').innerHTML = '<div class="loading">Memuat…</div>';
  runSegar('daftarRiwayatPeneliti', [S.f.rw], function (rows) {
    if (!ada('rtabel')) return;
    $('rinfo').textContent = rows.length + ' peneliti';
    if (!rows.length) { $('rtabel').innerHTML = '<div class="kosong">Tidak ada peneliti untuk pencarian ini.</div>'; return; }
    tabelBertahap('rtabel', '<table class="t rw-tabel" style="min-width:1000px"><colgroup><col style="width:20%"><col style="width:10%"><col style="width:13%"><col style="width:13%"><col style="width:7%"><col style="width:7%"><col style="width:22%"><col style="width:8%"></colgroup>' +
      '<thead><tr><th>Nama</th><th>NIDN</th><th>Fakultas</th><th>Program studi</th><th class="tengah">Sebagai<br>Ketua</th><th class="tengah">Sebagai<br>Anggota</th><th>Tahun</th><th>Perlu konfirmasi</th></tr></thead><tbody>',
      rows, function (r) {
        return '<tr class="klik" onclick="riwayatDetail(\'' + h(r.kunci) + '\')"><td><b>' + h(r.Nama) + '</b></td><td>' + (r.NIDN ? h(r.NIDN) : '<span class="st warn">belum ada</span>') + '</td><td>' + h(r.Fakultas) + '</td><td>' + h(r.Program_Studi) +
          '</td><td class="tengah">' + r.ketua + '</td><td class="tengah">' + r.anggota + '</td><td class="rw-tahun">' + ((r.tahunList || []).length ? r.tahunList.map(function (t) {
            return '<a href="#" class="th-link" onclick="event.stopPropagation();event.preventDefault();bukaRwTahun(\'' + h(r.kunci) + '\',\'' + t + '\')">' + t + '</a>';
          }).join(', ') : '-') + '</td><td>' + (r.kemungkinan ? '<span class="st warn">' + r.kemungkinan + '</span>' : '-') + '</td></tr>';
      });
  }).catch(gagal);
}
function riwayatDetail(kunci) {
  run('riwayatSatuPeneliti', kunci).then(function (d) {
    var m = d.m;
    var baris = function (r) {
      return '<tr class="klik" onclick="detailPen(\'' + r.ID + '\')"><td>' + h(r.Tahun) + '</td><td>' + (r.Peran === 'Ketua' ? '<span class="st ok">Ketua</span>' : '<span class="st info">Anggota</span>') +
        '</td><td style="max-width:340px"><b class="jd" title="' + h(r.Judul) + '">' + h(r.Judul) + '</b><span class="muted" style="font-size:12px">' + h(r.No_Registrasi) + '</span></td><td>' + h(r.Klaster) +
        '</td><td>' + h(r.Ketua) + '</td><td style="white-space:nowrap">' + h(r.Dana) + '</td><td>' + st(r.Tahap) + '</td></tr>';
    };
    var kem = d.kemungkinan.length ? '<div class="note"><b>' + d.kemungkinan.length + ' kemungkinan sebagai anggota (cocok nama saja).</b> Periksa, lalu pilih Tautkan bila benar orang yang sama.</div>' +
      '<div class="tbl-wrap"><table class="t" style="min-width:820px"><thead><tr><th>Tahun</th><th>Judul</th><th>Tercatat sebagai</th><th>Ketua</th><th></th></tr></thead><tbody>' +
      d.kemungkinan.map(function (r) {
        return '<tr><td>' + h(r.Tahun) + '</td><td style="max-width:320px"><b class="jd" title="' + h(r.Judul) + '">' + h(r.Judul) + '</b></td><td>' + h(r.tercatat) + '</td><td>' + h(r.Ketua) +
          '</td><td style="white-space:nowrap"><button class="btn primer kecil" onclick="putuskanRw(\'tautkanAnggota\',\'' + h(m.kunci) + '\',\'' + r.jenis + '\',\'' + h(r.kunci) + '\')">Tautkan</button> ' +
          '<button class="btn kecil" onclick="putuskanRw(\'tolakKemungkinan\',\'' + h(m.kunci) + '\',\'' + r.jenis + '\',\'' + h(r.kunci) + '\')">Bukan</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '';
    var nK = d.rows.filter(function (r) { return r.Peran === 'Ketua'; }).length;
    bukaModal('Riwayat Penelitian', '<div><b style="font-size:16px">' + h(m.Nama) + '</b><div class="muted">' + (m.NIDN ? 'NIDN ' + h(m.NIDN) : 'NIDN belum ada') + (m.NIP ? ' · NIP ' + h(m.NIP) : '') + ' · ' + h(m.Fakultas || '-') + ' / ' + h(m.Program_Studi || '-') + '</div></div>' +
      '<div class="kv"><div><span>Sebagai ketua</span>' + nK + '</div><div><span>Sebagai anggota</span>' + (d.rows.length - nK) + '</div><div><span>Total</span>' + d.rows.length + '</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + tombolUnduh('riwayat', "{kunci:'" + h(m.kunci) + "'}") + '</div>' +
      (d.rows.length ? '<div class="tbl-wrap"><table class="t" style="min-width:900px"><thead><tr><th>Tahun</th><th>Peran</th><th>Judul</th><th>Klaster</th><th>Ketua</th><th>Dana (Rp)</th><th>Tahap</th></tr></thead><tbody>' + d.rows.map(baris).join('') + '</tbody></table></div>' :
        '<div class="kosong">Belum ada penelitian tercatat.</div>') + kem +
      '<p class="muted" style="margin:0;font-size:13px">Data anggota tersedia untuk tahun yang punya data konfirmasi. Tahun tanpa data anggota hanya mencatat peran sebagai ketua.</p>');
  }).catch(gagal);
}
/* v1.11: halaman detail Riwayat Peneliti per tahun */
function bukaRwTahun(kunci, tahun) {
  S.rwt = { kunci: kunci, tahun: String(tahun) };
  S.view = 'rwtahun'; gambarMenu();
  $('judul').textContent = 'Riwayat Peneliti'; $('top-kanan').innerHTML = '';
  $('view').parentNode.scrollTop = 0;
  VIEWS.rwtahun();
}
function teksButir(list) {
  return (list || []).map(function (b) { return '<span class="chip ' + (b.st === 'ok' ? 'ok' : b.st === 'wt' ? 'wt' : 'no') + '">' + (b.st === 'ok' ? '✓ ' : b.st === 'wt' ? '⏳ ' : '✗ ') + h(b.t) + '</span>'; }).join('');
}
VIEWS.rwtahun = function () {
  var a = S.rwt || {};
  if (!a.kunci) { buka('riwayat'); return; }
  loading();
  run('riwayatSatuPeneliti', a.kunci).then(function (d) {
    var m = d.m, th = [];
    d.rows.forEach(function (r) { if (th.indexOf(r.Tahun) < 0) th.push(r.Tahun); });
    th.sort();
    var rows = d.rows.filter(function (r) { return String(r.Tahun) === a.tahun; });
    setMain('<div class="stack"><div><a href="#" onclick="event.preventDefault();buka(\'riwayat\')">‹ Kembali ke Riwayat Peneliti</a></div>' +
      '<div class="card"><div style="font-size:20px;font-weight:700">' + h(m.Nama) + ' · Penelitian ' + h(a.tahun) + '</div>' +
      '<div class="muted">' + (m.NIDN ? 'NIDN ' + h(m.NIDN) : 'NIDN belum ada') + ' · ' + h(m.Fakultas || '-') + ' · ' + h(m.Program_Studi || '-') + '</div>' +
      '<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + th.map(function (t) {
        return '<button class="btn kecil' + (t === a.tahun ? ' primer' : '') + '" onclick="bukaRwTahun(\'' + h(m.kunci) + '\',\'' + t + '\')">' + t + '</button>';
      }).join('') + '<span class="muted" style="font-size:12.5px">pindah tahun</span></div></div>' +
      (rows.length ? rows.map(function (r) {
        return '<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><b style="font-size:16px">' + h(r.Judul) + '</b>' + (r.Peran === 'Ketua' ? '<span class="st ok">Ketua</span>' : '<span class="st info">Anggota</span>') + '</div>' +
          '<div class="kv" style="margin-top:10px"><div><span>No. Registrasi</span>' + h(r.No_Registrasi) + '</div><div><span>Ketua</span>' + h(r.Ketua) + '</div><div><span>Klaster</span>' + h(r.Klaster) + '</div>' +
          '<div><span>Dana</span>Rp ' + h(r.Dana) + '</div><div><span>Sumber dana</span>' + h(r.Sumber_Dana || '-') + '</div><div><span>Tahap</span>' + h(r.Tahap || '-') + '</div></div>' +
          (r.SL ? '<div style="margin-top:8px"><span class="muted" style="font-size:13px">Status Output' + (r.SL.outLengkap ? ' · lengkap ✓' : '') + '</span><br>' + teksButir(r.SL.output) + '</div>' +
            '<div style="margin-top:6px"><span class="muted" style="font-size:13px">Status Outcome' + (r.SL.ocLengkap ? ' · lengkap ✓' : '') + '</span><br>' + teksButir(r.SL.outcome) + '</div>' : '') +
          '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn kecil primer" onclick="detailPen(\'' + r.ID + '\')">Buka detail lengkap</button>' + tombolUnduh('riwayat', "{kunci:'" + h(m.kunci) + "',tahun:'" + h(a.tahun) + "'}") + '</div></div>';
      }).join('') : '<div class="kosong">Tidak ada penelitian pada tahun ini.</div>') + '</div>');
  }).catch(gagal);
};
function putuskanRw(fn, kunci, jenis, id) {
  run(fn, kunci, jenis, id).then(function () { toast(fn === 'tautkanAnggota' ? 'Ditautkan sebagai anggota.' : 'Ditandai bukan orang yang sama.'); riwayatDetail(kunci); if (S.view === 'riwayat') muatRw(); }).catch(gagal);
}

/* =================== ADMIN: PENGGUNA & LOG =================== */
VIEWS.pengguna = function () {
  S.f.pgn = S.f.pgn || 'pengguna';
  setMain('<div class="tabs"><button class="tab' + (S.f.pgn === 'pengguna' ? ' aktif' : '') + '" onclick="S.f.pgn=\'pengguna\';VIEWS.pengguna()">Pengguna</button><button class="tab' + (S.f.pgn === 'log' ? ' aktif' : '') + '" onclick="S.f.pgn=\'log\';VIEWS.pengguna()">Log aktivitas</button></div><div id="usr" class="card"><div class="loading">Memuat…</div></div>');
  if (S.f.pgn === 'log') {
    run('daftarLog', 300).then(function (rows) {
      $('usr').innerHTML = '<div class="tbl-wrap"><table class="t" style="min-width:800px"><thead><tr><th>Waktu</th><th>Email</th><th>Aksi</th><th>Tabel</th><th>Kunci</th><th>Ringkasan</th></tr></thead><tbody>' + rows.map(function (l) { return '<tr><td style="white-space:nowrap">' + h(l.Waktu) + '</td><td>' + h(l.Email) + '</td><td>' + h(l.Aksi) + '</td><td>' + h(l.Tabel) + '</td><td>' + h(l.Kunci) + '</td><td>' + h(l.Ringkasan) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }).catch(gagal);
    return;
  }
  run('daftarPengguna').then(function (rows) {
    $('usr').innerHTML = '<div class="bar"><label class="f grow">Email @ar-raniry.ac.id<input class="i" id="ue"></label><label class="f">Nama<input class="i" id="un"></label>' +
      '<label class="f">Peran<select class="i" id="ur">' + opsi(['Admin', 'Peneliti', 'Super Admin']) + '</select></label><label class="f">NIDN (peneliti)<input class="i" id="ui"></label><button class="btn primer" onclick="tambahUser()">Simpan Pengguna</button></div>' +
      '<div class="tbl-wrap"><table class="t"><thead><tr><th>Email</th><th>Nama</th><th>Peran</th><th>NIDN</th><th>Aktif</th><th>Login terakhir</th><th></th></tr></thead><tbody>' + rows.map(function (u, i) {
        return '<tr><td>' + h(u.Email) + '</td><td>' + h(u.Nama) + '</td><td>' + h(u.Peran) + '</td><td>' + h(u.NIDN) + '</td><td>' + h(u.Aktif) + '</td><td>' + h(u.Login_Terakhir) + '</td><td>' +
          (u.Email !== 'puslit@ar-raniry.ac.id' ? '<button class="btn kecil" onclick="aktifUser(' + i + ')">' + (u.Aktif === 'YA' ? 'Nonaktifkan' : 'Aktifkan') + '</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    S.users = rows;
  }).catch(gagal);
};
function tambahUser() { run('simpanPengguna', { Email: $('ue').value, Nama: $('un').value, Peran: $('ur').value, NIDN: $('ui').value, Aktif: 'YA' }).then(function (r) { toast('Tersimpan.' + (r && r.akses ? ' Akses folder Tim Verifikator diperbarui.' : '')); VIEWS.pengguna(); }).catch(gagal); }
function aktifUser(i) { var u = S.users[i]; run('simpanPengguna', Object.assign({}, u, { Aktif: u.Aktif === 'YA' ? 'TIDAK' : 'YA' })).then(VIEWS.pengguna).catch(gagal); }

/* =================== ADMIN: PENGATURAN =================== */
var FIELD_TAHUN = [['Tahun', 'Tahun anggaran'], ['Aktif', 'Tahun aktif (untuk pengajuan baru)', 'yn'], ['Nomor_DIPA', 'Nomor DIPA'], ['Tanggal_DIPA', 'Tanggal DIPA (lengkap, contoh 1 Desember 2025)'],
  ['No_SK_Rektor', 'No. SK Rektor Penelitian'], ['Tanggal_SK', 'Tanggal SK Penelitian', 'date'], ['No_SK_Rektor_Pengabdian', 'No. SK Rektor Pengabdian kepada Masyarakat'], ['Tanggal_SK_Pengabdian', 'Tanggal SK Pengabdian', 'date'], ['No_SK_Rektor_Publikasi', 'No. SK Rektor Publikasi Ilmiah'], ['Tanggal_SK_Publikasi', 'Tanggal SK Publikasi Ilmiah', 'date'], ['Format_No_Kontrak', 'Format No. Kontrak (contoh /PPK-UIN/PUSLIT/V/)'], ['Format_No_BAPP', 'Format No. BAPP (contoh /PPK-UIN/PUSLIT/BAPP/V/)'], ['Format_No_BAP', 'Format No. BAP (contoh /PPK-UIN/PUSLIT/BAP/V/)'], ['Format_No_BAST', 'Format No. BAST (contoh /PPK-UIN/PUSLIT/BAST/XI/)'], ['Persen_Tahap1', '% Tahap 1'], ['Persen_Tahap2', '% Tahap 2'],
  ['Jumlah_Tahap_BAP', 'Jumlah tahap BAP (1/2)'], ['Tgl_Kontrak', 'Tgl. Kontrak', 'date'], ['Tgl_BAPP', 'Tgl. BAPP', 'date'], ['Tgl_BAP', 'Tgl. BAP', 'date'], ['Tgl_Pernyataan', 'Tgl. Pernyataan', 'date'],
  ['Tgl_SPTJB', 'Tgl. SPTJB', 'date'], ['Tgl_SPTJM', 'Tgl. SPTJM', 'date'], ['Tgl_BAST', 'Tgl. BAST', 'date'], ['Tanggal_Pelaksanaan', 'Masa pelaksanaan (contoh 20 Mei s.d 30 November)'],
  ['Lama_Waktu_Pelaksanaan', 'Lama pelaksanaan (contoh 6 (Enam))'], ['Tgl_Seminar_Antara', 'Tanggal Seminar Antara', 'date'], ['Unggah_Lap_Antara', 'Batas Laporan Antara', 'date'], ['Unggah_Lap_Hasil', 'Batas Laporan Hasil', 'date'], ['Tgl_Seminar_Hasil', 'Tanggal Seminar Hasil (Form Output dibuka 3 hari setelahnya)', 'date'],
  ['Unggah_Revisi_Lap_Hasil', 'Batas Revisi Laporan Hasil', 'date'], ['Penyerahan_Lap_Hasil_Cetak', 'Batas Penyerahan Laporan Cetak', 'date'],
  ['Dasar_Juknis_Penelitian', 'Dasar Juknis Penelitian (dipakai di Kontrak Penelitian)', 'ta'], ['Dasar_Juknis_Pengabdian', 'Dasar Juknis Pengabdian & Publikasi Ilmiah (dipakai di Kontrak Pengabdian dan Publikasi Ilmiah)', 'ta']];
VIEWS.pengaturan = function () {
  S.f.set = S.f.set || 'tahun';
  var tabs = [['tahun', 'Tahun Anggaran'], ['klaster', 'Klaster & Dana'], ['ref', 'Daftar Referensi'], ['ttd', 'Master Penandatangan'], ['akses', 'Akses & Folder'], ['unduhan', 'Unduhan Portal'], ['app', 'Aplikasi & Google Form']];
  setMain('<div class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (S.f.set === t[0] ? ' aktif' : '') + '" onclick="S.f.set=\'' + t[0] + '\';VIEWS.pengaturan()">' + t[1] + '</button>'; }).join('') + '</div><div id="setv" class="card"><div class="loading">Memuat…</div></div>');
  run('dataPengaturan').then(function (d) {
    S.set = d;
    if (S.f.set === 'tahun') {
      $('setv').innerHTML = '<div class="bar"><label class="f">Pilih tahun<select class="i" id="sy" onchange="formTahun(this.value)">' + opsi(d.tahun.map(function (t) { return t.Tahun; }), '', 'Tahun baru…') + '</select></label></div><div id="fth"></div>';
      formTahun(d.tahun.length ? d.tahun[0].Tahun : '');
      if (d.tahun.length) $('sy').value = d.tahun[0].Tahun;
    } else if (S.f.set === 'klaster') {
      $('setv').innerHTML = '<div class="bar"><button class="btn primer" onclick="formKlaster({})">+ Tambah Klaster</button><button class="btn" onclick="formSalinKlaster()">⧉ Salin klaster tahun lalu</button></div><div class="tbl-wrap"><table class="t" style="min-width:900px"><thead><tr><th>Tahun</th><th>Klaster</th><th>Kelompok (rekap)</th><th>Jenis</th><th>Dana (Rp)</th><th>Masa Outcome</th><th>Aktif</th><th></th></tr></thead><tbody>' +
        d.klaster.sort(function (a, b) { return String(b.Tahun).localeCompare(String(a.Tahun)); }).map(function (k, i) { return '<tr><td>' + h(k.Tahun) + '</td><td>' + h(k.Nama_Klaster) + '</td><td>' + h(k.Kelompok) + '</td><td>' + h(k.Jenis) + '</td><td>' + rp(k.Dana) + '</td><td>' + (k.Masa_Outcome ? h(k.Masa_Outcome) + ' tahun' : '<span class="muted">–</span>') + '</td><td>' + h(k.Aktif) + '</td><td><button class="btn kecil" onclick="formKlaster(S.set.klaster[' + i + '])">Ubah</button></td></tr>'; }).join('') + '</tbody></table></div>';
    } else if (S.f.set === 'ref') {
      tabReferensi();
    } else if (S.f.set === 'akses') {
      tabAkses();
    } else if (S.f.set === 'unduhan') {
      tabUnduhan();
    } else if (S.f.set === 'ttd') {
      $('setv').innerHTML = '<p class="muted" style="margin-top:0">Hanya penandatangan aktif yang bisa dipilih saat membuat surat. PPK dipilih per tahun di Pengaturan Tahun.</p><div class="bar"><button class="btn primer" onclick="formTtd({})">+ Tambah Penandatangan</button></div><div class="tbl-wrap"><table class="t"><thead><tr><th>Nama</th><th>NIP</th><th>Pangkat/Gol.</th><th>Jabatan</th><th>Peran</th><th>Aktif</th><th></th></tr></thead><tbody>' +
        d.ttd.map(function (t, i) { return '<tr><td><b>' + h(t.Nama) + '</b></td><td>' + h(t.NIP) + '</td><td>' + h(t.Pangkat_Golongan) + '</td><td>' + h(t.Jabatan) + '</td><td>' + h(t.Peran) + '</td><td>' + (t.Aktif === 'YA' ? '<span class="st ok">Aktif</span>' : '<span class="st abu">Nonaktif</span>') + '</td><td><button class="btn kecil" onclick="formTtd(S.set.ttd[' + i + '])">Ubah</button></td></tr>'; }).join('') + '</tbody></table></div>';
    } else {
      $('setv').innerHTML = '<div class="card" style="margin-bottom:14px;background:#F6FAF6"><b>Template dokumen (v1.19)</b><div class="muted" style="margin:4px 0 10px;font-size:13px">Unggah 9 file Word template (6 Kontrak & BAST, Surat Pernyataan Penyelesaian Outcome, Lembar Penyerahan Output, Surat Keterangan Penyelesaian Output) ke folder <b>02 TEMPLATE DOKUMEN</b>, lalu klik <b>Pasang template baru</b>. Kontrak & BAST dipilih otomatis menurut kolom <b>Jenis</b> di Klaster & Dana. Bila ada file bernama sama, yang terbaru dipakai. Template lama tidak dihapus.</div><div id="tpl-info"><div class="loading">Memuat…</div></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn primer" id="tpl-btn" onclick="pasangTpl(this)">Pasang template baru</button></div></div>' +
        '<div class="card" style="margin-bottom:14px;background:#F6FAF6"><b>Form Output & Outcome: bagian Pendampingan Rumah Jurnal</b><div class="muted" id="frj-info" style="margin:4px 0 10px;font-size:13px">Memuat…</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" id="frj-btn" onclick="perbaruiFrj(this)">Tambahkan bagian Rumah Jurnal ke form</button></div><div id="frj-hasil" style="margin-top:10px"></div></div>' +
        '<div class="card" style="margin-bottom:14px;background:#F6FAF6"><b>Form Output, Outcome & Perbaikan: isian v1.19</b><div class="muted" id="f119-info" style="margin:4px 0 10px;font-size:13px">Memuat…</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" id="f119-btn" onclick="perbaruiF119(this)">Tambahkan isian v1.19 ke form</button></div><div id="f119-hasil" style="margin-top:10px"></div></div>' +
        '<div class="card" style="margin-bottom:14px;background:#FFF8E6;border-left:4px solid #D97706"><b>Form Output & Perbaikan: isian v1.32</b><div class="muted" id="f132-info" style="margin:4px 0 10px;font-size:13px">Memuat…</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" id="f132-btn" onclick="perbaruiF132(this)">Tambahkan isian v1.32 ke form</button><button class="btn" id="f132-tpl" onclick="pasangTplOc(this)">Pasang template Surat Keterangan Outcome</button></div><div id="f132-hasil" style="margin-top:10px"></div></div>' +
        '<div class="card" style="margin-bottom:14px;border-left:4px solid var(--err)"><b>Bersihkan Data Uji Coba</b><div class="muted" style="margin:4px 0 10px;font-size:13px">Untuk SATU Nomor Registrasi: menghapus kiriman Output/Outcome/Perbaikan uji coba, status terima/tolak per file, butir perbaikan, dan tanggapan Google Form ujinya, lalu mengembalikan tahap ke <b>Pelaksanaan</b>. Data penelitian, Kontrak, BAST, dan penelitian lain tidak berubah. File di Drive hanya dipindah ke Sampah bila dicentang.</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input class="i" id="bu-reg" inputmode="numeric" placeholder="Nomor Registrasi" style="max-width:240px"><button class="btn" onclick="pratinjauUji(this)">Periksa</button></div><div id="bu-hasil" style="margin-top:10px"></div></div>' +
        '<div class="card" style="margin-bottom:14px;background:#F6FAF6"><b>Google Form Konfirmasi Kelulusan</b><div class="muted" id="fkl-info" style="margin:4px 0 10px;font-size:13px">Memuat…</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" id="fkl-btn" onclick="buatFormKel(this)">Buat Form Konfirmasi Kelulusan</button></div><div id="fkl-hasil" style="margin-top:10px"></div></div>' +
        '<div class="card" style="margin-bottom:14px;background:#F6FAF6" id="flu"><b>Google Form Output, Outcome & Perbaikan</b><div class="muted" id="flu-info" style="margin:4px 0 10px;font-size:13px">Memuat…</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" onclick="buatFormLuaran(this)">Buat form Output & Outcome baru</button><button class="btn" onclick="buatFormPb(this)">Buat Form Perbaikan</button><button class="btn" onclick="cekUnggah(this)">Periksa kolom unggah</button></div><div id="flu-hasil" style="margin-top:10px"></div>' +
        '<div class="muted" style="font-size:12.5px;margin-top:8px">File unggahan otomatis diberi nama <b>Tahun_Nama Ketua_Jenis File</b> dan dipindah ke folder <b>07 LUARAN PENELITIAN / Tahun / Nama Ketua_No. Registrasi</b>. Untuk merapikan file lama, buka tab <b>Akses & Folder</b>.</div></div>' +
        '<div class="card" style="margin-bottom:14px"><b>Abstrak & Keyword data lama</b><div class="muted" style="font-size:13px;margin:4px 0 10px">Unduh templat berisi penelitian yang abstraknya masih kosong, isi kolom Abstrak dan Keyword, lalu unggah kembali. Hanya penelitian yang abstraknya kosong yang diisi; abstrak yang sudah ada tidak ditimpa. Abstrak satu per satu dapat diubah di Data Penelitian → Ubah.</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select class="i" id="tpa-th" style="max-width:150px">' + opsi(S.init.tahunList, '', 'Semua tahun') + '</select><button class="btn xls" onclick="unduhTemplatAbs(this)">Unduh templat</button>' +
        '<input type="file" id="tpa-f" accept=".xlsx,.xls,.csv" class="i" style="max-width:260px"><button class="btn primer" onclick="imporAbs(this)">Unggah isian</button></div><div id="tpa-hasil" style="margin-top:10px"></div></div>' +
        '<div class="card" style="margin-bottom:14px" id="pso"><b>Penyerahan Output</b><div class="muted">Memuat…</div></div>' +
        '<div class="card" style="margin-bottom:14px" id="cdg"><b>Cadangan database & kecepatan</b><div class="muted">Memuat…</div></div>' +
        '<div class="card" style="margin-bottom:14px" id="arsk"><b>Arsip berkas ditolak</b><div class="muted">Memuat…</div></div>' +
        '<div class="tbl-wrap"><table class="t"><thead><tr><th>Pengaturan</th><th>Nilai</th><th></th></tr></thead><tbody>' + d.app.map(function (a, i) {
        var link = /_URL$|_EDIT$/.test(a.Kunci) && a.Nilai ? ' <a target="_blank" href="' + h(a.Nilai) + '">buka</a>' : '';
        return '<tr><td><b>' + h(a.Kunci) + '</b><br><span class="muted">' + h(a.Keterangan) + '</span></td><td><input class="i" id="ap' + i + '" value="' + h(a.Nilai) + '" style="min-width:320px">' + link + '</td><td><button class="btn kecil" onclick="run(\'simpanPengaturanApp\',S.set.app[' + i + '].Kunci,$(\'ap' + i + '\').value).then(function(){toast(\'Tersimpan.\')}).catch(gagal)">Simpan</button></td></tr>';
      }).join('') + '<tr><td><b>KOP_ALAMAT</b><br><span class="muted">Alamat di kop surat (opsional)</span></td><td><input class="i" id="apk" style="min-width:320px"></td><td><button class="btn kecil" onclick="run(\'simpanPengaturanApp\',\'KOP_ALAMAT\',$(\'apk\').value).then(function(){toast(\'Tersimpan.\')}).catch(gagal)">Simpan</button></td></tr></tbody></table></div>' +
        '<div class="note" style="margin-top:14px"><b>Pertanyaan upload yang perlu ditambahkan manual di setiap Google Form</b> (buka link FORM_..._EDIT, tambah pertanyaan tipe "Upload file" dengan judul persis):<br>' +
        Object.keys(d.upload).filter(function (k) { return d.upload[k].length; }).map(function (k) { return '<b>' + h(d.formJenis[k]) + ':</b> ' + d.upload[k].map(h).join(' · '); }).join('<br>') + '</div>';
      infoFormLu(); infoFormKel(); infoPso(); infoCdg(); infoArsip(); muatInfoV118(); muatInfoV119(); muatInfoV132();
      var ka = d.app.filter(function (a) { return a.Kunci === 'KOP_ALAMAT'; })[0];
      if (ka) { $('apk').closest('tr').remove(); }
    }
  }).catch(gagal);
};
function infoPso() {
  run('infoPenyerahanOutput').then(function (i) {
    if (!ada('pso')) return;
    S.pso = i;
    var tbl = function (m, t) { return '<button class="btn' + (i.mode === m ? ' primer' : '') + '" onclick="modePso(\'' + m + '\',this)">' + t + '</button>'; };
    $('pso').innerHTML = '<b>Penyerahan Output ' + h(i.tahun) + '</b>' +
      '<div class="pso-baris"><div><b>Status saat ini: <span style="color:' + (i.dibuka ? 'var(--ok,#1E7B45)' : 'var(--err,#B3261E)') + '">' + (i.dibuka ? 'DIBUKA' : 'DITUTUP') + '</span></b><div class="muted" style="font-size:12.5px">' + h(i.alasan) + '<br>Bila ditutup, form Output tidak menerima isian dan tombol Serahkan Output di Dasbor peneliti disembunyikan.</div></div></div>' +
      '<div class="pso-baris"><div><b>Cara buka/tutup</b><div class="muted" style="font-size:12.5px"><b>Otomatis</b>: dibuka 3 hari setelah Tanggal Seminar Hasil ' + h(i.tahun) + ' (bila belum diisi: mulai Batas Revisi Laporan Hasil)' + (i.tglBuka ? ', yaitu <b>' + h(i.tglBuka) + '</b>' : ' (tanggal belum diisi di Pengaturan Tahun)') + '. <b>Buka sekarang</b> / <b>Tutup sekarang</b>: langsung, tanpa menunggu tanggal.</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + tbl('OTOMATIS', 'Otomatis (ikut tanggal)') + tbl('BUKA', 'Buka sekarang') + tbl('TUTUP', 'Tutup sekarang') + '</div></div>' +
      '<div class="pso-baris"><div><b>Batas / tanggal tutup</b><div class="muted" style="font-size:12.5px">Bila "Tutup otomatis" aktif, penyerahan ditutup tepat pada tanggal dan jam ini (WIB). Bila "Ditampilkan", batas ini tampil di Dasbor Peneliti (dengan jam mundur), Form Output, dan email pengingat.</div></div>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><input class="i" type="date" id="pso-batas" style="max-width:170px" value="' + h(i.batas) + '">' +
      '<input class="i" type="time" id="pso-jam" style="max-width:130px" value="' + h(i.jam || '23:59') + '" aria-label="Jam batas (WIB)"><span class="muted" style="font-size:12px">WIB</span>' +   // v1.34
      '<label class="saklar"><input type="checkbox" id="pso-oto"' + (i.tutupOto ? ' checked' : '') + '><i></i><span>' + (i.tutupOto ? 'Tutup otomatis' : 'Tidak tutup otomatis') + '</span></label>' +
      '<label class="saklar"><input type="checkbox" id="pso-tampil"' + (i.tampil ? ' checked' : '') + '><i></i><span>' + (i.tampil ? 'Ditampilkan' : 'Disembunyikan') + '</span></label></div></div>' +
      '<button class="btn primer" style="margin-top:10px" onclick="simpanPso(this)">Simpan tanggal & jam</button>' +
      '<div class="pso-baris" style="margin-top:12px"><div><b>Pengingat email otomatis</b><div class="muted" style="font-size:12.5px">Dikirim pukul 08.00 WIB, 7 hari dan 1 hari sebelum batas, kepada peneliti yang belum menyerahkan Output atau masih perlu perbaikan. Tombol "Kirim pengingat" manual di Rekap Penyerahan tetap ada.</div></div>' +
      '<label class="saklar"><input type="checkbox" id="pso-ingat"' + (i.pengingat ? ' checked' : '') + ' onchange="aturIngat(this)"><i></i><span>' + (i.pengingat ? 'Aktif' : 'Mati') + '</span></label></div>';
    $('pso-oto').onchange = function () { this.nextElementSibling.nextElementSibling.textContent = this.checked ? 'Tutup otomatis' : 'Tidak tutup otomatis'; };
    $('pso-tampil').onchange = function () { this.nextElementSibling.nextElementSibling.textContent = this.checked ? 'Ditampilkan' : 'Disembunyikan'; };
  }).catch(function () { });
}
function kirimPso(mode, btn, pesan) {
  if (($('pso-tampil').checked || $('pso-oto').checked) && !$('pso-batas').value) { toast('Isi tanggal tutup dulu, atau matikan "Tutup otomatis" dan "Ditampilkan".', true); return; }
  btn.disabled = true;
  run('aturPenyerahanOutput', { mode: mode, batas: $('pso-batas').value, jam: $('pso-jam').value || '23:59', tutupOto: $('pso-oto').checked, tampil: $('pso-tampil').checked })
    .then(function (i) { btn.disabled = false; toast(pesan + ' Status sekarang: ' + (i.dibuka ? 'DIBUKA' : 'DITUTUP') + '.'); infoPso(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function modePso(mode, btn) { kirimPso(mode, btn, mode === 'BUKA' ? 'Penyerahan Output dibuka.' : mode === 'TUTUP' ? 'Penyerahan Output ditutup.' : 'Kembali ke otomatis.'); }
function simpanPso(btn) { kirimPso((S.pso && S.pso.mode) || 'OTOMATIS', btn, 'Tanggal & jam disimpan.'); }
function aturIngat(el) {   // v1.35
  el.disabled = true;
  run('aturPengingatOtomatis', el.checked).then(function (r) { el.disabled = false; el.nextElementSibling.nextElementSibling.textContent = r.aktif ? 'Aktif' : 'Mati'; toast(r.aktif ? 'Pengingat otomatis H-7 & H-1 diaktifkan.' : 'Pengingat otomatis dimatikan.'); })
    .catch(function (e) { el.disabled = false; el.checked = !el.checked; gagal(e); });
}
function infoCdg() {
  run('infoCadangan').then(function (i) {
    if (!ada('cdg')) return;
    $('cdg').innerHTML = '<b>Cadangan database & kecepatan</b><div class="muted" style="font-size:13px;margin:4px 0 10px">Cadangan bulanan (tanggal 1, 12 salinan terakhir di folder 09 CADANGAN DATABASE): <b>' + (i.aktif ? 'aktif' : 'belum aktif') + '</b>' + (i.terakhir ? ' · terakhir ' + h(i.terakhir) : '') +
      '<br>Data dibaca dari cache agar cepat. Bila Admin mengubah data langsung di Google Sheets, klik <b>Segarkan data</b> agar langsung terlihat.</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="aktifCdg(this)">' + (i.aktif ? 'Buat cadangan sekarang' : 'Aktifkan cadangan bulanan') + '</button><button class="btn" onclick="segarkan(this)">Segarkan data</button></div>';
  }).catch(function () { });
}
/* v1.28: Arsip berkas ditolak (boleh dihapus) */
function ukuranMb(b) { b = Number(b || 0); return b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : b ? Math.max(1, Math.round(b / 1024)) + ' KB' : '–'; }
function infoArsip() {
  run('infoArsipBerkas').then(function (i) {
    if (!ada('arsk')) return;
    S.arsip = i;
    $('arsk').innerHTML = '<b>Arsip berkas ditolak</b><div class="muted" style="font-size:13px;margin:4px 0 10px">File butir yang ditolak, bukti bayar HKI setelah sertifikat HKI diterima, dan kiriman yang ditolak otomatis/salah pilih dipindah ke folder <b>Arsip ditolak (boleh dihapus)</b> per tahun' + (i.akar ? ' (<a target="_blank" rel="noopener" href="' + h(i.akar) + '">buka folder ↗</a>)' : '') + '. ' +
      'Pembersihan otomatis tiap tanggal 1: file yang sudah <b>' + i.bulan + ' bulan</b> di arsip dipindah ke Sampah Google Drive (masih bisa dipulihkan 30 hari): <b>' + (i.aktif ? 'aktif' : 'belum aktif') + '</b>' + (i.terakhir ? ' · terakhir ' + h(i.terakhir) : '') + '. Riwayat pengajuan di SIPENA tetap tersimpan.</div>' +
      (i.rows.length ? '<div class="tbl-wrap"><table class="t ars-t" style="min-width:560px"><thead><tr><th>Tahun</th><th>Jumlah file</th><th>Ukuran</th><th>Jadwal ke Sampah</th><th></th></tr></thead><tbody>' + i.rows.map(function (r) {
        return '<tr><td><b>' + h(r.tahun) + '</b></td><td>' + r.n + '</td><td>' + ukuranMb(r.ukuran) + '</td><td class="muted">' + (i.aktif ? 'mulai ' + h(r.jadwal) : 'aktifkan dulu') + '</td><td style="white-space:nowrap;text-align:right">' +
          (r.url ? '<a class="btn kecil" target="_blank" rel="noopener" href="' + h(r.url) + '">📂 Buka folder</a> ' : '') + '<button class="btn kecil" style="color:var(--err)" onclick="kosongkanArsipThn(\'' + h(r.tahun) + '\',' + r.n + ',this)">🗑 Kosongkan sekarang</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="muted" style="margin:0 0 8px">Belum ada berkas di arsip.</p>') +
      (i.sampah ? '<div class="muted" style="font-size:12.5px;margin-top:6px">' + i.sampah + ' file sudah dipindah ke Sampah Drive.</div>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' + (i.aktif ? '' : '<button class="btn primer" onclick="aktifArsip(this)">Aktifkan pembersihan otomatis</button>') +
      '<button class="btn' + (i.lamaSelesai ? '' : ' primer') + '" onclick="rapikanArsipLamaBtn(this)">' + (i.lamaSelesai ? 'Rapikan file lama lagi' : 'Rapikan file lama sekarang (sekali jalan)') + '</button></div>';
  }).catch(function () { });
}
function aktifArsip(btn) { btn.disabled = true; run('aktifkanArsipOtomatis').then(function () { toast('Pembersihan arsip otomatis aktif.'); infoArsip(); }).catch(function (e) { btn.disabled = false; gagal(e); }); }
function kosongkanArsipThn(t, n, btn) {
  if (!confirm('Pindahkan ' + n + ' file arsip tahun ' + t + ' ke Sampah Google Drive sekarang?\n\nFile masih bisa dipulihkan dari Sampah Drive selama 30 hari, setelah itu hilang permanen. Riwayat pengajuan di SIPENA tidak berubah.')) return;
  btn.disabled = true; btn.textContent = 'Memindahkan…';
  run('kosongkanArsip', t).then(function (r) { toast(r.dibuang + ' file dipindah ke Sampah Drive' + (r.sisa ? '; ' + r.sisa + ' file tersisa, klik lagi untuk melanjutkan.' : '.')); infoArsip(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function rapikanArsipLamaBtn(btn) {
  btn.disabled = true; btn.textContent = 'Merapikan… (bisa beberapa menit)';
  run('rapikanArsipLama').then(function (r) { toast(r.berkas + ' file dipindah ke arsip' + (r.hki ? ' (termasuk ' + r.hki + ' bukti bayar HKI)' : '') + (r.sisa ? '; masih ada ' + r.sisa + ' kiriman, klik lagi untuk melanjutkan.' : '. Selesai.')); infoArsip(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function aktifCdg(btn) {
  btn.disabled = true; btn.textContent = 'Membuat cadangan…';
  run('aturCadanganBulanan').then(function (r) { toast('Cadangan dibuat: ' + r.nama); infoCdg(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function segarkan(btn) {
  btn.disabled = true;
  run('segarkanData').then(function () { S.cacheK = {}; S.pd = null; btn.disabled = false; toast('Data disegarkan.'); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function infoFormKel() {
  run('infoFormKelulusan').then(function (i) {
    if (!ada('fkl-info')) return;
    $('fkl-info').innerHTML = (i.ada ? 'Form tahun <b>' + h(i.tahun) + '</b> (judul berganti otomatis tiap 1 Januari) · <a target="_blank" href="' + h(i.edit) + '">edit form</a> · ' + i.jumlahPilihan + ' klaster di pilihan Klaster.' +
      '<br>Pilihan Klaster diambil dari tab <b>Klaster & Dana</b> dan diperbarui otomatis saat klaster disimpan. Klaster dengan Aktif = TIDAK tidak ditampilkan. Ubah 2 pertanyaan bertanda ⚠ ADMIN menjadi "Upload file", lalu klik Periksa kolom unggah.'
      : 'Form belum dibuat. Klik tombol di bawah (cukup sekali; form yang sama dipakai setiap tahun).') +
      (i.klasterTahunIni ? '' : '<div class="note warn" style="margin-top:8px">Klaster tahun ' + h(i.tahunIni) + ' belum diisi di tab Klaster & Dana.</div>');
    if (i.ada && ada('fkl-btn')) $('fkl-btn').textContent = 'Buat ulang form';
  }).catch(function () { });
}
function buatFormKel(btn) {
  if (!confirm('Buat Form Konfirmasi Kelulusan? Bila sudah ada, form lama ditutup (isiannya tetap tersimpan).')) return;
  btn.disabled = true; var l = btn.textContent; btn.textContent = 'Membuat form… (±1 menit)';
  run('buatFormKelulusan').then(function (r) {
    btn.disabled = false; btn.textContent = l; infoFormKel();
    $('fkl-hasil').innerHTML = '<div class="note ok">Form tahun ' + h(r.tahun) + ' dibuat dengan ' + r.klaster + ' pilihan klaster. <a target="_blank" href="' + h(r.edit) + '">Buka form</a>, ubah 2 pertanyaan ⚠ ADMIN menjadi "Upload file" (maks. 10 MB), dan pasang header berlogo.</div>';
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function infoFormLu() {
  run('infoFormLuaran').then(function (i) {
    if (!ada('flu-info')) return;
    $('flu-info').innerHTML = i.output.versi === '11' ? 'Form Output tahun <b>' + h(i.tahun) + '</b> · <a target="_blank" href="' + h(i.output.edit) + '">edit form Output</a> · <a target="_blank" href="' + h(i.outcome.edit) + '">edit form Outcome</a>' +
      '<br>Setelah membuat form: (1) ubah setiap pertanyaan bertanda ⚠ ADMIN menjadi jenis "Upload file" (maks. 10 MB), juga di Form Perbaikan; (2) pasang gambar header berlogo (Sesuaikan tema → Header); (3) klik Periksa kolom unggah.' +
      '<br>Form Perbaikan Luaran: ' + (i.perbaikan.ada ? '<a target="_blank" href="' + h(i.perbaikan.edit) + '">edit form Perbaikan</a>' : '<b>belum dibuat</b> (klik tombol Buat Form Perbaikan)')
      : 'Form Output/Outcome versi baru belum dibuat. Klik tombol di bawah (form lama otomatis ditutup, isiannya tetap tersimpan).';
  }).catch(function () { });
}
function buatFormLuaran(btn) {
  if (!confirm('Buat form Output (tahun berjalan) dan Outcome yang baru? Form lama ditutup dan tidak menerima isian lagi.')) return;
  btn.disabled = true; btn.textContent = 'Membuat form… (±1 menit)';
  run('buatFormLuaranBaru').then(function (r) {
    btn.disabled = false; btn.textContent = 'Buat form Output & Outcome baru';
    toast('Form Output ' + r.tahun + ' dan Outcome sudah dibuat.'); infoFormLu();
    $('flu-hasil').innerHTML = '<div class="note ok">Form dibuat. <a target="_blank" href="' + h(r.output) + '">Buka form Output</a> · <a target="_blank" href="' + h(r.outcome) + '">Buka form Outcome</a>. Lanjutkan dengan mengubah kolom unggah.</div>';
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Buat form Output & Outcome baru'; gagal(e); });
}
function buatFormPb(btn) {
  if (!confirm('Buat Form Perbaikan Luaran? (Bila sudah ada, form lama ditutup.)')) return;
  btn.disabled = true;
  run('buatFormPerbaikan').then(function (r) { btn.disabled = false; toast('Form Perbaikan dibuat.'); infoFormLu();
    $('flu-hasil').innerHTML = '<div class="note ok">Form Perbaikan dibuat. <a target="_blank" href="' + h(r.edit) + '">Buka form</a>, lalu ubah 12 pertanyaan bertanda ⚠ ADMIN menjadi "Upload file" (maks. 10 MB) dan pasang header berlogo.</div>';
  }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function rapikanFile(btn) {
  btn.disabled = true; btn.textContent = 'Merapikan… (maks. ±5 menit)';
  run('rapikanFileLuaran').then(function (r) {
    btn.disabled = false; btn.textContent = 'Rapikan file lama';
    $('flu-hasil').innerHTML = '<div class="note ok">' + r.berkas + ' file dari ' + r.kiriman + ' kiriman sudah dirapikan.' + (r.tanpaPenelitian ? ' ' + r.tanpaPenelitian + ' kiriman tanpa No. Registrasi yang cocok dilewati.' : '') + (r.sisa ? ' <b>Masih ada ' + r.sisa + ' kiriman, klik tombol sekali lagi.</b>' : '') + '</div>';
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Rapikan file lama'; gagal(e); });
}
function unduhTemplatAbs(btn) {
  btn.disabled = true; toast('Menyiapkan templat…');
  run('templatAbstrak', { tahun: $('tpa-th').value }).then(function (r) { btn.disabled = false; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function imporAbs(btn) {
  bacaBerkas('tpa-f').then(function (b) {
    if (!b) { $('tpa-hasil').innerHTML = '<div class="note err">Pilih file templat yang sudah diisi.</div>'; return; }
    btn.disabled = true; btn.textContent = 'Mengimpor…';
    return run('imporAbstrak', b).then(function (r) {
      btn.disabled = false; btn.textContent = 'Unggah isian';
      $('tpa-hasil').innerHTML = '<div class="note ' + (r.galat.length ? 'warn' : 'ok') + '"><b>' + r.terisi + '</b> abstrak terisi · ' + r.sudahAda + ' dilewati karena sudah ada abstraknya · ' + r.dilewati + ' baris kosong' +
        (r.galat.length ? '<br><b>Perlu diperbaiki:</b><br>' + r.galat.map(h).join('<br>') : '') + '</div>';
    });
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Unggah isian'; gagal(e); });
}
function cekUnggah(btn) {
  btn.disabled = true;
  run('cekKolomUnggah').then(function (r) {
    btn.disabled = false;
    var nm = { output: 'Form Output', outcome: 'Form Outcome', perbaikan: 'Form Perbaikan', kelulusan: 'Form Konfirmasi Kelulusan' };
    $('flu-hasil').innerHTML = ['output', 'outcome', 'perbaikan', 'kelulusan'].filter(function (j) { return r[j]; }).map(function (j) {
      var x = r[j]; if (x.error) return '<div class="note err">' + nm[j] + ': ' + h(x.error) + '</div>';
      var hl = x.hilang || [], dp = x.diperbaiki || [], salah = x.belum.length || hl.length;
      return '<div class="note ' + (salah ? 'err' : 'ok') + '" style="margin-bottom:8px"><b>' + nm[j] + ':</b> ' + x.sudah.length + ' kolom unggah siap' + (salah ? '' : ' ✓') +
        (x.belum.length ? '<br>• <b>' + x.belum.length + ' belum diubah menjadi Upload file</b>: ' + x.belum.map(h).join(' · ') : '') +
        (hl.length ? '<br>• <b>' + hl.length + ' kolom tidak ditemukan</b> (judulnya mungkin terhapus atau berubah): ' + hl.map(h).join(' · ') : '') +
        (dp.length ? '<br>• Judul dikembalikan otomatis: ' + dp.map(h).join(' · ') : '') +
        ((x.petunjuk || []).length ? '<br>• Petunjuk unggah diperbarui: ' + x.petunjuk.map(h).join(' · ') : '') +   // v1.28.1
        (salah ? '<br><a target="_blank" href="' + h(x.edit) + '">Buka form untuk memperbaiki</a>' : '') + '</div>';
    }).join('');
  }).catch(function (e) { btn.disabled = false; gagal(e); });
}
/* v1.18: template v2 dan bagian Rumah Jurnal */
function gambarTpl(rows) {
  if (!ada('tpl-info')) return;
  $('tpl-info').innerHTML = '<div class="tbl-wrap" style="max-height:none"><table class="t"><thead><tr><th>Jenis</th><th>Dokumen</th><th>File Word di 02 TEMPLATE DOKUMEN</th><th>Status</th></tr></thead><tbody>' + rows.map(function (r) {
    return '<tr><td>' + h(r.jenis) + '</td><td>' + h(r.dok) + '</td><td>' + h(r.docx) + (r.adaDocx === false ? ' <span class="st err">belum diunggah</span>' : r.adaDocx ? ' <span class="st ok">ada</span>' : '') + '</td><td>' +
      (r.terpasang ? '<span class="st ok">Terpasang</span>' + (r.url ? ' <a target="_blank" href="' + r.url + '">buka</a>' : '') : r.ok === false ? '<span class="st err">' + h(r.pesan || 'Gagal') + '</span>' : '<span class="st abu">Belum</span>') + '</td></tr>';
  }).join('') + '</tbody></table></div>';
}
function muatInfoV118() {
  run('infoTemplate').then(gambarTpl).catch(function (e) { if (ada('tpl-info')) $('tpl-info').innerHTML = '<div class="note err">' + h(e.message || e) + '</div>'; });
  run('infoFormRumahJurnal').then(function (r) {
    if (!ada('frj-info')) return;
    $('frj-info').innerHTML = r.sudah ? '✓ Bagian Rumah Jurnal sudah ada di form Output dan Outcome. Pertanyaan <b>Kategori klaster</b> terisi otomatis dari SIPENA.' + (r.belumUnggah && r.belumUnggah.length ? '<br>Masih perlu diubah menjadi <b>Upload file</b>: ' + r.belumUnggah.map(h).join(' · ') : '') :
      'Menambahkan pertanyaan <b>Kategori klaster</b> dan halaman khusus Pendampingan Rumah Jurnal (Laporan Lengkap, Laporan Keuangan, Policy Brief, Bukti Submit Akreditasi/Reakreditasi, Link berita/video, dan Laporan Progress Jurnal di form Outcome). Form lama tidak dibuat ulang; isian yang sudah masuk tetap aman.';
    if (r.sudah && ada('frj-btn')) $('frj-btn').textContent = 'Periksa ulang bagian Rumah Jurnal';
  }).catch(function (e) { if (ada('frj-info')) $('frj-info').textContent = e.message || e; });
}
function pasangTpl(btn) {
  if (!confirm('Pasang template baru dari folder 02 TEMPLATE DOKUMEN? Template lama tidak dihapus.')) return;
  btn.disabled = true; btn.textContent = 'Memasang… (±1 menit)';
  run('pasangTemplateBaru').then(function (r) {
    btn.disabled = false; btn.textContent = 'Pasang template baru';
    var ok = r.filter(function (x) { return x.ok; }).length;
    toast(ok + ' dari ' + r.length + ' template terpasang.', ok < r.length);
    run('infoTemplate').then(gambarTpl).catch(function () { });
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Pasang template baru'; gagal(e); });
}
function perbaruiFrj(btn) {
  btn.disabled = true; var t0 = btn.textContent; btn.textContent = 'Memperbarui form…';
  run('perbaruiFormRumahJurnal').then(function (r) {
    btn.disabled = false; btn.textContent = t0;
    $('frj-hasil').innerHTML = '<div class="note ' + (r.belumUnggah.length ? 'warn' : 'ok') + '">' + r.pesan.map(h).join('<br>') +
      (r.belumUnggah.length ? '<br><b>Langkah Admin:</b> buka form, lalu ubah jenis pertanyaan berikut menjadi <b>Upload file</b> (judul jangan diubah): ' + r.belumUnggah.map(h).join(' · ') + '<br>' + r.edit.map(function (e) { return '<a target="_blank" href="' + h(e[1]) + '">Buka ' + h(e[0]) + '</a>'; }).join(' · ') : '') + '</div>';
    muatInfoV118();
  }).catch(function (e) { btn.disabled = false; btn.textContent = t0; gagal(e); });
}
/* ===== v1.19: isian form baru & bersihkan data uji coba ===== */
function muatInfoV119() {
  run('infoFormV119').then(function (r) {
    if (!ada('f119-info')) return;
    $('f119-info').innerHTML = (r.sudah ? '✓ Isian v1.19 sudah ada di form Output (Judul Draf Artikel, pertanyaan terbit + Link Terbitan, Nomor Permohonan HKI, halaman terakhir <b>Pernyataan dan Pengiriman</b>).' +
      (r.belumUnggah.length ? '<br>Masih perlu diubah menjadi <b>Upload file</b>: ' + r.belumUnggah.map(h).join(' · ') : '')
      : 'Menambahkan Judul Draf Artikel, pertanyaan "sudah diterbitkan?" beserta Link Terbitan (Artikel Populer, Policy Brief, Rumah Jurnal), Nomor Permohonan HKI, dan halaman terakhir untuk semua klaster: <b>Unggah Surat Pernyataan Penyelesaian Outcome</b> + centang <b>Saya setuju</b> (Lembar Penyerahan). Form tidak dibuat ulang; isian lama tetap aman.') +
      '<br>Template Surat Pernyataan: ' + (r.template.surat ? '<span class="st ok">terpasang</span>' : '<span class="st err">belum</span>') + ' · Template Lembar Penyerahan: ' + (r.template.lembar ? '<span class="st ok">terpasang</span>' : '<span class="st err">belum</span>');
    if (r.sudah && ada('f119-btn')) $('f119-btn').textContent = 'Periksa ulang isian v1.19';
  }).catch(function (e) { if (ada('f119-info')) $('f119-info').textContent = e.message || e; });
}
function perbaruiF119(btn) {
  btn.disabled = true; var t0 = btn.textContent; btn.textContent = 'Memperbarui form…';
  run('perbaruiFormV119').then(function (r) {
    btn.disabled = false; btn.textContent = t0;
    $('f119-hasil').innerHTML = '<div class="note ' + (r.belumUnggah.length ? 'warn' : 'ok') + '">' + r.pesan.map(h).join('<br>') +
      (r.belumUnggah.length ? '<br><b>Langkah Tim Puslitpen:</b> ubah jenis pertanyaan berikut menjadi <b>Upload file</b> (judul jangan diubah): ' + r.belumUnggah.map(h).join(' · ') + '<br>' + r.edit.map(function (e) { return '<a target="_blank" href="' + h(e[1]) + '">Buka ' + h(e[0]) + '</a>'; }).join(' · ') : '') + '</div>';
    muatInfoV119();
  }).catch(function (e) { btn.disabled = false; btn.textContent = t0; gagal(e); });
}
/* ===== v1.32: Logbook Litapdimas & artikel sudah terbit ===== */
function muatInfoV132() {
  run('infoFormV132').then(function (r) {
    if (!ada('f132-info')) return;
    $('f132-info').innerHTML = (r.sudah ? '✓ Isian v1.32 sudah ada di form Output: <b>Unggah Logbook Litapdimas</b> (halaman 1, semua kategori) dan pertanyaan <b>Apakah artikel sudah terbit?</b> beserta halaman Artikel Sudah Terbit. Logbook wajib bagi penelitian yang belum pernah mengirim Output sebelum ' + h(r.mulai || '-') + '.' +
      (r.belumUnggah.length ? '<br>Masih perlu diubah menjadi <b>Upload file</b>: ' + r.belumUnggah.map(h).join(' · ') : '')
      : 'Menambahkan <b>Unggah Logbook Litapdimas</b> (PDF, wajib, semua kategori) di halaman pertama form Output, dan pertanyaan <b>Apakah artikel sudah terbit?</b>: bila sudah, peneliti mengisi Link artikel, Volume/Nomor/Tahun (format Vol. 5, No. 1, Tahun 2026), dan DOI tanpa bukti submit. Form Perbaikan mendapat butir Logbook Litapdimas dan Artikel Terbit. Form tidak dibuat ulang; isian yang sudah masuk tetap aman.') +
      '<br>Template Surat Keterangan Penyelesaian Outcome: ' + (r.template ? '<span class="st ok">terpasang</span>' : '<span class="st err">belum</span> (unggah Format-Surat_Keterangan_Outcome.docx ke folder 02 TEMPLATE DOKUMEN, lalu klik tombol <b>Pasang template Surat Keterangan Outcome</b>)');
    if (ada('f132-tpl')) $('f132-tpl').textContent = r.template ? 'Pasang ulang template Surat Keterangan Outcome' : 'Pasang template Surat Keterangan Outcome';
    if (r.sudah && ada('f132-btn')) $('f132-btn').textContent = 'Periksa ulang isian v1.32';
  }).catch(function (e) { if (ada('f132-info')) $('f132-info').textContent = e.message || e; });
}
function pasangTplOc(btn) {
  btn.disabled = true; var t0 = btn.textContent; btn.textContent = 'Memasang…';
  run('pasangTemplateOutcome').then(function (r) {
    btn.disabled = false; btn.textContent = t0;
    $('f132-hasil').innerHTML = '<div class="note ok">✓ Template terpasang: <a target="_blank" href="' + h(r.url) + '">' + h(r.nama) + '</a>. Template lain tidak diubah.</div>';
    muatInfoV132();
  }).catch(function (e) { btn.disabled = false; btn.textContent = t0; gagal(e); });
}
function perbaruiF132(btn) {
  if (!confirm('Tambahkan isian v1.32 ke form Output dan Perbaikan? Mulai saat ini, Logbook Litapdimas wajib bagi penelitian yang belum pernah mengirim Output.')) return;
  btn.disabled = true; var t0 = btn.textContent; btn.textContent = 'Memperbarui form…';
  run('perbaruiFormV132').then(function (r) {
    btn.disabled = false; btn.textContent = t0;
    $('f132-hasil').innerHTML = '<div class="note ' + (r.belumUnggah.length ? 'warn' : 'ok') + '">' + r.pesan.map(h).join('<br>') +
      (r.belumUnggah.length ? '<br><b>Langkah Tim Puslitpen:</b> ubah jenis pertanyaan berikut menjadi <b>Upload file</b> (hanya PDF, maks. 10 MB; judul jangan diubah): ' + r.belumUnggah.map(h).join(' · ') + '<br>' + r.edit.map(function (e) { return '<a target="_blank" href="' + h(e[1]) + '">Buka ' + h(e[0]) + '</a>'; }).join(' · ') : '') + '</div>';
    muatInfoV132();
  }).catch(function (e) { btn.disabled = false; btn.textContent = t0; gagal(e); });
}
function pratinjauUji(btn) {
  var reg = $('bu-reg').value.trim();
  if (!reg) { toast('Isi Nomor Registrasi.', true); return; }
  btn.disabled = true;
  run('pratinjauBersihkanUji', reg).then(function (r) {
    btn.disabled = false;
    $('bu-hasil').innerHTML = '<div class="note warn"><b>' + h(r.judul) + '</b><br>' + h(r.ketua) + ' · No. Reg. ' + h(r.reg) + ' · tahap sekarang: ' + h(r.tahap) + '<br><br>' +
      '<b>Akan dibersihkan:</b> ' + r.pengajuan.length + ' kiriman form (' + r.pengajuan.map(function (g) { return h(g.Jenis) + ' ' + h(g.Waktu) + ' · ' + h(g.Status); }).join('; ') + '), ' + r.luaran + ' butir luaran tercatat, ' + r.perbaikan + ' butir perbaikan, dan tanggapan Google Form-nya. Tahap kembali ke Pelaksanaan.' +
      '<div style="margin-top:10px;display:flex;flex-direction:column;gap:6px"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="bu-abs"' + (r.adaAbstrak ? ' checked' : ' disabled') + '> Kosongkan Abstrak & Keyword (diisi lagi saat menyerahkan Output)</label>' +
      '<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="bu-smp"> Pindahkan ' + r.file + ' file uji coba di Drive ke Sampah (masih bisa dipulihkan dari Sampah)</label>' +
      '<label class="f" style="max-width:320px">Ketik ulang Nomor Registrasi untuk konfirmasi<input class="i" id="bu-konf" inputmode="numeric"></label>' +
      '<div><button class="btn bahaya" onclick="bersihkanUji(this,\'' + h(r.reg) + '\')">Bersihkan data uji coba</button></div></div></div>';
  }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function bersihkanUji(btn, reg) {
  if (!confirm('Bersihkan data uji coba untuk No. Registrasi ' + reg + '? Kiriman dan tanggapan form uji coba akan dihapus dan tidak dapat dikembalikan.')) return;
  btn.disabled = true; btn.textContent = 'Membersihkan…';
  run('bersihkanDataUji', reg, { konfirmasi: $('bu-konf').value.trim(), abstrak: $('bu-abs').checked, sampah: $('bu-smp').checked }).then(function (r) {
    $('bu-hasil').innerHTML = '<div class="note ok">Selesai. Dihapus: ' + r.pengajuan + ' kiriman form, ' + r.luaran + ' butir luaran, ' + r.perbaikan + ' butir perbaikan, ' + r.tanggapan + ' tanggapan Google Form' + (r.file ? ', ' + r.file + ' file dipindah ke Sampah' : '') + '. Tahap kembali ke Pelaksanaan.</div>';
    toast('Data uji coba dibersihkan.');
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Bersihkan data uji coba'; gagal(e); });
}
function formTahun(t) {
  var o = S.set.tahun.filter(function (x) { return String(x.Tahun) === String(t); })[0] || { Persen_Tahap1: 70, Persen_Tahap2: 30, Jumlah_Tahap_BAP: 1, Aktif: 'TIDAK', Format_No_Kontrak: '/PPK-UIN/PUSLIT/V/', Format_No_BAPP: '/PPK-UIN/PUSLIT/BAPP/V/', Format_No_BAP: '/PPK-UIN/PUSLIT/BAP/V/', Format_No_BAST: '/PPK-UIN/PUSLIT/BAST/XI/' };
  var ppk = S.set.ttd.filter(function (x) { return x.Peran === 'PPK'; }), jb = S.set.juknisBawaan || {};
  o = Object.assign({}, o);
  if (!o.Dasar_Juknis_Penelitian) o.Dasar_Juknis_Penelitian = jb.Penelitian || '';   // v1.18: kalimat juknis bawaan, bisa diganti bila aturan baru terbit
  if (!o.Dasar_Juknis_Pengabdian) o.Dasar_Juknis_Pengabdian = jb.Pengabdian || '';
  $('fth').innerHTML = '<div class="form-grid" id="ftahun">' + FIELD_TAHUN.map(function (f) { return inputField(f, o[f[0]]); }).join('') +
    '<label class="f">PPK tahun ini<select class="i" data-k="PPK_ID"><option value="">Pilih PPK</option>' + ppk.map(function (p) { return '<option value="' + p.ID + '"' + (p.ID === o.PPK_ID ? ' selected' : '') + '>' + h(p.Nama) + '</option>'; }).join('') + '</select></label></div>' +
    '<div style="margin-top:14px"><button class="btn primer" onclick="run(\'simpanPengaturanTahun\',collect($(\'ftahun\'))).then(function(){toast(\'Tersimpan.\');VIEWS.pengaturan()}).catch(gagal)">Simpan Pengaturan Tahun</button></div>';
}
function formKlaster(k) {
  bukaModal(k.ID ? 'Ubah Klaster' : 'Tambah Klaster', '<div class="form-grid" id="fkl">' + [['Tahun', 'Tahun'], ['Nama_Klaster', 'Nama klaster (persis seperti di SK)'], ['Kelompok', 'Kelompok baku untuk rekap'], ['Jenis', 'Jenis (Penelitian/Pengabdian/Publikasi)'], ['Dana', 'Dana (Rp)'], ['Masa_Outcome', 'Masa Outcome', 'masa'], ['Aktif', 'Aktif', 'yn']].map(function (f) { return inputField(f, k[f[0]]); }).join('') +
    '</div><p class="muted" style="font-size:12.5px;margin:8px 0 12px">Masa Outcome: batas penyelesaian = 31 Desember (tahun anggaran + masa). Pengingat kuning mulai 1 Juli tahun berikutnya; merah mulai 3/6/12 bulan sebelum batas (masa 1/2/3 tahun). Klaster tanpa Masa Outcome tidak diberi pengingat.</p><button class="btn primer" onclick="var o=collect($(\'fkl\'));o.ID=\'' + (k.ID || '') + '\';run(\'simpanKlaster\',o).then(function(){toast(\'Tersimpan.\');tutupModal();VIEWS.pengaturan()}).catch(gagal)">Simpan</button>');
}
/* ===== v1.16: Salin klaster tahun lalu ===== */
function formSalinKlaster() {
  var th = {}; (S.set.klaster || []).forEach(function (k) { if (k.Tahun) th[String(k.Tahun)] = 1; });
  var list = Object.keys(th).sort().reverse();
  if (!list.length) { toast('Belum ada klaster untuk disalin.', true); return; }
  var ini = String(new Date().getFullYear()), dari = list[0], ke = th[ini] ? String(Number(list[0]) + 1) : (Number(ini) > Number(list[0]) ? ini : String(Number(list[0]) + 1));
  bukaModal('Salin klaster tahun lalu', '<p class="muted" style="margin-top:0">Semua klaster beserta dananya disalin ke tahun tujuan, lalu Anda tinggal mengubah yang berbeda. Klaster tahun asal tidak berubah, dan klaster yang sudah ada di tahun tujuan tidak disalin lagi (tidak dobel).</p>' +
    '<div class="form-grid"><label class="f">Dari tahun<select class="i" id="skd">' + opsi(list, dari) + '</select></label><label class="f">Ke tahun<input class="i" id="skk" inputmode="numeric" maxlength="4" value="' + ke + '"></label></div>' +
    '<button class="btn primer" id="skb" onclick="salinKl(this)">Salin klaster</button>');
}
function salinKl(btn) {
  var dari = $('skd').value, ke = $('skk').value.trim();
  if (!/^\d{4}$/.test(ke)) { toast('Isi tahun tujuan dengan 4 angka.', true); return; }
  btn.disabled = true; btn.textContent = 'Menyalin…';
  run('salinKlaster', dari, ke).then(function (r) {
    tutupModal(); toast(r.disalin + ' klaster disalin ke ' + r.ke + (r.dilewati ? ' · ' + r.dilewati + ' sudah ada, dilewati' : '') + '.');
    VIEWS.pengaturan();
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Salin klaster'; gagal(e); });
}
/* ===== v1.16: Daftar Referensi ===== */
function tabReferensi() {
  $('setv').innerHTML = '<div class="loading">Memuat…</div>';
  run('daftarReferensi').then(function (r) {
    S.ref = r;
    $('setv').innerHTML = '<p class="muted" style="margin-top:0">Pilihan yang dipakai di profil peneliti dan Form Konfirmasi Kelulusan. Tulis <b>satu pilihan per baris</b> dengan urutan sesuai tampilan. ' +
      'Saat disimpan, pilihan di Form Konfirmasi Kelulusan ikut diperbarui' + (r.formKelulusan ? '' : ' (form belum dibuat)') + '. Data lama yang sudah tersimpan tidak berubah.</p>' +
      '<div class="ref-grid">' + r.kategori.map(function (k, i) {
        return '<div class="card ref-kartu"><b>' + h(k) + '</b> <span class="muted" id="rfn' + i + '">(' + r.data[k].length + ')</span><textarea class="i" id="rft' + i + '" rows="' + Math.max(6, Math.min(14, r.data[k].length + 1)) + '" oninput="$(\'rfn' + i + '\').textContent=\'(\'+this.value.split(/\\n/).filter(function(x){return x.trim()}).length+\')\'">' + h(r.data[k].join('\n')) + '</textarea>' +
          '<button class="btn primer" onclick="simpanRef(this,' + i + ')">Simpan ' + h(k) + '</button></div>';
      }).join('') + '</div>';
  }).catch(gagal);
}
function simpanRef(btn, i) {
  var k = S.ref.kategori[i], list = $('rft' + i).value.split('\n').map(function (x) { return x.trim(); }).filter(String);
  if (!list.length) { toast('Daftar ' + k + ' tidak boleh kosong.', true); return; }
  btn.disabled = true;
  run('simpanReferensi', k, list).then(function (r) {
    btn.disabled = false; toast(k + ' disimpan (' + r.jumlah + ' pilihan)' + (r.form ? ' · Form Konfirmasi Kelulusan diperbarui' : '') + '.');
    S.init.ref = S.init.ref || {}; S.init.ref[k] = list;
  }).catch(function (e) { btn.disabled = false; gagal(e); });
}
/* ===== v1.16: Akses Tim Verifikator & penataan folder ===== */
function tabAkses() {
  $('setv').innerHTML = '<div class="card" style="margin-bottom:14px;background:#F6FAF6" id="aks"><b>Akses folder untuk Tim Verifikator</b><div class="muted">Memuat…</div></div>' +
    '<div class="card" style="margin-bottom:14px"><b>Susunan folder Google Drive</b>' +
    '<div class="muted" style="font-size:13px;margin:6px 0 10px;line-height:1.7">' +
    '<b>03 ARSIP DOKUMEN</b> / Tahun / Kontrak (SPP) · BAST · Surat Izin Penelitian · Surat Tugas — nama file <b>Tahun_Nama Ketua_No. Registrasi_Jenis.pdf</b><br>' +
    '<b>04 LAMPIRAN SURAT</b> / Tahun / Nama Ketua_No. Registrasi — lampiran permohonan surat izin & surat tugas<br>' +
    '<b>07 LUARAN PENELITIAN</b> / Tahun / Nama Ketua_No. Registrasi — Output & Outcome (juga folder Penelitian Mandiri dan Lainnya)<br>' +
    '<b>08 BERKAS KEUANGAN PENELITI</b> / Tahun / Nama Ketua_No. Registrasi — scan rekening & NPWP dari Konfirmasi Kelulusan<br>' +
    '<b>09 CADANGAN DATABASE</b> — cadangan bulanan (tidak dibagikan)<br>' +
    'Berkas baru otomatis masuk ke folder di atas. Tombol di bawah memindahkan berkas lama (dipindah, bukan disalin; tautan lama tetap berfungsi). Aman diklik berulang.</div>' +
    '<button class="btn primer" onclick="rapikanSemua(this)">Rapikan semua file lama</button><div id="rps-hasil" style="margin-top:10px"></div></div>';
  infoAks();
}
function infoAks() {
  run('infoAksesVerifikator').then(function (i) {
    if (!ada('aks')) return;
    $('aks').innerHTML = '<b>Akses folder untuk Tim Verifikator</b><div class="muted" style="font-size:13px;margin:6px 0 10px;line-height:1.6">Semua akun berperan <b>Admin</b> (Tim Verifikator) otomatis bisa membuka folder 03, 04, 07, 08, dan folder file isian Google Form SIPENA (termasuk scan rekening & NPWP). ' +
      'Akses diberi saat peran Admin disimpan, dicabut saat peran dicabut atau akun dinonaktifkan, dan dicocokkan ulang setiap malam. Akses umum folder tetap <b>Dibatasi</b>, jadi link yang tersebar tidak bisa dibuka orang lain. Tidak ada email pemberitahuan dari Google Drive.</div>' +
      '<div style="font-size:13px;margin-bottom:10px"><b>' + i.admin.length + ' Admin</b>' + (i.admin.length ? ': ' + i.admin.map(h).join(' · ') : ' (selain akun puslit@)') +
      '<br>Terakhir dicocokkan: <b>' + h(i.terakhir || 'belum pernah') + '</b>' + (i.harian ? '' : ' · <span style="color:var(--err)">pemeriksaan harian belum aktif (buat/perbarui Form Output dulu)</span>') + '</div>' +
      '<button class="btn primer" onclick="sinkronAks(this)">Sinkronkan akses verifikator</button><div id="aks-hasil" style="margin-top:10px"></div>';
  }).catch(function () { });
}
function sinkronAks(btn) {
  btn.disabled = true; btn.textContent = 'Mencocokkan akses… (±1 menit)';
  run('sinkronAksesVerifikator').then(function (r) {
    infoAks();
    setTimeout(function () {
      if (ada('aks-hasil')) $('aks-hasil').innerHTML = '<div class="note ' + (r.galat.length ? 'warn' : 'ok') + '">' + r.folder.length + ' folder dicocokkan untuk ' + r.admin.length + ' Admin · ' + r.tambah + ' akses baru · ' + r.cabut + ' akses dicabut.' +
        '<br><span style="font-size:12.5px">Folder: ' + r.folder.map(h).join(' · ') + '</span>' + (r.galat.length ? '<br><b>Gagal:</b> ' + r.galat.map(h).join('<br>') : '') + '</div>';
    }, 600);
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Sinkronkan akses verifikator'; gagal(e); });
}
function rapikanSemua(btn) {
  btn.disabled = true; btn.textContent = 'Merapikan… (maks. ±5 menit)';
  run('rapikanSemuaFile').then(function (r) {
    btn.disabled = false; btn.textContent = 'Rapikan semua file lama';
    $('rps-hasil').innerHTML = '<div class="note ' + (r.belumSelesai ? 'warn' : 'ok') + '">Dipindahkan: <b>' + r.arsip + '</b> kontrak/BAST/surat · <b>' + r.keuangan + '</b> scan rekening/NPWP · <b>' + r.lampiran + '</b> lampiran surat · <b>' + r.luaran + '</b> file Output/Outcome.' +
      (r.folder && r.folder.length ? '<br>Folder ditata: ' + r.folder.map(h).join(' · ') : '') +
      (r.belumSelesai ? '<br><b>Belum selesai karena batas waktu, klik tombol sekali lagi.</b>' : '<br>Semua file lama sudah rapi.') + '</div>';
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Rapikan semua file lama'; gagal(e); });
}
function formTtd(t) {
  bukaModal(t.ID ? 'Ubah Penandatangan' : 'Tambah Penandatangan', '<div class="form-grid" id="fttd">' + [['Nama', 'Nama & gelar'], ['NIP', 'NIP'], ['Pangkat_Golongan', 'Pangkat/Golongan, contoh Pembina (IV/a)'], ['Jabatan', 'Jabatan (tercetak di surat)']].map(function (f) { return inputField(f, t[f[0]]); }).join('') +
    '<label class="f">Peran<select class="i" data-k="Peran">' + opsi(S.init.ref['Peran Penandatangan'] || ['PPK', 'Kepala Puslitpen', 'Ketua LP2M'], t.Peran) + '</select></label>' + inputField(['Aktif', 'Aktif', 'yn'], t.Aktif) +
    '</div><button class="btn primer" onclick="var o=collect($(\'fttd\'));o.ID=\'' + (t.ID || '') + '\';run(\'simpanPenandatangan\',o).then(function(){toast(\'Tersimpan.\');tutupModal();VIEWS.pengaturan()}).catch(gagal)">Simpan</button>');
}

/* =================== PENELITI =================== */
function dataPeneliti(paksa) {
  if (S.pd && !paksa) return Promise.resolve(S.pd);
  return run('berandaPeneliti').then(function (d) { d._diterima = Date.now(); S.pd = d; return d; });
}
var LABEL_TAHAP = ['Proposal', 'Lulus seleksi', 'Kontrak', 'Pelaksanaan', 'Output', 'Outcome', 'Selesai'];
function track(tahap) {
  var i = LABEL_TAHAP.indexOf(tahap);
  var akhir = LABEL_TAHAP.length - 1;   // v1.36: tahap Selesai berwarna merah
  return '<div class="track">' + LABEL_TAHAP.map(function (l, j) { return '<div class="' + (j === akhir && i === akhir ? 'sel' : j < i ? 'done' : j === i ? 'now' : '') + '"><i></i>' + l + '</div>'; }).join('') + '</div>';
}
/* v1.11: peringatan Outcome (mulai 1 Juli tahun berikutnya) dan tombol penyerahan */
function kartuPeringatan(d) {
  return (d.peringatan || []).map(function (w) {
    var t = w.tingkat || 'kuning';   // v1.19: kuning · merah · lewat (sesuai Masa Outcome klaster)
    var judul = t === 'lewat' ? '⛔ Outcome ' + h(w.Tahun) + ' lewat batas' : t === 'merah' ? '⚠ Outcome ' + h(w.Tahun) + ' mendekati batas' : '⚠ Outcome ' + h(w.Tahun) + ' belum selesai';
    var seru = t === 'lewat' ? 'Batas penyelesaian Outcome sudah lewat. Segera selesaikan atau hubungi Puslitpen. Selama belum selesai, Konfirmasi Kelulusan berikutnya akan ditolak otomatis.'
      : t === 'merah' ? 'Batas penyelesaian sudah dekat. Segera selesaikan Outcome Anda.' : 'Segera selesaikan Outcome Anda.';
    return '<div class="card peringatan ' + t + '"><div class="pw-judul">' + judul + '</div>' + (w.batas ? '<span class="pw-batas">Batas: ' + h(w.batas) + '</span>' : '') + '<div class="pw-seru">' + seru + '</div>' +
      '<div style="margin:4px 0 6px">' + h(w.Judul) + '</div>' + w.butir.map(function (b) {
        return '<div class="pw-butir ' + (b.st === 'pr' || b.st === 'wt' ? 'wt' : 'no') + '">' + (b.st === 'pr' || b.st === 'wt' ? '⏳ ' : '✗ ') + h(b.n) + ': ' + h(b.ket) + '</div>';
      }).join('') + '<div style="margin-top:10px">' + tombolBesar('outcome', w.linkOutcome, w.No_Registrasi) + '</div></div>';
  }).join('');
}
function kartuPerbaikan(d) {
  var g = {};
  (d.perbaikan || []).forEach(function (r) { var k = r.Judul + '|' + r.Kategori; (g[k] = g[k] || { r: r, list: [] }).list.push(r); });
  return Object.keys(g).map(function (k) {
    var x = g[k];
    return '<div class="card peringatan"><div class="pw-judul">⚠ ' + x.list.length + ' file ' + (x.r.Kategori === 'outcome' ? 'Outcome' : 'Output') + ' ditolak</div>' +
      '<div style="margin:4px 0 6px">' + h(x.r.Judul) + ' (' + h(x.r.Tahun) + ')</div>' + x.list.map(function (r) {
        return '<div class="pw-butir no" style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;padding:4px 0"><span>✗ <b>' + h(r.Butir) + '</b>. Alasan: ' + h(r.Alasan) + '</span>' +
          (r.link ? '<a class="btn kecil primer" target="_blank" rel="noopener" href="' + h(r.link) + '">Unggah perbaikan</a>' : '<button class="btn kecil primer" onclick="bukaPerbaikan(\'' + h(r.Kode) + '\')">Unggah perbaikan</button>') + '</div>';
      }).join('') + '</div>';
  }).join('');
}
function bukaPerbaikan(kode) { bukaCepat_('Buka Form Perbaikan', run('linkPerbaikan', kode)); }
/* v1.13: tombol besar; tautan form sudah disiapkan server sehingga form langsung terbuka */
function tombolBesar(jenis, link, reg) {
  var o = jenis === 'output';
  var isi = '<i class="ti-ikon">' + (o ? '⬆' : '★') + '</i><span>' + (o ? 'Serahkan Output' : 'Serahkan Outcome') + '<small>' + (o ? 'Laporan, artikel, HKI, dll.' : 'Artikel jurnal, sertifikat HKI, buku') + '</small></span><i class="ti-panah">→</i>';
  return link ? '<a class="btn-serah' + (o ? '' : ' oc') + '" target="_blank" rel="noopener" href="' + h(link) + '">' + isi + '</a>'
    : '<button class="btn-serah' + (o ? '' : ' oc') + '" onclick="bukaFormReg(\'' + jenis + '\',\'' + h(reg) + '\')">' + isi + '</button>';
}
/* v1.32: Outcome penelitian tahun berjalan dibuka mulai 1 Januari tahun berikutnya */
function ocTerkunci(r) { return r && r.ocBuka === false; }
function tombolOcKunci(r, kecil) {
  var t = '🔒 Serahkan Outcome: dibuka ' + (r.ocBukaTgl || ('1 Januari ' + (Number(r.Tahun) + 1)));
  return kecil ? '<span class="btn kecil kunci-oc" title="Outcome diserahkan setelah tahun penelitian berakhir">' + h(t) + '</span>'
    : '<div class="btn-serah kunci" role="status"><i class="ti-ikon">🔒</i><span>Serahkan Outcome<small>Dibuka ' + h(r.ocBukaTgl || ('1 Januari ' + (Number(r.Tahun) + 1))) + '</small></span></div>';
}
function tombolSerahkan(p) {
  if (p.Sumber_Dana !== 'DIPA UIN Ar-Raniry') return '';
  return (p.bisaOutput ? tombolBesar('output', p.linkOutput, p.No_Registrasi) : '<span class="muted" style="font-size:12.5px;align-self:center">Penyerahan Output ' + h(p.Tahun) + ' sudah ditutup</span>') +
    (ocTerkunci(p) ? tombolOcKunci(p) : tombolBesar('outcome', p.linkOutcome, p.No_Registrasi));
}
function bannerBatas(d) {
  if (!d.batasOutput || d.outputDibuka === false) return '';
  // v1.34: hanya untuk peneliti yang masih punya Output tahun berjalan untuk diserahkan
  if (Array.isArray(d.riwayatSemua) && !d.riwayatSemua.some(function (r) { return r.sumber === 'lit' && r.bisaOutput && !r.outLengkap; })) return '';
  if (d.batasMs && d.batasMs - Date.now() - ((d.serverMs || 0) - (d._diterima || 0)) <= 0) return '';
  if (d.batasMs) { S.selisihJam = (d.serverMs || Date.now()) - (d._diterima || Date.now()); setTimeout(detakMundur, 0); }
  return '<div class="card batas-out"><b>📅 Batas penyerahan Output: ' + h(d.batasOutput) + '</b>' +
    (d.batasMs ? '<div class="jm-mundur" data-ms="' + Number(d.batasMs) + '" aria-label="Sisa waktu penyerahan Output"></div>' : '') +
    '<div class="muted" style="font-size:12.5px;margin-top:6px">Serahkan semua Output sebelum batas waktu ini.</div></div>';
}
/* v1.34: jam mundur (mengikuti jam server WIB, bukan jam perangkat) */
function detakMundur() {
  var el = document.querySelectorAll('.jm-mundur');
  if (!el.length) { clearInterval(S.tikMundur); S.tikMundur = null; return; }
  if (!S.tikMundur) S.tikMundur = setInterval(detakMundur, 1000);
  var kini = Date.now() + (S.selisihJam || 0);
  el.forEach(function (x) {
    var ms = Number(x.getAttribute('data-ms')) - kini;
    if (ms <= 0) { var n = x.nextElementSibling; if (n) n.remove(); x.outerHTML = '<div class="note warn" style="margin-top:8px">Batas waktu penyerahan Output telah berakhir.</div>'; return; }
    var s = Math.floor(ms / 1000), v = [[Math.floor(s / 86400), 'HARI'], [Math.floor(s % 86400 / 3600), 'JAM'], [Math.floor(s % 3600 / 60), 'MENIT'], [s % 60, 'DETIK']];
    x.classList.toggle('merah', ms <= 3 * 86400000);
    x.innerHTML = v.map(function (a) { return '<div><b>' + (a[0] < 10 ? '0' : '') + a[0] + '</b><span>' + a[1] + '</span></div>'; }).join('');
  });
}
/* ===== v1.14: penelitian berjalan, pengingat abstrak, Riwayat Penelitian Saya ===== */
function berjalan_(r) { return r.sumber === 'lit' && (!r.outLengkap || !r.ocLengkap); }
function pilStatus(ok, label) { return '<span class="st ' + (ok ? 'ok' : 'err') + '">' + h(label) + ' ' + (ok ? 'lengkap ✓' : 'belum lengkap') + '</span>'; }
/* v1.16: empat keadaan Output/Outcome: serah (belum diserahkan) · tunggu (menunggu verifikasi) · perbaikan · lengkap */
function keadaan_(r, o) { return (o ? r.so : r.sc) || ((o ? r.outLengkap : r.ocLengkap) ? 'lengkap' : 'serah'); }
function pilKeadaan(k, label) {
  var t = { serah: ['err', label + ' belum lengkap'], tunggu: ['warn', label + ' menunggu verifikasi'], perbaikan: ['err', label + ' perlu perbaikan'], lengkap: ['ok', label + ' lengkap ✓'] }[k] || ['err', label + ' belum lengkap'];
  return '<span class="st ' + t[0] + '">' + h(t[1]) + '</span>';
}
function tombolKeadaan(r, jenis) {
  var o = jenis === 'output', k = keadaan_(r, o), L = o ? 'Output' : 'Outcome', n = o ? r.pbOut : r.pbOc;
  (S.rwById = S.rwById || {})[r.ID] = r;
  if (k === 'lengkap') return '<div class="btn-serah ok" role="status"><i class="ti-ikon">✓</i><span>' + L + ' lengkap<small>' + (o && r.anggap ? 'Dianggap lengkap (sebelum SIPENA)' : 'Sudah diverifikasi Tim Verifikator') + '</small></span></div>';
  if (k === 'tunggu') return '<button class="btn-serah tunggu" onclick="lihatSerahan(\'' + h(r.ID) + '\',' + (o ? 1 : 0) + ')"><i class="ti-ikon">⏳</i><span>' + L + ' sudah diserahkan<small>Menunggu verifikasi Tim Verifikator</small></span><i class="ti-panah">👁</i></button>';
  if (k === 'perbaikan') return '<button class="btn-serah pb" onclick="bukaPbSerah(\'' + h(r.ID) + '\',\'' + jenis + '\')"><i class="ti-ikon">✎</i><span>Perbaikan ' + L + '<small>' + (n || 1) + ' berkas perlu diperbaiki</small></span><i class="ti-panah">→</i></button>';
  if (o && !r.bisaOutput && r.outKunci) return '<div class="btn-serah kunci" role="status"><i class="ti-ikon">🔒</i><span>Serahkan Output<small>Dibuka ' + h(r.outKunci) + '</small></span></div>';   // v1.35: H+3 Seminar Hasil
  if (o && !r.bisaOutput) return '<div class="btn-serah kunci" role="status"><i class="ti-ikon">🔒</i><span>Serahkan Output<small>Penyerahan ' + h(r.Tahun) + ' sudah ditutup</small></span></div>';   // v1.36
  if (o && r.siapOutput && r.siapOutput.length) return '<button class="btn-serah" onclick="cekSiapOutput(\'' + h(r.ID) + '\')"><i class="ti-ikon">⬆</i><span>Serahkan Output<small>Laporan, artikel, HKI, dll.</small></span><i class="ti-panah">→</i></button>';   // v1.22
  if (!o && ocTerkunci(r)) return tombolOcKunci(r);   // v1.32
  return tombolBesar(jenis, o ? r.linkOutput : r.linkOutcome, r.No_Registrasi);
}
function tombolBerjalan(r) {
  if (r.Sumber_Dana !== 'DIPA UIN Ar-Raniry') return '<span class="muted" style="font-size:12.5px">Penyerahan Output/Outcome lewat SIPENA hanya untuk sumber dana DIPA UIN Ar-Raniry.</span>';
  return tombolKeadaan(r, 'output') + tombolKeadaan(r, 'outcome');
}
/** Daftar berkas yang sudah diserahkan beserta statusnya */
function lihatSerahan(id, o) {
  var r = (S.rwById || {})[id];
  if (!r) return;
  var list = (o ? r.out : r.oc) || [];
  var tanda = { ok: ['ok', '✓ Diterima'], wt: ['warn', 'Menunggu verifikasi'], no: ['abu', 'Belum diserahkan'] };
  bukaModal((o ? 'Output' : 'Outcome') + ' yang sudah diserahkan', '<p class="muted" style="margin-top:0">' + h(r.Judul) + ' (' + h(r.Tahun) + ')</p>' +
    list.map(function (b) { var t = tanda[b.st] || tanda.no; return '<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--garis)"><span>' + h(b.t) + '</span><span class="st ' + t[0] + '">' + t[1] + '</span></div>'; }).join('') +
    '<p class="muted" style="font-size:12.5px;margin-bottom:0">Hasil pemeriksaan Tim Verifikator dikirim lewat email dan tampil di sini.</p>');
}
/** Tombol Perbaikan: satu berkas → langsung buka form; beberapa berkas → ke kartu perbaikan di Beranda */
function bukaPbSerah(id, kat) {
  var list = (S.pbList || []).filter(function (x) { return x.ID === id && x.Kategori === kat; });
  if (list.length === 1) { if (list[0].link) window.open(list[0].link, '_blank'); else bukaPerbaikan(list[0].Kode); return; }
  var el = document.querySelector('.card.peringatan');
  if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  buka('pberanda');
}
/* Riwayat Penelitian Saya: tombol kecil mengikuti keadaan yang sama */
function tombolKecilKeadaan(r, jenis) {
  var o = jenis === 'output', k = keadaan_(r, o), L = o ? 'Output' : 'Outcome', link = o ? r.linkOutput : r.linkOutcome;
  (S.rwById = S.rwById || {})[r.ID] = r;
  if (k === 'lengkap') return '';
  if (k === 'tunggu') return '<button class="btn kecil" onclick="lihatSerahan(\'' + h(r.ID) + '\',' + (o ? 1 : 0) + ')">Lihat ' + L + ' yang diserahkan</button>';
  if (k === 'perbaikan') return '<button class="btn kecil bahaya" onclick="bukaPbSerah(\'' + h(r.ID) + '\',\'' + jenis + '\')">Perbaikan ' + L + '</button>';
  if (o && !r.bisaOutput && r.outKunci) return '<span class="btn kecil kunci-oc">🔒 Serahkan Output: dibuka ' + h(r.outKunci) + '</span>';   // v1.35
  if (o && !r.bisaOutput) return '';
  if (o && r.siapOutput && r.siapOutput.length) return '<button class="btn kecil" onclick="cekSiapOutput(\'' + h(r.ID) + '\')">Serahkan Output</button>';   // v1.22
  if (!o && ocTerkunci(r)) return tombolOcKunci(r, true);   // v1.32
  return '<a class="btn kecil" target="_blank" rel="noopener" href="' + h(link || '#') + '"' + (link ? '' : ' onclick="event.preventDefault();bukaFormReg(\'' + jenis + '\',\'' + h(r.No_Registrasi) + '\')"') + '>Serahkan ' + L + '</a>';
}
/* v1.19: Surat Pernyataan Penyelesaian Outcome (di atas tombol Serahkan Output) */
function kotakSuratOc(r) {
  if (!r || !r.suratOutcome || keadaan_(r, true) === 'lengkap') return '';
  return '<div class="surat-oc"><span>📄 <b>Surat Pernyataan Penyelesaian Outcome</b><br><span class="muted">Unduh, tandatangani di atas materai 10.000, lalu unggah di halaman terakhir form Output.</span></span>' +
    '<button class="btn kecil primer" onclick="unduhDok(this,\'suratoutcome\',\'' + h(r.ID) + '\')">⬇ Unduh surat</button></div>';
}
/* v1.19: tombol Serahkan mengikuti keadaan (sama dengan Beranda) di menu Penelitian Litapdimas */
function serahDari(d, id, cadangan) {
  var r = (d.riwayatSemua || []).filter(function (x) { return x.ID === id && x.sumber === 'lit'; })[0];
  if (!r) return '<div class="serah-baris">' + tombolSerahkan(cadangan) + '</div>';
  if (r.Sumber_Dana !== 'DIPA UIN Ar-Raniry') return '';
  return kotakSuratOc(r) + kotakSiapOutput(r) + '<div class="serah-baris">' + tombolBerjalan(r) + '</div>';
}
/* v1.19: Outcome lewat batas menahan Konfirmasi Kelulusan */
function kartuLewat(d) {
  var rows = d.outcomeLewat || [];
  if (!rows.length) return '';
  return '<div class="card peringatan lewat"><div class="pw-judul">⛔ Konfirmasi Kelulusan akan ditolak</div><div class="pw-seru">Outcome penelitian berikut sudah lewat batas. Konfirmasi Kelulusan baru akan ditolak otomatis sampai Outcome selesai, atau sampai diizinkan Tim Puslitpen. Silakan hubungi Tim Puslitpen LP2M.</div>' +
    rows.map(function (r) { return '<div class="pw-butir no">✗ ' + h(r.Judul) + ' (' + h(r.Tahun) + ', ' + h(r.Peran) + ') — batas ' + h(r.Batas) + '</div>'; }).join('') + '</div>';
}
function kartuBerjalan(d, p0) {
  S.pbList = d.perbaikan || [];
  var rows = (d.riwayatSemua || []).filter(berjalan_);
  if (!rows.length) return p0 ? '<div class="card"><h2 class="sec">Penelitian terbaru</h2><b>' + h(p0.Revisi_Judul || p0.Judul) + '</b><p class="muted">' + h(p0.Tahun) + ' · ' + h(p0.Klaster) + ' · Rp ' + h(p0.Jumlah_Biaya) + '</p>' + track(p0.Tahap) + '<div class="note ok" style="margin-top:10px">Output dan Outcome seluruh penelitian Anda sudah lengkap.</div></div>'
    : '<div class="kosong">Belum ada penelitian yang tercatat atas NIDN Anda.</div>';
  return '<div class="card"><h2 class="sec">Penelitian berjalan (' + rows.length + ')</h2>' + rows.map(function (r, i) {
    return '<div class="berjalan"' + (i ? ' style="border-top:1px solid var(--garis);padding-top:14px;margin-top:14px"' : '') + '><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px"><span class="st abu">' + h(r.Tahun) + '</span><span class="st ' + (r.Peran === 'Ketua' ? 'ok' : 'info') + '">' + h(r.Peran) + '</span>' + pilKeadaan(keadaan_(r, true), 'Output') + pilKeadaan(keadaan_(r, false), 'Outcome') + '</div>' +
      '<b>' + h(r.Judul) + '</b><p class="muted">' + h(r.Klaster) + (r.Dana ? ' · Rp ' + h(r.Dana) : '') + (r.Peran !== 'Ketua' ? ' · Ketua: ' + h(r.Ketua) : '') + (r.batasOutcome && !r.ocLengkap ? ' · Batas Outcome: <b>' + h(r.batasOutcome) + '</b>' : '') + '</p>' + (r.tahapInfo ? trackV2(r.tahapInfo) : track(r.Tahap)) +
      kotakSuratOc(r) + kotakSiapOutput(r) + '<div class="serah-baris">' + tombolBerjalan(r) + '</div></div>';
  }).join('') + '</div>';
}
function kartuKelulusan(d) {
  var rows = d.kelulusanPerbaikan || [];
  if (!rows.length) return '';
  return '<div class="card peringatan" style="border-left-color:var(--err)"><div class="pw-judul" style="color:var(--err)">⚠ Konfirmasi Kelulusan perlu diperbaiki</div>' + rows.map(function (r) {
    return '<div style="margin-top:8px"><b>' + h(r.Judul || r.No_Registrasi) + '</b> <span class="muted">(No. Reg. ' + h(r.No_Registrasi) + ')</span><div style="color:var(--err);margin:4px 0">Alasan: ' + h(r.Alasan) + '</div>' +
      (r.Batas ? '<div class="muted" style="font-size:13px">Batas perbaikan: <b>' + h(tglID(r.Batas)) + '</b></div>' : '') +
      '<a class="btn primer kecil" style="margin-top:8px;display:inline-block" target="_blank" rel="noopener" href="' + h(r.link) + '">Perbaiki Konfirmasi Kelulusan →</a><div class="muted" style="font-size:12px;margin-top:4px">Isian sebelumnya sudah terisi. Unggah ulang scan buku rekening dan NPWP.</div></div>';
  }).join('') + '</div>';
}
function tglID(v) { var b = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + b[Number(m[2]) - 1] + ' ' + m[1] : String(v); }
function kartuAbstrak(d) {
  var rows = (d.riwayatSemua || []).filter(function (r) { return r.bisaAbstrak && !String(r.Abstrak || '').trim() && !(r.absAju && r.absAju.status === 'Menunggu'); });   // v1.15 · v1.27: yang menunggu verifikasi tidak diingatkan
  if (!rows.length) return '';
  var th = []; rows.forEach(function (r) { if (th.indexOf(r.Tahun) < 0) th.push(r.Tahun); });
  var teksTh = th.length > 1 ? th.slice(0, -1).join(', ') + ' dan ' + th[th.length - 1] : th[0];
  S.absRows = rows;
  return '<div class="card peringatan abs-kartu"><div class="pw-judul">📝 Abstrak belum diisi</div><div style="margin:2px 0 8px">Penelitian Anda tahun <b>' + h(teksTh) + '</b> belum punya abstrak dan keyword. Abstrak tampil di Portal Publik.</div>' +
    rows.slice(0, 8).map(function (r, i) {
      return '<div class="abs-baris"><span><b>' + h(r.Tahun) + '</b> · ' + h(r.Judul) + (r.absAju && r.absAju.status === 'Ditolak' ? '<br><span style="color:var(--err);font-size:12.5px">Perlu diperbaiki · Alasan Tim Puslitpen: ' + h(r.absAju.alasan) + '</span>' : '') + '</span><button class="btn kecil primer" onclick="formAbstrak(S.absRows[' + i + '])">' + (r.absAju && r.absAju.status === 'Ditolak' ? 'Perbaiki' : 'Lengkapi') + '</button></div>';
    }).join('') + (rows.length > 8 ? '<div class="muted" style="font-size:12.5px;margin-top:6px">dan ' + (rows.length - 8) + ' penelitian lain · <a href="#" onclick="event.preventDefault();buka(\'priwayatpen\')">lihat semua</a></div>' : '') + '</div>';
}
function formAbstrak(r) {
  S.absEdit = r;
  var aj = r.absAju || null;   // v1.27: isi yang menunggu / ditolak
  bukaModal('Abstrak & Keyword · ' + r.Tahun, '<p style="margin:0 0 10px"><b>' + h(r.Judul) + '</b></p>' +
    (aj && aj.status === 'Ditolak' ? '<div class="note err" style="margin-bottom:10px"><b>Perlu diperbaiki.</b> Alasan Tim Puslitpen: ' + h(aj.alasan) + '</div>' : aj && aj.status === 'Menunggu' ? '<div class="note" style="margin-bottom:10px">Abstrak sebelumnya <b>menunggu verifikasi</b> Tim Puslitpen. Anda masih bisa mengubahnya.</div>' : '') +
    '<label class="f">Abstrak' + wajib() + '<textarea class="i" id="ab-a" style="min-height:200px" oninput="$(\'ab-err\').textContent=\'\';hitungKw()">' + h(aj ? aj.teks : (r.Abstrak || '')) + '</textarea><span class="muted" style="font-size:12px">Tulis abstrak saja, tanpa keyword atau kata kunci.</span></label>' +
    '<label class="f" style="margin-top:10px">Keyword' + wajib() + '<input class="i" id="ab-k" value="' + h(aj ? aj.kw : (r.Keywords || '')) + '" placeholder="pendidikan Islam, moderasi beragama, madrasah" oninput="$(\'ab-err\').textContent=\'\';hitungKw()"><span class="muted" style="font-size:12px" id="ab-n">3 sampai 5 keyword, dipisahkan koma.</span></label>' +
    '<div id="ab-err" style="color:var(--err);font-size:13px;margin-top:8px"></div>' +
    '<div style="margin-top:12px;display:flex;gap:8px"><button class="btn primer" id="ab-btn" onclick="simpanAbstrakKlik()">Simpan</button><button class="btn" onclick="tutupModal()">Batal</button></div>' +
    '<p class="muted" style="font-size:12px;margin:10px 0 0">Setelah disimpan, abstrak <b>diverifikasi Tim Puslitpen</b> lebih dulu, lalu tampil di Portal Publik bila diterima.</p>');
  hitungKw();
}
function kwList_(v) { return String(v || '').split(/\s*[,;]\s*/).map(function (x) { return x.trim(); }).filter(String); }
function hitungKw() { var n = kwList_($('ab-k').value).length; $('ab-n').textContent = n ? n + ' keyword' + (n < 3 || n > 5 ? ' · harus 3 sampai 5' : ' ✓') : '3 sampai 5 keyword, dipisahkan koma.'; }
function cekAbstrakKlien(a, k) {
  a = String(a || '').trim(); var n = kwList_(k).length;
  if (!a) return 'Abstrak wajib diisi.';
  if (/key ?word|kata ?kunci/i.test(a)) return 'Abstrak tidak boleh memuat keyword atau kata kunci. Tulis keyword di kolom Keyword.';
  if (a.length < 50) return 'Abstrak terlalu pendek.';
  if (n < 3 || n > 5) return 'Keyword harus 3 sampai 5, dipisahkan dengan koma (sekarang ' + n + ').';
  return '';
}
function simpanAbstrakKlik() {
  var r = S.absEdit, a = $('ab-a').value, k = $('ab-k').value, g = cekAbstrakKlien(a, k);
  if (g) { $('ab-err').textContent = g; return; }
  $('ab-btn').disabled = true; $('ab-btn').textContent = 'Menyimpan…';
  run('simpanAbstrak', r.sumber, r.ID, a, k).then(function (x) {
    tutupModal(); toast(x && x.menunggu ? 'Abstrak tersimpan dan menunggu verifikasi Tim Puslitpen.' : 'Abstrak tersimpan.'); S.pd = null; S.rwSaya = null; buka(S.view);
  }).catch(function (e) { $('ab-btn').disabled = false; $('ab-btn').textContent = 'Simpan'; $('ab-err').textContent = (e && e.message) || String(e); });
}
VIEWS.priwayatpen = function () {
  loading();
  dataPeneliti(true).then(function (d) {
    var all = d.riwayatSemua || [], f = S.f.rws = S.f.rws || { peran: '', sd: '', tahun: '' };
    S.pbList = d.perbaikan || [];
    var sdList = [], thList = [];
    all.forEach(function (r) { if (sdList.indexOf(r.Sumber_Dana) < 0) sdList.push(r.Sumber_Dana); if (thList.indexOf(r.Tahun) < 0) thList.push(r.Tahun); });
    var rows = all.filter(function (r) { return (!f.peran || r.Peran === f.peran) && (!f.sd || r.Sumber_Dana === f.sd) && (!f.tahun || r.Tahun === f.tahun); });
    S.rwSaya = rows;
    var ket = all.filter(function (r) { return r.Peran === 'Ketua'; }).length;
    var pilih = function (k, label, list, val) { return '<select class="i" style="max-width:220px" onchange="S.f.rws.' + k + '=this.value;VIEWS.priwayatpen()">' + opsi(list, val, label) + '</select>'; };
    setMain('<div class="stack"><div class="grid">' +
      statCard('Semua penelitian', all.length, ket + ' ketua · ' + (all.length - ket) + ' anggota', "S.f.rws={};VIEWS.priwayatpen()") +
      statCard('Litapdimas', all.filter(function (r) { return r.sumber === 'lit'; }).length, 'DIPA', "S.f.rws={sd:'DIPA UIN Ar-Raniry'};VIEWS.priwayatpen()") +
      statCard('Mandiri & Lainnya', all.filter(function (r) { return r.sumber === 'lain'; }).length, 'dilaporkan sendiri', "buka('pmandiri')") +
      statCard('Belum ada abstrak', all.filter(function (r) { return r.bisaAbstrak && !String(r.Abstrak || '').trim(); }).length, 'data lama · klik Isi abstrak', "") + '</div>' +
      '<div class="card"><div class="bar" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><div style="display:flex;gap:8px;flex-wrap:wrap">' +
      pilih('peran', 'Semua peran', ['Ketua', 'Anggota'], f.peran) + pilih('sd', 'Semua sumber dana', sdList, f.sd) + pilih('tahun', 'Semua tahun', thList, f.tahun) + '</div>' +
      '<div style="display:flex;gap:8px">' + tombolUnduh('riwayat_saya', '{}') + '</div></div>' +
      (rows.length ? rows.map(function (r, i) {
        var lit = r.sumber === 'lit';
        return '<div class="rw-saya"><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px"><span class="st abu">' + h(r.Tahun) + '</span><span class="st ' + (r.Peran === 'Ketua' ? 'ok' : 'info') + '">' + h(r.Peran) + '</span><span class="st abu">' + h(r.Klaster) + '</span><span class="st info">' + h(r.Sumber_Dana) + '</span></div>' +
          '<b>' + h(r.Judul) + '</b><p class="muted" style="margin:4px 0 8px">' + (r.No_Registrasi ? 'No. Registrasi ' + h(r.No_Registrasi) + ' · ' : '') + (r.Peran !== 'Ketua' ? 'Ketua: ' + h(r.Ketua) + ' · ' : '') + (r.Dana ? 'Rp ' + h(r.Dana) : '') + '</p>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (lit ? st(r.Tahap || '-') + pilKeadaan(keadaan_(r, true), 'Output') + pilKeadaan(keadaan_(r, false), 'Outcome') : (r.Status === 'Disetujui' ? '<span class="st ok">Disetujui · tampil di portal</span>' : r.Status === 'Ditolak' ? '<span class="st err">Ditolak</span>' : '<span class="st warn">Menunggu verifikasi</span>')) +
          (r.absAju && r.absAju.status === 'Menunggu' ? '<span class="st warn">Abstrak menunggu verifikasi</span>' : r.absAju && r.absAju.status === 'Ditolak' ? '<span class="st err">Abstrak perlu diperbaiki</span>' : String(r.Abstrak || '').trim() ? '<span class="st ok">Abstrak ✓</span>' : r.bisaAbstrak ? '<span class="st err">Abstrak belum diisi</span>' : '') + '</div>' +   // v1.27
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' + (lit && r.Peran === 'Ketua' ? '<button class="btn kecil" onclick="detailPen(\'' + r.ID + '\')">Detail</button>' : '') +
          (r.bisaAbstrak ? '<button class="btn kecil' + (String(r.Abstrak || '').trim() ? '' : ' primer') + '" onclick="formAbstrak(S.rwSaya[' + i + '])">' + (String(r.Abstrak || '').trim() ? 'Ubah abstrak' : 'Isi abstrak') + '</button>' : '<span class="muted" style="font-size:12.5px;align-self:center">Abstrak diisi saat Serahkan Output</span>') +
          '</div>' + (lit && r.Sumber_Dana === 'DIPA UIN Ar-Raniry' && (!r.outLengkap || !r.ocLengkap) ? kotakSuratOc(r) + kotakSiapOutput(r) + '<div class="serah-baris">' + tombolBerjalan(r) + '</div>' : '') + '</div>';   // v1.19: tombol sesuai keadaan
      }).join('') : '<div class="kosong">Tidak ada penelitian untuk saringan ini.</div>') + '</div></div>');
  }).catch(gagal);
};
VIEWS.pberanda = function () {
  loading();
  dataPeneliti(true).then(function (d) {
    var p = d.penelitian[0];
    var tolak = d.pengajuan.filter(function (g) { return g.Status === 'Ditolak'; });
    setMain('<div class="stack">' + kotakSambutan(ringkasPeneliti(d)) + bannerBatas(d) + kartuKelulusan(d) + kartuLewat(d) + kartuPerbaikan(d) + kartuPeringatan(d) + kartuAbstrak(d) + kartuRingkasan(d) + kartuTanggalPenting(d) + '<div class="grid">' +
      statCard('Penelitian saya', (d.riwayatSemua || []).length, (d.riwayatSemua || []).filter(function (r) { return r.Peran === 'Ketua'; }).length + ' ketua · ' + (d.riwayatSemua || []).filter(function (r) { return r.Peran !== 'Ketua'; }).length + ' anggota', "buka('priwayatpen')") +
      statCard('Pengajuan diproses', d.pengajuan.filter(function (g) { return g.Status === 'Menunggu'; }).length, 'menunggu verifikasi', "buka('priwayat')") +
      statCard('Dokumen terbit', d.dokumen.length, 'siap diunduh PDF', "buka('priwayat')") +
      statCard('Luaran terverifikasi', d.luaran.filter(function (l) { return l.Terverifikasi === 'YA'; }).length, d.luaran.filter(function (l) { return l.Publik === 'YA'; }).length + ' tampil di portal publik', "buka('ppenelitian')") + '</div>' +
      kartuBerjalan(d, p) +
      (tolak.length ? '<div class="card"><h2 class="sec">Perlu diperbaiki</h2>' + tolak.map(function (g) { return '<div class="note err" style="margin-bottom:8px"><b>' + h(g.Jenis) + ' ditolak.</b> Alasan: ' + h(g.Alasan) + '</div>'; }).join('') + '</div>' : '') + '</div>');
  }).catch(gagal);
};
VIEWS.ppenelitian = function () {
  loading();
  dataPeneliti().then(function (d) {
    S.pbList = d.perbaikan || [];   // v1.19: tombol Perbaikan Output/Outcome
    // v1.35: satu daftar (ketua & anggota), terbaru di atas; label Tahun · Peran · Klaster tetap
    var lit = (d.riwayatSemua || []).filter(function (r) { return r.sumber === 'lit'; });
    if (!lit.length) lit = d.penelitian.map(function (p) { return Object.assign({ Peran: 'Ketua', Judul: p.Revisi_Judul || p.Judul, Dana: p.Jumlah_Biaya, _lama: 1 }, p); })
      .concat((d.anggotaDari || []).map(function (r) { return Object.assign({ Peran: 'Anggota', _lama: 1 }, r); }));
    lit.sort(function (a, b) { return (Number(b.Tahun) || 0) - (Number(a.Tahun) || 0); });
    var nK = lit.filter(function (r) { return r.Peran === 'Ketua'; }).length;
    var pd = {}; d.penelitian.forEach(function (p) { pd[p.ID] = p; });
    var kartu = function (r) {
      var p = pd[r.ID] || {}, ketua = r.Peran === 'Ketua', kontrak = r.No_Kontrak || p.No_Kontrak;
      (S.rwById = S.rwById || {})[r.ID] = r;
      return '<div class="card pp-kartu"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px"><span class="st abu">' + h(r.Tahun) + '</span><span class="st ' + (ketua ? 'ok' : 'info') + '">' + h(r.Peran) + '</span><span class="st ' + (ketua ? 'info' : 'abu') + '">' + h(r.Klaster) + '</span></div>' +
        '<b>' + h(r.Judul) + '</b><p class="muted">' + (ketua ? '' : 'Ketua: ' + h(r.Ketua) + ' · ') + 'No. Registrasi ' + h(r.No_Registrasi) + (r.Dana ? ' · Rp ' + h(r.Dana) : '') + (kontrak ? ' · Kontrak No. ' + h(kontrak) : '') + '</p>' +
        (r.tahapInfo ? trackV2(r.tahapInfo) : track(r.Tahap)) +
        '<p class="pp-dana"><b>Sumber Dana:</b> ' + h(r.Sumber_Dana || 'DIPA UIN Ar-Raniry') + ' TA ' + h(r.Tahun) + '</p>' +
        (r.out && r.Sumber_Dana === 'DIPA UIN Ar-Raniry' ? '<div class="pp-chip">' + (r.lbLama ? '<span class="chip lama" title="Output diserahkan sebelum Logbook diwajibkan">✓ Logbook (dianggap lengkap)</span>' : '') + r.out.filter(function (b) { return b.st !== 'no'; }).map(function (b) {
          return r.anggap && !(r.asliOut && r.asliOut[b.t]) ? '<span class="chip lama" title="Dianggap lengkap: diserahkan sebelum SIPENA">✓ ' + h(b.t) + '</span>' : chipLuaran(b.t, b.st, r.ID, 'output');   // v1.36
        }).join('') + '</div>' + (r.anggap ? '<p class="muted" style="font-size:12px;margin:4px 0 0">Output ' + h(r.Tahun) + ' dianggap lengkap (diserahkan sebelum SIPENA).</p>' : '') : '') +
        (r._lama ? serahDari(d, r.ID, r) : kotakSuratOc(r) + kotakSiapOutput(r) + (r.Sumber_Dana === 'DIPA UIN Ar-Raniry' ? '<div class="serah-baris tiga">' + tombolBerjalan(r) + tombolLuaranSaya(r) + '</div>' : '<div class="serah-baris">' + tombolBerjalan(r) + '</div>') + kotakArsip(r)) +
        (ketua ? '<div style="margin-top:10px"><button class="btn kecil" onclick="detailPen(\'' + h(r.ID) + '\')">Lihat detail</button></div>' : '') + '</div>';
    };
    setMain(bannerBatas(d) + kartuPerbaikan(d) + kartuPeringatan(d) + kartuTanggalPenting(d) +
      '<div class="card"><div class="bar" style="justify-content:space-between"><span class="muted">' + lit.length + ' penelitian · ' + nK + ' sebagai ketua · ' + (lit.length - nK) + ' sebagai anggota</span><div style="display:flex;gap:8px">' + tombolUnduh('riwayat_saya', '{}') + '</div></div>' +
      (lit.length ? lit.map(kartu).join('') : '<div class="kosong">Belum ada penelitian yang tercatat atas NIDN Anda. Bila ada yang terlewat, hubungi Tim Puslitpen.</div>') + '</div>');
  }).catch(gagal);
};
/* v1.35: batang tahapan baru (penelitian 2026 ke atas) */
function trackV2(t) {
  var sel = function (x) { var c = x.n === 'Selesai' && x.st === 'ok' ? 'sel' : (x.st || ''); return '<div class="s ' + c + '"><i></i>' + h(x.n) + (x.tg ? '<small class="tg">' + h(x.tg) + '</small>' : '') + '</div>'; };
  var L = t.langkah, kini = L.filter(function (x) { return x.st === 'kini'; })[0];
  var tg = [L[4].tg ? 'Seminar Antara ' + L[4].tg : '', L[5].tg ? 'Seminar Hasil ' + L[5].tg : '', L[6].tg ? L[6].tg.replace(/^batas/, 'Batas Output') : ''].filter(String).join(' · ');
  var oc = t.oc && t.oc.length ? '<div class="tp-oc"><b>Outcome:</b>' + t.oc.map(function (o) {
    return '<span class="p ' + o.st + '">' + (o.st === 'ok' ? '✓ ' : o.st === 'wt' ? '⏳ ' : '– ') + h(o.n) + '<em> · ' + (o.st === 'ok' ? 'terverifikasi' : o.st === 'wt' ? 'menunggu verifikasi' : 'belum') + '</em></span>';
  }).join('') + (t.ocInfo ? '<span class="muted">' + h(t.ocInfo) + '</span>' : '') + '</div>' : '';
  return '<div class="tp">' + L.slice(0, 3).map(sel).join('') + '<div class="pel">' + L.slice(3, 6).map(sel).join('') + '<div class="judul">Pelaksanaan</div></div>' + L.slice(6).map(sel).join('') + '</div>' +
    '<div class="tp-hp"><div class="bt">' + L.map(function (x) { return '<i class="' + (x.n === 'Selesai' && x.st === 'ok' ? 'sel' : (x.st || '')) + '"></i>'; }).join('') + '</div><div class="tp-hp-t"><b>Tahap: ' + h(t.teks) + '</b> (' + t.posisi + ' dari ' + t.total + ')' + (tg ? '<br><span class="muted">' + h(tg) + '</span>' : '') + '</div></div>' + oc;
}
/* v1.35: kartu Tanggal Penting (hanya bila Konfirmasi Kelulusan sudah diterima) */
function kartuTanggalPenting(d) {
  return (d.tanggalPenting || []).map(function (k) {
    return '<div class="card tgl-penting"><h2 class="sec">📅 Tanggal Penting Pelaksanaan Penelitian Tahun ' + h(k.tahun) + '</h2>' +
      '<p class="muted" style="margin:0 0 2px">' + h(k.judul) + ' · ' + h(k.reg) + '</p>' + (k.masa ? '<p style="margin:0 0 8px;font-size:14px"><b>Masa pelaksanaan:</b> ' + h(k.masa) + (k.lama ? ' · ' + h(k.lama) + ' bulan' : '') + '</p>' : '') +
      k.rows.map(function (r) {
        return '<div class="tp-baris ' + (r.st || '') + '"><span>' + (r.st === 'ok' ? '✓' : r.st === 'kini' ? '▶' : '○') + ' <b>' + h(r.n) + '</b></span><span>' + h(r.tgl) + (r.st === 'kini' ? ' <span class="chip wt">' + (r.sisa ? r.sisa + ' hari lagi' : 'hari ini') + '</span>' : '') + '</span></div>';
      }).join('') + '<p class="muted" style="font-size:12px;margin:8px 0 0">Bila Tim Puslitpen mengubah tanggal di Pengaturan Tahun, kartu ini ikut berubah.</p></div>';
  }).join('');
}
/* v1.35: tombol ke-3 "Luaran Diserahkan" */
function tombolLuaranSaya(r) {
  var n = Number(r.nSerah) || 0;   // v1.36: hanya yang benar-benar masuk lewat SIPENA
  if (!n) return '<div class="btn-serah ld nol" role="status"><i class="ti-ikon">📋</i><span>Luaran Diserahkan (0)<small>' + (r.anggap ? 'Belum ada yang lewat SIPENA' : 'Belum ada') + '</small></span></div>';
  return '<button class="btn-serah ld" onclick="luaranSaya(\'' + h(r.ID) + '\')"><i class="ti-ikon">📋</i><span>Luaran Diserahkan (' + n + ')<small>Lihat & unduh file</small></span><i class="ti-panah">→</i></button>';
}
/* v1.36: arsip Output 2025 (disarankan, tanpa verifikasi): ketua, anggota, dan Tim Puslitpen */
function kotakArsip(r) {
  if (!r.arsip) return '';
  var a = r.arsip;
  return '<div class="arsip-kotak"><span>📁 <b>' + (a.ada >= a.total ? 'Arsip Output ' + h(a.tahun) + ' lengkap' : 'Lengkapi arsip Output ' + h(a.tahun) + ' (disarankan)') + ':</b> Laporan Lengkap, Laporan Keuangan, Executive Summary · <b>' + a.ada + ' dari ' + a.total + '</b></span>' +
    '<button class="btn kecil" onclick="bukaArsip(\'' + h(r.ID) + '\')">' + (a.ada ? 'Lihat / ganti arsip' : 'Unggah arsip') + '</button></div>';
}
function bukaArsip(pid, dariAdmin) {
  S.arsipAdmin = !!dariAdmin;
  bukaModal('📁 Arsip Output', '<div class="loading">Memuat…</div>');
  run('arsipOutput', pid).then(function (r) { gambarArsip(pid, r); }).catch(gagal);
}
function gambarArsip(pid, r) {
  $('modal-title').textContent = '📁 Arsip Output ' + r.tahun;
  $('modal-body').innerHTML = '<p class="muted" style="margin-top:0">' + h(r.judul) + ' · ' + h(r.reg) + '</p>' + r.rows.map(function (x, i) {
    var f = x.file;
    return '<div class="bk-baris" style="border-bottom:1px solid var(--garis);padding:10px 0"><span><b>' + h(x.jenis) + '</b><br><span class="muted" style="font-size:12.5px">' +
      (f ? '✓ ' + h(f.nama) + (f.ukuran ? ' · ' + ukuranTeks(f.ukuran) : '') + (x.arsip ? ' · diunggah ' + h(x.waktu) + (x.oleh ? ' oleh ' + h(x.oleh) : '') : ' · diserahkan lewat Form Output') : 'Belum diunggah') + '</span></span><span class="bk-aksi">' +
      (f && !f.hilang ? '<button class="btn kecil" onclick="aksiBerkas(this,\'' + h(f.id) + '\',\'' + h(pid) + '\',1)">👁 Lihat</button>' : '') +
      (r.bisaUnggah && !x.lewatSipena ? '<label class="btn kecil' + (f ? '' : ' primer') + '" style="cursor:pointer">' + (f ? 'Ganti' : '↑ Pilih PDF') + '<input type="file" accept="application/pdf" style="display:none" onchange="kirimArsip(this,\'' + h(pid) + '\',' + i + ',' + (f ? 1 : 0) + ')"></label>' : '') + '</span></div>';
  }).join('') + '<div id="arsip-st" class="muted" style="font-size:12.5px;margin-top:8px"></div>' +
    '<p class="muted" style="font-size:12px;margin-bottom:0">Arsip disarankan agar laporan penelitian tersimpan rapi di SIPENA. PDF maks. 10 MB per berkas. Arsip tidak diverifikasi dan tidak memengaruhi status Output. <b>Ganti</b> langsung menggantikan file lama (file lama dibuang ke Sampah Drive).</p>';
  S.arsipRows = r.rows;
}
function kirimArsip(inp, pid, i, ganti) {
  var f = inp.files[0], jenis = S.arsipRows[i].jenis;
  if (!f) return;
  if (f.size > 10485760) { toast('Ukuran PDF melebihi 10 MB.', true); inp.value = ''; return; }
  if (ganti && !confirm('Ganti ' + jenis + '? File lama akan dihapus (dibuang ke Sampah Drive).')) { inp.value = ''; return; }
  $('arsip-st').textContent = 'Mengunggah ' + jenis + '…';
  [].forEach.call(document.querySelectorAll('#modal-body input[type=file]'), function (x) { x.disabled = true; });
  var rd = new FileReader();
  rd.onload = function () {
    run('unggahArsipOutput', pid, jenis, { nama: f.name, mime: 'application/pdf', b64: String(rd.result).split(',')[1] }).then(function (r) {
      toast(jenis + (ganti ? ' diganti.' : ' tersimpan.')); gambarArsip(pid, r);
      S.pd = null; if (S.view === 'ppenelitian') VIEWS.ppenelitian();
    }).catch(function (e) { gagal(e); [].forEach.call(document.querySelectorAll('#modal-body input[type=file]'), function (x) { x.disabled = false; }); $('arsip-st').textContent = ''; });
  };
  rd.readAsDataURL(f);
}
function luaranSaya(pid) {
  bukaModal('Luaran Diserahkan', '<div class="loading">Memuat…</div>');
  run('luaranDiserahkan', pid).then(function (r) {
    var tanda = { ok: ['ok', 'Terverifikasi'], wt: ['warn', 'Menunggu verifikasi'], pb: ['err', 'Perlu perbaikan'] };
    $('modal-body').innerHTML = '<p class="muted" style="margin-top:0">' + h(r.judul) + ' · ' + h(r.reg) + ' · ' + h(r.tahun) + '</p>' + (r.rows.length ? r.rows.map(function (x) {
      var t = tanda[x.st] || tanda.wt;
      return '<div class="bk-grup"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span><b>' + h(x.kat + ' · ' + x.jenis) + '</b>' + (x.terbit ? ' <span class="chip ok">SUDAH TERBIT</span>' : '') + (x.judul ? '<br><span class="muted" style="font-size:12.5px">' + h(x.judul) + '</span>' : '') + '</span><span class="st ' + t[0] + '">' + t[1] + '</span></div>' +
        (x.st === 'ok' ? x.files.map(function (f) { return barisBerkas(f, pid); }).join('') + (x.link ? '<div style="margin-top:6px"><a class="btn kecil" target="_blank" rel="noopener" href="' + h(x.link) + '">🔗 ' + (/video/i.test(x.jenis) ? 'Buka video' : 'Terbitan') + '</a></div>' : '') : '') +
        (x.st === 'pb' ? '<div class="rpg-al">Alasan: ' + h(x.alasan) + '</div>' + (x.perbaiki ? '<a class="btn kecil primer" style="margin-top:6px" target="_blank" rel="noopener" href="' + h(x.perbaiki) + '">Perbaiki →</a>' : '') : '') + '</div>';
    }).join('') : '<p class="muted">Belum ada luaran yang diserahkan.</p>') + '<p class="muted" style="font-size:12px;margin-bottom:0">File yang menunggu verifikasi atau ditolak belum dapat diunduh.</p>';
  }).catch(gagal);
}
function pilihReg(d) {
  return '<label class="f" style="max-width:520px">Untuk penelitian<select class="i" id="preg">' + d.penelitian.map(function (p) { return '<option value="' + h(p.No_Registrasi) + '">' + h(p.Tahun + ' · ' + (p.Revisi_Judul || p.Judul).substring(0, 70)) + '</option>'; }).join('') + '<option value="">(belum ada di daftar / isi manual)</option></select></label>';
}
function bukaForm(jenis) {
  var reg = ada('preg') ? $('preg').value : '';
  toast('Membuka Google Form…');
  run('linkForm', jenis, reg).then(function (u) { if (u) window.open(u, '_blank'); else toast('Form belum tersedia. Hubungi Tim Puslitpen.', true); }).catch(gagal);
}
function kartuForm(jenis, judul, ket) {
  return '<button class="card lift link-card" style="text-align:left;cursor:pointer" onclick="bukaForm(\'' + jenis + '\')"><strong>' + judul + '</strong><span class="muted">' + ket + '</span><span style="color:var(--aksen);font-weight:600;font-size:13px">Isi form →</span></button>';
}
VIEWS.pajukan = function () {
  loading();
  dataPeneliti().then(function (d) {
    setMain('<div class="stack"><p class="muted" style="margin:0">Pilih penelitian, lalu pilih layanan. Isian Google Form langsung masuk ke database Puslitpen untuk diverifikasi.</p>' + pilihReg(d) + '<div class="grid">' +
      kartuForm('izin', 'Surat Izin Penelitian', 'Untuk izin ke instansi atau lokasi penelitian') + kartuForm('tugas', 'Surat Tugas Penelitian', 'Untuk ketua dan anggota tim') +
      ((d.outcomeLewat || []).length ? '<div class="card" style="opacity:.75;border-left:4px solid var(--err)"><strong>Konfirmasi Kelulusan</strong><span class="muted" style="display:block;margin-top:4px">Akan ditolak otomatis karena ada Outcome yang lewat batas. Selesaikan Outcome atau hubungi Tim Puslitpen.</span><button class="btn kecil" style="margin-top:8px" onclick="bukaForm(\'kelulusan\')">Sudah diizinkan Tim Puslitpen? Isi form →</button></div>'
        : kartuForm('kelulusan', 'Konfirmasi Kelulusan', 'Konfirmasi sebagai penerima bantuan beserta data rekening dan tim')) + '</div>' + kartuLewat(d) + '</div>');
  }).catch(gagal);
};
VIEWS.pluaran = function () {
  loading();
  dataPeneliti().then(function (d) {
    setMain('<div class="stack">' + pilihReg(d) + '<div class="grid">' + kartuForm('output', 'Serahkan Output', 'Laporan lengkap, draf artikel, bukti submit, executive summary, dokumen kemanfaatan, laporan keuangan, artikel populer/policy brief, HKI') +
      kartuForm('outcome', 'Serahkan Outcome', 'Artikel jurnal (LoA atau terbit), sertifikat HKI, buku') + '</div>' +
      '<div class="card"><h2 class="sec">Luaran yang sudah diserahkan</h2>' + (d.luaran.length ? '<table class="t"><tbody>' + d.luaran.map(function (l) {
        return '<tr><td><b>' + h(l.Judul) + '</b><br><span class="muted">' + h(l.Kategori + ' · ' + l.Jenis + ' · ' + l.Tahun) + '</span></td><td>' + (l.Publik === 'YA' ? '<span class="st pub">Publik</span>' : l.Terverifikasi === 'YA' ? '<span class="st ok">Terverifikasi</span>' : '<span class="st warn">Menunggu verifikasi</span>') + '</td></tr>';
      }).join('') + '</tbody></table>' : '<p class="muted">Belum ada luaran.</p>') + '</div></div>');
  }).catch(gagal);
};
VIEWS.priwayat = function () {
  loading();
  dataPeneliti(true).then(function (d) {
    setMain('<div class="stack"><div class="card"><h2 class="sec">Dokumen saya</h2><p class="muted" style="margin:0 0 6px;font-size:13px">Kontrak, BAST, Surat Izin/Tugas, Lembar Penyerahan Output, dan Surat Pernyataan Penyelesaian Outcome untuk penelitian Anda sebagai ketua maupun anggota. File langsung tersimpan di perangkat Anda. Surat berwarna oranye perlu dicetak dan ditandatangani.</p>' +
      (d.dokumen.length ? dokPerTahun(d.dokumen) : '<p class="muted">Belum ada dokumen terbit.</p>') + '</div>' +
      kartuSkRektor(d.sk || []) + tombolRiwayatPg(d.riwayatPg || []) + '</div>');
  }).catch(gagal);
};
/* v1.36.1: Dokumen Saya per tahun; keterangan menyambung; surat yang perlu dicetak berwarna oranye sampai diunduh */
function titik(t) { t = String(t || '').trim(); return !t ? '' : /[.!?:)]$/.test(t) ? t : t + '.'; }
function dokPerTahun(list) {
  var g = {}, urut = [], kini = String(new Date().getFullYear());
  list.forEach(function (x) { var t = String(x.tahun || '–'); if (!g[t]) { g[t] = []; urut.push(t); } g[t].push(x); });
  urut.sort(function (a, b) { return b.localeCompare(a); });
  return urut.map(function (t) {
    var rows = g[t], perlu = rows.filter(function (x) { return x.perlu && !x.diunduh; }).length, buka = t === kini || perlu > 0 || urut.length === 1;
    return '<details class="dok-thn"' + (buka ? ' open' : '') + '><summary><span><i class="ik">▶</i>Tahun ' + h(t) + '</span><span class="r">' + rows.length + ' dokumen' + (perlu ? ' <span class="dok-tag">' + perlu + ' perlu dicetak</span>' : '') + '</span></summary><div class="isi">' + rows.map(function (x) {
      var oranye = x.perlu && !x.diunduh;
      return '<div class="dok-item' + (oranye ? ' perlu' : '') + '"><div class="dt"><div class="dj"><b>' + h(x.nama) + '</b>' + (oranye ? ' <span class="dok-tag">Perlu dicetak &amp; ditandatangani</span>' : x.perlu ? ' <span class="dok-tag ok">✓ Sudah diunduh ' + h(x.diunduh) + '</span>' : '') + '</div>' +
        '<div class="dm">' + h(titik(x.peran + ' · ' + (x.judul || ''))) + (x.ket ? ' ' + h(titik(x.ket)) : '') + (x.tebal ? ' <b>' + h(titik(x.tebal)) + '</b>' : '') + '</div></div>' +
        '<button class="btn kecil' + (oranye ? ' oranye' : '') + '" onclick="unduhDokSaya(this,\'' + x.jenis + '\',\'' + h(x.id) + '\')">⬇ Unduh</button></div>';
    }).join('') + '</div></details>';
  }).join('');
}
function unduhDokSaya(btn, jenis, id) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('unduhDokumenSaya', jenis, id).then(function (r) {
    btn.disabled = false; btn.textContent = l; simpanKePerangkat(r);
    if (!S.lihat && btn.classList.contains('oranye')) { S.pd = null; setTimeout(function () { if (S.view === 'priwayat') VIEWS.priwayat(); }, 900); }
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
/* v1.36.1: riwayat pengajuan ditampilkan lewat tombol */
function tombolRiwayatPg(rows) {
  return '<button class="rw-tombol" onclick="var x=$(\'rw-isi\'),b=x.hidden;x.hidden=!b;this.querySelector(\'em\').textContent=b?\'▲ Sembunyikan\':\'▼ Tampilkan\'"><span>📜 Lihat detail riwayat pengajuan (' + rows.length + ')</span><em>▼ Tampilkan</em></button><div id="rw-isi" hidden>' + kartuRiwayatPg(rows) + '</div>';
}
/* v1.28: SK Rektor (sama dengan Portal Publik), hanya tahun yang ada nama peneliti */
function kartuSkRektor(sk) {
  if (!sk.length) return '';
  return '<div class="card"><h2 class="sec">SK Rektor</h2><p class="muted" style="margin:0 0 6px;font-size:13px">Sama dengan SK Rektor di Portal Publik. Hanya tampil untuk tahun yang ada nama Anda (ketua atau anggota).</p>' + sk.map(function (x) {
    return '<div class="dok-baris"><span><b>' + h(x.j) + '</b><br><span class="muted" style="font-size:12.5px">' + h(x.t) + (x.k ? ' · ' + h(x.k) : '') + '</span></span><a class="btn kecil" target="_blank" rel="noopener" href="' + h(x.u) + '">⬇ Unduh</a></div>';
  }).join('') + '</div>';
}
/* v1.28: Riwayat pengajuan — satu baris per penelitian per jenis (Output/Outcome) dengan status akhir */
function kartuRiwayatPg(rows) {
  if (!rows.length) return '<div class="card"><h2 class="sec">Riwayat pengajuan</h2><p class="muted">Belum ada pengajuan.</p></div>';
  return '<div class="card"><h2 class="sec">Riwayat pengajuan</h2><div class="tbl-wrap" style="max-height:none"><table class="t rpg" style="min-width:640px"><thead><tr><th>Jenis</th><th>Terakhir diperbarui</th><th>Status akhir</th><th>Dokumen</th></tr></thead><tbody>' + rows.map(function (g, i) {
    var sub = '<div class="muted" style="font-size:12.5px">' + h([g.reg, g.judul || ''].filter(String).join(' · ')) + '</div>';
    if (g.tipe !== 'grup') {
      return '<tr><td><b>' + h(g.Jenis) + (g.tahun && !/Konfirmasi|Ringkasan|Abstrak/.test(g.Jenis) ? ' ' + h(g.tahun) : '') + '</b>' + sub + (g.Alasan && g.Status === 'Ditolak' ? '<div class="rpg-al">Alasan: ' + h(g.Alasan) + '</div>' : '') + '</td><td style="white-space:nowrap">' + h(g.waktu) + '</td><td>' + st(g.Status) + '</td><td>' +
        (g.suratId ? '<button class="btn kecil" onclick="unduhDok(this,\'surat\',\'' + h(g.suratId) + '\')">⬇ Unduh</button>' : g.Status === 'Ditolak' && FORM_ULANG[g.jenisKey] ? '<button class="btn kecil" onclick="bukaFormUlang(\'' + g.jenisKey + '\',\'' + h(g.reg) + '\')">Ajukan ulang →</button>' : '<span class="muted">–</span>') + '</td></tr>';
    }
    var stt = g.status === 'perbaikan' ? '<span class="st err">⚠️ Perlu perbaikan: ' + h(g.perbaikan.map(function (p) { return p.butir; }).join(', ')) + '</span>' + g.perbaikan.map(function (p) {
        return '<div class="rpg-al"><b>' + h(p.butir) + ':</b> ' + h(p.alasan) + '</div>' + (p.link ? '<a class="btn primer kecil" style="margin-top:5px" target="_blank" rel="noopener" href="' + h(p.link) + '">Buka Form Perbaikan ↗</a>' : '');
      }).join('') + (g.tunggu ? '<div class="muted" style="font-size:12px;margin-top:4px">Ada kiriman lain yang menunggu verifikasi.</div>' : '')
      : g.status === 'tunggu' ? '<span class="st warn">⏳ Menunggu verifikasi</span>'
      : g.status === 'ditolak' ? '<span class="st err">Ditolak</span>' + (g.alasanAkhir ? '<div class="rpg-al">Alasan: ' + h(g.alasanAkhir) + '</div>' : '')
      : '<span class="st ok">✅ Semua yang diserahkan sudah diterima</span>';
    var rantai = '<a href="#" class="rpg-buka" onclick="bukaRiwayatPg(' + i + ',this);return false">▸ Lihat riwayat (' + g.langkah.length + ')</a><div class="rpg-rantai" id="rpg-' + i + '" style="display:none">' + g.langkah.map(function (l, k) {
      return '<div>' + (k + 1) + '. <b>' + h(l.waktu) + '</b>: ' + (l.perbaikan ? 'perbaikan ' + h(l.butir) : 'diserahkan') + ' → <span class="st ' + ({ 'Disetujui': 'ok', 'Sebagian diterima': 'warn', 'Ditolak': 'err', 'Menunggu': 'warn', 'Ditahan': 'err' }[l.kode] || 'abu') + '">' + h(l.status) + '</span>' + (l.alasan && l.kode !== 'Disetujui' ? '<div class="rpg-al">Ditolak: ' + h(l.alasan) + '</div>' : '') + '</div>';
    }).join('') + '</div>';
    return '<tr><td><b>' + h(g.Jenis) + (g.tahun ? ' ' + h(g.tahun) : '') + '</b>' + sub + rantai + '</td><td style="white-space:nowrap">' + h(g.waktu) + '</td><td>' + stt + '</td><td>' +
      (g.dok ? '<button class="btn kecil" style="white-space:nowrap" onclick="unduhDok(this,\'' + g.dok.jenis + '\',\'' + h(g.dok.id) + '\')">📄 ' + h(g.dok.nama) + '</button>' : '<span class="muted">–</span>') + '</td></tr>';
  }).join('') + '</tbody></table></div></div>';
}
var FORM_ULANG = { izin: 1, tugas: 1, kelulusan: 1 };
function bukaRiwayatPg(i, a) { var e = $('rpg-' + i), buka = e.style.display === 'none'; e.style.display = buka ? 'block' : 'none'; a.textContent = a.textContent.replace(buka ? '▸' : '▾', buka ? '▾' : '▸'); }
/* v1.28: menu Unduh Format Laporan (sama dengan Format Laporan di Portal Publik) */
VIEWS.pformat = function () {
  loading();
  run('formatLaporanSaya').then(function (fm) {
    setMain('<div class="card"><h2 class="sec">Unduh Format Laporan</h2><p class="muted" style="margin:0 0 6px;font-size:13px">Format laporan resmi Puslitpen, sama dengan Format Laporan di menu Download Portal Publik. Surat dan dokumen lain ada di menu Dokumen Saya.</p>' +
      (fm.length ? fm.map(function (x) {
        return '<div class="dok-baris"><span>' + (x.z ? '🗂 ' : '') + '<b>' + h(x.j) + '</b>' + (x.x ? ' <span class="st abu">' + h(x.x) + '</span>' : '') + (x.k ? '<br><span class="muted" style="font-size:12.5px">' + h(x.k) + '</span>' : '') + '</span><a class="btn primer kecil" target="_blank" rel="noopener" href="' + h(x.u) + '">' + (x.f ? '📂 Buka folder' : '⬇ Unduh') + '</a></div>';
      }).join('') : '<p class="muted">Belum ada format laporan yang disediakan.</p>') + '</div>');
  }).catch(gagal);
};
/* v1.16: dokumen diunduh lewat SIPENA (ketua & anggota), tanpa membuka Google Drive */
/* v1.32: Admin · Detail Penelitian → Dokumen kontrak: dokumen Output/Outcome di bawah BAST (muncul otomatis bila syaratnya terpenuhi) */
function blokDokLuaran(x, pid) {
  if (!x || !(x.lembar || x.suratket || x.suratoc)) return '';
  var b = function (jenis, label) { return '<button class="btn kecil" onclick="unduhDok(this,\'' + jenis + '\',\'' + h(pid) + '\')">📄 ' + label + '</button>'; };
  return '<div class="dok-luaran">' + (x.lembar ? b('lembar', 'Lembar Penyerahan Output') : '') + (x.suratket ? b('suratket', 'Surat Keterangan Penyelesaian Output') : '') +
    (x.suratoc ? b('suratoc', 'Surat Keterangan Penyelesaian Outcome') : '') + '</div>';
}
function unduhDok(btn, jenis, id) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('unduhDokumenSaya', jenis, id).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); })
    .catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function kartuPublikasi(rows) {
  return '<div class="card"><h2 class="sec">Publikasi (' + rows.length + ')</h2>' + (rows.length ? rows.map(function (a) {
    return '<div style="padding:9px 0;border-top:1px solid var(--garis)"><b>' + h(a.Judul) + '</b><br><span class="muted" style="font-size:13px">' + h(a.Tahun) + ' · ' + h(a.Penulis) + (a.Jurnal ? ' · <i>' + h(a.Jurnal) + '</i>' : '') + (a.Status_Jurnal ? ' · ' + h(a.Status_Jurnal) : '') + '</span><br>' +
      (a.Link_Jurnal ? '<a target="_blank" rel="noopener" href="' + h(a.Link_Jurnal) + '">Link artikel ↗</a> ' : '') + (a.DOI ? '<a target="_blank" rel="noopener" href="https://doi.org/' + h(a.DOI) + '">DOI ' + h(a.DOI) + ' ↗</a>' : '') + '</div>';
  }).join('') : '<p class="muted">Belum ada publikasi yang tampil. Lihat menu Artikel Saya.</p>') + '</div>';
}
function bukaFormUlang(jenis, reg) { run('linkForm', jenis, reg).then(function (u) { window.open(u, '_blank'); }).catch(gagal); }
VIEWS.pprofil = function () {
  loading();
  run('profilSaya').then(function (m) {
    S.profil = m;
    setMain('<div class="card" style="max-width:900px;display:block">' + formProfilHtml(m) +
      '<div style="margin-top:14px"><button class="btn primer" id="prof-btn" onclick="simpanProfil(VIEWS.pprofil)">Simpan Profil</button></div></div>');
  }).catch(gagal);
};

/* =================== v1.8: SUMBER DANA, PENELITIAN MANDIRI/LAINNYA, ARTIKEL JURNAL =================== */
var SUMBER_DANA_LIT = ['DIPA UIN Ar-Raniry', 'DIPA Kemenag Pusat'];
function wajib() { return ' <span style="color:var(--err)">*</span>'; }
function pilihSumberDana(p) {
  return '<label class="f" style="max-width:320px;margin-top:10px">Sumber dana' + wajib() + '<select class="i" onchange="ubahSumberDana(\'' + p.ID + '\', this)">' + opsi(SUMBER_DANA_LIT, p.Sumber_Dana || SUMBER_DANA_LIT[0]) + '</select></label>';
}
function ubahSumberDana(id, el) {
  el.disabled = true;
  run('setSumberDana', id, el.value).then(function () { toast('Sumber dana disimpan.'); return dataPeneliti(true); }).then(function () { VIEWS.ppenelitian(); })
    .catch(function (e) { el.disabled = false; gagal(e); });
}
function bukaCepat_(label, janji) {
  // tab dibuka saat itu juga (tidak ditahan browser), lalu diarahkan ke form begitu tautannya siap
  window.__labelBuka = label;
  var w = null;
  try { w = window.open('', '_blank'); if (w) w.document.write('<p style="font-family:sans-serif;padding:24px">Membuka form…</p>'); } catch (e) { }
  janji.then(function (u) {
    if (!u) { if (w) w.close(); toast('Form belum tersedia. Hubungi Tim Puslitpen.', true); return; }
    if (typeof denganAkun === 'function') u = denganAkun(u);
    if (w && !w.closed) w.location.href = u; else window.open(u, '_blank');
  }).catch(function (e) { if (w) w.close(); gagal(e); });
}
function bukaFormReg(jenis, reg) {
  bukaCepat_(jenis === 'output' ? 'Buka Form untuk Serahkan Output' : jenis === 'outcome' ? 'Buka Form untuk Serahkan Outcome' : 'Buka Form', run('linkForm', jenis, reg));
}
function daftarLuaranSaya(d) {
  return '<div class="card" style="margin-top:14px"><h2 class="sec">Luaran yang sudah diserahkan (Output & Outcome)</h2>' +
    '<p class="muted" style="margin:0 0 10px;font-size:13px">Tombol Serahkan Output / Outcome tersedia pada penelitian dengan Sumber Dana DIPA UIN Ar-Raniry, untuk ketua maupun anggota. Output hanya diterima pada tahun penelitian berjalan.</p>' +
    (d.luaran.length ? '<table class="t"><tbody>' + d.luaran.map(function (l) {
      return '<tr><td><b>' + h(l.Judul) + '</b><br><span class="muted">' + h(l.Kategori + ' · ' + l.Jenis + ' · ' + l.Tahun) + '</span></td><td>' + (l.Publik === 'YA' ? '<span class="st pub">Publik</span>' : l.Terverifikasi === 'YA' ? '<span class="st ok">Terverifikasi</span>' : '<span class="st warn">Menunggu verifikasi</span>') + '</td></tr>';
    }).join('') + '</tbody></table>' : '<p class="muted">Belum ada luaran.</p>') + '</div>';
}

/* ---- baca berkas pilihan menjadi base64 ---- */
function bacaBerkas(id) {
  var el = ada(id);
  if (!el || !el.files || !el.files.length) return Promise.resolve(null);
  var f = el.files[0];
  if (f.size > 10 * 1024 * 1024) return Promise.reject(new Error('Ukuran berkas ' + f.name + ' melebihi 10 MB.'));
  return new Promise(function (res, rej) {
    var r = new FileReader();
    r.onload = function () { res({ nama: f.name, mime: f.type || 'application/pdf', b64: String(r.result).split(',')[1] }); };
    r.onerror = function () { rej(new Error('Berkas ' + f.name + ' tidak dapat dibaca.')); };
    r.readAsDataURL(f);
  });
}

/* ---- PENELITI: Penelitian Mandiri & Penelitian Lainnya ---- */
VIEWS.pmandiri = function () { viewPenelitianLain('Mandiri'); };
VIEWS.plain = function () { viewPenelitianLain('Lainnya'); };
function viewPenelitianLain(jenis) {
  loading();
  run('penelitianLainSaya').then(function (d) {
    S.plProfil = d.profil;
    var rows = d.rows.filter(function (r) { return r.Jenis === jenis; });
    var lain = jenis === 'Lainnya';
    setMain('<div class="stack"><p class="muted" style="margin:0">' + (lain ? 'Penelitian dengan sumber dana di luar DIPA, misalnya BRIN, LPDP, kerja sama, atau hibah luar negeri.' : 'Penelitian yang dibiayai sendiri oleh peneliti.') +
      ' Setelah dikirim, data diverifikasi Tim Verifikator Puslitpen lalu tampil di Portal Publik.</p>' +
      '<div class="card"><div class="bar" style="justify-content:space-between;margin:0 0 10px"><h2 class="sec" style="margin:0">Penelitian ' + jenis + ' saya (' + rows.length + ')</h2>' +
      '<button class="btn primer" onclick="formPenelitianLain(\'' + jenis + '\')">+ Laporkan Penelitian ' + jenis + '</button></div>' +
      (rows.length ? rows.map(function (r) {
        return '<div style="padding:12px 0;border-top:1px solid var(--garis)"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px"><span class="st abu">' + h(r.Tahun) + '</span><span class="st info">Sumber Dana: ' + h(r.Sumber_Dana) + '</span>' +
          (r.Status === 'Disetujui' ? '<span class="st ok">Disetujui · tampil di portal</span>' : r.Status === 'Ditolak' ? '<span class="st err">Ditolak</span>' : '<span class="st warn">Menunggu verifikasi</span>') + '</div><b>' + h(r.Judul) + '</b>' +
          (r.Alasan ? '<div class="note err" style="margin-top:8px">Alasan: ' + h(r.Alasan) + '</div>' : '') + '</div>';
      }).join('') : '<div class="kosong">Belum ada penelitian ' + jenis.toLowerCase() + ' yang dilaporkan.</div>') + '</div><div id="pl-form"></div></div>');
  }).catch(gagal);
}
function formPenelitianLain(jenis) {
  var p = S.plProfil || {}, lain = jenis === 'Lainnya';
  $('pl-form').innerHTML = '<div class="card"><h2 class="sec">Laporkan Penelitian ' + jenis + '</h2><div class="form-grid" id="fpl">' +
    '<label class="f" style="grid-column:1/-1">Judul penelitian' + wajib() + '<textarea class="i" data-k="Judul"></textarea></label>' +
    '<label class="f">Tahun' + wajib() + '<input class="i" data-k="Tahun" inputmode="numeric" maxlength="4" value="' + new Date().getFullYear() + '"></label>' +
    (lain ? '<label class="f">Sumber dana' + wajib() + '<input class="i" data-k="Sumber_Dana" placeholder="contoh: BRIN, LPDP"></label><label class="f">Jumlah dana (Rp)' + wajib() + '<input class="i" data-k="Jumlah_Dana" inputmode="numeric"></label>'
      : '<label class="f">Sumber dana<input class="i" value="Mandiri" readonly style="background:var(--latar)"></label>') +
    '<label class="f">Ketua<input class="i" value="' + h(p.Nama) + '" readonly style="background:var(--latar)"></label>' +
    '<label class="f" style="grid-column:1/-1">Anggota (pisahkan dengan titik koma)<input class="i" data-k="Anggota" placeholder="Nama Anggota 1; Nama Anggota 2"></label>' +
    '<label class="f">Fakultas' + wajib() + '<input class="i" data-k="Fakultas" value="' + h(p.Fakultas) + '"></label>' +
    '<label class="f">Program studi' + wajib() + '<input class="i" data-k="Program_Studi" value="' + h(p.Program_Studi) + '"></label>' +
    '<label class="f" style="grid-column:1/-1">Abstrak' + wajib() + '<textarea class="i" data-k="Abstrak" style="min-height:120px"></textarea></label>' +
    '<label class="f" style="grid-column:1/-1">Kata kunci' + wajib() + '<input class="i" data-k="Keywords" placeholder="kata kunci 1; kata kunci 2"></label>' +
    '<label class="f" style="grid-column:1/-1">Laporan akhir (PDF, maks. 10 MB)' + wajib() + '<input class="i" type="file" id="pl-lap" accept="application/pdf"></label>' +
    '<div style="grid-column:1/-1;font-weight:700;margin-top:6px;padding-top:12px;border-top:1px solid var(--garis)">Artikel (opsional)</div>' +
    '<label class="f">DOI artikel<input class="i" data-k="Artikel_DOI" placeholder="10.xxxx/xxxxx"></label><label class="f">Link artikel<input class="i" data-k="Artikel_Link" placeholder="https://…"></label>' +
    '<div style="grid-column:1/-1;font-weight:700;margin-top:6px;padding-top:12px;border-top:1px solid var(--garis)">HKI (opsional)</div>' +
    '<label class="f">Jenis HKI<select class="i" data-k="HKI_Jenis">' + opsi(['Hak Cipta', 'Paten', 'Paten Sederhana', 'Merek', 'Desain Industri'], '', 'Tidak ada') + '</select></label>' +
    '<label class="f">Nomor HKI<input class="i" data-k="HKI_Nomor"></label><label class="f" style="grid-column:1/-1">Sertifikat HKI (PDF/gambar, maks. 10 MB)<input class="i" type="file" id="pl-hki" accept="application/pdf,image/*"></label>' +
    '</div><div id="pl-err" class="note err" style="display:none;margin-top:12px"></div><div style="margin-top:14px;display:flex;gap:8px"><button class="btn primer" id="pl-btn" onclick="kirimPenelitianLain(\'' + jenis + '\')">Kirim untuk diverifikasi</button><button class="btn" onclick="$(\'pl-form\').innerHTML=\'\'">Batal</button></div>' +
    '<p class="muted" style="font-size:13px;margin:10px 0 0">Tanda <span style="color:var(--err)">*</span> wajib diisi. Artikel dan HKI boleh dikosongkan.</p></div>';
  $('pl-form').scrollIntoView({ behavior: 'smooth' });
}
function kirimPenelitianLain(jenis) {
  var err = $('pl-err'); err.style.display = 'none';
  var o = collect($('fpl')); o.Jenis = jenis;
  var kurang = [];
  [['Judul', 'judul'], ['Tahun', 'tahun'], ['Fakultas', 'fakultas'], ['Program_Studi', 'program studi'], ['Abstrak', 'abstrak'], ['Keywords', 'kata kunci']].forEach(function (k) { if (!String(o[k[0]] || '').trim()) kurang.push(k[1]); });
  if (jenis === 'Lainnya') { if (!String(o.Sumber_Dana || '').trim()) kurang.push('sumber dana'); if (!String(o.Jumlah_Dana || '').trim()) kurang.push('jumlah dana'); }
  if (!ada('pl-lap') || !$('pl-lap').files.length) kurang.push('laporan akhir (PDF)');
  if (kurang.length) { err.textContent = 'Lengkapi dulu: ' + kurang.join(', ') + '.'; err.style.display = 'block'; return; }
  var btn = $('pl-btn'); btn.disabled = true; btn.textContent = 'Mengunggah…';
  Promise.all([bacaBerkas('pl-lap'), bacaBerkas('pl-hki')]).then(function (b) {
    return run('simpanPenelitianLain', o, { laporan: b[0], hki: b[1] });
  }).then(function () { toast('Terkirim. Menunggu verifikasi Tim Verifikator Puslitpen.'); viewPenelitianLain(jenis); })
    .catch(function (e) { btn.disabled = false; btn.textContent = 'Kirim untuk diverifikasi'; err.textContent = (e && e.message) || String(e); err.style.display = 'block'; });
}

/* ---- PENELITI: Artikel Saya ---- */
function pilihPenelitianArtikel(a, pen) {
  if (!pen.length) return '';
  return '<label class="f" style="max-width:560px;margin-top:6px">Luaran (Outcome Artikel Jurnal) dari penelitian<select class="i" onchange="tautkanArtikel(\'' + a.ID + '\', this)">' +
    '<option value="">— bukan luaran penelitian SIPENA —</option>' + pen.map(function (p) { return '<option value="' + h(p.ID) + '"' + (p.ID === a.Penelitian_ID ? ' selected' : '') + '>' + h(p.Tahun + ' · ' + (p.Revisi_Judul || p.Judul).substring(0, 80)) + '</option>'; }).join('') + '</select></label>';
}
function tautkanArtikel(id, el) {
  el.disabled = true;
  run('setArtikelPenelitian', id, el.value).then(function () { el.disabled = false; toast(el.value ? 'Artikel ditautkan ke penelitian.' : 'Tautan dilepas.'); }).catch(function (e) { el.disabled = false; gagal(e); });
}
VIEWS.partikel = function () {
  loading();
  run('artikelSayaLengkap').then(function (hasil) {
    var rows = hasil.rows, pen = hasil.penelitian || [];
    setMain('<div class="stack"><p class="muted" style="margin:0">Artikel ber-DOI yang terhubung dengan nama Anda, dari OpenAlex, SINTA, atau yang Anda tambahkan sendiri. Artikel baru tampil di Portal Publik setelah diverifikasi Tim Verifikator Puslitpen.</p>' +
      '<div class="card"><h2 class="sec">Artikel/Publikasi saya (' + rows.length + ')</h2>' + saringArtikel(rows) + (rows.length ? rows.map(function (a) {
        return '<div class="art-baris" data-st="' + (a.Status === 'Tampil' ? 'tampil' : a.Status === 'Ditolak' ? 'tolak' : 'tunggu') + '" style="padding:10px 0;border-top:1px solid var(--garis)"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px"><span class="st abu">' + h(a.Tahun) + '</span><span class="st info">' + h(a.Sumber) + '</span>' +
          (a.Status === 'Tampil' ? '<span class="st ok">Tampil di portal</span>' : a.Status === 'Ditolak' ? '<span class="st err">Ditolak</span>' : '<span class="st warn">Menunggu verifikasi</span>') + (a.Status_Jurnal ? '<span class="st abu">' + h(a.Status_Jurnal) + '</span>' : '') + '</div><b>' + h(a.Judul) + '</b><br><span class="muted" style="font-size:13px">' + h(a.Penulis) + (a.Jurnal ? ' · ' + h(a.Jurnal) : '') +
          (a.Link_Jurnal ? ' · <a target="_blank" rel="noopener" href="' + h(a.Link_Jurnal) + '">Link jurnal ↗</a>' : '') + (a.DOI ? ' · DOI ' + h(a.DOI) : '') + '</span>' +
          (a.Alasan ? '<div class="note err" style="margin-top:6px">Alasan: ' + h(a.Alasan) + '</div>' : '') + (a.Status !== 'Ditolak' ? pilihPenelitianArtikel(a, pen) : '') + '</div>';
      }).join('') : '<p class="muted">Belum ada artikel yang terhubung.</p>') + '</div>' +
      '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><h2 class="sec" style="margin:0">Tambah artikel yang sudah terbit</h2><div class="muted" style="font-size:13px;margin-top:4px">Untuk artikel ber-DOI yang belum muncul otomatis dari OpenAlex/SINTA.</div></div>' +
      '<button class="btn primer" id="art-tambah" onclick="bukaFormArtikel(true)">+ Tambah Artikel</button></div><div id="art-form" style="display:none;margin-top:12px"><div class="form-grid" id="fart">' +
      '<label class="f">DOI' + wajib() + '<input class="i" data-k="DOI" placeholder="10.xxxx/xxxxx"></label><label class="f">Tahun terbit' + wajib() + '<input class="i" data-k="Tahun" inputmode="numeric" maxlength="4"></label>' +
      '<label class="f" style="grid-column:1/-1">Judul artikel' + wajib() + '<textarea class="i" data-k="Judul"></textarea></label>' +
      '<label class="f" style="grid-column:1/-1">Semua nama penulis (pisahkan dengan titik koma)' + wajib() + '<input class="i" data-k="Penulis" placeholder="Penulis 1; Penulis 2; Penulis 3"></label>' +
      '<label class="f">Nama jurnal<input class="i" data-k="Jurnal"></label><label class="f">Link jurnal<input class="i" data-k="Link_Jurnal" placeholder="https://… (halaman jurnal)"></label>' +
      '<label class="f">Status jurnal' + wajib() + '<select class="i" data-k="Status_Jurnal" onchange="$(\'sj-lain\').style.display=this.value===\'Lainnya\'?\'block\':\'none\'">' + opsiStatusJurnal('', 'Pilih status jurnal') + '</select></label>' +
      '<label class="f" id="sj-lain" style="display:none">Tulis status lainnya<input class="i" id="sj-lain-i" placeholder="misalnya DOAJ, Copernicus"></label>' +
      (pen.length ? '<label class="f" style="grid-column:1/-1">Luaran dari penelitian (bila artikel ini Outcome penelitian Anda)<select class="i" data-k="Penelitian_ID"><option value="">— bukan luaran penelitian SIPENA —</option>' + pen.map(function (p) { return '<option value="' + h(p.ID) + '">' + h(p.Tahun + ' · ' + (p.Revisi_Judul || p.Judul).substring(0, 80)) + '</option>'; }).join('') + '</select></label>' : '') + '</div>' +
      '<div id="art-err" class="note err" style="display:none;margin-top:12px"></div><div style="margin-top:14px"><button class="btn primer" id="art-btn" onclick="kirimArtikel()">Kirim untuk diverifikasi</button> <button class="btn" onclick="bukaFormArtikel(false)">Batal</button></div></div></div></div>');
  }).catch(gagal);
};
/* v1.28: Artikel/Publikasi Saya — saring status, formulir tambah dibuka lewat tombol */
function saringArtikel(rows) {
  if (!rows.length) return '';
  var n = function (s) { return rows.filter(function (a) { return s === 'tampil' ? a.Status === 'Tampil' : s === 'tolak' ? a.Status === 'Ditolak' : a.Status !== 'Tampil' && a.Status !== 'Ditolak'; }).length; };
  var b = [['', 'Semua', rows.length], ['tampil', 'Tampil di portal', n('tampil')], ['tunggu', 'Menunggu verifikasi', n('tunggu')], ['tolak', 'Ditolak', n('tolak')]].filter(function (x) { return !x[0] || x[2]; });
  return '<div class="art-saring">' + b.map(function (x, i) { return '<button class="pil' + (i ? '' : ' on') + '" onclick="pilihSaringArtikel(this,\'' + x[0] + '\')">' + x[1] + ' (' + x[2] + ')</button>'; }).join('') + '</div>';
}
function pilihSaringArtikel(btn, s) {
  document.querySelectorAll('.art-saring .pil').forEach(function (x) { x.classList.toggle('on', x === btn); });
  document.querySelectorAll('.art-baris').forEach(function (x) { x.style.display = !s || x.getAttribute('data-st') === s ? '' : 'none'; });
}
function bukaFormArtikel(buka) {
  $('art-form').style.display = buka ? 'block' : 'none';
  $('art-tambah').style.display = buka ? 'none' : '';
  if (buka) { var i = document.querySelector('#fart [data-k="DOI"]'); if (i) i.focus(); }
}
function kirimArtikel() {
  var err = $('art-err'); err.style.display = 'none';
  var o = collect($('fart')), kurang = [];
  if (o.Status_Jurnal === 'Lainnya') o.Status_Jurnal = ($('sj-lain-i').value || '').trim();
  [['DOI', 'DOI'], ['Tahun', 'tahun terbit'], ['Judul', 'judul'], ['Penulis', 'nama penulis'], ['Status_Jurnal', 'status jurnal']].forEach(function (k) { if (!String(o[k[0]] || '').trim()) kurang.push(k[1]); });
  if (kurang.length) { err.textContent = 'Lengkapi dulu: ' + kurang.join(', ') + '.'; err.style.display = 'block'; return; }
  $('art-btn').disabled = true;
  run('kirimArtikelSaya', o).then(function () { toast('Artikel terkirim, menunggu verifikasi Tim Verifikator Puslitpen.'); VIEWS.partikel(); })
    .catch(function (e) { $('art-btn').disabled = false; err.textContent = (e && e.message) || String(e); err.style.display = 'block'; });
}

/* ---- ADMIN: Pengajuan Masuk → Penelitian Mandiri/Lainnya ---- */
function tabLain() {
  var n = S.plMenunggu == null ? '' : S.plMenunggu;
  return '<button class="tab' + (S.f.pg.jenis === 'lain' ? ' aktif' : '') + '" onclick="S.f.pg.jenis=\'lain\';gambarPengajuan()">Penelitian Mandiri/Lainnya' + (n ? ' <span class="badge">' + n + '</span>' : '') + '</button>';
}
function gambarPenelitianLain() {
  setMain('<div class="tabs">' + tabLain() + JENIS.map(function (j) {
    return '<button class="tab" onclick="S.f.pg.jenis=\'' + j[0] + '\';gambarPengajuan()">' + j[1] + '</button>';
  }).join('') + '</div><div id="pl-adm"><div class="loading">Memuat…</div></div>');
  run('daftarPenelitianLain', {}).then(function (rows) {
    S.plRows = rows; S.plMenunggu = rows.filter(function (r) { return r.Status === 'Menunggu'; }).length;
    var st0 = S.f.plStatus || 'Menunggu';
    var list = rows.filter(function (r) { return !st0 || r.Status === st0; });
    $('pl-adm').innerHTML = '<div class="pills">' + [['Menunggu', 'Menunggu verifikasi'], ['Disetujui', 'Disetujui'], ['Ditolak', 'Ditolak'], ['', 'Semua']].map(function (x) {
      return '<button class="pill' + (st0 === x[0] ? ' aktif' : '') + '" onclick="S.f.plStatus=\'' + x[0] + '\';gambarPenelitianLain()">' + x[1] + '</button>';
    }).join('') + '</div>' + (list.length ? list.map(function (r) {
      var i = rows.indexOf(r);
      return '<div class="card" style="margin-bottom:12px"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px"><span class="st abu">' + h(r.Tahun) + '</span><span class="st info">' + h(r.Jenis) + '</span><span class="st warn">Sumber Dana: ' + h(r.Sumber_Dana) + '</span>' + st(r.Status) + '</div>' +
        '<b>' + h(r.Judul) + '</b><div class="kv" style="margin-top:8px"><div><span>Ketua</span>' + h(r.Nama_Ketua) + ' (' + h(r.NIDN_Ketua) + ')</div><div><span>Anggota</span>' + h(r.Anggota || '-') + '</div>' +
        '<div><span>Fakultas / Prodi</span>' + h(r.Fakultas) + ' / ' + h(r.Program_Studi) + '</div>' + (r.Jumlah_Dana ? '<div><span>Jumlah dana</span>Rp ' + rp(r.Jumlah_Dana) + '</div>' : '') +
        '<div><span>Kata kunci</span>' + h(r.Keywords) + '</div>' + (r.Artikel_DOI || r.Artikel_Link ? '<div><span>Artikel</span>' + h(r.Artikel_DOI || r.Artikel_Link) + '</div>' : '') + (r.HKI_Jenis ? '<div><span>HKI</span>' + h(r.HKI_Jenis + ' ' + r.HKI_Nomor) + '</div>' : '') + '</div>' +
        '<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600">Abstrak</summary><p style="line-height:1.6">' + h(r.Abstrak) + '</p></details>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' + (r.Laporan_File ? '<a class="btn kecil" target="_blank" href="https://drive.google.com/file/d/' + h(r.Laporan_File) + '/view">Laporan akhir (PDF)</a>' : '') +
        (r.HKI_File ? '<a class="btn kecil" target="_blank" href="https://drive.google.com/file/d/' + h(r.HKI_File) + '/view">Sertifikat HKI</a>' : '') + '</div>' +
        (r.Alasan ? '<div class="note err" style="margin-top:10px">Alasan penolakan: ' + h(r.Alasan) + '</div>' : '') +
        '<div id="pla' + i + '" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">' + (r.Status !== 'Disetujui' ? '<button class="btn primer" onclick="putuskanPl(' + i + ',\'Disetujui\')">Setujui & tampilkan</button>' : '') +
        (r.Status !== 'Ditolak' ? '<button class="btn bahaya" onclick="tolakPl(' + i + ')">Tolak</button>' : '') + '</div></div>';
    }).join('') : '<div class="kosong">Tidak ada data pada status ini.</div>');
  }).catch(gagal);
}
function tolakPl(i) {
  $('pla' + i).innerHTML = '<label class="f grow" style="width:100%">Alasan penolakan (wajib, tampil di dasbor peneliti)<textarea class="i" id="plal' + i + '"></textarea></label><button class="btn" onclick="gambarPenelitianLain()">Batal</button><button class="btn bahaya" onclick="putuskanPl(' + i + ',\'Ditolak\')">Simpan Penolakan</button>';
}
function putuskanPl(i, status) {
  var alasan = ada('plal' + i) ? $('plal' + i).value.trim() : '';
  if (status === 'Ditolak' && !alasan) { toast('Alasan penolakan wajib diisi.', true); return; }
  run('setPenelitianLain', S.plRows[i].ID, status, alasan).then(function () {
    toast(status === 'Disetujui' ? 'Disetujui. Penelitian tampil di Portal Publik.' : 'Ditolak.');
    if (S.plRows[i].Status === 'Menunggu') { S.init.pending = Math.max(0, S.init.pending - 1); gambarMenu(); }
    gambarPenelitianLain();
  }).catch(gagal);
}

/* ---- ADMIN: Artikel Jurnal ---- */
VIEWS.artikel = function () {
  S.f.ar = S.f.ar || { status: 'Antre', tahun: '', sumber: '', cocok: '', q: '', hal: 0 };
  setMain('<div class="stack"><div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap">' +
    '<button class="btn primer" id="ar-oa" onclick="ambilArtikel(\'ambilOpenAlex\', this)">Ambil dari OpenAlex</button>' +
    '<button class="btn primer" id="ar-sinta" onclick="ambilArtikel(\'ambilSinta\', this)">Ambil dari SINTA</button>' +
    '<button class="btn" onclick="cekSinta()">Cek koneksi SINTA</button><button class="btn" onclick="bookmarkSinta()">Tombol bookmark SINTA</button>' +
    '<button class="btn" onclick="unggahArtikel()">Unggah file (Scopus / PoP / Garuda)</button></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--garis)">' +
    '<button class="btn primer" id="ar-info-btn" onclick="lengkapiInfoArtikel(this, false)">Lengkapi link artikel & status jurnal</button>' +
    '<button class="btn" onclick="lengkapiInfoArtikel(this, true)">Periksa ulang semua artikel</button>' +
    '<button class="btn" onclick="ambilSjr(this)">Ambil daftar SJR (Scopus)</button><button class="btn" onclick="imporSjrFile()">Impor file SJR</button>' +
    '<button class="btn" onclick="cocokUlang(this)" title="Mengisi kolom Penulis cocok yang masih kosong. Status artikel tidak diubah.">Cocokkan ulang penulis</button></div>' +   // v1.36.1
    '<div id="ar-info" class="muted" style="font-size:13px;margin-top:10px;line-height:1.6"></div></div><div id="ar-isi"><div class="loading">Memuat…</div></div></div>');
  muatArtikel();
};
function cocokUlang(btn) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Mencocokkan…';
  run('cocokkanUlangPenulis').then(function (r) { btn.disabled = false; btn.textContent = l; toast(r.diperbarui + ' artikel diperbarui.'); muatArtikel(); })
    .catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function muatArtikel() {
  var f = S.f.ar;
  run('daftarArtikel', f).then(function (d) {
    S.ar = d;
    var sa = d.statusAmbil;
    $('ar-info').innerHTML = '<b>OpenAlex:</b> ' + h(sa.openalex.ringkas || 'belum pernah diambil') + (sa.openalex.terakhir ? ' · terakhir ' + h(sa.openalex.terakhir) : '') +
      '<br><b>SINTA:</b> ' + h(sa.sinta.ringkas || 'belum pernah diambil') + (sa.sinta.terakhir ? ' · terakhir ' + h(sa.sinta.terakhir) : '') +
      '<br><label style="display:inline-flex;gap:8px;align-items:center;margin-top:6px;cursor:pointer"><input type="checkbox" ' + (d.jadwal === 'YA' ? 'checked' : '') + ' onchange="run(\'aturJadwalArtikel\', this.checked).then(function(v){toast(v===\'YA\'?\'Jadwal mingguan aktif (Senin pagi).\':\'Jadwal mingguan dimatikan.\')}).catch(gagal)"> Ambil otomatis setiap Senin pagi (OpenAlex + SINTA)</label>' +
      '<br><b>Link & status jurnal:</b> ' + h((sa.info && sa.info.ringkas) || 'belum pernah dilengkapi') + (sa.info && sa.info.berjalan ? ' · sedang berjalan' : '') + (sa.info && sa.info.terakhir ? ' · terakhir ' + h(sa.info.terakhir) : '') +
      ' · <b>SJR:</b> ' + (sa.sjr && sa.sjr.tahun ? 'tahun ' + h(sa.sjr.tahun) + ' (' + h(sa.sjr.jumlah) + ' ISSN)' : 'belum ada') +
      '<br>Aturan: hanya artikel ber-DOI yang diambil otomatis · DOI yang sama hanya tersimpan sekali · artikel langsung tampil bila nama penulis persis sama dengan Data Peneliti dan berafiliasi UIN Ar-Raniry; selain itu menunggu Admin · isian yang sudah terisi tidak pernah ditimpa.';
    var c = d.hitung;
    $('ar-isi').innerHTML = '<div class="tabs">' + [['Antre', 'Menunggu diperiksa', c.Antre], ['Tampil', 'Tampil di portal', c.Tampil], ['Ditolak', 'Ditolak', c.Ditolak], ['', 'Semua', '']].map(function (x) {
      return '<button class="tab' + (f.status === x[0] ? ' aktif' : '') + '" onclick="S.f.ar.status=\'' + x[0] + '\';S.f.ar.hal=0;muatArtikel()">' + x[1] + (x[2] ? ' <span class="badge">' + x[2] + '</span>' : '') + '</button>';
    }).join('') + '</div>' +
      '<div class="bar"><input class="i grow" id="arq" placeholder="Cari judul, penulis, DOI, jurnal" value="' + h(f.q) + '" onkeydown="if(event.key===\'Enter\')cariArtikel()">' +
      '<select class="i" id="art" onchange="cariArtikel()">' + opsi(d.tahunList, f.tahun, 'Semua tahun') + '</select>' +
      '<select class="i" id="ars" onchange="cariArtikel()">' + opsi(['OpenAlex', 'SINTA', 'Peneliti', 'Scopus', 'Publish or Perish', 'Garuda', 'Unggah'], f.sumber, 'Semua sumber') + '</select>' +
      '<select class="i" id="arc" onchange="cariArtikel()">' + opsi(['YA', 'TIDAK'], f.cocok, 'Cocok dosen: semua') + '</select><button class="btn" onclick="cariArtikel()">Cari</button></div>' +
      (f.status === 'Antre' && c.antreCocok ? '<div class="note ok" style="margin-bottom:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><span>' + c.antreCocok + ' artikel menunggu dengan penulis cocok Data Peneliti / dosen SINTA.</span>' +
        '<button class="btn primer kecil" onclick="setujuiCocok()">Setujui semua yang cocok' + (f.tahun ? ' (tahun ' + h(f.tahun) + ')' : '') + '</button></div>' : '') +
      '<p class="muted" style="margin:0 0 8px">' + d.total + ' artikel · halaman ' + (d.hal + 1) + ' dari ' + Math.max(1, Math.ceil(d.total / d.per)) + '</p>' +
      (d.rows.length ? d.rows.map(function (a) {
        return '<div class="card" style="margin-bottom:10px"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px"><span class="st abu">' + h(a.Tahun) + '</span><span class="st info">' + h(a.Sumber) + '</span>' +
          (a.Diperiksa_Oleh === 'otomatis' ? '<span class="st pub">Tampil otomatis</span>' : '') + (a.Cocok_Dosen === 'YA' ? '<span class="st ok">Penulis cocok: ' + h(a.Dosen_Cocok || 'pengaju') + '</span>' : '<span class="st err">Penulis belum dikenali</span>') + st(a.Status === 'Antre' ? 'Menunggu' : a.Status === 'Tampil' ? 'Disetujui' : a.Status) + '</div>' +
          '<b>' + h(a.Judul) + '</b><br><span class="muted" style="font-size:13px">' + h(a.Penulis) + (a.Jurnal ? ' · ' + h(a.Jurnal) : '') + '</span><br>' +
          (a.DOI ? '<a target="_blank" rel="noopener" href="https://doi.org/' + h(a.DOI) + '">DOI ' + h(a.DOI) + ' ↗</a>' : '<span class="muted">tanpa DOI</span>') +
          kotakInfoArtikel(a) +
          '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn kecil simpan-info" id="arsv-' + a.ID + '" onclick="simpanInfoArtikel(\'' + a.ID + '\')">💾 Simpan status & link</button>' +
          (a.Status !== 'Tampil' ? '<button class="btn primer kecil" onclick="putuskanArt(\'' + a.ID + '\',\'Tampil\')">Simpan & Setujui</button>' : '') +
          (a.Status !== 'Ditolak' ? '<button class="btn bahaya kecil" onclick="putuskanArt(\'' + a.ID + '\',\'Ditolak\')">Tolak</button>' : '') + '</div></div>';
      }).join('') : '<div class="kosong">Tidak ada artikel pada pilihan ini.</div>') +
      (d.total > d.per ? '<div style="display:flex;gap:8px;justify-content:center;margin-top:10px">' + (d.hal > 0 ? '<button class="btn" onclick="S.f.ar.hal--;muatArtikel()">← Sebelumnya</button>' : '') +
        ((d.hal + 1) * d.per < d.total ? '<button class="btn" onclick="S.f.ar.hal++;muatArtikel()">Berikutnya →</button>' : '') + '</div>' : '');
  }).catch(gagal);
}
function cariArtikel() { Object.assign(S.f.ar, { q: $('arq').value, tahun: $('art').value, sumber: $('ars').value, cocok: $('arc').value, hal: 0 }); muatArtikel(); }
function putuskanArt(id, status) { (status === 'Tampil' ? simpanInfoArtikel(id, true) : Promise.resolve()).then(function () { return run('setArtikel', [id], status, ''); }).then(function () { toast(status === 'Tampil' ? 'Disetujui, tampil di Portal Publik.' : 'Ditolak.'); muatArtikel(); }).catch(gagal); }
function setujuiCocok() { run('setujuiArtikelCocok', S.f.ar.tahun || '').then(function (n) { toast(n + ' artikel disetujui.'); muatArtikel(); }).catch(gagal); }
function ambilArtikel(fn, btn) {
  btn.disabled = true; var lbl = btn.textContent; btn.textContent = 'Mengambil… (bisa beberapa menit)';
  run(fn).then(function (r) { toast((r.selesai ? 'Selesai: ' : 'Sebagian: ') + r.ringkas + (r.selesai ? '' : '. Sisanya dilanjutkan otomatis.')); btn.disabled = false; btn.textContent = lbl; muatArtikel(); })
    .catch(function (e) { btn.disabled = false; btn.textContent = lbl; gagal(e); });
}
function cekSinta() {
  toast('Memeriksa koneksi ke SINTA…');
  run('cekKoneksiSinta').then(function (r) {
    bukaModal('Cek koneksi SINTA', r.ok ? '<div class="note ok">SINTA bisa diambil langsung dari server. Terbaca ' + r.dosen + ' dosen di halaman pertama (' + r.halaman + ' halaman), contoh profil: ' + r.artikelContoh + ' artikel, ' + r.doiContoh + ' ber-DOI.</div><p>Gunakan tombol <b>Ambil dari SINTA</b>. Bisa juga dijadwalkan otomatis setiap Senin.</p>'
      : '<div class="note err">Server Google tidak dapat membaca SINTA (kode ' + h(r.kode) + (r.pesan ? ', ' + h(r.pesan) : '') + ').</div><p>Gunakan <b>Tombol bookmark SINTA</b>: dijalankan dari browser Anda saat membuka situs SINTA, hasilnya langsung masuk ke SIPENA.</p><button class="btn primer" onclick="bookmarkSinta()">Buat tombol bookmark</button>');
  }).catch(gagal);
}
function unggahArtikel() {
  run('daftarFileImpor').then(function (files) {
    bukaModal('Unggah daftar artikel', '<p style="margin:0;line-height:1.6">1. Simpan file ekspor (Excel/CSV) dari <b>Scopus</b>, <b>Publish or Perish</b> (Google Scholar), atau daftar <b>Garuda</b> ke folder Drive <b>01 IMPOR DATA LAMA</b>.<br>2. Pilih file dan sumbernya di bawah. Kolom yang dikenali: DOI, Title/Judul, Authors/Penulis, Source title/Jurnal, Year/Tahun. Yang ganda dilewati otomatis.</p>' +
      '<label class="f">File<select class="i" id="arf">' + files.map(function (f) { return '<option value="' + h(f.id) + '">' + h(f.nama || f.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="f">Sumber<select class="i" id="arfs">' + opsi(['Scopus', 'Publish or Perish', 'Garuda'], 'Scopus') + '</select></label><button class="btn primer" id="arf-btn" onclick="kirimFileArtikel()">Impor</button>');
  }).catch(gagal);
}
function lengkapiInfoArtikel(btn, ulang) {
  if (ulang && !confirm('Periksa ulang semua artikel? Isian yang sudah terisi tetap tidak ditimpa.')) return;
  btn.disabled = true; var lbl = btn.textContent; btn.textContent = 'Memeriksa… (bisa beberapa menit)';
  run(ulang ? 'periksaUlangInfoArtikel' : 'perbaruiInfoArtikel').then(function (r) { toast(r.ringkas); btn.disabled = false; btn.textContent = lbl; muatArtikel(); })
    .catch(function (e) { btn.disabled = false; btn.textContent = lbl; gagal(e); });
}
function ambilSjr(btn) {
  var t = prompt('Tahun SJR yang diambil (biasanya tahun lalu):', String(new Date().getFullYear() - 1));
  if (!t) return;
  btn.disabled = true;
  run('ambilSjrOtomatis', t).then(function (r) { btn.disabled = false; toast('SJR ' + r.tahun + ': ' + r.jumlah + ' ISSN tersimpan. Klik "Periksa ulang semua artikel" untuk memakai daftar ini.'); muatArtikel(); })
    .catch(function (e) { btn.disabled = false; gagal(e); });
}
function imporSjrFile() {
  run('daftarFileImpor').then(function (files) {
    bukaModal('Impor file SJR (Scopus)', '<p style="margin:0;line-height:1.6">1. Buka <b>scimagojr.com</b> → Journal Rankings → pilih tahun → <b>Download data</b>.<br>2. Simpan file itu ke folder Drive <b>01 IMPOR DATA LAMA</b>, lalu pilih di bawah.</p>' +
      '<label class="f">File<select class="i" id="sjf">' + files.map(function (f) { return '<option value="' + h(f.id) + '">' + h(f.nama || f.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="f">Tahun SJR<input class="i" id="sjt" inputmode="numeric" maxlength="4" value="' + (new Date().getFullYear() - 1) + '"></label><button class="btn primer" id="sjf-btn" onclick="kirimSjr()">Impor</button>');
  }).catch(gagal);
}
function kirimSjr() {
  $('sjf-btn').disabled = true;
  run('imporSjr', $('sjf').value, $('sjt').value).then(function (r) { tutupModal(); toast('SJR ' + r.tahun + ': ' + r.jumlah + ' ISSN tersimpan.'); muatArtikel(); })
    .catch(function (e) { $('sjf-btn').disabled = false; gagal(e); });
}
function kirimFileArtikel() {
  $('arf-btn').disabled = true;
  run('imporArtikelFile', $('arf').value, $('arfs').value).then(function (r) { tutupModal(); toast(r.baru + ' artikel baru masuk antrean, ' + r.ganda + ' dilewati karena sudah ada.'); muatArtikel(); })
    .catch(function (e) { $('arf-btn').disabled = false; gagal(e); });
}
function bookmarkSinta(ganti) {
  run('infoBookmarkSinta', !!ganti).then(function (b) {
    var api = (window.SIPENA_CFG && window.SIPENA_CFG.API_URL) || b.apiUrl;
    var kode = kodeBookmarkSinta(api, b.kunci, b.afiliasi);
    bukaModal('Tombol bookmark SINTA', '<p style="margin:0;line-height:1.6">Dipakai bila server Google tidak bisa membaca SINTA. Caranya:</p><ol style="margin:0;padding-left:20px;line-height:1.8">' +
      '<li>Tampilkan bilah bookmark (Ctrl + Shift + B).</li><li><b>Seret</b> tombol hijau di bawah ke bilah bookmark.</li><li>Buka <b>sinta.kemdiktisaintek.go.id</b>, lalu klik bookmark <b>Ambil SINTA → SIPENA</b>. Biarkan tab terbuka sampai selesai.</li></ol>' +
      '<p><a class="btn primer" href="' + h(kode) + '" onclick="event.preventDefault();toast(\'Seret tombol ini ke bilah bookmark, jangan diklik.\')">Ambil SINTA → SIPENA</a></p>' +
      '<p class="muted" style="font-size:13px">Tombol ini memuat kunci rahasia. Jangan dibagikan. <a href="#" onclick="event.preventDefault();bookmarkSinta(true)">Buat kunci baru</a> (tombol lama tidak berlaku lagi).</p>');
  }).catch(gagal);
}
/* Kode yang dijalankan di halaman SINTA (dari browser admin) */
function kodeBookmarkSinta(api, kunci, afil) {
  var f = function (API, K, AF) {
    if (!/sinta\.kemdiktisaintek\.go\.id$/.test(location.hostname)) { alert('Buka situs sinta.kemdiktisaintek.go.id dulu, lalu klik bookmark ini lagi.'); return; }
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;z-index:99999;right:16px;bottom:16px;max-width:360px;background:#14532D;color:#fff;padding:14px 16px;border-radius:12px;font:14px/1.5 sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3)';
    document.body.appendChild(box);
    var tulis = function (t) { box.innerHTML = '<b>SIPENA · Ambil SINTA</b><br>' + t; };
    var kirim = function (fn, args) { return fetch(API, { method: 'POST', body: JSON.stringify({ fn: fn, args: args }) }).then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.error); return j.data; }); };
    var dom = function (u) { return fetch(u, { credentials: 'include' }).then(function (r) { return r.text(); }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); }); };
    var teks = function (el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; };
    (async function () {
      try {
        tulis('Mengambil daftar DOI yang sudah ada…');
        var known = {}; (await kirim('_doiSinta', [K])).forEach(function (d) { known[d] = 1; });
        var dosen = [], hal = 1, total = 1;
        do {
          var d = await dom('/affiliations/authors/' + AF + '?page=' + hal);
          d.querySelectorAll('.profile-name a').forEach(function (a) {
            var m = (a.getAttribute('href') || '').match(/authors\/profile\/(\d+)/); if (!m) return;
            var dep = a.closest('.col-lg') && a.closest('.col-lg').querySelector('.profile-dept');
            dosen.push({ SINTA_ID: m[1], Nama: teks(a), Prodi: teks(dep) });
          });
          var pm = (d.body.innerText.match(/Page\s+\d+\s+of\s+(\d+)/) || [])[1]; total = Number(pm || total);
          tulis('Daftar dosen: halaman ' + hal + ' dari ' + total + ' (' + dosen.length + ' dosen)');
          hal++;
        } while (hal <= total);
        var start = Number(localStorage.getItem('sipena_sinta_idx') || 0), antre = [], baru = 0, ganda = 0;
        if (start >= dosen.length) start = 0;
        var flush = async function () { if (!antre.length) return; var r = await kirim('_kirimSinta', [K, antre.splice(0), []]); baru += r.baru; ganda += r.ganda; };
        await kirim('_kirimSinta', [K, [], dosen]);
        for (var i = start; i < dosen.length; i++) {
          for (var v of ['garuda', 'scopus']) {
            var p = await dom('/authors/profile/' + dosen[i].SINTA_ID + '/?view=' + v);
            p.querySelectorAll('.ar-list-item').forEach(function (it) {
              var metas = it.querySelectorAll('.ar-meta'), m2 = metas[1], doi = '';
              var c = it.querySelector('.ar-cited'); var mm = c && c.textContent.match(/10\.\d{4,9}\/\S+/); if (mm) doi = mm[0].toLowerCase().replace(/[.,;)]+$/, '');
              if (!doi || known[doi]) return;
              known[doi] = 1;
              var links = m2 ? m2.querySelectorAll('a') : [];
              antre.push({ doi: doi, judul: teks(it.querySelector('.ar-title a')), jurnal: teks(it.querySelector('.ar-pub')), tahun: teks(it.querySelector('.ar-year')).replace(/\D/g, '').slice(0, 4), penulis: links.length > 1 ? teks(links[1]).split(/\s*;\s*/) : [] });
            });
          }
          localStorage.setItem('sipena_sinta_idx', String(i + 1));
          if (antre.length >= 100) await flush();
          tulis('Dosen ' + (i + 1) + ' dari ' + dosen.length + ' · baru ' + (baru + antre.length) + ' artikel ber-DOI');
        }
        await flush();
        localStorage.removeItem('sipena_sinta_idx');
        tulis('Selesai ✓<br>' + baru + ' artikel ber-DOI baru masuk antrean SIPENA, ' + ganda + ' dilewati karena sudah ada.<br>Periksa di menu Artikel Jurnal.');
      } catch (e) { tulis('Terhenti: ' + (e.message || e) + '<br>Klik bookmark lagi untuk melanjutkan.'); }
    })();
  };
  return 'javascript:(' + f.toString().replace(/\n\s*/g, ' ') + ')(' + JSON.stringify(api) + ',' + JSON.stringify(kunci) + ',' + JSON.stringify(afil) + ');void 0';
}

/* =================== v1.9: STATUS OUTPUT/OUTCOME, INFO JURNAL =================== */
var L_OUT = ['Laporan Lengkap', 'Draf Artikel', 'Bukti Submit ke Jurnal', 'Executive Summary', 'Dokumen Kemanfaatan', 'Laporan Keuangan', 'Artikel Populer/Policy Brief'], L_OUT_OPSI = ['URL Video', 'Bukti Submit Akreditasi'];
var L_OC = ['HKI', 'Artikel Jurnal'], L_OC_OPSI = ['Buku', 'Laporan Progress Jurnal'];
var STATUS_JURNAL = ['Scopus Q1', 'Scopus Q2', 'Scopus Q3', 'Scopus Q4', 'WoS', 'Sinta 1', 'Sinta 2', 'Sinta 3', 'Sinta 4', 'Sinta 5', 'Sinta 6'];
function chipLuaran(n, s, pid, grp) {
  var m = { ok: ['ok', '✓', 'Tervalidasi admin', ''], wt: ['wt', '⏳', 'Diserahkan, menunggu validasi', ''], pr: ['wt', '⏳', 'HKI dalam pengurusan di Sentra HKI', ' (dalam pengurusan)'],
    loa: ['no', '✗', 'Artikel diterima (LoA), belum terbit', ' (LoA, belum terbit)'], no: ['no', '–', 'Belum diserahkan', ''] }[s || 'no'] || ['no', '–', '', ''];
  if (pid && (s === 'ok' || s === 'loa' || s === 'pr') && n !== 'URL Video')   // v1.35: label diklik → lihat/unduh berkas
    return '<button type="button" class="chip ' + m[0] + ' klik" title="' + m[2] + ' · klik untuk melihat berkas" onclick="event.stopPropagation();lihatBerkas(\'' + h(pid) + '\',\'' + (grp === 'outcome' ? 'Outcome' : 'Output') + '\',\'' + h(n) + '\')">' + m[1] + ' ' + h(n) + m[3] + '</button>';
  return '<span class="chip ' + m[0] + '" title="' + m[2] + '">' + m[1] + ' ' + h(n) + m[3] + '</span>';
}
function chipsLuaran(sl, grp, pid) {
  var g = (sl && sl[grp]) || {}, w = grp === 'output' ? (sl && sl.wo) || L_OUT : (sl && sl.wc) || L_OC, o = grp === 'output' ? L_OUT_OPSI : L_OC_OPSI;   // v1.18: daftar wajib per klaster dari server
  var lb = grp === 'output' && sl && sl.lb && w.indexOf('Logbook Litapdimas') < 0 && !g['Logbook Litapdimas'] ? '<span class="chip lama" title="Output diserahkan sebelum Logbook diwajibkan">✓ Logbook (dianggap lengkap)</span>' : '';   // v1.35
  return lb + w.map(function (n) { return chipLuaran(n, g[n], pid, grp); }).join('') + o.filter(function (n) { return g[n]; }).map(function (n) { return chipLuaran(n, g[n], pid, grp); }).join('');
}
/* v1.35: berkas luaran dibuka/diunduh langsung dari SIPENA (tanpa Google Drive) */
function ukuranTeks(b) { b = Number(b) || 0; return b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : b >= 1024 ? Math.round(b / 1024) + ' KB' : b ? b + ' B' : ''; }
function barisBerkas(f, pid) {
  if (f.hilang) return '<div class="bk-baris"><span class="muted">' + h(f.nama) + '</span></div>';
  return '<div class="bk-baris"><span>📄 ' + h(f.nama) + (f.ukuran ? ' <span class="muted" style="font-size:12px">· ' + ukuranTeks(f.ukuran) + '</span>' : '') + '</span><span class="bk-aksi">' +
    '<button class="btn kecil" onclick="aksiBerkas(this,\'' + h(f.id) + '\',\'' + h(pid) + '\',1)">👁 Lihat</button><button class="btn kecil primer" onclick="aksiBerkas(this,\'' + h(f.id) + '\',\'' + h(pid) + '\',0)">⬇ Unduh</button></span></div>';
}
function lihatBerkas(pid, kat, nama) {
  bukaModal(kat + ': ' + nama, '<div class="loading">Memuat berkas…</div>');
  run('berkasLuaran', pid, kat, nama).then(function (r) {
    $('modal-body').innerHTML = '<p class="muted" style="margin-top:0">' + h(r.judul) + '<br>No. Reg. ' + h(r.reg) + ' · ' + h(r.ketua) + '</p>' +
      (r.rows.length ? r.rows.map(function (x) {
        return '<div class="bk-grup"><div><b>' + h(x.jenis) + '</b>' + (x.terbit ? ' <span class="st ok">Sudah terbit</span>' : '') + ' <span class="muted" style="font-size:12px">diterima ' + h(tglID(x.tgl)) + '</span></div>' +
          (x.files.length ? x.files.map(function (f) { return barisBerkas(f, pid); }).join('') : '<div class="muted" style="font-size:13px">Tidak ada berkas terunggah untuk butir ini.</div>') +
          (x.link ? '<div style="margin-top:6px"><a class="btn kecil" target="_blank" rel="noopener" href="' + h(x.link) + '">🔗 Terbitan</a></div>' : '') +
          (x.doi ? '<div style="margin-top:4px"><a target="_blank" rel="noopener" href="https://doi.org/' + h(x.doi) + '">DOI ' + h(x.doi) + ' ↗</a></div>' : '') + '</div>';
      }).join('') : '<p class="muted">Belum ada berkas yang diterima untuk butir ini.</p>') +
      '<p class="muted" style="font-size:12px;margin-bottom:0">Hanya berkas yang sudah diterima Tim Verifikator yang dapat dibuka. Setiap unduhan tercatat.</p>';
  }).catch(gagal);
}
function aksiBerkas(btn, fid, pid, lihat) {
  var l = btn.textContent, w = null;
  if (lihat) { try { w = window.open('', '_blank'); if (w) w.document.write('<p style="font-family:sans-serif;padding:24px">Membuka berkas…</p>'); } catch (e) { } }
  btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('unduhBerkasLuaran', fid, pid).then(function (r) {
    btn.disabled = false; btn.textContent = l;
    if (!lihat) { simpanKePerangkat(r); return; }
    var bin = atob(r.b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], { type: r.mime || 'application/pdf' }));
    if (w && !w.closed) w.location.href = url; else window.open(url, '_blank');
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; if (w) w.close(); gagal(e); });
}
function blokStatusLuaran(sl, p) {
  var ada = (sl.pengajuan || []).length;
  return '<div class="card" style="padding:14px"><b>Status Output & Outcome</b>' +
    '<p class="muted" style="margin:4px 0 10px;font-size:13px">' + 'Diserahkan peneliti lewat Google Form, divalidasi Admin. Tahap otomatis <b>Selesai</b> bila semua Output wajib tervalidasi.' + '</p>' +
    '<div style="margin-bottom:6px"><span class="muted" style="font-size:13px">Output:</span><br>' + chipsLuaran(sl, 'output', p.ID) + '</div>' +
    '<div><span class="muted" style="font-size:13px">Outcome:</span><br>' + chipsLuaran(sl, 'outcome', p.ID) + '</div>' +
    (ada ? '<div class="note" style="margin-top:10px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><span>' + ada + ' pengajuan luaran menunggu validasi.</span>' +
      (sl.pengajuan || []).map(function (gid) { return '<button class="btn primer kecil" onclick="validasiDariDetail(\'' + gid + '\',\'' + p.ID + '\')">Validasi pengajuan</button>'; }).join('') +
      '<button class="btn kecil" onclick="tutupModal();buka(\'pengajuan\')">Buka Pengajuan Masuk</button></div>' : '') +
    (sl.batasOutcome ? '<div class="muted" style="margin-top:8px;font-size:13px">Batas Outcome: <b>' + h(sl.batasOutcome) + '</b> (masa ' + h(sl.masaOutcome) + ' tahun)' + (sl.tingkatOutcome === 'lewat' ? ' <span class="kd lewat">Lewat batas</span>' : sl.tingkatOutcome === 'merah' ? ' <span class="kd merah">Mendekati batas</span>' : '') + '</div>' : '') +
    (sl.outLengkap && sl.ocLengkap ? '<div class="note ok" style="margin-top:10px">Output dan Outcome lengkap ✓</div>' : '') + '</div>';
}
function validasiDariDetail(gid, pid) {
  run('verifikasiPengajuan', gid).then(function () {
    toast('Pengajuan divalidasi.');
    if (S.init.pending) { S.init.pending = Math.max(0, S.init.pending - 1); gambarMenu(); }
    detailPen(pid); if (S.view === 'penelitian' && typeof cariPen === 'function') cariPen();
  }).catch(gagal);
}
function opsiStatusJurnal(v, label) {
  var lain = v && STATUS_JURNAL.indexOf(v) < 0;
  return '<option value="">' + (label || 'Belum diisi') + '</option>' + STATUS_JURNAL.map(function (s) { return '<option' + (s === v ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
    '<option value="Lainnya"' + (lain ? ' selected' : '') + '>Lainnya…</option>';
}
/* v1.9.1: status & link jurnal disimpan dengan tombol Simpan */
function kotakInfoArtikel(a) {
  var lain = a.Status_Jurnal && STATUS_JURNAL.indexOf(a.Status_Jurnal) < 0;
  return '<div class="form-grid" style="margin-top:10px"><label class="f">Status jurnal<select class="i" id="arsj-' + a.ID + '" onchange="$(\'arsl-' + a.ID + '\').style.display=this.value===\'Lainnya\'?\'block\':\'none\'">' + opsiStatusJurnal(a.Status_Jurnal) + '</select></label>' +
    '<label class="f">Link jurnal<input class="i" id="arlk-' + a.ID + '" value="' + h(a.Link_Jurnal || '') + '" placeholder="https://…"></label>' +
    '<label class="f" id="arsl-' + a.ID + '" style="display:' + (lain ? 'block' : 'none') + '">Tulis status lainnya<input class="i" id="arsli-' + a.ID + '" value="' + h(lain ? a.Status_Jurnal : '') + '" placeholder="misalnya DOAJ, Copernicus"></label></div>';
}
function simpanInfoArtikel(id, diam) {
  var sj = $('arsj-' + id).value;
  if (sj === 'Lainnya') sj = ($('arsli-' + id).value || '').trim();
  var btn = ada('arsv-' + id);
  if (btn) { btn.disabled = true; btn.textContent = 'Menyimpan…'; }
  return run('setArtikelInfo', id, { Status_Jurnal: sj, Link_Jurnal: $('arlk-' + id).value.trim() }).then(function () {
    if (btn) { btn.disabled = false; btn.textContent = '✓ Tersimpan'; setTimeout(function () { if (ada('arsv-' + id)) $('arsv-' + id).textContent = '💾 Simpan status & link'; }, 2000); }
    if (!diam) toast('Status dan link jurnal disimpan.');
  }).catch(function (e) { if (btn) { btn.disabled = false; btn.textContent = '💾 Simpan status & link'; } if (diam) throw e; gagal(e); });
}
/* =================== v1.21: PENGATURAN → UNDUHAN PORTAL =================== */
function tabUnduhan() {
  S.f.unTab = S.f.unTab || 'SK';
  $('setv').innerHTML = '<div class="loading">Memuat…</div>';
  run('daftarUnduhanPortal').then(function (rows) {
    S.unduhan = rows;
    var sk = S.f.unTab === 'SK', L = rows.filter(function (r) { return r.Jenis === S.f.unTab; });
    var nSk = rows.filter(function (r) { return r.Jenis === 'SK'; }).length, nFm = rows.length - nSk;
    $('setv').innerHTML = '<div class="stack"><div class="kc-info" style="background:#F6FAF6;border-color:#D6E6DC;color:var(--teks)"><div style="font-size:20px">⬇</div><div>Isi daftar yang tampil di menu <b>Download</b> portal publik. ' +
      '<b>Unduh Kontrak</b> terisi otomatis dari Kontrak bertanda tangan, jadi tidak diatur di sini. Untuk SK Rektor dan Format Laporan, tempel <b>tautan file Google Drive</b> (SK Rektor juga bisa diunggah langsung sebagai PDF). Format Laporan juga boleh berupa <b>tautan folder</b>: isinya dikemas menjadi satu file .zip. ' +
      'Saat diklik di portal, file <b>langsung terunduh</b> (Google Docs/Sheets otomatis menjadi Word/Excel). SIPENA mengatur akses file menjadi "Siapa saja yang memiliki link".</div></div>' +
      '<div class="tabs" style="margin:0"><button class="tab' + (sk ? ' aktif' : '') + '" onclick="S.f.unTab=\'SK\';tabUnduhan()">SK Rektor (' + nSk + ')</button><button class="tab' + (!sk ? ' aktif' : '') + '" onclick="S.f.unTab=\'FORMAT\';tabUnduhan()">Format Laporan (' + nFm + ')</button></div>' +
      '<div class="bar" style="margin:0"><button class="btn primer" onclick="formUnduhan(-1)">+ Tambah ' + (sk ? 'SK Rektor' : 'Format Laporan') + '</button></div>' +
      (L.length ? '<div class="tbl-wrap"><table class="t" style="min-width:820px"><thead><tr>' + (sk ? '<th>Tahun</th><th>Judul SK</th>' : '<th>No.</th><th>Nama format</th><th>Keterangan</th>') + '<th>File</th><th>Tampil di portal</th><th></th></tr></thead><tbody>' +
        L.map(function (r, i) {
          var idx = rows.indexOf(r);
          return '<tr>' + (sk ? '<td><b>' + h(r.Tahun) + '</b></td><td>' + h(r.Judul) + '</td>' : '<td>' + (i + 1) + '.</td><td><b>' + h(r.Judul) + '</b></td><td class="muted">' + h(r.Keterangan) + '</td>') +
            '<td>' + (r.Jenis_File === 'folder' ? '<div style="font-size:12.5px;margin-bottom:4px">🗂 <b>Folder</b> · ' + (r.zip.galat ? '<span style="color:var(--err)">' + h(r.zip.galat) + '</span>' : 'ZIP ' + (r.zip.n || 0) + ' file' + (r.zip.ukuran ? ' · ' + ukuranMb(r.zip.ukuran) : '') + (r.zip.waktu ? '<br><span class="muted">dikemas ' + h(String(r.zip.waktu).substring(0, 16)) + '</span>' : '')) + '</div>' : '') +
              (r.url ? '<button class="btn kecil" onclick="unduhUrl(\'' + r.url + '\')">⬇ Uji unduh</button>' : '<span class="muted">–</span>') +
              (r.Jenis_File === 'folder' ? ' <button class="btn kecil" onclick="perbaruiZip(this,\'' + h(r.ID) + '\')">↻ Perbarui zip sekarang</button>' : '') + '</td>' +   // v1.31
            '<td><button class="up-tg' + (r.Tampil !== 'TIDAK' ? ' on' : '') + '" onclick="tampilUnduhan(' + idx + ')"><i></i>' + (r.Tampil !== 'TIDAK' ? 'Ya' : 'Tidak') + '</button></td>' +
            '<td style="white-space:nowrap">' + (!sk ? '<button class="btn kecil" title="Naik" onclick="geserUnduhan(' + idx + ',-1)"' + (i === 0 ? ' disabled' : '') + '>↑</button> <button class="btn kecil" title="Turun" onclick="geserUnduhan(' + idx + ',1)"' + (i === L.length - 1 ? ' disabled' : '') + '>↓</button> ' : '') +
            '<button class="btn kecil" onclick="formUnduhan(' + idx + ')">Ubah</button> <button class="btn kecil bahaya" onclick="hapusUnduhan(' + idx + ')">Hapus</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="kosong">Belum ada ' + (sk ? 'SK Rektor' : 'Format Laporan') + '. Klik + Tambah.</div>') +
      '<p class="muted" style="margin:0;font-size:12.5px">' + (sk ? 'Di portal, SK diurutkan otomatis dari tahun terbaru.' : 'Urutan di portal mengikuti urutan tabel ini (↑ ↓).') + ' Hapus hanya mengeluarkan dari daftar portal; file di Google Drive tidak dihapus.</p></div>';
  }).catch(gagal);
}
function formUnduhan(idx) {
  var sk = S.f.unTab === 'SK', r = idx >= 0 ? S.unduhan[idx] : { Jenis: S.f.unTab, Tahun: String(new Date().getFullYear()), Judul: '', Keterangan: '', Link: '', Tampil: 'YA' };
  S.unBerkas = null;
  bukaModal((idx >= 0 ? 'Ubah ' : 'Tambah ') + (sk ? 'SK Rektor' : 'Format Laporan'), '<div class="stack">' +
    (sk ? '<label class="f">Tahun<input class="i" id="un-th" type="number" min="2000" max="2100" value="' + h(r.Tahun) + '"></label>' : '') +
    '<label class="f">' + (sk ? 'Judul SK' : 'Nama format') + '<input class="i" id="un-j" value="' + h(r.Judul) + '" placeholder="' + (sk ? 'SK Rektor UIN Ar-Raniry Nomor … Tahun … tentang …' : 'mis. Format Laporan Akhir Penelitian') + '"></label>' +
    '<label class="f">Keterangan singkat (opsional)<input class="i" id="un-k" value="' + h(r.Keterangan) + '" placeholder="' + (sk ? 'mis. Penelitian dan Pengabdian' : 'mis. Word · untuk Seminar Hasil') + '"></label>' +
    '<label class="f">Tautan ' + (sk ? 'file' : 'file atau folder') + ' Google Drive<input class="i" id="un-l" value="' + h(r.Link) + '" placeholder="https://drive.google.com/file/d/…' + (sk ? '  atau  https://docs.google.com/document/d/…' : '  atau  https://drive.google.com/drive/folders/…') + '"></label>' +
    '<div class="muted" style="font-size:12.5px">Buka file' + (sk ? '' : ' atau folder') + ' di Google Drive → Bagikan → Salin link.' + (sk ? ' Jangan tempel tautan folder.' : ' <b>Folder</b> (mis. berisi beberapa file Laporan Antara) dikemas SIPENA menjadi satu file <b>.zip</b> yang langsung terunduh; isinya diperiksa sekali sehari, atau klik "Perbarui zip sekarang".') + (sk ? ' Atau <button class="tautan-kecil" onclick="pilihBerkasUnduhan()">unggah PDF SK dari komputer</button> <span id="un-f"></span>' : '') + '</div>' +
    '<div class="bar" style="justify-content:flex-end;margin:6px 0 0"><button class="btn" onclick="tutupModal()">Batal</button><button class="btn primer" id="un-simpan" onclick="simpanUnduhan(' + idx + ')">Simpan</button></div></div>');
}
function pilihBerkasUnduhan() {
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf,.pdf';
  inp.onchange = function () {
    var f = inp.files[0]; if (!f) return;
    if (f.size > 25 * 1024 * 1024) { toast('Ukuran file melebihi 25 MB.', true); return; }
    var rd = new FileReader();
    rd.onload = function () { S.unBerkas = { nama: f.name, mime: 'application/pdf', b64: String(rd.result).split(',')[1] }; $('un-f').innerHTML = '📄 <b>' + h(f.name) + '</b> (' + Math.round(f.size / 1024) + ' KB)'; };
    rd.readAsDataURL(f);
  };
  inp.click();
}
function simpanUnduhan(idx) {
  var r = idx >= 0 ? S.unduhan[idx] : {};
  var o = { ID: r.ID || '', Jenis: S.f.unTab, Tahun: ada('un-th') ? $('un-th').value.trim() : '', Judul: $('un-j').value.trim(), Keterangan: $('un-k').value.trim(), Link: $('un-l').value.trim(), Tampil: r.Tampil || 'YA' };
  var b = $('un-simpan'); b.disabled = true; b.textContent = 'Menyimpan…';
  run('simpanUnduhanPortal', o, S.unBerkas).then(function (x) {
    tutupModal(); toast(x.peringatan || ((x.zip ? 'Folder dikemas menjadi zip (' + x.zip + ' file). ' : '') + 'Tersimpan. Tampil di portal: Download → ' + (S.f.unTab === 'SK' ? 'Unduh SK Rektor' : 'Unduh Format Laporan') + '.'), !!x.peringatan); tabUnduhan();
  }).catch(function (e) { b.disabled = false; b.textContent = 'Simpan'; gagal(e); });
}
function perbaruiZip(btn, id) {   // v1.31
  btn.disabled = true; btn.textContent = 'Mengemas…';
  run('perbaruiZipFormat', id).then(function (L) { var x = L[0] || {}; toast(x.galat ? x.galat : 'Zip diperbarui (' + (x.n || 0) + ' file).', !!x.galat); tabUnduhan(); }).catch(function (e) { btn.disabled = false; btn.textContent = '↻ Perbarui zip sekarang'; gagal(e); });
}
function tampilUnduhan(idx) { var r = S.unduhan[idx]; run('aturTampilUnduhan', r.ID, r.Tampil === 'TIDAK').then(tabUnduhan).catch(gagal); }
function geserUnduhan(idx, d) { run('geserUnduhanPortal', S.unduhan[idx].ID, d).then(tabUnduhan).catch(gagal); }
function hapusUnduhan(idx) {
  var r = S.unduhan[idx];
  if (!confirm('Hapus "' + r.Judul + '" dari daftar portal?\n\nFile di Google Drive tidak dihapus.')) return;
  run('hapusUnduhanPortal', r.ID).then(function () { toast('Dihapus dari daftar portal.'); tabUnduhan(); }).catch(gagal);
}
/* =================== v1.22: DAFTAR CAPAIAN LUARAN SEBELUM SERAHKAN OUTPUT =================== */
function butirSiapHtml(r, cek) {
  S.siapCek = S.siapCek || {};
  var C = S.siapCek[r.ID] || {};
  return '<ol class="siap-dl">' + r.siapOutput.map(function (x, i) {
    var c = !!C[i];
    return '<li class="' + (cek && c ? 'cek' : '') + '">' + (cek ? '<input type="checkbox" class="siap-kc" ' + (c ? 'checked' : '') + ' onchange="centangSiap(\'' + h(r.ID) + '\',' + i + ',this.checked)" aria-label="Sudah disiapkan">' : '<div class="siap-no">' + (i + 1) + '</div>') +
      '<div class="siap-tx"><b>' + h(x.t) + '</b><span>' + h(x.k) + '</span>' + (x.f ? '<div><button class="siap-fmt" onclick="unduhUrl(\'' + h(x.f.u) + '\')">⬇ Unduh ' + h(x.f.n) + '</button></div>' : '') + '</div>' +
      '<span class="siap-wj' + (x.w ? '' : ' bl') + '">' + (x.w ? 'Wajib' : 'Bila ada') + '</span></li>';
  }).join('') + '</ol>';
}
/** Kotak di kartu: hanya sebelum Output diserahkan (hilang setelah diserahkan) */
function kotakSiapOutput(r) {
  if (!r || !r.siapOutput || !r.siapOutput.length || keadaan_(r, true) !== 'serah' || !r.bisaOutput) return '';
  (S.rwById = S.rwById || {})[r.ID] = r;
  S.siapBuka = S.siapBuka || {};
  var b = S.siapBuka[r.ID] !== false;
  return '<div class="siap' + (b ? ' buka' : '') + '" id="siap-' + h(r.ID) + '"><button class="siap-kepala" onclick="bukaTutupSiap(\'' + h(r.ID) + '\')" aria-expanded="' + b + '"><span><span class="siap-ch">▸</span>📋 Capaian luaran yang harus Anda siapkan sesuai Kontrak</span><span class="siap-jml">' + r.siapOutput.length + ' butir</span></button>' +
    '<div class="siap-isi"><p class="siap-ket" style="margin:0 0 10px">Siapkan semua file dan isian berikut <b>sebelum</b> membuka form Serahkan Output, agar penyerahan selesai sekali jalan.</p>' + butirSiapHtml(r, false) +
    '<p class="siap-ket">Format laporan tersedia di portal: <b>Download → Unduh Format Laporan</b>. File maksimal 10 MB per unggahan.</p></div></div>';
}
function bukaTutupSiap(id) {
  S.siapBuka = S.siapBuka || {};
  var el = ada('siap-' + id); if (!el) return;
  var b = !el.classList.contains('buka'); el.classList.toggle('buka', b); S.siapBuka[id] = b;
  var k = el.querySelector('.siap-kepala'); if (k) k.setAttribute('aria-expanded', b);
}
/** Klik Serahkan Output: centang dulu semua butir Wajib, baru form dibuka */
function cekSiapOutput(id) {
  var r = (S.rwById || {})[id]; if (!r) return;
  S.siapCek = S.siapCek || {}; S.siapCek[id] = S.siapCek[id] || {};
  bukaModal('Sebelum menyerahkan Output', '<p class="muted" style="margin-top:0">Centang setiap butir yang <b>sudah Anda siapkan</b>. Butir "Bila ada" boleh dilewati.</p><div id="siap-modal">' + butirSiapHtml(r, true) + '</div>' +
    '<div class="siap-kaki"><div><div class="siap-prog" id="siap-prog"></div><div class="siap-bar"><i id="siap-bar"></i></div></div><div style="display:flex;gap:8px"><button class="btn" onclick="tutupModal()">Nanti saja</button><button class="btn primer" id="siap-lanjut" onclick="lanjutSiap(\'' + h(id) + '\')">Lanjut ke Form Output →</button></div></div>');
  ringkasSiap(id);
}
function centangSiap(id, i, v) {
  S.siapCek[id][i] = v;
  var li = document.querySelectorAll('#siap-modal li')[i]; if (li) li.classList.toggle('cek', v);
  ringkasSiap(id);
}
function ringkasSiap(id) {
  var r = S.rwById[id], C = S.siapCek[id] || {}, w = [];
  r.siapOutput.forEach(function (x, i) { if (x.w) w.push(i); });
  var n = w.filter(function (i) { return C[i]; }).length, ok = n === w.length;
  $('siap-prog').textContent = n + ' dari ' + w.length + ' butir wajib siap';
  $('siap-bar').style.width = (w.length ? Math.round(n / w.length * 100) : 100) + '%';
  $('siap-lanjut').disabled = !ok;
}
function lanjutSiap(id) {
  var r = S.rwById[id]; tutupModal();
  if (r.linkOutput) { var u = typeof denganAkun === 'function' ? denganAkun(r.linkOutput) : r.linkOutput; window.open(u, '_blank', 'noopener'); }
  else bukaFormReg('output', r.No_Registrasi);
}
/* v1.22: kode Surat Pernyataan Outcome di halaman verifikasi */
function kotakKodeSpo(kode) {
  if (!kode) return '';
  if (kode === '-') return '<div class="kode-box">Surat ini diunduh sebelum SIPENA memberi kode (versi lama). Periksa isinya secara manual.</div>';
  return '<div class="kode-box">Kode seharusnya: <code class="kode-spo">' + h(kode) + '</code> <button class="btn kecil" onclick="salinTeks(\'' + h(kode) + '\')">Salin</button>' +
    '<div class="muted" style="font-size:12px;margin-top:4px">Cocokkan dengan kode di kaki surat yang diunggah. Bila tidak ada atau berbeda, tolak butir ini.</div></div>';
}
function salinTeks(t) {
  try { navigator.clipboard.writeText(t).then(function () { toast('Kode disalin.'); }, function () { toast(t); }); } catch (e) { toast(t); }
}
