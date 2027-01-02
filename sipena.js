/* SIPENA v1.94.1 · dibangun otomatis dari App.html — jangan diubah di GitHub, ubah sumbernya */
/* =========================================================
   SIPENA - tampilan (berjalan di browser)
   ========================================================= */
var S = { init: null, view: '', f: {}, cache: {} };
/* v1.53.1: tautan dari email SIPENA (dasbor.html#ke=output-<No.Reg>) langsung membuka penelitian itu setelah masuk */
S.ke = (function () {
  try {
    var m = String(location.hash || '').match(/ke=(output|outcome|perbaikan|antara)-(\d{6,20})/);
    if (m) { sessionStorage.setItem('sipenaKe', m[1] + '-' + m[2]); return m[1] + '-' + m[2]; }
    return sessionStorage.getItem('sipenaKe') || '';
  } catch (e) { return ''; }
})();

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
/* ===== v1.50: Fakultas & Program Studi dari daftar resmi (Pengaturan → Fakultas & Program Studi) ===== */
function daftarFak() { return Object.keys((S.init && S.init.prodiFak) || {}); }
function opsiFak(v) {
  var L = daftarFak(), lama = v && L.indexOf(v) < 0;
  return '<option value="">Pilih fakultas</option>' + L.map(function (f) { return '<option' + (f === v ? ' selected' : '') + '>' + h(f) + '</option>'; }).join('') +
    (lama ? '<option value="' + h(v) + '" selected>' + h(v) + ' (belum sesuai daftar)</option>' : '');
}
function opsiProdi(f, v) {
  var L = ((S.init && S.init.prodiFak) || {})[f] || [], lama = v && L.indexOf(v) < 0;
  return '<option value="">' + (f ? 'Pilih program studi' : 'Pilih fakultas dulu') + '</option>' + L.map(function (p) { return '<option' + (p === v ? ' selected' : '') + '>' + h(p) + '</option>'; }).join('') +
    (lama ? '<option value="' + h(v) + '" selected>' + h(v) + ' (belum sesuai daftar)</option>' : '');
}
function selFakProdi(jenis, lbl, fak, prodi) {
  if (jenis === 'fak') return '<label class="f">' + lbl + '<select class="i" data-k="Fakultas" onchange="gantiFakSel(this)">' + opsiFak(fak) + '</select></label>';
  return '<label class="f">' + lbl + '<select class="i" data-k="Program_Studi">' + opsiProdi(fak, prodi) + '</select></label>';
}
function gantiFakSel(el) {
  var root = el.closest('.form-grid') || el.parentNode.parentNode, ps = root && root.querySelector('[data-k="Program_Studi"]');
  if (ps && ps.tagName === 'SELECT') ps.innerHTML = opsiProdi(el.value, '');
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
/* v1.51.2: Pratinjau PDF langsung TAMPIL (tidak terunduh); tombol Unduh tetap tersedia */
function tampilPdf(r) {
  if (!r || !r.b64) return;
  var bin = atob(r.b64), arr = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  var url = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }));
  var lama = document.getElementById('pdfv'); if (lama) lama.remove();
  var bisa = navigator.pdfViewerEnabled !== false;
  var d = document.createElement('div'); d.id = 'pdfv'; d.className = 'pdfv';
  d.innerHTML = '<div class="pdfv-k"><div class="pdfv-bar"><b>' + h(r.nama || 'Pratinjau') + '</b><span style="flex:1"></span>' +
    '<a class="btn kecil" href="' + url + '" target="_blank" rel="noopener">Buka di tab baru</a>' +
    '<a class="btn kecil" href="' + url + '" download="' + h(r.nama || 'pratinjau.pdf') + '">Unduh</a>' +
    '<button class="btn kecil primer" id="pdfv-x">Tutup ✕</button></div>' +
    (bisa ? '<iframe src="' + url + '#toolbar=1&view=FitH" title="Pratinjau PDF"></iframe>'
      : '<div class="pdfv-hp">Peramban ini tidak dapat menampilkan PDF di dalam halaman.<br>Klik <b>Buka di tab baru</b> untuk melihatnya.</div>') + '</div>';
  document.body.appendChild(d);
  var tutup = function () { d.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 60000); document.removeEventListener('keydown', esc); };
  var esc = function (e) { if (e.key === 'Escape') tutup(); };
  document.getElementById('pdfv-x').onclick = tutup;
  d.addEventListener('click', function (e) { if (e.target === d) tutup(); });
  document.addEventListener('keydown', esc);
}
function tombolUnduh(jenis, filterExpr) {
  return '<button class="btn xls" onclick="unduh(\'' + jenis + '\',\'xlsx\',' + filterExpr + ')">Unduh Excel</button>' +
    '<button class="btn pdf" onclick="unduh(\'' + jenis + '\',\'pdf\',' + filterExpr + ')">Unduh PDF</button>';
}

/* ---------------- MULAI ---------------- */
function mulai(lanjut) {
  run('initApp', { lanjut: !!lanjut }).then(terapkanInit177).catch(function (e) { $('app').innerHTML = '<div class="center-page"><div class="card"><h2>SIPENA</h2><div class="note err">' + h(e.message || e) + '</div></div></div>'; });
}
/* v1.77: hasil initApp dipakai langsung (juga dari masukAdmin, tanpa memanggil initApp dua kali) */
function terapkanInit177(d) {
  (function () {
    S.init = d;
    S.wl = undefined; S.wlTotal = 0;   // v1.63
    var p = d.user.peran;
    S.mode = '';
    if (isPetugasUI(p)) { tataLetak(MENU_ADMIN, 'MENU ADMIN'); buka('beranda'); layarSambutan(); muatDulu177(); }   // v1.56: + Verifikator & Operator · v1.77 muat di belakang
    else if (p === 'Peneliti') {   // v1.65: profil wajib lengkap dulu
      run('profilWajibSaya').then(function (w) { S.pw = w; return w; }, function () { return null; }).then(function (w) {
        if (w && w.aktif && (w.kurang || []).length) { halamanLengkapi(d); return; }
        tataLetak(MENU_PENELITI, 'MENU PENELITI'); if (!keTujuanEmail()) { buka('pberanda'); layarSambutan(); }
      });
    }
    else if (p === 'Lengkapi') halamanLengkapi(d, true);   // v1.65: data dasar dulu, lalu foto & Interest
    else if (p === 'Percetakan') { tataLetak(MENU_PERCETAKAN, 'MENU PERCETAKAN'); buka('cantrean'); }   // v1.69
    else halamanTamu(d);
  })();
}
/* v1.77: menu yang sering dibuka Tim Puslitpen dimuat di belakang setelah masuk */
function muatDulu177() {
  setTimeout(function () {
    if (S.lihat) return;
    run('daftarPengajuan', { semua: true, paket: true }).catch(function () { });
    run('daftarRevisiJudulKosong').catch(function () { });
  }, 2500);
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
  try { if (sessionStorage.getItem('sipenaSambut177')) return; sessionStorage.setItem('sipenaSambut177', '1'); } catch (e) { }   // v1.77: sekali per tab, tidak muncul lagi saat dimuat ulang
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
/* v1.75: "berjalan" hanya untuk penelitian yang belum selesai; yang sudah selesai tetapi outcome-nya belum → kalimat sendiri */
function selesai175(r) { if (r.Tahap === 'Selesai' || r.outLengkap) return true; var L = r.tahapInfo && r.tahapInfo.langkah; return !!(L && L.some(function (x) { return x.n === 'Selesai' && x.st === 'ok'; })); }
function jalan175(r) { return berjalan_(r) && !selesai175(r); }
function ocBelumPen175(r) { return berjalan_(r) && selesai175(r); }
function jenisKeg175(r) {
  var t = String(r.Jenis_Kegiatan || r.jn || '') + ' ' + String(r.Klaster || '');
  return /rumah jurnal|publikasi/i.test(t) ? 'publikasi ilmiah' : /pengabdian|kkn/i.test(t) ? 'pengabdian' : 'penelitian';
}
function namaOcBelum175(r) {
  var L = (r.oc || []).filter(function (b) { return b.st === 'no'; }).map(function (b) { return b.t; });
  if (!L.length && r.tahapInfo && r.tahapInfo.oc) L = r.tahapInfo.oc.filter(function (o) { return o.st !== 'ok' && o.st !== 'wt'; }).map(function (o) { return o.n; });
  return L;
}
function lompatPen175(id) { S.lompat175 = id; buka('ppenelitian'); }
function kalimatOc175(rows) {
  var grup = {}, urut = [];
  rows.forEach(function (r) { var j = jenisKeg175(r); if (!grup[j]) { grup[j] = []; urut.push(j); } grup[j].push(r); });
  return urut.map(function (j) {
    var L = grup[j].slice().sort(function (a, b) { return (Number(a.Tahun) || 0) - (Number(b.Tahun) || 0); }), oc = [];
    L.forEach(function (r) { namaOcBelum175(r).forEach(function (n) { if (oc.indexOf(n) < 0) oc.push(n); }); });
    return L.length + ' ' + j + ' (' + L.map(function (r) { return '<a href="javascript:void 0" onclick="lompatPen175(\'' + h(r.ID) + '\')" title="Buka ' + h(r.Judul) + '">' + h(r.Tahun) + '</a>'; }).join(', ') + ') yang outcome-nya' +
      (oc.length ? ' (' + oc.map(function (n) { return '<b>' + h(n) + '</b>'; }).join(', ') + ')' : '') + ' belum selesai';
  });
}
function ringkasPeneliti(d) {
  var rw = d.riwayatSemua || [];
  var jalan = rw.filter(jalan175).length, ocRows = rw.filter(function (r) { return ocBelumPen175(r) && namaOcBelum175(r).length; });   // v1.75
  var tunggu = rw.filter(function (r) { return r.so === 'tunggu' || r.sc === 'tunggu'; }).length;
  var pb = (d.perbaikan || []).length;
  var b = function (n, t) { return n ? '<b>' + n + ' ' + t + '</b>' : ''; };
  var isi = gabungKalimat([b(jalan, 'penelitian berjalan')].concat(kalimatOc175(ocRows)).concat([b(tunggu, 'penyerahan menunggu verifikasi'), b(pb, 'berkas perlu diperbaiki')]));
  return isi ? 'Anda punya ' + isi + '.' : 'Semua penyerahan Anda sudah beres. Terima kasih.';
}
function ringkasAdmin(d) {
  return (d.pending ? 'Ada <b>' + d.pending + ' pengajuan menunggu verifikasi</b> dan ' : 'Tidak ada pengajuan yang menunggu verifikasi. Ada ') + '<b>' + d.totalTahun + ' penelitian</b> tahun ' + h(d.tahun) + '.';
}

var MENU_ADMIN = [['beranda', 'Beranda'], ['penelitian', 'Data Penelitian'], ['peneliti', 'Data Peneliti'], ['riwayat', 'Riwayat Peneliti'], ['pengajuan', 'Pengajuan Masuk'],
  ['surat', 'Surat, SK & Kontrak'], ['antara', 'Laporan Antara'], ['seminar', 'Seminar & Reviewer'], ['jadwaltahapan', 'Jadwal Tahapan'], ['luaran', 'Output & Outcome'], ['cetak', 'Cetak Laporan'], ['artikel', 'Publikasi Ilmiah'], ['pengumuman', 'Pengumuman'], ['impor', 'Impor Data Lama'], ['pengguna', 'Pengguna & Log'], ['pengaturan', 'Pengaturan']];
var MENU_PENELITI = [['pberanda', 'Beranda'], ['ppenelitian', 'Penelitian Litapdimas'], ['pmandiri', 'Penelitian Mandiri'], ['plain', 'Penelitian Lainnya'],
  ['partikel', 'Publikasi & HKI Saya'], ['pajukan', 'Ajukan Surat'], ['priwayatpen', 'Riwayat Penelitian Saya'], ['priwayat', 'Dokumen Saya'], ['pformat', 'Unduh Format Laporan'], ['pprofil', 'Profil Saya']];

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
var API_LIHAT = ['profilPdfSaya', 'profilPublikSaya', 'berandaPeneliti', 'detailPenelitian', 'profilSaya', 'formatLaporanSaya', 'artikelSayaLengkap', 'penelitianLainSaya', 'unduhDokumenSaya', 'unduhSuratKetOutput', 'unduhSuratKetOutcome', 'berkasLuaran', 'unduhBerkasLuaran', 'luaranDiserahkan', 'arsipOutput', 'unduhJadwalKelasSaya'];
var API_LIHAT_BEBAS = ['mulaiLihatSebagai', 'selesaiLihatSebagai', 'keluarSipena', 'initApp'];
var PESAN_LIHAT = 'Mode hanya lihat: tindakan ini dinonaktifkan saat melihat dasbor peneliti.';
var AKSI_LIHAT_MATI = /^\s*(bukaForm\w*|bukaPerbaikan|bukaPbSerah|cekSiapOutput|lanjutSiap|kirim\w*|simpan\w*|formPenelitianLain|formAbstrak|unggah\w*|lengkapiInfoArtikel|bukaRingkasan|bookmarkSinta|cekSinta|gantiMode|halamanLengkapi)\(/;
function tombolLihat(email, kecil) {
  return email ? '<button class="btn kecil mata-lihat" title="Lihat dasbor peneliti ini (hanya lihat)" onclick="event.stopPropagation();lihatSebagai(\'' + h(email) + '\')">👁 Lihat' + (kecil ? '' : ' dasbor') + '</button>' : '';
}
function pitaLihat() {
  if (!S.lihat) return '';
  return '<div class="pita-lihat" role="status"><span>👁 Anda melihat dasbor <b>' + h(S.lihat.namaGelar || S.lihat.nama) + '</b> (' + (S.lihat.belumAkun ? 'belum pernah masuk SIPENA' + (/^nidn:/.test(S.lihat.email) ? '' : ' · ' + h(S.lihat.email)) : h(S.lihat.email)) + '). <b>Mode hanya lihat</b>: tidak ada data yang bisa diubah atau dikirim. Unduh dokumen tetap bisa.</span>' +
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
  $('menu').innerHTML = S.menu.filter(function (m) { return m[0] !== 'pengaturan' || bolehPengaturanUI(); }).map(function (m) {   // v1.56: Pengaturan hanya Admin
    var badge = m[0] === 'pengajuan' && S.init.pending ? '<span class="badge">' + S.init.pending + '</span>' : '';
    return '<button class="menu-btn' + (S.view === m[0] ? ' aktif' : '') + '" onclick="buka(\'' + m[0] + '\')"><span>' + h(m[1]) + '</span>' + badge + '</button>';
  }).join('');
}
function buka(v) {
  if (v === 'pengaturan' && !bolehPengaturanUI()) { toast('Menu Pengaturan hanya untuk Admin.', true); v = 'beranda'; }   // v1.56
  var wg = wlGerbang(v); if (wg === null) return; v = wg;   // v1.63: Wajib Lengkap
  S.view = v; gambarMenu(); wlTandaiMenu();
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
  if (u.peran === 'Nonaktif') return kartuMasuk(d, '<p class="lg-eye">MASUK KE SIPENA</p><h2>' + (u.alasan ? 'Akun ini tidak aktif' : 'Akun dinonaktifkan') + '</h2>' + lgAkun(u.email) +
    (u.alasan ? '<p class="lg-sub" style="margin-top:14px"><b>' + h(u.alasan) + '</b>. Bila ini keliru, hubungi Tim Puslitpen.</p>' : '<p class="lg-sub" style="margin-top:14px">Hubungi Tim Puslitpen untuk mengaktifkan kembali.</p>') + '<a class="lg-btn2" href="' + urlGantiAkun(d) + '" target="_top">Gunakan akun Google lain</a>');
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
    run('masukAdmin').then(function (r) { if (r && r.init && r.init.user) terapkanInit177(r.init); else mulai(true); }).catch(function (e) { lgGagal(e, 'Hubungkan dan masuk <span>→</span>'); });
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
/* v1.65.1: daftar kolom wajib profil, juga untuk Profil Saya, mode Admin-sebagai-peneliti, dan "Lihat dasbor" */
var WAJIB_V165 = ['Nama', 'Nama_Gelar', 'Jenis_Kelamin', 'NIP', 'NIPN', 'No_HP', 'Jabatan_Fungsional', 'Golongan', 'Fakultas', 'Program_Studi', 'ID_SINTA', 'Google_Scholar', 'Nama_Bank', 'No_Rekening', 'Rek_Atas_Nama', 'NPWP'];
function pwWajib() { return S.pw && S.pw.setelan === false ? [] : ((S.pw && S.pw.wajib && S.pw.wajib.length) ? S.pw.wajib : WAJIB_V165); }
var FIELD_PROFIL = [
  ['Identitas', [['Nama', 'Nama (tanpa gelar)'], ['Nama_Gelar', 'Nama dengan gelar'], ['Jenis_Kelamin', 'Jenis kelamin', 'jk'], ['NIP', 'NIP'], ['NIPN', 'NIPN / ID Peneliti'],
    ['No_HP', 'No. HP / WhatsApp'], ['Jabatan_Fungsional', 'Jabatan fungsional'], ['Golongan', 'Golongan'], ['Fakultas', 'Fakultas', 'fak'], ['Program_Studi', 'Program studi', 'prodi']]],
  ['Profil akademik', [['ID_SINTA', 'ID SINTA'], ['ID_Scopus', 'ID Scopus'], ['ID_WoS', 'ID Web of Science (ResearcherID)'], ['Google_Scholar', 'Tautan Google Scholar'], ['ORCID', 'ORCID (opsional)']]],
  ['Rekening dan pajak · hanya terlihat oleh Anda dan Tim Puslitpen', [['Nama_Bank', 'Nama bank'], ['No_Rekening', 'No. rekening'], ['Rek_Atas_Nama', 'Rekening atas nama'], ['NPWP', 'NPWP']]]
];
function formProfilHtml(m) {
  var wajib = {}; (m.wajib || []).concat(pwWajib()).forEach(function (k) { wajib[k] = 1; });   // v1.65
  var kurang = (m.kurang || []).length ? '<div class="note">' + m.kurang.length + ' kolom wajib masih kosong: ' + h(m.kurang.join(', ')) + '</div>' : '';
  return kurang + '<div class="form-grid"><label class="f">NIDN<input class="i" value="' + h(m.NUPTK && String(m.NIDN) === String(m.NUPTK) ? '–' : m.NIDN) + '" readonly style="background:var(--latar)"></label>' +
    '<label class="f">NUPTK<input class="i" value="' + h(m.NUPTK || '–') + '" readonly style="background:var(--latar)" title="Dari data Tim Puslitpen. Bila keliru, hubungi Tim Puslitpen."></label>' +
    '<label class="f">Email kampus<input class="i" value="' + h(m.Email) + '" readonly style="background:var(--latar)"></label></div>' +
    '<div id="fprof">' + FIELD_PROFIL.map(function (sec) {
      return '<div style="font-weight:700;margin:18px 0 8px;padding-top:12px;border-top:1px solid var(--garis)">' + h(sec[0]) + '</div><div class="form-grid">' +
        sec[1].map(function (f) {
          var lbl = f[1] + (wajib[f[0]] ? ' <span style="color:var(--err)">*</span>' : '');
          if (f[2] === 'jk') return '<label class="f">' + lbl + '<select class="i" data-k="' + f[0] + '">' + opsi(['Laki-Laki', 'Perempuan'], m[f[0]], 'Pilih') + '</select></label>';
          if (f[2] === 'fak' || f[2] === 'prodi') return selFakProdi(f[2], lbl, m.Fakultas, m.Program_Studi);   // v1.50: pilihan dari daftar resmi
          return '<label class="f">' + lbl + '<input class="i" data-k="' + f[0] + '" value="' + h(m[f[0]]) + '"></label>';
        }).join('') + '</div>';
    }).join('') + '</div>' +
    '<p class="muted" style="font-size:13px;margin:12px 0 0">Tanda <span style="color:var(--err)">*</span> wajib diisi. Email terkunci ke akun yang sedang login; NIDN hanya bisa diubah oleh Tim Puslitpen. Perubahan dipakai untuk surat dan kontrak berikutnya; kontrak yang sudah terbit tidak berubah.</p>' +
    '<div id="prof-err" class="note err" style="display:none;margin-top:12px"></div>';
}
function simpanProfil(lalu) {
  var err = $('prof-err'); err.style.display = 'none';
  var o = collect($('fprof'));
  var kosong = (S.profil.wajib || []).concat(pwWajib()).filter(function (k, i, a) { return a.indexOf(k) === i && !String(o[k] || '').trim(); });   // v1.65
  if (kosong.length) {
    var lbl = {}; FIELD_PROFIL.forEach(function (s) { s[1].forEach(function (f) { lbl[f[0]] = f[1]; }); });
    err.textContent = 'Kolom wajib belum diisi: ' + kosong.map(function (k) { return lbl[k]; }).join(', ') + '.'; err.style.display = 'block'; return;
  }
  $('prof-btn').disabled = true;
  run('simpanProfilSaya', o).then(function () { toast('Profil tersimpan.'); lalu(); })
    .catch(function (e) { $('prof-btn').disabled = false; err.textContent = (e && e.message) ? e.message : String(e); err.style.display = 'block'; });
}
function halamanLengkapi(d, lama) {   // v1.65: profil wajib lengkap (termasuk foto, Interest, Google Scholar) sebelum dasbor
  $('app').innerHTML = '<div class="center-page" style="align-items:flex-start"><div class="card" style="max-width:860px"><div class="loading">Memuat…</div></div></div>';
  Promise.all([run('profilSaya'), run('profilWajibSaya').catch(function () { return null; })]).then(function (r) {
    var m = r[0]; S.profil = m; S.pw = (!lama && r[1]) || { aktif: false, setelan: false, wajib: [], kurang: [], it: [], maksIt: 5, foto: '' };
    var pw = S.pw;
    S.lkPd = pdAwal170(pw.pd);   // v1.70
    $('app').innerHTML = '<div class="center-page" style="align-items:flex-start"><div class="card" style="max-width:860px;display:block">' +
      '<div class="kecil" style="color:var(--aksen);font-weight:700;font-size:12px">SIPENA · SISTEM INFORMASI PENELITIAN</div>' +
      '<h2 style="margin:4px 0 6px">Lengkapi data Anda sebelum memakai SIPENA</h2>' +
      '<p class="muted" style="margin:0 0 10px;line-height:1.6">Semua kolom bertanda <span style="color:var(--err)">*</span> wajib diisi' + (pw.aktif ? ', termasuk <b>foto</b>, <b>Interest</b>, dan <b>tautan Google Scholar</b>' : '') + '. Data dari arsip Puslitpen sudah terisi; betulkan yang keliru dan lengkapi yang kosong. Dasbor terbuka setelah semuanya lengkap dan disimpan.</p>' +
      (pw.aktif && (pw.kurang || []).length ? '<div class="note">Belum lengkap: ' + h(pw.kurang.join(', ')) + '</div>' : '') +
      (pw.aktif ? '<div style="font-weight:700;margin:16px 0 8px;padding-top:12px;border-top:1px solid var(--garis)">Foto profil <span style="color:var(--err)">*</span></div>' +
        '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div class="pp-foto" id="lk-foto">' + (pw.foto ? '<img src="' + h(pw.foto) + '" alt="">' : '<span>Belum ada foto</span>') + '</div>' +
        '<div><label class="btn primer" style="cursor:pointer" id="lk-fbtn">⬆ ' + (pw.foto ? 'Ganti foto' : 'Unggah foto') + '<input type="file" accept="image/jpeg,image/png" style="display:none" onchange="unggahFotoLk(this)"></label>' +
        '<div class="muted" style="font-size:12.5px;margin-top:6px">JPG/PNG, wajah terlihat jelas. Otomatis dikecilkan. Tampil di Profil Dosen portal publik.</div></div></div>' : '') +
      formProfilHtml(m) +
      (pw.aktif ? '<div class="f" style="margin-top:14px"><b>Interest <span style="color:var(--err)">*</span></b> <span class="muted">(bidang keilmuan atau minat penelitian, minimal 1, maksimal ' + (pw.maksIt || 5) + ')</span>' +
        tagHtml('lk-it', (pw.it || []).slice(), pw.maksIt || 5, 'Ketik satu bidang, lalu tekan Tab atau Enter') +
        '<div class="muted" style="font-size:12.5px;margin-top:4px">Contoh: ketik <i>Pendidikan Islam</i> → Tab → <i>Metodologi Penelitian</i> → Tab.</div></div>' : '') +
      (pw.aktif ? pdBlok170('lkPd', 'gambarPdLk170') : '') +   // v1.70: Riwayat Pendidikan wajib
      '<div id="lk-err" class="note err" style="display:none;margin-top:12px"></div>' +
      '<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" id="prof-btn" onclick="simpanLengkapi()">Simpan dan buka dasbor</button> <button class="btn" onclick="keluarSipena()">⎋ Keluar</button></div></div></div>';
  }).catch(gagal);
}
function unggahFotoLk(inp) {
  var f = inp.files && inp.files[0]; inp.value = '';
  if (!f) return;
  if (!/^image\/(jpeg|png)$/.test(f.type)) { toast('Foto harus JPG atau PNG.', true); return; }
  var b = $('lk-fbtn'); b.style.opacity = '.6';
  kecilkanFoto(f).then(function (b64) { return run('unggahFotoProfil', { b64: b64, nama: f.name }); }).then(function (url) {
    S.pw.foto = url || 'ada'; b.style.opacity = '';
    $('lk-foto').innerHTML = url ? '<img src="' + h(url) + '" alt="">' : '<span>✓ Foto tersimpan</span>';
    $('lk-foto').style.outline = ''; toast('Foto tersimpan.');
  }).catch(function (e) { b.style.opacity = ''; gagal(e); });
}
function simpanLengkapi() {
  var err = $('lk-err'); err.style.display = 'none';
  var pe = $('prof-err'); if (pe) pe.style.display = 'none';
  var o = collect($('fprof')), pw = S.pw || {};
  var lbl = {}; FIELD_PROFIL.forEach(function (s) { s[1].forEach(function (f) { lbl[f[0]] = f[1]; }); });
  var wj = (S.profil.wajib || []).concat(pw.aktif ? pw.wajib || [] : []).filter(function (k, i, a) { return a.indexOf(k) === i; });
  document.querySelectorAll('#fprof .i').forEach(function (el) { el.style.borderColor = ''; el.style.background = ''; });
  var kurang = [];
  wj.forEach(function (k) {
    if (String(o[k] || '').trim()) return;
    kurang.push(lbl[k] || k);
    var el = document.querySelector('#fprof [data-k="' + k + '"]'); if (el) { el.style.borderColor = 'var(--err)'; el.style.background = '#FEF2F2'; }
  });
  var it = [];
  if (pw.aktif) {
    var gs = String(o.Google_Scholar || '').trim();
    if (gs && !/scholar\.google\.[a-z.]+\/citations\?.*user=/i.test(gs)) kurang.push('Tautan Google Scholar (harus tautan profil scholar.google… berisi user=)');
    var nip = String(o.NIP || '').replace(/\D/g, ''); if (o.NIP && nip.length !== 18) kurang.push('NIP (harus 18 angka)');
    var hp = String(o.No_HP || '').replace(/\D/g, ''); if (o.No_HP && hp.length < 10) kurang.push('No. HP (minimal 10 angka)');
    var np = String(o.NPWP || '').replace(/\D/g, ''); if (o.NPWP && np.length !== 15 && np.length !== 16) kurang.push('NPWP (15 atau 16 angka)');
    if (!pw.foto) { kurang.push('Foto'); $('lk-foto').style.outline = '2px solid var(--err)'; }
    it = tagNilai('lk-it'); if (!it.length) kurang.push('Interest (minimal 1)');
    var kp = pdKurang170(S.lkPd); if (kp.length) { kurang = kurang.concat(kp); pdTandai170('lkPd'); }   // v1.70
  }
  if (kurang.length) { err.innerHTML = '<b>Belum bisa disimpan.</b> Lengkapi: ' + h(kurang.join(', ')) + '.'; err.style.display = 'block'; err.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  var b = $('prof-btn'); b.disabled = true; b.textContent = 'Menyimpan…';
  (pw.aktif ? run('simpanProfilWajib', o, it, S.lkPd) : run('simpanProfilSaya', o)).then(function () { toast('Profil tersimpan. Terima kasih.'); mulai(true); })
    .catch(function (e) { b.disabled = false; b.textContent = 'Simpan dan buka dasbor'; err.textContent = (e && e.message) || String(e); err.style.display = 'block'; err.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
}

/* =================== ADMIN: BERANDA =================== */
VIEWS.beranda = function () {
  loading();
  (function () {   // v1.77: data pendukung Beranda diminta bersamaan, bukan berurutan
    var th = String(new Date().getFullYear()), ab = function () { };
    if (S.lihat) return;
    run('rekapKlaster', S.f.thKlaster || th).catch(ab); run('rekapLuaranJenis', S.f.thJenis || th).catch(ab); run('rekapPenyerahan', S.f.thSerah || th).catch(ab);
    run('ringkasLapAntara').catch(ab); run('daftarUsulanOutcome', 'Menunggu').catch(ab); run('ringkasPublikLama').catch(ab);
  })();
  run('berandaAdmin', S.f.tahunBeranda || '').then(function (d) {
    S.f.tahunBeranda = d.tahun;
    var max = Math.max.apply(null, d.perTahun.map(function (x) { return x.n; }).concat([1]));
    var fmax = Math.max.apply(null, d.perFakultas.map(function (x) { return x.n; }).concat([1]));
    var sa = S.init.user.peran === 'Super Admin';
    setMain('<div class="stack">' + kotakSambutan(ringkasAdmin(d)) +
      '<div class="grid" id="grid193">' +
      statCard('Total penelitian', d.total, 'semua tahun', "buka('penelitian')") +
      statCard('Penelitian ' + d.tahun, d.totalTahun, 'Rp ' + rp(d.danaTahun), "S.f.pen={tahun:'" + d.tahun + "'};buka('penelitian')") +
      statCard('Pengajuan menunggu', d.pending, 'perlu diverifikasi', "buka('pengajuan')") +
      statCard('Luaran terverifikasi', d.luaranVerif, d.luaranPublik + ' tampil di portal publik', "buka('luaran')") +
      statCard('Total Publikasi Ilmiah', '…', 'memuat…', "S.arTab='jurnal';buka('artikel')").replace('class="card stat"', 'class="card stat" id="kpub193"') +   // v1.93
      '</div>' +   // v1.26: kartu Output/Outcome dihapus
      kotakAntre(d) +
'<div class="card"><h2 class="sec">Jumlah penelitian per tahun</h2><div class="chart">' +
      d.perTahun.map(function (x) { return '<div class="c" data-tip="' + h(x.t + ': ' + x.n + ' penelitian · Rp ' + rp(x.dana)) + '" onclick="this.parentNode.querySelectorAll(\'.c\').forEach(function(e){e.classList.remove(\'on\')});this.classList.add(\'on\')"><span>' + x.n + '</span><div class="b" style="height:' + Math.round(x.n / max * 140) + 'px;' + (x.t === d.tahun ? 'background:var(--aksen)' : '') + '"></div></div>'; }).join('') +
      '</div><div class="chart-x">' + d.perTahun.map(function (x) { return '<span>' + x.t + '</span>'; }).join('') + '</div></div>' +
      '<div class="card"><div class="bar" style="justify-content:space-between"><h2 class="sec" style="margin:0">Sebaran per fakultas</h2><select class="i" onchange="S.f.tahunBeranda=this.value;VIEWS.beranda()">' + opsi(S.init.tahunList, d.tahun) + '</select></div>' +
      d.perFakultas.map(function (x) { return '<div class="hbar"><span class="n">' + h(x.nama) + '</span><span class="t"><i style="width:' + Math.round(x.n / fmax * 100) + '%"></i></span><b>' + x.n + '</b></div>'; }).join('') + '</div>' +
      grafikProdiBeranda(d) + grafikSJBeranda(d) +   // v1.41
      '<div id="rk-antara"></div><div id="rk-usulan"></div><div id="rk-klaster"></div><div id="rk-serah"></div>' + grafikLuaran(d.luaranPerTahun || []) + '<div id="rk-jenis"></div>' + grafikGender(d.gender) +
      '<div class="card"><div class="bar" style="justify-content:space-between"><div><h2 class="sec" style="margin:0">Rekap & unduhan</h2><span class="muted">File langsung tersimpan di perangkat · PDF memakai kop Puslitpen</span></div>' +
      '<label class="f" style="max-width:200px">Tahun rekap<select class="i" id="rk-thn" onchange="S.f.rekapTahun=this.value">' + opsi(S.init.tahunList, S.f.rekapTahun || '', 'Semua tahun') + '</select></label>' +
      (sa ? '<button class="btn primer" onclick="unduhSemua()">Unduh seluruh database (Excel)</button>' : '') + '</div><div class="grid">' +
      [['rekap_tahun', 'Rekap penelitian per tahun'], ['rekap_fakultas', 'Rekap per fakultas'], ['rekap_klaster', 'Rekap per klaster & dana'], ['rekap_luaran', 'Rekap Output dan Outcome'], ['rekap_gender', 'Rekap gender peneliti']].map(function (r) {
        return '<div class="card lift" style="padding:14px"><b>' + r[1] + '</b><div style="display:flex;gap:8px;margin-top:10px">' + tombolUnduh(r[0], '{tahun:S.f.rekapTahun||\'\'}') + '</div></div>';
      }).join('') + '</div></div></div>');
    muatRekapSerah(); muatRekapJenis(); muatRekapKlaster(); muatLaBeranda(); muatUsulanBeranda();   // v1.53 · v1.56
    css193(); isiKartuPub193();   // v1.93
  }).catch(gagal);
};
/* v1.41: Beranda — sebaran per prodi & Outcome berdasarkan status jurnal */
function grafikProdiBeranda(d) {
  var L = d.perProdi || []; S.prodiBer = L;
  var fk = []; L.forEach(function (x) { if (fk.indexOf(x.f) < 0) fk.push(x.f); }); fk.sort();
  return '<div class="card"><div class="bar" style="justify-content:space-between"><div><h2 class="sec" style="margin:0">Sebaran per program studi</h2><span class="muted">Prodi ketua · tahun ' + h(d.tahun) + ' (ikut pilihan tahun di Sebaran per fakultas) · klik untuk daftar penelitiannya</span></div>' +
    '<select class="i" onchange="S.f.fakProdi=this.value;gambarProdiBer()"><option value="">Semua fakultas</option>' + fk.map(function (f) { return '<option' + (S.f.fakProdi === f ? ' selected' : '') + '>' + h(f) + '</option>'; }).join('') + '</select></div>' +
    '<div id="prodiBer" style="max-height:380px;overflow:auto">' + isiProdiBer() + '</div></div>';
}
function isiProdiBer() {
  var L = (S.prodiBer || []).filter(function (x) { return !S.f.fakProdi || x.f === S.f.fakProdi; });
  if (!L.length) return '<div class="muted" style="padding:10px 0">Belum ada data.</div>';
  var mx = Math.max.apply(null, L.map(function (x) { return x.n; }).concat([1]));
  return L.map(function (x) {
    var ok = x.ps !== 'Prodi belum diisi';
    return '<div class="hbar lift-bar"' + (ok ? ' style="cursor:pointer" data-tip="' + h(x.ps + ' · ' + x.f + ': ' + x.n + ' penelitian · klik untuk daftarnya') + '" onclick="S.f.pen={tahun:\'' + h(S.f.tahunBeranda) + '\',fakultas:' + h(JSON.stringify(x.f)).replace(/"/g, '&quot;') + ',prodi:' + h(JSON.stringify(x.ps)).replace(/"/g, '&quot;') + '};buka(\'penelitian\')"' : '') +
      '><span class="n">' + h(x.ps) + (S.f.fakProdi ? '' : ' <small class="muted">· ' + h(x.f) + '</small>') + '</span><span class="t"><i style="width:' + Math.round(x.n / mx * 100) + '%"></i></span><b>' + x.n + '</b></div>';
  }).join('');
}
function gambarProdiBer() { var e = $('prodiBer'); if (e) e.innerHTML = isiProdiBer(); }
function grafikSJBeranda(d) {
  var sj = d.statusJurnal; if (!sj) return '';
  S.sjBer = sj;
  var th = Object.keys(sj.perTahun || {}).sort().reverse();
  return '<div class="card"><div class="bar" style="justify-content:space-between"><div><h2 class="sec" style="margin:0">Outcome berdasarkan status jurnal</h2><span class="muted">Artikel jurnal terbit yang sudah diverifikasi (sama dengan Home portal publik)</span></div>' +
    '<select class="i" onchange="S.f.thSJ=this.value;var e=$(\'sjBer\');if(e)e.innerHTML=isiSJBer()"><option value="">Semua tahun</option>' + th.map(function (t) { return '<option' + (S.f.thSJ === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div><div id="sjBer">' + isiSJBer() + '</div>' +
    legenda([['Scopus', '#1D4ED8'], ['Web of Science', '#7C3AED'], ['Sinta', '#B45309'], ['Lainnya', '#9CA3AF']]) + '</div>';
}
function isiSJBer() {
  var sj = S.sjBer || {}, c = S.f.thSJ ? (sj.perTahun || {})[S.f.thSJ] || {} : sj.semua || {};
  var L = (sj.urut || []).filter(function (k) { return c[k]; });
  if (!L.length) return '<div class="muted" style="padding:10px 0">Belum ada artikel terbit yang tampil.</div>';
  var mx = Math.max.apply(null, L.map(function (k) { return c[k]; }).concat([1]));
  var w = function (k) { return /^Scopus/.test(k) ? '#1D4ED8' : k === 'Web of Science' ? '#7C3AED' : /^Sinta/.test(k) ? '#B45309' : '#9CA3AF'; };
  return L.map(function (k) { return '<div class="hbar lift-bar" data-tip="' + h(k + ': ' + c[k] + ' artikel') + '"><span class="n">' + h(k) + '</span><span class="t"><i style="width:' + Math.round(c[k] / mx * 100) + '%;background:' + w(k) + '"></i></span><b>' + c[k] + '</b></div>'; }).join('');
}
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
  setTimeout(function () { gulirAtas173(wadahId); }, 0);   // v1.73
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
  setMain(tabPen('data') + '<div class="card"><div class="bar saring6">' +
    '<label class="f grow">Cari judul, nama ketua, No. Registrasi, NIDN<input class="i" id="pq" value="' + h(f.q || '') + '" onkeydown="if(event.key===\'Enter\')cariPen()"></label>' +
    '<label class="f">Tahun<select class="i" id="pt">' + opsi(S.init.tahunList, f.tahun, 'Semua tahun') + '</select></label>' +
    '<label class="f">Fakultas<select class="i" id="pf">' + opsi(S.init.ref['Fakultas'], f.fakultas, 'Semua fakultas') + '</select></label>' +
    '<label class="f">Klaster<select class="i" id="pk"><option value="">Semua klaster</option></select></label>' +
    '<label class="f">Tahap<select class="i" id="ph">' + opsi(['Proposal', 'Lulus seleksi', 'Kontrak', 'Pelaksanaan', 'Output', 'Outcome', 'Selesai'], f.tahap, 'Semua tahap') + '</select></label>' +
    '<button class="btn primer" onclick="cariPen()">Cari</button></div>' +
    '<div class="bar" style="justify-content:space-between"><span class="muted" id="pinfo"></span><div class="grp-btn">' +
    '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="plengkap"> sertakan data rekening/NPWP</label>' +
    '<button class="btn xls" onclick="unduhPen(\'xlsx\')">Unduh Excel</button><button class="btn pdf" onclick="unduhPen(\'pdf\')">Unduh PDF</button>' +
    '<button class="btn" onclick="buka(\'impor\')">Impor Excel</button><span class="sepv"></span><button class="btn aksen" onclick="formPelaksanaan()">Ubah ke Pelaksanaan</button><button class="btn" onclick="formSubTahap()">Ubah tahap Pelaksanaan</button><button class="btn primer" onclick="formPenelitian()">+ Tambah Penelitian</button></div></div>' +
    (f.prodi ? '<div class="bar"><span class="pill">Program Studi: <b>' + h(f.prodi) + '</b> <a href="#" onclick="delete S.f.pen.prodi;VIEWS.penelitian();return false" title="Hapus saringan prodi">✕</a></span></div>' : '') +   // v1.41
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
function cariPen() { var pr = S.f.pen && S.f.pen.prodi; S.f.pen = { q: $('pq').value, tahun: $('pt').value, fakultas: $('pf').value, klaster: $('pk').value, tahap: $('ph').value }; if (pr) S.f.pen.prodi = pr; muatPen(); }
function unduhPen(fmt) { var f = Object.assign({}, S.f.pen, { lengkap: $('plengkap').checked }); unduh('penelitian', fmt, f); }
function muatPen() {
  $('ptabel').innerHTML = '<div class="loading">Memuat…</div>';
  runSegar('daftarPenelitian', [S.f.pen], function (d) {
    if (!ada('ptabel')) return;
    S.rows = d.rows;
    $('pk').innerHTML = opsi(d.klasterList, S.f.pen.klaster, 'Semua klaster');
    $('pinfo').textContent = d.total + ' data ditemukan' + (d.total > 500 ? ' (ditampilkan 500 teratas; unduhan memuat semuanya)' : '') + ' · unduhan mengikuti filter';
    if (!d.rows.length) { $('ptabel').innerHTML = '<div class="kosong">Tidak ada data untuk filter ini.</div>'; return; }
    tabelBertahap('ptabel', '<p class="muted" style="margin:0 0 8px;font-size:13px">Klik baris atau tombol <b>Detail</b> untuk melihat dan mengubah data. Status: ✓ tervalidasi · ⏳ menunggu validasi · <b style="color:#B91C1C">–</b> belum diserahkan. Baris hijau = Output dan Outcome lengkap.</p>' +
      '<table class="t tpen t173" style="width:1790px;min-width:1790px"><colgroup><col style="width:70px"><col style="width:165px"><col style="width:440px"><col style="width:260px"><col style="width:240px"><col style="width:120px"><col style="width:115px"><col style="width:380px"></colgroup><thead><tr><th class="beku173">Tahun</th><th>Nomor Registrasi</th><th>Judul</th><th>Klaster</th><th>Ketua · Prodi · Fakultas</th><th style="text-align:right">Dana (Rp)</th><th>Tahap</th><th>Status luaran</th></tr></thead><tbody>',   // v1.45 · v1.73: kolom terpisah
      d.rows, function (p, i) { var sl = p.SL || {}; return '<tr class="klik' + (sl.outLengkap && sl.ocLengkap ? ' lengkap' : '') + '" onclick="detailPen(\'' + p.ID + '\')"><td class="beku173">' + h(p.Tahun) + '</td>' +
        '<td style="white-space:nowrap">' + (h(p.No_Registrasi) || '–') + '</td>' +
        '<td><b class="jdp">' + h(p.Judul) + '</b></td><td>' + (h(p.Klaster) || '–') + '</td>' +
        '<td>' + h(p.Nama_Ketua) + ((p.Program_Studi || p.Fakultas) ? '<div class="muted kec">' + [p.Program_Studi, p.Fakultas].filter(Boolean).map(h).join('<br>') + '</div>' : '') + '</td><td style="white-space:nowrap;text-align:right">' + h(p.Jumlah_Biaya) + '</td>' +
        '<td>' + st(p.Tahap) + '<div style="margin-top:8px"><button class="btn kecil" onclick="event.stopPropagation();detailPen(\'' + p.ID + '\')">Detail</button></div></td>' +
        '<td><div class="sl-lbl">Output</div>' + chipsLuaran(sl, 'output', p.ID) + '<div class="sl-lbl">Outcome</div>' + chipsLuaran(sl, 'outcome', p.ID) +
        (sl.hc ? '<div class="sl-lbl">Cetak</div><span class="chip ' + (sl.hc === 'ok' ? 'ok">✓ Hard Copy Laporan Cetak Diterima' : 'no">– Hard Copy Laporan Cetak Belum Diterima') + '</span>' : '') + '</td></tr>'; });   // v1.69.4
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
  ketua175Siap(p);   // v1.75
}
/* ---------- v1.75: data ketua & anggota Dosen UIN lewat NUPTK / NIP ---------- */
var ISI_KETUA175 = { Nama_Gelar: 'Nama_Ketua', NIP: 'NIP_Ketua', NIPN: 'NIPN_Ketua', Jabatan_Fungsional: 'Jabatan_Fungsional', Golongan: 'Golongan', Fakultas: 'Fakultas', Program_Studi: 'Program_Studi' };
function ketua175Siap(p) {
  var nip = document.querySelector('#fpen [data-k="NIP_Ketua"]'); if (!nip) return;
  var lab = nip.closest('label'), w = document.createElement('label');
  w.className = 'f'; w.id = 'nuptk175-w';
  w.innerHTML = '<span>NUPTK ketua <span class="muted" style="font-size:11.5px;font-weight:400">· dari Data Peneliti</span></span><input class="i" id="nuptk175" inputmode="numeric" maxlength="20" placeholder="16 digit">' +
    '<span id="k175-info" class="muted" style="font-size:12px;font-weight:400"></span>';
  lab.parentNode.insertBefore(w, lab.nextSibling);
  nip.addEventListener('change', function () { if (nip.value.replace(/\D/g, '')) cariKetua175({ nip: nip.value }, true); });
  $('nuptk175').addEventListener('change', function () { if (this.value.replace(/\D/g, '')) cariKetua175({ nuptk: this.value }, true); });
  if (String(p.NIP_Ketua || '').replace(/\D/g, '')) cariKetua175({ nip: p.NIP_Ketua }, false);
  else infoKetua175('<span style="color:#9A6B00">NIP ketua belum diisi. Ketik NIP atau NUPTK: data ketua terisi dari Data Peneliti.</span>');
}
function infoKetua175(t) { if (ada('k175-info')) $('k175-info').innerHTML = t; }
var LINK_DP175 = ' · <a href="javascript:void 0" onclick="tutupModal();buka(\'peneliti\')">Isi di Data Peneliti</a>';
function cariKetua175(o, isi) {
  infoKetua175('Mencari di Data Peneliti…');
  run('cariDosen175', o).then(function (m) {
    if (!ada('nuptk175')) return;
    if (!m) { if (!isi) $('nuptk175').value = ''; infoKetua175('<span style="color:#9A6B00">⚠ ' + (o.nuptk ? 'NUPTK' : 'NIP') + ' ini tidak ada di Data Peneliti</span>' + LINK_DP175); return; }
    $('nuptk175').value = m.NUPTK || '';
    if (!isi) { infoKetua175(m.NUPTK ? '<span style="color:var(--ok,#1F7A3D)">✓ cocok dengan Data Peneliti (NIP)</span>' : '– belum ada di Data Peneliti' + LINK_DP175); return; }
    Object.keys(ISI_KETUA175).forEach(function (k) { var el = document.querySelector('#fpen [data-k="' + ISI_KETUA175[k] + '"]'); if (el && m[k]) el.value = m[k]; });
    var ni = document.querySelector('#fpen [data-k="NIDN_Ketua"]');
    if (ni && m.NIDN && ni.value.trim() !== m.NIDN) { ni.value = m.NIDN; if (S.ketuaLama && S.ketuaLama.nidn) nidnKetuaBerubah.call(ni); }
    infoKetua175('<span style="color:var(--ok,#1F7A3D)">✓ cocok dengan Data Peneliti (' + h(m.lewat) + '): <b>' + h(m.Nama_Gelar) + '</b>. Data ketua terisi; periksa sebelum menyimpan.</span>' + (m.NUPTK ? '' : '<br>– NUPTK belum ada di Data Peneliti' + LINK_DP175));
  }).catch(function (e) { infoKetua175('<span style="color:var(--err)">' + h(e.message || e) + '</span>'); });
}
function infoAng175(r) {
  if (r._ok175) return '<div class="muted" style="font-size:11.5px;color:#1F7A3D">✓ cocok dengan Data Peneliti (' + h(r._ok175) + ') · data terisi</div>';
  if (r._nf175) return '<div class="muted" style="font-size:11.5px;color:#9A6B00">⚠ ' + h(r._nf175) + ' tidak ada di Data Peneliti — tambahkan dosen ini di Data Peneliti, atau isi manual</div>';
  return '';
}
function cariAng175(i, jenis, v) {
  if (!String(v || '').replace(/\D/g, '')) return;
  ambilTim();
  var o = {}; o[jenis] = v;
  run('cariDosen175', o).then(function (m) {
    var r = S.tim && S.tim.rows[i]; if (!r || r.ketua) return;
    ambilTim();
    if (!m) { r._nf175 = jenis === 'nip' ? 'NIP' : 'NUPTK'; r._ok175 = ''; gambarTim(); return; }
    var dobel = S.tim.rows.some(function (x, j) { return j !== i && String(x.NIDN_Tautan || '').replace(/^X/, '') === m.NIDN; });
    if (dobel) toast(m.Nama_Gelar + ' sudah ada di tim ini.', true);
    Object.assign(r, { NIDN_Tautan: m.NIDN, NIDN: /^\d+$/.test(m.NIDN) ? m.NIDN : '', Nama: m.Nama_Gelar, NIP_NIM: m.NIP, NUPTK: m.NUPTK, Jenis_Kelamin: m.Jenis_Kelamin,
      Fakultas: m.Fakultas, Program_Studi: m.Program_Studi, Email: m.Email || r.Email, No_HP: m.No_HP || r.No_HP, Universitas: 'UIN Ar-Raniry', Status: 'Dosen UIN Ar-Raniry' });
    r._ok175 = m.lewat; r._nf175 = ''; delete r._tebak174;
    gambarTim();
  }).catch(gagal);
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
    ['Status', 'NIDN', 'Jenis_Identitas', 'Asal_PT', 'Negara', 'NUPTK'].forEach(function (k) { r[k] = a[k] || ''; });   // v1.50 · v1.75: + NUPTK
    if (!r.Status) { r.Status = statusBaris(r); r._tebak174 = 1; }   // v1.74: tandai status tebakan
    return r;
  });
  var kn = String(p.NIDN_Ketua || ''), kk = kunciNm(p.Nama_Ketua);
  var ki = -1; rows.forEach(function (r, i) { if (ki < 0 && ((kn && r.NIDN_Tautan.replace(/^X/, '') === kn) || (kk && kunciNm(r.Nama) === kk))) ki = i; });
  if (ki >= 0) { var kr = rows.splice(ki, 1)[0]; kr.ketua = true; rows.unshift(kr); }
  return { rows: rows, hapus: [] };
}
function statusBaris(r) {   // v1.50: perkiraan status untuk baris lama
  if (/^\d+$/.test(String(r.NIDN_Tautan || ''))) return 'Dosen UIN Ar-Raniry';
  if (/mahasiswa/i.test(r.Keterangan) || /student/i.test(r.Email)) return 'Mahasiswa UIN Ar-Raniry';
  var d174 = String(r.NIP_NIM || '').replace(/\D/g, ''); if (d174.length >= 6 && d174.length <= 9) return 'Mahasiswa UIN Ar-Raniry';   // v1.74: NIM → mahasiswa (bukan Dosen UIN)
  var u = String(r.Universitas || '').toLowerCase();
  if (u && !/ar-?raniry|ar raniry/.test(u)) return 'Dosen perguruan tinggi lain';
  if (r.Fakultas && daftarFak().indexOf(r.Fakultas) < 0) return 'Dosen perguruan tinggi lain';
  return 'Dosen UIN Ar-Raniry';
}
function selTim(i, k, list, v, kosong, ubah) { return '<select class="i" data-ti="' + i + '" data-tk="' + k + '"' + (ubah !== undefined ? ' onchange="ambilTim();' + ubah + 'gambarTim()"' : '') + '>' + opsi(list, v, kosong === null ? undefined : kosong) + '</select>'; }
function inTim(i, k, v, ph, w) { return '<input class="i" style="min-width:' + (w || 110) + 'px" data-ti="' + i + '" data-tk="' + k + '" value="' + h(v) + '" placeholder="' + h(ph || '') + '">'; }
function selFakTim(i, r) { return '<select class="i" data-ti="' + i + '" data-tk="Fakultas" onchange="ambilTim();S.tim.rows[' + i + '].Program_Studi=\'\';gambarTim()">' + opsiFak(r.Fakultas) + '</select>'; }
function selProdiTim(i, r) { return '<select class="i" data-ti="' + i + '" data-tk="Program_Studi">' + opsiProdi(r.Fakultas, r.Program_Studi) + '</select>'; }
/** v1.50: isian anggota sesuai status (identitas wajib; mahasiswa & dosen UIN memakai daftar resmi) */
function selBarisTim(r, i) {
  var st = r.Status || 'Dosen UIN Ar-Raniry', k = '';
  var stL = (S.init.statusPeneliti || ['Dosen UIN Ar-Raniry', 'Mahasiswa UIN Ar-Raniry', 'Dosen perguruan tinggi lain']).slice(); if (stL.indexOf('Praktisi') < 0) stL.push('Praktisi');   // v1.74
  var stSel = selTim(i, 'Status', stL, st, null, '') + (r._tebak174 ? '<div class="muted" style="font-size:11.5px;color:#9A6B00">⚠ status ditebak, periksa</div>' : '');
  if (st === 'Dosen UIN Ar-Raniry') k = '<div class="tim-id">' + inTim(i, 'NIP_NIM', r.NIP_NIM, 'NIP *', 150).replace('<input ', '<input onchange="cariAng175(' + i + ',\'nip\',this.value)" ') +
    inTim(i, 'NUPTK', r.NUPTK, 'NUPTK *', 140).replace('<input ', '<input onchange="cariAng175(' + i + ',\'nuptk\',this.value)" ') + '</div>' + infoAng175(r);   // v1.74: NIP + NUPTK · v1.75: terisi otomatis
  else if (st === 'Mahasiswa UIN Ar-Raniry') k = '<div class="tim-id">' + inTim(i, 'NIP_NIM', r.NIP_NIM, 'NIM *', 130) + '</div>';
  else if (st === 'Praktisi') k = '<div class="tim-id">' + inTim(i, 'NIP_NIM', r.NIP_NIM, 'Nomor identitas (tidak wajib)', 150) + '</div>';   // v1.74
  else {
    var ln = r.Asal_PT === 'Luar negeri';
    k = '<div class="tim-id">' + selTim(i, 'Asal_PT', ['Dalam negeri (Indonesia)', 'Luar negeri'], r.Asal_PT || 'Dalam negeri (Indonesia)', null, 'S.tim.rows[' + i + '].Jenis_Identitas=\'\';') +
      selTim(i, 'Jenis_Identitas', ln ? ['Nomor Paspor', 'National Identity Card'] : ['NIDN', 'NUPTK', 'NIP', 'NIK'], r.Jenis_Identitas, 'Jenis identitas *') + inTim(i, 'NIP_NIM', r.NIP_NIM, 'Nomor identitas *', 130) +
      (ln ? selTim(i, 'Negara', S.init.negara || [], r.Negara, 'Negara *') : '') + '</div>';
  }
  var luar = st === 'Dosen perguruan tinggi lain', prk = st === 'Praktisi';
  return '<td style="min-width:170px">' + stSel + '</td><td>' + inTim(i, 'Nama', r.Nama, 'Nama lengkap *', 150) + '</td><td>' + k + '</td>' +
    '<td>' + (prk ? inTim(i, 'Universitas', r.Universitas, 'Instansi/Lembaga *', 150) : luar ? inTim(i, 'Universitas', r.Universitas, 'Perguruan tinggi *', 140) + inTim(i, 'Fakultas', r.Fakultas, 'Fakultas', 120) : selFakTim(i, r)) + '</td>' +
    '<td>' + (prk ? inTim(i, 'Program_Studi', r.Program_Studi, 'Jabatan/Profesi', 130) : luar ? inTim(i, 'Program_Studi', r.Program_Studi, 'Program studi', 120) : selProdiTim(i, r)) + '</td><td>' + inTim(i, 'Email', r.Email, 'Email', 150) + '</td>';
}
function jenisOrang(r) {
  if (r.ketua) return '<span class="st ok">Ketua</span>';
  if (r.Status) return r.Status === 'Dosen UIN Ar-Raniry' ? '<span class="st ok">Dosen UIN</span>' : r.Status === 'Mahasiswa UIN Ar-Raniry' ? '<span class="st info">Mahasiswa</span>' : r.Status === 'Praktisi' ? '<span class="st warn">Praktisi</span>' : '<span class="st abu">PT lain</span>';   // v1.50 · v1.74: Praktisi
  if (/^\d+$/.test(String(r.NIDN_Tautan || ''))) return '<span class="st ok">Dosen</span>';
  if (/mahasiswa/i.test(r.Keterangan) || /student/i.test(r.Email) || /^\d{8,12}$/.test(String(r.NIP_NIM || ''))) return '<span class="st info">Mahasiswa</span>';
  return '<span class="st abu">Lainnya</span>';
}
function ambilTim() {
  document.querySelectorAll('#tim-tb [data-ti]').forEach(function (el) { var r = S.tim.rows[Number(el.getAttribute('data-ti'))]; if (r && !r.ketua) r[el.getAttribute('data-tk')] = el.value; });
  S.tim.rows.forEach(function (r) {   // v1.50: keterangan & universitas mengikuti status
    if (r.ketua) return;
    if (r.Status === 'Mahasiswa UIN Ar-Raniry') { r.Keterangan = 'Mahasiswa'; r.Universitas = 'UIN Ar-Raniry'; r.Asal_PT = ''; r.Negara = ''; r.Jenis_Identitas = ''; }
    else if (r.Status === 'Dosen UIN Ar-Raniry') { if (/mahasiswa/i.test(r.Keterangan)) r.Keterangan = ''; r.Universitas = 'UIN Ar-Raniry'; r.Asal_PT = ''; r.Negara = ''; r.Jenis_Identitas = ''; }
    else if (r.Status === 'Praktisi') { if (/mahasiswa/i.test(r.Keterangan)) r.Keterangan = ''; if (/ar-?raniry/i.test(r.Universitas)) r.Universitas = ''; r.Asal_PT = ''; r.Jenis_Identitas = ''; r.Fakultas = ''; if (!r.Negara) r.Negara = 'Indonesia'; }   // v1.74
    else { if (/mahasiswa/i.test(r.Keterangan)) r.Keterangan = ''; if (/ar-?raniry/i.test(r.Universitas)) r.Universitas = ''; if (!r.Asal_PT) r.Asal_PT = 'Dalam negeri (Indonesia)'; if (r.Asal_PT !== 'Luar negeri') r.Negara = 'Indonesia'; }
  });
}
function gambarTim() {
  if (!ada('tim-tb')) return;
  var R = S.tim.rows;
  $('tim-tb').innerHTML = R.length ? '<div class="tbl-wrap" style="max-height:none"><table class="t tim-t lekat1594 tim1594" style="min-width:1150px"><thead><tr><th class="l1">#</th><th>Aksi</th><th>Status</th><th>Nama</th><th>Identitas</th><th>Fakultas / Perguruan tinggi</th><th>Program studi</th><th>Email</th></tr></thead><tbody data-urut="tim">' + R.map(function (r, i) {
    if (r.ketua) return '<tr data-u><td class="l1">' + (i + 1) + '</td><td>' + jenisOrang(r) + '</td><td colspan="6"><b>' + h(r.Nama) + '</b> <span class="muted" style="font-size:12px">· mengikuti data ketua di atas</span></td></tr>';
    return '<tr data-u><td class="nou1594 l1">' + pg1594() + no1594(i + 1) + '</td><td style="min-width:150px">' + jenisOrang(r) + (r.ganti ? '<div class="tim-gt">menggantikan ' + h(r._lama.Nama) + '<br>' + h(r.ganti.alasan) + (r.ganti.tgl ? ' · ' + h(r.ganti.tgl) : '') + '</div>' : '') +
      '<div class="tim-ak"><button class="btn kecil" title="Naik" onclick="geser1594(this,-1)"' + (i === 0 || (R[i - 1] && R[i - 1].ketua) ? ' disabled' : '') + '>↑</button><button class="btn kecil" title="Turun" onclick="geser1594(this,1)"' + (i === R.length - 1 ? ' disabled' : '') + '>↓</button> ' +
      (r.ganti ? '<button class="btn kecil" onclick="batalGanti(' + i + ')">Batalkan ganti</button>' : (r.ID ? '<button class="btn kecil" onclick="bukaPilihOrang(\'ganti\',' + i + ')">Ganti</button> ' : '') + '<button class="btn kecil" style="color:var(--err)" onclick="hapusTim(' + i + ')">Hapus</button>') + '</div></td>' +
      selBarisTim(r, i) + '</tr>';   // v1.50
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
    '<div class="form-grid"><label class="f">' + (lama ? 'Pengganti' : 'Jenis') + '<select class="i" id="po-jenis" onchange="gantiJenisOrang()"><option value="dosen">Dosen UIN Ar-Raniry (dari Data Peneliti)</option><option value="mhs">Mahasiswa UIN Ar-Raniry</option><option value="luar">Dosen perguruan tinggi lain</option></select></label>' +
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
    masukkanOrang({ NIDN_Tautan: String(m.NIDN), Status: 'Dosen UIN Ar-Raniry', NIDN: /^\d+$/.test(String(m.NIDN)) ? String(m.NIDN) : '', Nama: m.Nama_Gelar || m.Nama, NIP_NIM: m.NIP || '', Jenis_Kelamin: m.Jenis_Kelamin || '', Fakultas: m.Fakultas || '', Program_Studi: m.Program_Studi || '', Universitas: 'UIN Ar-Raniry', Email: m.Email || '', No_HP: m.No_HP || '', Keterangan: '', NUPTK: m.NUPTK || (/^\d{16}$/.test(String(m.NIDN)) ? String(m.NIDN) : '') });
  }).catch(gagal);
}
function pakaiOrangManual() {
  var nm = $('po-nama').value.trim();
  if (!nm) { toast('Isi nama lengkap.'); return; }
  var mhs = $('po-jenis').value === 'mhs';
  masukkanOrang({ Nama: nm, Status: mhs ? 'Mahasiswa UIN Ar-Raniry' : 'Dosen perguruan tinggi lain', NIP_NIM: '', NIDN: '', Jenis_Kelamin: '', Fakultas: '', Program_Studi: '', Universitas: mhs ? 'UIN Ar-Raniry' : '', Email: '', No_HP: '', Keterangan: mhs ? 'Mahasiswa' : '', Asal_PT: mhs ? '' : 'Dalam negeri (Indonesia)', Jenis_Identitas: '', Negara: mhs ? '' : 'Indonesia' });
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
      '<div class="kv"><div><span>Ketua</span>' + h(p.Nama_Ketua) + (admin && d.akunTim && d.akunTim.ketua ? '<div style="margin-top:4px">' + tombolLihat(d.akunTim.ketua) + labelTanpaAkun(d.akunTim, d.akunTim.ketua) + '</div>' : '') + '</div><div><span>NIDN</span>' + h(p.NIDN_Ketua) + '</div><div><span>Fakultas / Prodi</span>' + h(p.Fakultas) + ' / ' + h(p.Program_Studi) + '</div>' +
      '<div><span>Dana</span>Rp ' + h(p.Jumlah_Biaya_Teks) + '</div><div><span>Jabatan / Gol.</span>' + h(p.Jabatan_Fungsional) + ' (' + h(p.Golongan) + ')</div>' +
      (admin ? '<div><span>Rekening</span>' + h(p.Nama_Bank) + ' ' + h(p.No_Rekening) + ' a.n. ' + h(p.Rek_Atas_Nama) + '</div><div><span>NPWP</span>' + h(p.NPWP) + '</div>' : '') + '</div>' +
      (admin && (d.bedaKetua || []).length ? '<div class="beda-k"><b>⚠ Data ketua berbeda dengan Data Peneliti</b> <span class="muted" style="font-size:12.5px">(diperbarui di profil peneliti)</span>' +
        d.bedaKetua.map(function (b) { return '<div>' + h(b.label) + ': <s>' + h(b.lama || '(kosong)') + '</s> → <b>' + h(b.baru) + '</b></div>'; }).join('') +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px"><button class="btn primer kecil" onclick="samakanKetua(this,\'' + p.ID + '\')">Samakan dengan Data Peneliti</button><span class="muted" style="font-size:12px">Lalu buat ulang PDF Kontrak/BAST bila perlu. Tidak ada yang berubah sebelum tombol ini diklik.</span></div></div>' : '') +   // v1.29.1
      (p.Tim_Teks ? '<div><b>Tim:</b> ' + h(p.Tim_Teks) + '</div>' : '') +
      (d.anggota.length ? '<div><b>Anggota tim</b><table class="t"><tbody>' + d.anggota.slice().sort(function (a, b) { return (Number(a.Urutan) || 99) - (Number(b.Urutan) || 99); }).map(function (a) { return '<tr><td>' + h(a.Urutan) + '</td><td>' + h(a.Nama) + '</td><td>' + h(a.Fakultas || a.Universitas) + '</td><td>' + h(a.Email) + '</td>' + (admin && d.akunTim ? '<td>' + tombolLihat(d.akunTim.anggota[a.ID]) + labelTanpaAkun(d.akunTim, d.akunTim.anggota[a.ID]) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>' : '') + (admin ? riwayatTimHtml(d.riwayatTim || []) : '') +
      '<div class="card" style="padding:14px"><b>Dokumen kontrak</b><div class="kv" style="margin-top:8px"><div><span>No. Kontrak</span>' + h(dk.No_Kontrak || '-') + ' ' + h(dk.Tgl_Kontrak || '') + '</div><div><span>No. BAPP</span>' + h(dk.No_BAPP || '-') + '</div><div><span>No. BAP</span>' + h(dk.No_BAP || '-') + (dk.No_BAP_Tahap2 ? ' / ' + h(dk.No_BAP_Tahap2) : '') + '</div><div><span>No. BAST</span>' + h(dk.No_BAST || '-') + '</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' + (d.pdf.kontrak ? '<a class="btn kecil" target="_blank" href="' + d.pdf.kontrak + '">Lihat PDF Kontrak</a>' : '') + (d.pdf.bast ? '<a class="btn kecil" target="_blank" href="' + d.pdf.bast + '">Lihat PDF BAST</a>' : '') + (d.pdf.lembar && !d.dokLuaran ? '<a class="btn kecil" target="_blank" href="' + d.pdf.lembar + '">Lembar Penyerahan Output</a>' : '') +
      (admin ? '<button class="btn kecil" onclick="formDokumen(\'' + p.ID + '\')">Ubah nomor & tanggal</button><button class="btn kecil aksen" onclick="pdfDok(\'' + p.ID + '\',\'kontrak\')">Buat PDF Kontrak</button><button class="btn kecil aksen" onclick="pdfDok(\'' + p.ID + '\',\'bast\')">Buat PDF BAST</button>' : '') + '</div>' + blokDokLuaran(d.dokLuaran, p.ID) + blokKesediaan(d.kesediaan, p.ID, admin) + '</div>' + (admin ? '<div id="la-detail"></div>' : '') +   // v1.53
      (admin && d.SL ? blokStatusLuaran(d.SL, p) : '') +
      (admin && d.SL && (d.SL.outLengkap || d.SL.ocLengkap) ? '<div class="note ok" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between"><span>' + (d.SL.outLengkap ? '✓ Output lengkap' : '') + (d.SL.outLengkap && d.SL.ocLengkap ? ' · ' : '') + (d.SL.ocLengkap ? '✓ Outcome lengkap' : '') + '</span><span style="display:flex;gap:6px;flex-wrap:wrap">' +
        (d.SL.outLengkap ? '<button class="btn kecil" onclick="kirimEmailLengkapUI(\'' + p.ID + '\',\'output\',this)">✉ Kirim email Output lengkap</button>' : '') +
        (d.SL.ocLengkap ? '<button class="btn kecil" onclick="kirimEmailLengkapUI(\'' + p.ID + '\',\'outcome\',this)">✉ Kirim email Outcome lengkap</button>' : '') + '</span></div>' : '') +   // v1.47
      (d.luaran.length ? '<div><b>Luaran</b><table class="t"><tbody>' + d.luaran.map(function (l) {   // v1.35: Lihat / Unduh / Terbitan
        var ids = String(l.File_IDs || '').split(/[,;\s]+/).filter(String), link = l.Link_Jurnal || l.Sumber_URL || '';
        return '<tr><td>' + h(l.Kategori) + '</td><td>' + h(l.Jenis) + '</td><td>' + h(l.Judul) + '</td><td>' + (String(l.Publik) === 'YA' ? '<span class="st pub">Publik</span>' : '<span class="st abu">Internal</span>') + '</td><td style="white-space:nowrap">' +
          ids.map(function (fid, k) { return '<button class="btn kecil" onclick="aksiBerkas(this,\'' + h(fid) + '\',\'' + h(p.ID) + '\',1)">👁 Lihat' + (ids.length > 1 ? ' ' + (k + 1) : '') + '</button> <button class="btn kecil" onclick="aksiBerkas(this,\'' + h(fid) + '\',\'' + h(p.ID) + '\',0)">⬇ Unduh' + (ids.length > 1 ? ' ' + (k + 1) : '') + '</button> '; }).join('') +
          (link ? '<a class="btn kecil" target="_blank" rel="noopener" href="' + h(link) + '">🔗 Terbitan</a>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '') +
      ((S.wlAdm && S.wlAdm.tahunLap && S.wlAdm.tahunLap.length ? S.wlAdm.tahunLap : ['2024', '2025']).indexOf(String(p.Tahun)) >= 0 && (!p.Sumber_Dana || p.Sumber_Dana === 'DIPA UIN Ar-Raniry') ? '<div class="arsip-kotak"><span>📁 <b>Arsip Output ' + h(p.Tahun) + '</b> (Laporan Lengkap, Laporan Keuangan, Executive Summary): tanpa verifikasi, bisa diunggah ketua, anggota, atau Tim Puslitpen.</span><button class="btn kecil" onclick="bukaArsip(\'' + h(p.ID) + '\',1)">📁 Unggah / ganti arsip</button></div>' : '') +   // v1.36
      (p.Abstrak ? '<div><b>Abstrak</b><p style="margin:4px 0;line-height:1.6">' + h(p.Abstrak) + '</p></div>' : '') +
      (admin ? '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primer" onclick="formPenelitian(S.detail.p)">Ubah data penelitian</button>' +
        (p.Tahap === 'Kontrak' ? '<button class="btn aksen" onclick="if(confirm(\'Ubah tahap penelitian ini ke Pelaksanaan? Pastikan kontrak bertanda tangan sudah diserahkan.\'))simpanPelaksanaan([S.detail.p.ID])">Ubah ke Pelaksanaan</button>' : '') + '</div>' : '');
    if (admin) muatLaDetail(p.ID);   // v1.53
    if (admin) blokOutcomeLama(d);   // v1.56: Outcome 2020–2024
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
  setMain('<div class="card"><div class="bar"><label class="f grow">Cari nama, NIP, NIDN, NUPTK, email<input class="i" id="nq" value="' + h(f.q || '') + '" onkeydown="if(event.key===\'Enter\')cariPnl()"></label>' +
    '<label class="f">Fakultas<select class="i" id="nf">' + opsi(S.init.ref['Fakultas'], f.fakultas, 'Semua fakultas') + '</select></label>' +
    '<label class="f">Status<select class="i" id="nst" onchange="S.f.pnl.st=this.value;muatPnl()"><option value="">Semua status</option>' + [['aktif', 'Aktif'], ['pensiun', 'Pensiun'], ['meninggal', 'Meninggal Dunia'], ['nonaktif', 'Non Aktif'], ['belum', 'Belum punya akun']].map(function (o) { return '<option value="' + o[0] + '"' + (f.st === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label><button class="btn primer" onclick="cariPnl()">Cari</button></div>' +
    '<div class="bar" style="justify-content:flex-end"><div class="grp-btn">' + tombolUnduh('peneliti', 'S.f.pnl') + '<span class="sepv"></span><button class="btn" onclick="periksaGanda()">Periksa nama ganda</button><button class="btn primer" onclick="formPeneliti({})">+ Tambah Peneliti</button></div></div><div id="ntabel" class="tbl-wrap"></div></div>');   // v1.45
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
function cariPnl() { S.f.pnl = { q: $('nq').value, fakultas: $('nf').value, st: ada('nst') ? $('nst').value : '' }; muatPnl(); }
var LABEL_NA = 'Pensiun/Meninggal Dunia/Non Aktif';   // v1.58
function naPnl(m) { return String(m && m.Status_Akun || '').toUpperCase() === 'NONAKTIF'; }
/* v1.72: label Pensiun / Meninggal Dunia / Non Aktif dari catatan; saringan status */
function labelNa172(m) {
  if (!naPnl(m)) return '';
  var c = String(m.Nonaktif_Catatan || '').trim();
  return /^(pensiun|purna)/i.test(c) ? 'Pensiun' : /^meninggal/i.test(c) ? 'Meninggal Dunia' : /^non\s*aktif/i.test(c) ? 'Non Aktif' : LABEL_NA;
}
function ketNa172(m) {
  var c = String(m.Nonaktif_Catatan || '').replace(/^(pensiun|meninggal dunia|non\s*aktif)\s*·?\s*/i, '').replace(/\s*\(Data Dosen 2026\)\s*$/, '').trim();
  return c ? '<div style="font-size:11.5px">' + h(c) + '</div>' : '';
}
function saringPnl172(m, st) {
  var j = labelNa172(m);
  if (st === 'aktif') return !j;
  if (st === 'na') return !!j;
  if (st === 'pensiun') return j === 'Pensiun';
  if (st === 'meninggal') return j === 'Meninggal Dunia';
  if (st === 'nonaktif') return j === 'Non Aktif' || j === LABEL_NA;
  if (st === 'belum') return !j && m.pg172 !== 'masuk' && !m.akun;
  return true;
}
function muatPnl() {
  $('ntabel').innerHTML = '<div class="loading">Memuat…</div>';
  runSegar('daftarPeneliti', [S.f.pnl], function (rows) {
    if (!ada('ntabel')) return;
    var st = (S.f.pnl || {}).st; if (st) rows = rows.filter(function (m) { return saringPnl172(m, st); });   // v1.58 · v1.72: Pensiun/Meninggal Dunia/Non Aktif/Belum punya akun
    if (!rows.length) { $('ntabel').innerHTML = '<p class="muted">0 peneliti</p><div class="kosong">Belum ada data.</div>'; return; }
    tabelBertahap('ntabel', '<p class="muted">' + rows.length + ' Dosen UIN Ar-Raniry · dosen luar UIN dan mahasiswa tidak tampil di sini (tetap tercatat sebagai anggota di penelitiannya).</p><table class="t tpnl tpnl172 t173" style="width:1960px;min-width:1960px"><colgroup><col style="width:250px"><col style="width:185px"><col style="width:120px"><col style="width:175px"><col style="width:165px"><col style="width:270px"><col style="width:190px"><col style="width:235px"><col style="width:120px"><col style="width:95px"><col style="width:155px"></colgroup><thead><tr><th class="beku173">Nama</th><th>NIP</th><th>NIDN</th><th>NUPTK</th><th>NIPN</th><th>Email</th><th>Fakultas</th><th>Prodi</th><th>Jabatan</th><th style="text-align:center">Penelitian</th><th>Akun</th></tr></thead><tbody>',
      rows, function (m) { return '<tr class="klik' + (naPnl(m) ? ' na158' : '') + '" onclick="detailPnl(\'' + h(m.NIDN) + '\')"><td class="beku173"><b>' + h(m.Nama_Gelar || m.Nama) + '</b></td><td class="nw172">' + h(m.NIP || '–') + '</td><td class="nw172">' + (m.NUPTK && String(m.NIDN) === String(m.NUPTK) ? '–' : nidnTampil(m.NIDN)) + '</td><td class="nw172">' + h(m.NUPTK || '–') + '</td><td class="nw172">' + h(m.NIPN || '–') + '</td><td class="nw172">' + h(m.Email || '-') + '</td><td>' + h(m.Fakultas) + '</td><td>' + h(m.Program_Studi) + '</td><td>' + h(m.Jabatan_Fungsional) + '</td><td style="text-align:center"><b>' + m.jumlah + '</b></td><td>' + (naPnl(m) ? '<span class="st na158">' + h(labelNa172(m)) + '</span>' + ketNa172(m) + (m.Nonaktif_Sejak ? '<div style="font-size:11.5px">sejak ' + h(tglIndo(m.Nonaktif_Sejak)) + '</div>' : '') + (m.lihat || m.akun ? '<div style="margin-top:4px">' + tombolLihat(m.lihat || m.akun, true) + '</div>' : '') : m.akun ? tombolLihat(m.akun, true) : (m.lihat ? tombolLihat(m.lihat, true) + ' ' : '') + (m.pg172 === 'dibuat' ? '<span class="st abu" style="font-size:11.5px" title="Akun sudah dibuat, dosen belum pernah masuk SIPENA">Akun dibuat · belum pernah masuk</span>' : '<span class="st abu" style="font-size:11.5px;white-space:nowrap" title="Belum pernah masuk SIPENA">Belum punya akun</span>')) + '</td></tr>'; });
  });
}
var FIELD_PNL = [['NIP', 'NIP'], ['NIDN', 'NIDN'], ['NUPTK', 'NUPTK (16 digit)'], ['NIPN', 'NIPN'], ['Nama', 'Nama (tanpa gelar)'], ['Nama_Gelar', 'Nama dengan gelar'], ['Jenis_Kelamin', 'Jenis kelamin'], ['Email', 'Email kampus'],
  ['No_HP', 'No. HP'], ['Jabatan_Fungsional', 'Jabatan fungsional'], ['Golongan', 'Golongan'], ['Fakultas', 'Fakultas', 'fak'], ['Program_Studi', 'Program studi', 'prodi'], ['ID_SINTA', 'ID SINTA'],
  ['ID_Scopus', 'ID Scopus'], ['ID_WoS', 'ID Web of Science'], ['Google_Scholar', 'Google Scholar'], ['ORCID', 'ORCID'], ['Nama_Bank', 'Nama bank'], ['No_Rekening', 'No. rekening'], ['Rek_Atas_Nama', 'Atas nama'], ['NPWP', 'NPWP']];
/* v1.50: status peneliti & identitas */
function statusPnlDefault(m) {
  var f = String(m.Fakultas || '').trim();
  return !f || daftarFak().indexOf(f) >= 0 || /^(FTK|FSH|FDK|FAH|FUF|FISIP|FST|FEBI|FPsi|FK)$/i.test(f) ? 'Dosen UIN Ar-Raniry' : 'Dosen perguruan tinggi lain';
}
function isiFormPnl(m, st) {
  var luar = st !== 'Dosen UIN Ar-Raniry';
  var stSel = '<label class="f">Status peneliti<select class="i" data-k="Status_Peneliti" onchange="gantiStatusPnl(this.value)">' + opsi(S.init.statusPeneliti || ['Dosen UIN Ar-Raniry', 'Mahasiswa UIN Ar-Raniry', 'Dosen perguruan tinggi lain'], st) + '</select></label>';
  var g = '<div class="form-grid">' + stSel + FIELD_PNL.map(function (f) {
    if (f[2] === 'fak' || f[2] === 'prodi') return luar && st !== 'Mahasiswa UIN Ar-Raniry' ? '<label class="f">' + (f[2] === 'fak' ? 'Fakultas (kampus lain, ketik)' : 'Program studi (kampus lain, ketik)') + '<input class="i" data-k="' + f[0] + '" value="' + h(m[f[0]]) + '"></label>'
      : selFakProdi(f[2], f[1], m.Fakultas, m.Program_Studi);
    return inputField(f, m[f[0]]);
  }).join('') + '</div>';
  if (st === 'Dosen perguruan tinggi lain') {
    var ln = m.Asal_PT === 'Luar negeri';
    g += '<div style="font-weight:700;margin:6px 0 8px">Dosen perguruan tinggi lain · tidak tampil di Profil Dosen & tidak punya akun SIPENA</div><div class="form-grid">' +
      '<label class="f">Perguruan tinggi *<input class="i" data-k="Perguruan_Tinggi" value="' + h(m.Perguruan_Tinggi) + '"></label>' +
      '<label class="f">Asal perguruan tinggi *<select class="i" data-k="Asal_PT" onchange="S.pnlM=Object.assign(S.pnlM,collect($(\'fpnl\')));gantiStatusPnl(\'Dosen perguruan tinggi lain\')">' + opsi(['Dalam negeri (Indonesia)', 'Luar negeri'], m.Asal_PT || 'Dalam negeri (Indonesia)') + '</select></label>' +
      '<label class="f">Jenis nomor identitas *<select class="i" data-k="Jenis_Identitas">' + opsi(ln ? ['Nomor Paspor', 'National Identity Card'] : ['NIP', 'NIDN', 'NIK'], m.Jenis_Identitas, 'Pilih') + '</select></label>' +
      '<label class="f">Nomor identitas *<input class="i" data-k="No_Identitas" value="' + h(m.No_Identitas) + '"></label>' +
      (ln ? '<label class="f">Negara *<select class="i" data-k="Negara">' + opsi(S.init.negara || [], m.Negara, 'Pilih negara') + '</select></label>' : '<input type="hidden" data-k="Negara" value="Indonesia">') + '</div>';
  } else g += '<input type="hidden" data-k="Perguruan_Tinggi" value="' + (st === 'Mahasiswa UIN Ar-Raniry' ? 'UIN Ar-Raniry' : '') + '"><input type="hidden" data-k="Asal_PT" value=""><input type="hidden" data-k="Negara" value=""><input type="hidden" data-k="Jenis_Identitas" value=""><input type="hidden" data-k="No_Identitas" value="">';
  if (st === 'Dosen perguruan tinggi lain') { } else if (st === 'Mahasiswa UIN Ar-Raniry') g += '<div class="note" style="margin:0 0 12px">Mahasiswa UIN Ar-Raniry: isi NIM di kolom NIP. Tidak tampil di Profil Dosen & tidak punya akun SIPENA, tetap dihitung sebagai peneliti.</div>';
  else g += '<p class="muted" style="font-size:12.5px;margin:-4px 0 10px">Dosen UIN Ar-Raniry: NIP dan NUPTK wajib. Fakultas & program studi dipilih dari daftar resmi.</p>';
  return g;
}
function gantiStatusPnl(st) {
  var cur = collect($('fpnl')); S.pnlM = Object.assign({}, S.pnlM, cur, { Status_Peneliti: st });
  if (st !== 'Dosen perguruan tinggi lain') { S.pnlM.Asal_PT = ''; S.pnlM.Negara = ''; }
  $('fpnl').innerHTML = isiFormPnl(S.pnlM, st);
}
function nidnTampil(k) { return /^P\d+$/.test(String(k || '')) ? '<span class="st warn">belum ada</span>' : h(k); }
function formPeneliti(m) {
  S.nidnLama = m.NIDN || '';
  S.pnlIt = String(m.Interest || '').split(/\s*\|\s*/).filter(String);   // v1.49
  S.pnlM = m;   // v1.50
  bukaModal(m.NIDN ? 'Ubah Peneliti' : 'Tambah Peneliti', '<div id="fpnl">' + isiFormPnl(m, m.Status_Peneliti || statusPnlDefault(m)) + '</div>' +
    '<div class="f" style="margin:0 0 14px"><b>Interest</b> <span class="muted">(maksimal 5; tampil di Profil Dosen portal publik)</span>' + tagHtml('pnl-it', S.pnlIt, 5, 'Ketik satu bidang, lalu tekan Tab atau Enter') +
    '<div class="muted" style="font-size:12.5px;margin-top:4px">Program studi tanpa jenjang (mis. "Ilmu Politik") otomatis disimpan sebagai "S1 Ilmu Politik" untuk dosen fakultas UIN; Pascasarjana tidak diubah.</div></div>' +
    (m.Scan_Rekening || m.Scan_NPWP ? '<div>' + (m.Scan_Rekening ? '<a target="_blank" href="' + h(String(m.Scan_Rekening).split(' ')[0]) + '">Scan rekening</a> ' : '') + (m.Scan_NPWP ? '<a target="_blank" href="' + h(String(m.Scan_NPWP).split(' ')[0]) + '">Scan NPWP</a>' : '') + '</div>' : '') +
    (m.NIDN ? '<div class="card" style="background:var(--latar);padding:14px;margin:0"><label class="f">Terapkan perubahan nama, NIP, NIPN, jabatan, golongan, fakultas, prodi, bank, rekening, dan NPWP ke Data Penelitian' +
      '<select class="i" id="pnl-terapkan"><option value="semua">Semua penelitian peneliti ini (semua tahun) — untuk membetulkan data yang salah; fakultas & prodi hanya ke tahun terbaru</option>' +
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
  var o = collect($('fpnl')); o.Interest = tagNilai('pnl-it').join(' | '); o.NIDN_Lama = S.nidnLama || ''; o.Terapkan = ada('pnl-terapkan') ? $('pnl-terapkan').value : 'tidak';   // v1.49 · v1.50: perbaikan baris terpotong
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
    $('modal-body').insertAdjacentHTML('afterbegin', kotakStatusAkun(d.m));   // v1.58
    if (d.akun || d.lihat) $('modal-body').insertAdjacentHTML('afterbegin', '<div class="lihat-baris">' + tombolLihat(d.akun || d.lihat) + '<span class="muted" style="font-size:12px">Buka Dasbor Peneliti ini dalam mode hanya lihat.' + (d.akun ? '' : ' Peneliti ini <b>belum pernah masuk</b> SIPENA (belum punya akun); akun tidak dibuat.') + '</span></div>');   // v1.33 · v1.53
    if (d.m && d.m.Foto_ID) $('modal-body').insertAdjacentHTML('afterbegin', '<div class="lihat-baris" id="pnl-foto"><img src="https://drive.google.com/thumbnail?id=' + h(d.m.Foto_ID) + '&sz=w120" style="width:56px;height:56px;border-radius:50%;object-fit:cover"><span class="muted" style="font-size:12px">Foto profil publik (diunggah dosen).</span> <button class="btn" onclick="hapusFotoAdmin(\'' + h(d.m.NIDN) + '\')">Hapus foto</button></div>');   // v1.44
    $('modal-body').insertAdjacentHTML('beforeend', '<div><b>Riwayat penelitian (' + d.penelitian.length + ')</b><table class="t"><tbody>' + d.penelitian.map(function (p) { return '<tr class="klik" onclick="detailPen(\'' + p.ID + '\')"><td>' + h(p.Tahun) + '</td><td>' + h(p.Judul) + '</td><td>' + st(p.Tahap) + '</td></tr>'; }).join('') + '</tbody></table></div>');
  }).catch(gagal);
}

/* v1.58: status akun dosen (Pensiun/Meninggal Dunia/Non Aktif) — ubah hanya oleh Admin */
function kotakStatusAkun(m) {
  var na = naPnl(m), bisa = ['Admin', 'Super Admin'].indexOf(S.init.user.peran) >= 0, id = h(m.NIDN);
  if (na) return '<div class="na-kotak na"><b>Status akun:</b> <span class="st na158">' + h(labelNa172(m)) + '</span>' + (m.Nonaktif_Sejak ? ' sejak ' + h(tglIndo(m.Nonaktif_Sejak)) : '') + (m.Nonaktif_Oleh ? ' <span class="muted">· oleh ' + h(m.Nonaktif_Oleh) + '</span>' : '') +
    (m.Nonaktif_Catatan ? '<div class="muted" style="margin-top:4px;font-size:12.5px">Catatan internal: ' + h(m.Nonaktif_Catatan) + '</div>' : '') +
    '<div class="muted" style="margin-top:4px;font-size:12.5px">Tidak bisa masuk SIPENA dan tidak menerima email. Data lama tetap ada dan dihitung di statistik.</div>' +
    (bisa ? '<button class="btn kecil" style="margin-top:8px" onclick="ubahStatusAkun(\'' + id + '\',false,this)">↺ Aktifkan kembali</button>' : '') + '</div>';
  if (!bisa) return '<div class="na-kotak"><b>Status akun:</b> <span class="st ok">Aktif</span> <span class="muted" style="font-size:12.5px">· menonaktifkan hanya oleh Admin</span></div>';
  return '<details class="na-kotak"><summary><b>Status akun:</b> <span class="st ok">Aktif</span> <span class="muted" style="font-size:12.5px">· klik bila dosen Pensiun/Meninggal Dunia/Non Aktif</span></summary>' +
    '<div class="form-grid" style="margin-top:8px"><label class="f">Keterangan<select class="i" id="na-jenis"><option>Pensiun</option><option>Meninggal Dunia</option><option>Non Aktif</option></select></label><label class="f">Tanggal non aktif<input class="i" type="date" id="na-tgl"></label><label class="f">Catatan internal (tidak tampil di portal)<input class="i" id="na-cat" maxlength="500" placeholder="mis. purnabakti sesuai SK …"></label></div>' +
    '<button class="btn kecil bahaya" onclick="ubahStatusAkun(\'' + id + '\',true,this)">⛔ Nonaktifkan (' + LABEL_NA + ')</button>' +
    '<div class="muted" style="margin-top:6px;font-size:12.5px">Setelah dinonaktifkan: tidak bisa masuk SIPENA (email, NIDN, NIP), tidak menerima email apa pun, profil portal diberi keterangan ' + LABEL_NA + '. Data lama tetap ada & dihitung di statistik. Bisa diaktifkan kembali.</div></details>';
}
function tglIndo(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][Number(m[2]) - 1] + ' ' + m[1] : (iso || ''); }
function ubahStatusAkun(nidn, na, btn) {
  if (!confirm(na ? 'Nonaktifkan akun dosen ini (' + LABEL_NA + ')?\n\nDosen tidak bisa masuk SIPENA dan tidak menerima email. Data lama tetap ada.' : 'Aktifkan kembali akun dosen ini?')) return;
  btn.disabled = true;
  run('aturStatusAkunDosen', nidn, na, na ? { tgl: ada('na-tgl') ? $('na-tgl').value : '', catatan: (ada('na-jenis') ? $('na-jenis').value : 'Non Aktif') + (ada('na-cat') && $('na-cat').value.trim() ? ' · ' + $('na-cat').value.trim() : '') } : {}).then(function () {
    toast(na ? 'Akun dinonaktifkan (' + LABEL_NA + ').' : 'Akun diaktifkan kembali.'); tutupModal(); if (ada('ntabel')) muatPnl(); detailPnl(nidn);
  }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function hapusFotoAdmin(nidn) {   // v1.44: Tim Puslitpen menghapus foto profil yang tidak pantas
  if (!confirm('Hapus foto profil dosen ini dari portal?')) return;
  run('adminFotoProfil', nidn, null).then(function () { var b = $('pnl-foto'); if (b) b.remove(); toast('Foto profil dihapus.'); }).catch(gagal);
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
      return '<div class="card pg-kartu" id="pgk' + i + '" style="margin-bottom:12px"><div class="bar" style="justify-content:space-between;margin:0"><div><b>' + h(g.jenisLabel) + '</b> <span class="st abu">' + (g.Jenis === 'ringkasan' || g.Jenis === 'abstrak' || g.sumber === 'SIPENA' ? 'via SIPENA' : 'via Google Form') + '</span>' + (g.paketN ? ' <span class="st info">' + g.paketButir.length + ' butir · ' + g.paketN + ' kiriman</span><div class="muted" style="font-size:12.5px;margin-top:3px">' + h(g.paketButir.join(', ')) + ' · dikirim ' + h(String(g.Waktu).substring(0, 16)) + ' s.d. ' + h(String(g.WaktuAkhir).substring(0, 16)) + '</div>' : '') + tandaV126(g) + '<br>' + h(g.pemohon) + '<br><span class="muted">' + h(g.judul) + ' · ' + h(g.No_Registrasi) + ' · masuk ' + h(g.Waktu) + '</span>' +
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
    '<b style="color:var(--hijau)">Isian ' + (g.Jenis === 'ringkasan' || g.Jenis === 'abstrak' || g.sumber === 'SIPENA' ? 'halaman SIPENA' : 'Google Form') + '</b><div class="kv' + (I ? ' kv3' : '') + '">' + kepalaIsian(g) + data.map(function (k) { return '<div><span>' + h(k) + '</span>' + nilaiTautan(g.data[k]) + '</div>'; }).join('') + '</div>' +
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
  $('bva' + i + '_' + k).innerHTML = ok ? '' : '<textarea class="i" rows="2" style="margin-top:6px;width:100%;box-sizing:border-box;display:block" placeholder="Alasan penolakan (wajib, dikirim ke peneliti)" oninput="S.pgKep[' + i + '][kunciBv(S.pgButir[' + i + '][' + k + '])].alasan=this.value"></textarea>';
  if (!ok) { var inp = $('bva' + i + '_' + k).querySelector('textarea'); if (inp) inp.focus(); }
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

/* =================== ADMIN: SURAT UMUM (v1.39) =================== */
var KOP_SURAT_IMG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCACYA4QDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiisfxJ4n0Tw1am417U7WxjxkedIAzfRep/AUAbFFeJa9+0NokJaPw7pWo6s44ErL5EX1y3JH4V5n4l+LfjbxCjwrd2+iWj5BSwBMpHoZG6fgBWFTE0qfxM56uLo0lecj1/4ufGCHwZf2+l6LaQ6rq+fMuYjJhYIx2JH8Z7Cu98F+KdM8X6Db6ro86yRSKN8efnhfujjsRXxPbwxw7tgZmY7ndjuZj6knkmrmk3+o6DftqHh7UrjTLxhh3hPyyezoeGrijmUXO0loedDN4OpaStHufdNFfNPhz4/a7YIsXiXRYdSQD/j4sH8uQ/VG4P4EV6n4V+MXg3xFJHBHqYsL1zgW1+vkvn0BPB/A16EK0Knws9SnXp1VeDueh0UisHUMpBUjIIPBpa0NQooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAorP1/WbDQNIutU1a4S2srZN8kjdh/Un0r5f8WfGXxZr9+76Fd/2FpQP7lEiV55F7M5bpn0FZ1a0KSvNmNavCguabsfQHxZ8Vv4M8C6hq9uivdqFhtlboZXO1c+wzn8K+Pboz39++o6xcS3+pync9xOdx+gH8I9hXaXXxF1LxH4au/C/jm4intbzb9l1ZYxG1rMpBQyqOChIALDpmuEtLjz4234EsbGOQKcgMODg9x715uOqudNTpv3TycyryqUozpP3epY3Gk6kE0Ggdq8c8C/U0/C/hK/8aXN9HZ3IsrSxGGmPJeYjKrj+76msoCeKW5tb6IRXlrK0E6A5AcHsfTvW94AsL681zX103Wb3ShDYrct9l24kcZA3A+wrmNIJbTYZXZnlnHmyOxyWY9STWjb5pJyTS5bK2quur63PextKjDAUpRjZvqW6jmijnXZPGsiHswzT6UcmoTcdUeFGTi7o9I+BfjfUfDvivT/D91dS3Gg6k/kRRSksbWXGV2E/wnpivqqviLwZdWln4ustW1Ryml6G3265ZRktJgiKJR3Zm7exNd5dfHvxdPqH2ix0rSbexBytrOXaRh/tOOAfwr6DD1+WinWZ9VhcRyUIyruzZ9Q0Vwfwr+JOnePbKZY4WstWtQPtNlI2SuejKf4lPrXeV2Jpq6O9NNXQUUUUxhRRRQAUUUUAFFFFABRRRQAV4P8AFz4j+I/DXxq8IeHNJuYI9K1H7N9oR4Fdm3zsjYY8j5QK94r4+/a0vrvS/jP4Yv8ATVDX1rZQTQKU35kWeQr8vfkDjvQB638ffjAvgeCPRPDoS78V3e0JGF8wW6k8My92P8K9+p4wDseF7jxxpnwv1nWvGl/A2uCxmuoLaO2RFtCsbMobH3mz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';
var FOOTER_SURAT_IMG = 'data:image/jpeg;base64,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';
var BLN_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
/** Bersihkan HTML (tempelan Word dll.): hanya format yang dipakai surat yang disimpan */
function bersihHtmlSurat(html) {
  var d = document.createElement('div'); d.innerHTML = String(html || '');
  var OK = { P: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, OL: 1, UL: 1, LI: 1, TABLE: 1, THEAD: 1, TBODY: 1, TR: 1, TD: 1, TH: 1, BLOCKQUOTE: 1, DIV: 1, SPAN: 1, SUB: 1, SUP: 1 };
  var BUANG = { SCRIPT: 1, STYLE: 1, META: 1, LINK: 1, TITLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, IMG: 1, SVG: 1, XML: 1 };
  function lepas(c) { while (c.firstChild) c.parentNode.insertBefore(c.firstChild, c); c.parentNode.removeChild(c); }
  function jalan(n) {
    Array.prototype.slice.call(n.childNodes).forEach(function (c) {
      if (c.nodeType === 8) { n.removeChild(c); return; }
      if (c.nodeType !== 1) return;
      var tg = c.tagName.toUpperCase();
      if (BUANG[tg]) { n.removeChild(c); return; }
      jalan(c);
      if (!OK[tg]) { lepas(c); return; }
      var st = c.style || {}, ta = st.textAlign, ml = st.marginLeft, fw = st.fontWeight, fs = st.fontStyle, td = st.textDecoration || st.textDecorationLine;
      var cs = c.getAttribute('colspan'), rs = c.getAttribute('rowspan'), al = c.getAttribute('align');
      Array.prototype.slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); });
      var gaya = [];
      ta = ta || al;
      if (ta && /^(P|DIV|LI|TD|TH|BLOCKQUOTE)$/.test(tg) && /^(left|right|center|justify)$/i.test(ta)) gaya.push('text-align:' + ta.toLowerCase());
      if (tg !== 'SPAN' && ml && /^\d+(\.\d+)?(px|pt|cm|in)$/.test(ml) && parseFloat(ml) > 0) gaya.push('margin-left:' + ml);
      if (tg === 'SPAN') {
        if (/^(bold|[6-9]00)$/.test(fw)) gaya.push('font-weight:bold');
        if (fs === 'italic') gaya.push('font-style:italic');
        if (/underline/.test(td || '')) gaya.push('text-decoration:underline');
        if (!gaya.length) { lepas(c); return; }
      }
      if (gaya.length) c.setAttribute('style', gaya.join(';'));
      if (cs && /^\d+$/.test(cs)) c.setAttribute('colspan', cs);
      if (rs && /^\d+$/.test(rs)) c.setAttribute('rowspan', rs);
    });
  }
  jalan(d);
  return d.innerHTML.replace(/^\s+|\s+$/g, '');
}
/** Baris yang dipisah Enter-lunak (<br>) dijadikan paragraf sendiri, agar rata kiri-kanan di PDF tidak meregangkan baris */
function pecahBaris(html) {
  var d = document.createElement('div'); d.innerHTML = html || '';
  Array.prototype.slice.call(d.children).forEach(function (p) {
    if (!/^(P|DIV)$/.test(p.tagName) || !p.querySelector('br') || p.querySelector('table,ol,ul')) return;
    var brs = Array.prototype.slice.call(p.querySelectorAll('br')), bag = [], mulai = { n: p, o: 0 };
    var bungkusInduk = function (r) {   // potongan di dalam <b>/<i>/<u> tetap memakai format induknya
      var fr = r.cloneContents(), n = r.commonAncestorContainer;
      if (n.nodeType !== 1) n = n.parentNode;
      while (n && n !== p) { var c = n.cloneNode(false); c.appendChild(fr); fr = document.createDocumentFragment(); fr.appendChild(c); n = n.parentNode; }
      return fr;
    };
    brs.forEach(function (br) {
      var r = document.createRange(); r.setStart(mulai.n, mulai.o); r.setEndBefore(br); bag.push(bungkusInduk(r));
      mulai = { n: br.parentNode, o: Array.prototype.indexOf.call(br.parentNode.childNodes, br) + 1 };
    });
    var r2 = document.createRange(); r2.setStart(mulai.n, mulai.o); r2.setEnd(p, p.childNodes.length); bag.push(bungkusInduk(r2));
    var kosong = function (fr) { return !String(fr.textContent || '').replace(/[\s ]/g, ''); };
    if (bag.length > 1 && kosong(bag[bag.length - 1])) bag.pop();
    var st = p.getAttribute('style'), frag = document.createDocumentFragment();
    bag.forEach(function (x) {
      var n = document.createElement('p'); if (st) n.setAttribute('style', st);
      if (kosong(x)) n.innerHTML = '<br>'; else n.appendChild(x);
      frag.appendChild(n);
    });
    p.parentNode.replaceChild(frag, p);
  });
  return d.innerHTML;
}
function teksSaja(html) { var d = document.createElement('div'); d.innerHTML = html || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
function tglPanjang(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + BLN_ID[Number(m[2]) - 1] + ' ' + m[1] : ''; }
function formUmumBaru(d) {
  var t = (d.ttd || [])[0] || {};
  return { id: '', status: 'Draf', nomor: d.nomorSaran, tanggal: d.hariIni, tempat: 'Banda Aceh', lampiran: '', hal: '', isi: '<p>Kepada Yth.</p><p>…</p><p>di</p><p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Tempat</p><p><br></p><p>Assalamu’alaikum Wr. Wb.</p><p style="text-align:justify">…</p><p>Wassalamu’alaikum Wr. Wb.</p>',
    pakaiLampiran: false, lampiranIsi: '', j1: t.j1 || '', j2: t.j2 || '', nama: t.nama || '', nip: t.nip || '', tampilNip: false, ttdId: t.id || '' };
}
function muatUmum() {
  var f = S.f.srt; f.suTahun = f.suTahun || S.init.tahunList[0] || ''; f.suView = f.suView || 'tulis';
  $('sisi').innerHTML = '<div class="loading">Memuat…</div>';
  run('daftarSuratUmum', f.suTahun).then(function (d) { S.su = d; if (!S.suF) S.suF = formUmumBaru(d); gambarUmum(); }).catch(gagal);
}
function gambarUmum() {
  var d = S.su, f = S.f.srt;
  var sub = '<div class="su-sub"><button class="tab' + (f.suView === 'tulis' ? ' aktif' : '') + '" onclick="S.f.srt.suView=\'tulis\';gambarUmum()">✏️ Tulis Surat</button>' +
    '<button class="tab' + (f.suView === 'riwayat' ? ' aktif' : '') + '" onclick="ambilFormUmum();S.f.srt.suView=\'riwayat\';gambarUmum()">📁 Riwayat Surat Umum</button></div>';
  var tpl = d.template ? '' : '<div class="card bl-peringatan"><b>Template belum dipasang.</b> Unggah file <code>Format-Surat_Umum.docx</code> ke folder <b>02 TEMPLATE DOKUMEN</b> di Drive, lalu klik <button class="btn" onclick="pasangTplUmum(this)">Pasang template</button></div>';
  $('sisi').innerHTML = '<div class="bl-kepala"><div><h2>Surat Umum</h2><p class="muted">Surat bebas dengan kop dan footer Puslitpen. Tulis isinya di sini, lalu buat PDF.</p></div></div>' + tpl + sub + '<div id="suIsi"></div>';
  if (f.suView === 'riwayat') gambarRiwayatUmum(); else gambarTulisUmum();
}
function tbEditor(id) {
  var b = function (c, l, t) { return '<button type="button" title="' + t + '" onmousedown="event.preventDefault()" onclick="perintahEd(\'' + id + '\',\'' + c + '\')">' + l + '</button>'; };
  return '<div class="su-tb">' + b('bold', '<b>B</b>', 'Tebal') + b('italic', '<i>I</i>', 'Miring') + b('underline', '<u>U</u>', 'Garis bawah') +
    b('insertOrderedList', '1. Daftar', 'Daftar bernomor') + b('insertUnorderedList', '• Daftar', 'Daftar berbutir') + b('justifyFull', 'Rata kiri-kanan', 'Rata kiri-kanan') +
    b('justifyLeft', 'Rata kiri', 'Rata kiri') + b('justifyCenter', 'Tengah', 'Rata tengah') + b('indent', '→ Masuk', 'Menjorok') + b('outdent', '← Keluar', 'Kurangi menjorok') + b('removeFormat', 'Hapus format', 'Hapus format') + '</div>';
}
function perintahEd(id, c) { var e = $(id); if (!e) return; e.focus(); document.execCommand(c, false, null); pratinjauUmum(); }
function tempelBersih(ev) {
  var cd = ev.clipboardData || window.clipboardData; if (!cd) return;
  var h = cd.getData('text/html'), t = cd.getData('text/plain');
  ev.preventDefault();
  if (h) document.execCommand('insertHTML', false, bersihHtmlSurat(h));
  else document.execCommand('insertText', false, t);
  pratinjauUmum();
}
function gambarTulisUmum() {
  var F = S.suF, d = S.su;
  var opsi = (d.ttd || []).map(function (t, i) { return '<option value="' + i + '"' + (F.ttdId === t.id ? ' selected' : '') + '>' + h(t.label) + '</option>'; }).join('');
  var status = F.id ? (F.status === 'Final' ? '<div class="su-mode perbaiki">Memperbaiki surat final <b>' + h(F.nomor) + '</b>. "Buat PDF" akan mengganti PDF lama (PDF lama ke Sampah Drive). <a href="#" onclick="suratUmumBaru();return false">Batal, tulis surat baru</a></div>'
    : '<div class="su-mode">Melanjutkan draf. <a href="#" onclick="suratUmumBaru();return false">Tulis surat baru</a></div>') : '';
  $('suIsi').innerHTML = status + '<div class="su-grid"><div>' +
    '<div class="card"><h3>Kepala surat</h3>' +
    '<label class="su-l">Nomor <span>(diisi utuh)</span></label><div class="su-baris"><input id="suNo" value="' + h(F.nomor) + '" oninput="pratinjauUmum()"><button class="btn" title="Pakai saran nomor berikutnya" onclick="$(\'suNo\').value=S.su.nomorSaran;pratinjauUmum()">Saran</button></div>' +
    '<div class="su-dua"><div><label class="su-l">Tanggal</label><input id="suTg" type="date" value="' + h(F.tanggal) + '" oninput="pratinjauUmum()"></div><div><label class="su-l">Tempat</label><input id="suTp" value="' + h(F.tempat || 'Banda Aceh') + '" oninput="pratinjauUmum()"></div></div>' +
    '<label class="su-l">Lampiran <span>(kosongkan bila tidak ada → "-")</span></label><input id="suLp" value="' + h(F.lampiran) + '" oninput="pratinjauUmum()">' +
    '<label class="su-l">Hal</label><input id="suHl" value="' + h(F.hal) + '" oninput="pratinjauUmum()"></div>' +
    '<div class="card"><h3>Isi surat</h3>' + tbEditor('suIsiEd') + '<div class="su-ed" id="suIsiEd" contenteditable="true" oninput="pratinjauUmum()" onpaste="tempelBersih(event)">' + bersihHtmlSurat(F.isi) + '</div>' +
    '<div class="muted bl-kecil">Teks dari Word bisa langsung ditempel (Ctrl+V); tebal, miring, daftar, dan tabel ikut terbawa.</div></div>' +
    '<div class="card"><h3>Penandatangan</h3>' +
    (opsi ? '<label class="su-l">Pilih dari Master Penandatangan <span>(otomatis mengisi, masih bisa diubah)</span></label><select id="suPil" onchange="pilihTtdUmum(this.value)"><option value="">— pilih —</option>' + opsi + '</select>' : '<div class="bl-awas">Master Penandatangan masih kosong. Isi langsung di bawah, atau tambahkan di Pengaturan → Penandatangan.</div>') +
    '<label class="su-l">Jabatan Penandatangan <span>(baris 1)</span></label><input id="suJ1" value="' + h(F.j1) + '" oninput="pratinjauUmum()">' +
    '<label class="su-l">Jabatan Penandatangan <span>(baris 2, boleh kosong)</span></label><input id="suJ2" value="' + h(F.j2) + '" oninput="pratinjauUmum()">' +
    '<label class="su-l">Nama Pejabat Penandatangan</label><input id="suNm" value="' + h(F.nama) + '" oninput="pratinjauUmum()">' +
    '<label class="su-l">NIP</label><input id="suNip" value="' + h(F.nip) + '" oninput="pratinjauUmum()">' +
    '<label class="su-cek"><input type="checkbox" id="suTNip"' + (F.tampilNip ? ' checked' : '') + ' onchange="pratinjauUmum()"> Cantumkan NIP di bawah nama</label></div>' +
    '<div class="card"><h3>Halaman lampiran <span class="muted bl-kecil">(opsional)</span></h3>' +
    '<label class="su-cek"><input type="checkbox" id="suPL"' + (F.pakaiLampiran ? ' checked' : '') + ' onchange="$(\'suLamWrap\').style.display=this.checked?\'\':\'none\';pratinjauUmum()"> Tambahkan halaman lampiran (halaman baru tanpa kop & footer; tabel bisa ditempel dari Word/Excel)</label>' +
    '<div id="suLamWrap" style="' + (F.pakaiLampiran ? '' : 'display:none') + '">' + tbEditor('suLamEd') + '<div class="su-ed" id="suLamEd" contenteditable="true" oninput="pratinjauUmum()" onpaste="tempelBersih(event)">' + bersihHtmlSurat(F.lampiranIsi) + '</div></div></div>' +
    '<div class="su-aksi">' + (F.status === 'Final' ? '' : '<button class="btn" onclick="simpanDrafUmum(this)">💾 Simpan draf</button>') + '<button class="btn primer" id="suBuat" onclick="buatPdfUmum(this)">📄 ' + (F.status === 'Final' ? 'Buat PDF perbaikan' : 'Buat PDF') + '</button></div>' +
    '</div><div><div class="muted bl-kecil su-tengah">Pratinjau (perkiraan; jarak baris di PDF bisa sedikit berbeda)</div><div class="su-kertas" id="suKertas"></div><div id="suKertasL"></div></div></div>';
  pratinjauUmum();
}
function pilihTtdUmum(i) {
  var t = S.su.ttd[Number(i)]; if (!t) return;
  $('suJ1').value = t.j1; $('suJ2').value = t.j2; $('suNm').value = t.nama; $('suNip').value = t.nip; S.suF.ttdId = t.id; pratinjauUmum();
}
function ambilFormUmum() {
  var F = S.suF; if (!$('suNo')) return F;
  F.nomor = $('suNo').value.trim(); F.tanggal = $('suTg').value; F.tempat = $('suTp').value.trim(); F.lampiran = $('suLp').value.trim(); F.hal = $('suHl').value.trim();
  F.isi = pecahBaris(bersihHtmlSurat($('suIsiEd').innerHTML)); F.pakaiLampiran = $('suPL').checked; F.lampiranIsi = pecahBaris(bersihHtmlSurat($('suLamEd').innerHTML));
  F.j1 = $('suJ1').value.trim(); F.j2 = $('suJ2').value.trim(); F.nama = $('suNm').value.trim(); F.nip = $('suNip').value.replace(/\s/g, ''); F.tampilNip = $('suTNip').checked;
  return F;
}
function pratinjauUmum() {
  var k = $('suKertas'); if (!k) return;
  var F = ambilFormUmum();
  k.innerHTML = '<img class="su-kop" src="' + KOP_SURAT_IMG + '" alt="">' +
    '<div class="su-hd"><span>Nomor</span><span>:</span><span>' + h(F.nomor) + '</span><span class="su-tgl">' + h((F.tempat || 'Banda Aceh') + ', ' + tglPanjang(F.tanggal)) + '</span>' +
    '<span>Lamp</span><span>:</span><span>' + h(F.lampiran || '-') + '</span><span></span><span>Hal</span><span>:</span><b>' + h(F.hal) + '</b><span></span></div>' +
    '<div class="su-isi">' + F.isi + '</div><div class="su-ttd">' + h(F.j1) + (F.j2 ? '<br>' + h(F.j2) : '') + '<b>' + h(F.nama) + '</b>' + (F.tampilNip && F.nip ? 'NIP. ' + h(F.nip) : '') + '</div>' +
    '<img class="su-ft" src="' + FOOTER_SURAT_IMG + '" alt="">';
  $('suKertasL').innerHTML = F.pakaiLampiran ? '<div class="su-kertas su-lamp"><b>Lampiran Surat</b><br>Nomor : ' + h(F.nomor) + '<br>Tanggal : ' + h(tglPanjang(F.tanggal)) + '<div class="su-isi">' + F.lampiranIsi + '</div></div>' : '';
}
function dataFormUmum() { var F = ambilFormUmum(); return { id: F.id, nomor: F.nomor, tanggal: F.tanggal, tempat: F.tempat, lampiran: F.lampiran, hal: F.hal, isi: F.isi, pakaiLampiran: F.pakaiLampiran, lampiranIsi: F.lampiranIsi, j1: F.j1, j2: F.j2, nama: F.nama, nip: F.nip, tampilNip: F.tampilNip }; }
function simpanDrafUmum(btn) {
  var o = dataFormUmum(); btn.disabled = true;
  run('simpanSuratUmum', o).then(function (r) { btn.disabled = false; S.suF.id = r.id; S.suF.status = 'Draf'; toast('Draf disimpan.'); gambarTulisUmum(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function buatPdfUmum(btn) {
  var o = dataFormUmum();
  if (!o.nomor) return toast('Isi Nomor Surat.', true);
  if (!o.hal) return toast('Isi Hal surat.', true);
  if (!teksSaja(o.isi)) return toast('Isi surat masih kosong.', true);
  if (!o.j1 || !o.nama) return toast('Isi Jabatan dan Nama Penandatangan.', true);
  if (S.suF.status === 'Final' && !confirm('Buat PDF perbaikan untuk surat ' + o.nomor + '?\n\nPDF lama dipindahkan ke Sampah Drive.')) return;
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Membuat PDF… (±1 menit)';
  run('buatPdfSuratUmum', o).then(function (r) {
    toast('Surat ' + o.nomor + ' selesai dibuat.');
    return run('unduhSuratUmum', r.id).then(simpanKePerangkat);
  }).then(function () { S.suF = null; S.f.srt.suView = 'riwayat'; muatUmum(); })
    .catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function suratUmumBaru() { S.suF = formUmumBaru(S.su); S.f.srt.suView = 'tulis'; gambarUmum(); }
function bukaSuratUmum(id, mode) {
  run('ambilSuratUmum', id).then(function (r) {
    var F = { id: r.id, status: r.status, nomor: r.nomor, tanggal: String(r.tanggal || '').substring(0, 10), tempat: r.tempat, lampiran: r.lampiran, hal: r.hal, isi: r.isi, pakaiLampiran: r.pakaiLampiran, lampiranIsi: r.lampiranIsi, j1: r.j1, j2: r.j2, nama: r.nama, nip: r.nip, tampilNip: r.tampilNip, ttdId: '' };
    if (mode === 'salin') { F.id = ''; F.status = 'Draf'; F.nomor = S.su.nomorSaran; F.tanggal = S.su.hariIni; toast('Isi surat disalin. Periksa nomor, tanggal, dan hal.'); }
    S.suF = F; S.f.srt.suView = 'tulis'; gambarUmum(); window.scrollTo(0, 0);
  }).catch(gagal);
}
function gambarRiwayatUmum() {
  var d = S.su, f = S.f.srt, q = String(f.suCari || '').toLowerCase();
  var thn = '<select onchange="S.f.srt.suTahun=this.value;muatUmum()">' + S.init.tahunList.map(function (t) { return '<option' + (String(t) === String(f.suTahun) ? ' selected' : '') + '>' + h(t) + '</option>'; }).join('') + '</select>';
  var rows = d.rows.filter(function (r) { return !q || (r.nomor + ' ' + r.hal).toLowerCase().indexOf(q) >= 0; });
  var isi = rows.length ? '<table class="tbl"><thead><tr><th>Nomor & Tanggal</th><th>Hal</th><th>Status</th><th></th></tr></thead><tbody>' + rows.map(function (r) {
    var fin = r.status === 'Final';
    return '<tr><td>' + h(r.nomor || '(belum bernomor)') + '<br><span class="muted bl-kecil">' + h(r.tanggal) + ' · ' + h(r.oleh) + ' · ' + h(r.waktu) + '</span></td><td>' + h(r.hal || '-') + '</td>' +
      '<td><span class="su-pill ' + (fin ? 'f' : 'd') + '">' + h(r.status) + '</span></td><td class="bl-aksi">' +
      (fin ? '<button class="btn pdf" onclick="unduhUmum(\'' + r.id + '\',this)">Unduh PDF</button><button class="btn" onclick="bukaSuratUmum(\'' + r.id + '\',\'salin\')">Salin jadi surat baru</button><button class="btn" onclick="bukaSuratUmum(\'' + r.id + '\',\'perbaiki\')">Perbaiki</button>'
        : '<button class="btn" onclick="bukaSuratUmum(\'' + r.id + '\',\'lanjut\')">Lanjutkan</button><button class="btn bahaya" onclick="hapusDrafUmum(\'' + r.id + '\')">Hapus draf</button>') + '</td></tr>';
  }).join('') + '</tbody></table>' : '<div class="kosong">Belum ada Surat Umum ' + h(d.tahun) + '.</div>';
  $('suIsi').innerHTML = '<div class="card"><div class="su-dua"><input placeholder="Cari nomor / hal…" value="' + h(f.suCari || '') + '" oninput="S.f.srt.suCari=this.value;gambarRiwayatUmum();var e=this;setTimeout(function(){var x=document.querySelector(\'#suIsi input\');if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}},0)"><div>Tahun ' + thn + '</div></div>' + isi +
    '<p class="muted bl-kecil">"Perbaiki" membuat PDF baru menggantikan yang lama (PDF lama ke Sampah Drive). "Salin jadi surat baru" memakai isi surat lama sebagai awal surat baru dengan nomor baru.</p></div>';
}
function unduhUmum(id, btn) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('unduhSuratUmum', id).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function hapusDrafUmum(id) {
  if (!confirm('Hapus draf ini?')) return;
  run('hapusDrafSuratUmum', id).then(function () { toast('Draf dihapus.'); if (S.suF && S.suF.id === id) S.suF = null; muatUmum(); }).catch(gagal);
}
function pasangTplUmum(btn) {
  btn.disabled = true; btn.textContent = 'Memasang…';
  run('pasangTemplateSuratUmum').then(function () { toast('Template Surat Umum terpasang.'); muatUmum(); }).catch(function (e) { btn.disabled = false; btn.textContent = 'Pasang template'; gagal(e); });
}

/* =================== ADMIN: SURAT PEMBUKAAN BLOKIR (v1.38) =================== */
function muatBlokir() {
  var f = S.f.srt; f.blTahun = f.blTahun || S.init.tahunList[0] || '';
  $('sisi').innerHTML = '<div class="loading">Memuat…</div>';
  run('daftarBlokir', f.blTahun).then(function (d) {
    S.blokir = d; S.blPilih = S.blPilih || {};
    var draf = d.riwayat.filter(function (s) { return s.status === 'Draf'; })[0];   // v1.48: draf → pilihan penelitian mengikuti draf
    if (draf && S.blDrafMuat !== draf.id) { S.blPilih = {}; var ada = {}; draf.pid.forEach(function (x) { ada[x] = 1; }); d.rows.forEach(function (r) { S.blPilih[r.pid] = !!ada[r.pid]; }); S.blDrafMuat = draf.id; }
    gambarBlokir();
  }).catch(gagal);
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
  var draf = d.riwayat.filter(function (s) { return s.status === 'Draf'; })[0];   // v1.48
  var form = '<div class="card bl-form" id="blForm"><h3>' + (draf ? 'Edit Draf Surat Tahap ' : 'Buat Surat Tahap ') + d.tahapBerikut + '</h3>' +
    '<div class="bl-grid"><label>Nomor Surat<input id="blNomor" value="' + h(draf ? draf.nomor : d.nomorSaran) + '" placeholder="841/Un.08/LP2M.1/Kp.01/12/2026"></label>' +
    '<label>Tanggal Surat<input id="blTgl" type="date" value="' + h(draf && draf.tgl ? draf.tgl : d.hariIni) + '"></label>' +
    '<label>Penandatangan<div class="bl-isi">' + ttd + '<br><span class="muted">An. Ketua LP2M · Koordinator Puslitpen</span></div></label></div>' +
    '<div id="blRingkas" class="bl-ringkas"></div><div class="grp-btn" style="justify-content:flex-start"><button class="btn" id="blPrev" onclick="pratinjauBlokirUI(this)">👁 Pratinjau PDF</button>' +
    '<button class="btn primer" id="blBuat" onclick="simpanDrafBlokirUI(this)">💾 Simpan Draf</button>' + (draf ? '<button class="btn aksen" onclick="terbitBlokir(\'' + draf.id + '\',' + d.tahapBerikut + ',this)">Terbitkan Surat Tahap ' + d.tahapBerikut + '</button>' : '') + '</div>' +
    '<p class="muted bl-kecil" style="margin:10px 0 0"><b>Pratinjau PDF</b> hanya untuk dilihat (nomor bertanda DRAF, tidak disimpan ke arsip). <b>Simpan Draf</b> menyimpan nomor, tanggal, dan pilihan penelitian; nama-nama baru keluar dari daftar setelah surat <b>diterbitkan</b>.</p></div>';
  var rw = d.riwayat.length || d.nBatal ? '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h3 style="margin:0">Riwayat Surat ' + h(d.tahun) + '</h3>' + (d.nBatal ? '<button class="btn bahaya" onclick="hapusBatalBlokir(' + d.nBatal + ')">🗑 Hapus riwayat yang dibatalkan (' + d.nBatal + ')</button>' : '') + '</div><table class="tbl"><thead><tr><th>Tahap</th><th>Nomor & Tanggal</th><th>Penelitian</th><th class="kanan">Total Tahap II</th><th></th></tr></thead><tbody>' +
    d.riwayat.map(function (s) {
      var batal = s.status === 'Dibatalkan', isDraf = s.status === 'Draf';
      return '<tr' + (batal ? ' class="bl-batal"' : isDraf ? ' class="bl-draf"' : '') + '><td><b>Tahap ' + (isDraf ? d.tahapBerikut : s.tahap) + '</b><br><span class="badge ' + (isDraf ? 'bl-b-draf' : 'bl-b-terbit') + '">' + (isDraf ? 'Draf' : 'Terbit') + '</span></td><td>' + h(s.nomor) + '<br><span class="muted">' + h(s.tanggal) + ' · ' + (isDraf ? 'disimpan ' : 'dibuat ') + h(s.dibuat) + '</span></td>' +
        '<td><details><summary>' + s.jumlah + ' penelitian</summary>' + s.nama.map(function (n) { return '<div class="bl-kecil">' + h(n.nama) + ' <span class="muted">(' + h(n.reg) + ')</span></div>'; }).join('') + '</details></td><td class="kanan">' + rp(s.t2) + '</td>' +
        '<td class="bl-aksi">' + (isDraf ? '<button class="btn" onclick="document.getElementById(\'blForm\').scrollIntoView({behavior:\'smooth\'})">✏ Edit draf</button><button class="btn" onclick="pratinjauDrafUI(\'' + s.id + '\',this)">👁 Pratinjau</button><button class="btn aksen" onclick="terbitBlokir(\'' + s.id + '\',' + d.tahapBerikut + ',this)">Terbitkan</button><button class="btn bahaya" onclick="hapusDrafBlokirUI(\'' + s.id + '\')">Hapus draf</button>'
          : (batal ? '' : '<button class="btn pdf" onclick="unduhBlokir(\'' + s.id + '\',this)">Unduh PDF</button>') + (s.bisaBatal ? '<button class="btn bahaya" onclick="batalBlokir(\'' + s.id + '\',' + s.tahap + ')">Batalkan</button>' : '')) + '</td></tr>';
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
  var pv = $('blPrev'); if (pv) pv.disabled = !bisa.length || !S.blokir.template || !S.blokir.ttd;   // v1.48
}
function centangBast(pid, el) {
  el.disabled = true;
  run('tandaiBastBlokir', pid, el.checked).then(function (x) {
    var r = S.blokir.rows.filter(function (z) { return z.pid === pid; })[0];
    r.bast = el.checked ? x : null; gambarBlokir();
  }).catch(function (e) { el.disabled = false; el.checked = !el.checked; gagal(e); });
}
/* v1.48: draf → pratinjau → terbitkan */
function isianBlokir() {
  var d = S.blokir, p = blPilihan().filter(function (r) { return !r.kurang.length; });
  return { tahun: d.tahun, nomor: $('blNomor').value.trim(), tanggal: $('blTgl').value, pid: p.map(function (r) { return r.pid; }) };
}
function simpanDrafBlokirUI(btn) {
  var o = isianBlokir(); if (!o.nomor) return toast('Isi Nomor Surat.', true);
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyimpan…';
  run('simpanDrafBlokir', o).then(function (r) { toast('Draf Surat Tahap ' + r.tahap + ' disimpan (' + r.jumlah + ' penelitian).'); S.blDrafMuat = r.id; muatBlokir(); })
    .catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function pratinjauBlokirUI(btn) {
  var o = isianBlokir(); if (!o.nomor) return toast('Isi Nomor Surat.', true);
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan pratinjau… (±1 menit)';
  run('pratinjauBlokir', o).then(function (r) { btn.disabled = false; btn.textContent = l; tampilPdf(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function pratinjauDrafUI(id, btn) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('pratinjauBlokir', { id: id }).then(function (r) { btn.disabled = false; btn.textContent = l; tampilPdf(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function terbitBlokir(id, tahap, btn) {
  if (!confirm('Terbitkan Surat Pembukaan Blokir Tahap ' + tahap + ' dari draf yang tersimpan?\n\nPDF final disimpan ke arsip dan nama-namanya tidak tampil lagi di tahap berikutnya. Perubahan di form yang belum disimpan sebagai draf tidak ikut.')) return;
  btn.disabled = true; btn.textContent = 'Menerbitkan… (±1 menit)';
  run('terbitkanDrafBlokir', id).then(function (r) {
    toast('Surat Tahap ' + r.tahap + ' terbit (' + r.jumlah + ' penelitian).'); S.blPilih = {}; S.blDrafMuat = null;
    return run('unduhSuratBlokir', r.id).then(simpanKePerangkat);
  }).then(muatBlokir).catch(function (e) { btn.disabled = false; btn.textContent = 'Terbitkan'; gagal(e); });
}
function hapusDrafBlokirUI(id) {
  if (!confirm('Hapus draf ini? Nama-nama tetap di daftar.')) return;
  run('hapusDrafBlokir', id).then(function () { toast('Draf dihapus.'); S.blPilih = {}; S.blDrafMuat = null; muatBlokir(); }).catch(gagal);
}
function hapusBatalBlokir(n) {
  if (!confirm('Hapus permanen ' + n + ' riwayat surat yang dibatalkan (Tahun ' + S.blokir.tahun + ')?\n\nData ini tidak bisa dikembalikan. Surat yang terbit tidak tersentuh.')) return;
  run('hapusRiwayatBatalBlokir', S.blokir.tahun).then(function (k) { toast(k + ' riwayat yang dibatalkan dihapus.'); muatBlokir(); }).catch(gagal);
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
    '<button class="tab' + (f.tab === 'blokir' ? ' aktif' : '') + '" onclick="S.f.srt.tab=\'blokir\';VIEWS.surat()">Surat Pembukaan Blokir</button>' +
    '<button class="tab' + (f.tab === 'umum' ? ' aktif' : '') + '" onclick="S.f.srt.tab=\'umum\';VIEWS.surat()">Surat Umum</button></div><div id="sisi"></div>');
  if (f.tab === 'surat') muatSurat(); else if (f.tab === 'blokir') muatBlokir(); else if (f.tab === 'umum') muatUmum(); else muatKontrakView();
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
    '<button class="b4 s" onclick="unduhSemuaSket(this)"><i>⬇</i><span>Unduh Surat Ket.<small>Output (ZIP)</small></span></button>' +
    '<button class="b4 p" onclick="kwMassal169()"><i>⬆</i><span>Unggah Draf<small>Kwitansi sekaligus</small></span></button></div>' +   // v1.69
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
      (r.suratKet ? '<button class="btn kecil" onclick="unduhSket(\'' + r.ID + '\',this)">⬇ Surat Keterangan Output</button>' : '') + '</div></div>' + kotakKw169(r) + '</div>';   // v1.69: + draf kwitansi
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
  S.nu174 = null; run('nuptkKurangKontrak', t).then(function (x) { S.nu174 = x; if (ada('ktabel')) gambarNuptk174(); }, function () { });   // v1.74
  run('daftarKontrak', t).then(function (rows) { S.kontrak = rows; return run('drafKwitansiTahun', t).then(function (m) { S.kw169 = m || {}; }, function () { S.kw169 = null; }); }).then(function () { gambarKontrak(); }).catch(gagal);   // v1.69: + draf kwitansi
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
  var n = rows.length, s = rows.filter(function (r) { return r.ttd; }).length, pct = n ? Math.round(s / n * 100) : 0, nKw169 = S.kw169 ? rows.filter(function (r) { return S.kw169[r.ID]; }).length : 0;
  $('kprogres').innerHTML = n ? '<div class="bar" style="justify-content:space-between;margin:0"><b style="font-size:14px">' + s + ' dari ' + n + ' kontrak sudah diunggah bertanda tangan (' + pct + '%)</b><span class="muted" style="font-size:12.5px">' + (s ? 'Tampil di portal: ' + s + ' kontrak.' : 'Tahun ini belum tampil di portal (belum ada kontrak bertanda tangan).') + '</span></div><div class="kc-bar"><i style="width:' + pct + '%"></i></div>' + (S.kw169 && !lama ? '<div class="muted" style="font-size:12.5px;margin-top:4px">Draf kwitansi: <b>' + nKw169 + ' dari ' + n + '</b></div>' : '') : '';   // v1.69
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
/* v1.46: Periksa & pulihkan luaran yang hilang (sudah diterima, catatannya tidak ada) */
function luaranHilangView() {
  bukaModal('🔎 Periksa luaran hilang', '<div class="loading">Memeriksa semua butir yang sudah diterima…</div>');
  run('periksaLuaranHilang').then(function (L) {
    S.lh = L;
    $('modal-body').innerHTML = '<p class="muted" style="margin-top:0">Butir Output/Outcome yang sudah <b>diterima</b> saat verifikasi tetapi catatannya tidak ada di data luaran (misalnya tertimpa proses lain). <b>Pulihkan</b> membuat ulang catatannya dari pengajuan aslinya, dengan berkas dan isian yang sama.</p>' +
      (L.length ? '<table class="t"><thead><tr><th>Penelitian</th><th>Butir</th><th>Diajukan</th><th></th></tr></thead><tbody>' + L.map(function (x, i) {
        return '<tr id="lh' + i + '"><td><b>' + h(x.ketua) + '</b><div class="muted kec">' + h(x.reg) + ' · ' + h(x.tahun) + ' · ' + h(x.judul) + '</div></td><td>' + h(x.kategori) + ': <b>' + h(x.butir) + '</b></td><td class="kec">' + h(x.waktu) + '</td>' +
          '<td><button class="btn primer" onclick="pulihkanLH(' + i + ',this)">Pulihkan</button></td></tr>'; }).join('') + '</tbody></table>'
       : '<div class="note ok">✓ Tidak ada luaran yang hilang. Semua butir yang diterima sudah tercatat.</div>');
  }).catch(function (e) { $('modal-body').innerHTML = '<div class="note err">' + h(e.message || e) + '</div>'; });
}
function pulihkanLH(i, btn) {
  var x = S.lh[i];
  if (!confirm('Pulihkan "' + x.butir + '" milik ' + x.ketua + ' (' + x.reg + ') dari pengajuan aslinya?')) return;
  btn.disabled = true; btn.textContent = 'Memulihkan…';
  run('pulihkanLuaranHilang', x.id, x.butir).then(function (r) {
    var r = $('lh' + i); if (r) r.lastChild.innerHTML = '<span class="st ok">✓ Dipulihkan</span>';
    toast('"' + x.butir + '" dipulihkan.' + (r && r.email ? ' Email "lengkap dan diterima": ' + r.email + '.' : ''));
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Pulihkan'; toast(e.message || e, true); });
}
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
  if (S.f.lr.kategori === 'Lengkapi') { lengkapiView(); return; }   // v1.56
  if (S.f.lr.kategori === 'Lap2425') { laporan2425View(); return; }   // v1.69
  loading();
  Promise.all([run('daftarLuaran', {}), run('daftarLuaranDitolak')]).then(function (r) { S.lrAll = r[0]; S.lrTolak = r[1] || []; gambarLuaran(); }).catch(gagal);   // v1.25
};
function gambarLuaran() {
  if (S.f.lr && S.f.lr.kategori === 'Lengkapi') return lengkapiView();   // v1.56
  if (S.f.lr && S.f.lr.kategori === 'Lap2425') return laporan2425View();   // v1.69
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
    '<button class="tab" onclick="S.f.lr={kategori:\'Lengkapi\',tahun:\'\',sar:S.f.lr.sar};gambarLuaran()">Lengkapi Outcome 2020–2024</button>' +   // v1.56
    '</div><div class="bar" style="justify-content:space-between"><div class="pills" style="margin:0">' +
    tahun.map(function (t) { return '<button class="pill' + (f.tahun === String(t) ? ' aktif' : '') + '" onclick="S.f.lr.tahun=\'' + t + '\';S.lrBuka={};gambarLuaran()">' + t + '</button>'; }).join('') +
    '</div><div style="display:flex;gap:8px">' + tombolUnduh('luaran', 'S.f.lr') + '<button class="btn" onclick="luaranHilangView()" title="Cari butir yang sudah diterima saat verifikasi tetapi catatannya tidak ada">🔎 Periksa luaran hilang</button><button class="btn primer" onclick="formUnduhBerkas()">⬇ Unduh Berkas</button></div></div>' +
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
      '<label class="f">Peran<select class="i" id="ur">' + opsi(peranBolehUI()) + '</select></label><label class="f">NIDN (peneliti)<input class="i" id="ui"></label><button class="btn primer" onclick="tambahUser()">Simpan Pengguna</button></div>' +
      '<div class="muted" style="font-size:12.5px;margin:-4px 0 8px">' + h(ketPeranUI()) + '</div><div class="pills" style="margin:0 0 8px">' + ['', 'Super Admin', 'Admin', 'Verifikator', 'Operator', 'Peneliti'].map(function (r) { return '<button class="pill' + ((S.f.pgPeran || '') === r ? ' aktif' : '') + '" onclick="S.f.pgPeran=\'' + r + '\';VIEWS.pengguna()">' + (r || 'Semua') + '</button>'; }).join('') + '</div>' +
      '<div class="tbl-wrap"><table class="t"><thead><tr><th>Email</th><th>Nama</th><th>Peran</th><th>NIDN</th><th>Aktif</th><th>Login terakhir</th><th></th></tr></thead><tbody>' + rows.map(function (u, i) {
        if (S.f.pgPeran && u.Peran !== S.f.pgPeran) return '';   // v1.56: saring peran
        return '<tr><td>' + h(u.Email) + '</td><td>' + h(u.Nama) + '</td><td>' + h(u.Peran) + '</td><td>' + h(u.NIDN) + '</td><td>' + h(u.Aktif) + '</td><td>' + h(u.Login_Terakhir) + '</td><td>' +
          (u.Email !== 'puslit@ar-raniry.ac.id' && peranBolehUI().indexOf(u.Peran) >= 0 ? '<button class="btn kecil" onclick="aktifUser(' + i + ')">' + (u.Aktif === 'YA' ? 'Nonaktifkan' : 'Aktifkan') + '</button>' : u.Peran === 'Percetakan' && ['Admin', 'Super Admin'].indexOf(S.init.user.peran) >= 0 ? '<button class="btn kecil" onclick="aktifPct169(' + i + ')">' + (u.Aktif === 'YA' ? 'Nonaktifkan' : 'Aktifkan') + '</button>' : '')   // v1.69.1 + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    S.users = rows;
  }).catch(gagal);
};
function tambahUser() { run('simpanPengguna', { Email: $('ue').value, Nama: $('un').value, Peran: $('ur').value, NIDN: $('ui').value, Aktif: 'YA' }).then(function (r) { toast('Tersimpan.' + (r && r.akses ? ' Akses folder Tim Verifikator diperbarui.' : '')); VIEWS.pengguna(); }).catch(gagal); }
function aktifPct169(i) { var u = S.users[i], jadi = u.Aktif !== 'YA'; if (!jadi && !confirm('Nonaktifkan akun percetakan ' + u.Email + '? Akun ini tidak bisa masuk lagi sampai diaktifkan.')) return; run('aktifPercetakan', u.Email, jadi).then(function () { toast(jadi ? 'Akun percetakan diaktifkan.' : 'Akun percetakan dinonaktifkan.'); VIEWS.pengguna(); }).catch(gagal); }   // v1.69.1
function aktifUser(i) { var u = S.users[i]; run('simpanPengguna', Object.assign({}, u, { Aktif: u.Aktif === 'YA' ? 'TIDAK' : 'YA' })).then(VIEWS.pengguna).catch(gagal); }

/* =================== ADMIN: PENGATURAN =================== */
var FIELD_TAHUN = [['Tahun', 'Tahun anggaran'], ['Aktif', 'Tahun aktif (untuk pengajuan baru)', 'yn'], ['Nomor_DIPA', 'Nomor DIPA'], ['Tanggal_DIPA', 'Tanggal DIPA (lengkap, contoh 1 Desember 2025)'],
  ['No_SK_Rektor', 'No. SK Rektor Penelitian'], ['Tanggal_SK', 'Tanggal SK Penelitian', 'date'], ['No_SK_Rektor_Pengabdian', 'No. SK Rektor Pengabdian kepada Masyarakat'], ['Tanggal_SK_Pengabdian', 'Tanggal SK Pengabdian', 'date'], ['No_SK_Rektor_Publikasi', 'No. SK Rektor Publikasi Ilmiah'], ['Tanggal_SK_Publikasi', 'Tanggal SK Publikasi Ilmiah', 'date'], ['Format_No_Kontrak', 'Format No. Kontrak (contoh /PPK-UIN/PUSLIT/V/)'], ['Format_No_BAPP', 'Format No. BAPP (contoh /PPK-UIN/PUSLIT/BAPP/V/)'], ['Format_No_BAP', 'Format No. BAP (contoh /PPK-UIN/PUSLIT/BAP/V/)'], ['Format_No_BAST', 'Format No. BAST (contoh /PPK-UIN/PUSLIT/BAST/XI/)'], ['Persen_Tahap1', '% Tahap 1'], ['Persen_Tahap2', '% Tahap 2'],
  ['Jumlah_Tahap_BAP', 'Jumlah tahap BAP (1/2)'], ['Tgl_Kontrak', 'Tgl. Kontrak', 'date'], ['Tgl_BAPP', 'Tgl. BAPP', 'date'], ['Tgl_BAP', 'Tgl. BAP', 'date'], ['Tgl_Pernyataan', 'Tgl. Pernyataan', 'date'],
  ['Tgl_SPTJB', 'Tgl. SPTJB', 'date'], ['Tgl_SPTJM', 'Tgl. SPTJM', 'date'], ['Tgl_BAST', 'Tgl. BAST', 'date'], ['Tanggal_Pelaksanaan', 'Masa pelaksanaan (contoh 20 Mei s.d 30 November)'],
  ['Lama_Waktu_Pelaksanaan', 'Lama pelaksanaan (contoh 6 (Enam))'], ['Tgl_Buka_Lap_Antara', 'Tanggal Buka Laporan Antara (kosong = 7 hari setelah tanggal kontrak masing-masing penelitian)', 'date'], ['Unggah_Lap_Antara', 'Batas Laporan Antara (setelah tanggal ini form menolak kiriman, kecuali diizinkan)', 'date'],
  ['Tgl_Seminar_Antara', 'Tanggal Seminar Antara', 'date'], ['Jam_Seminar_Antara', 'Waktu Seminar Antara (contoh 08.30 WIB s.d. selesai)'], ['Tempat_Seminar_Antara', 'Tempat Seminar Antara (contoh Aula LP2M UIN Ar-Raniry)'],
  ['Unggah_Lap_Hasil', 'Batas Unggah Output untuk Penilaian Akhir (kontrak Pasal 13)', 'date'], ['Tgl_Seminar_Hasil', 'Tanggal Seminar Hasil (Form Output dibuka 3 hari setelahnya)', 'date'], ['Jam_Seminar_Hasil', 'Waktu Seminar Hasil (contoh 08.30 WIB s.d. selesai)'], ['Tempat_Seminar_Hasil', 'Tempat Seminar Hasil'],
  ['Format_No_Surat_Seminar', 'Format Nomor Surat Seminar (contoh {no}/Un.08/Puslitpen/PP.00.9/{bulan}/{tahun}; {no} diisi otomatis berurutan)'],
  ['Unggah_Revisi_Lap_Hasil', 'Batas Unggah Ulang Output setelah Revisi (kontrak Pasal 14 ayat 2)', 'date'], ['Penyerahan_Lap_Hasil_Cetak', 'Batas Hard Copy Output (kontrak Pasal 14 ayat 3)', 'date'],
  ['Dasar_Juknis_Penelitian', 'Dasar Juknis Penelitian (dipakai di Kontrak Penelitian)', 'ta'], ['Dasar_Juknis_Pengabdian', 'Dasar Juknis Pengabdian & Publikasi Ilmiah (dipakai di Kontrak Pengabdian dan Publikasi Ilmiah)', 'ta']];
VIEWS.pengaturan = function () {
  S.f.set = S.f.set || 'tahun';
  var tabs = [['tahun', 'Tahun Anggaran'], ['klaster', 'Klaster & Dana'], ['ref', 'Daftar Referensi'], ['ttd', 'Master Penandatangan'], ['akses', 'Akses & Folder'], ['unduhan', 'Portal Publik'], ['app', 'Aplikasi & Google Form'], ['prodi', 'Fakultas & Program Studi'], ['wajib', 'Wajib Lengkap'], ['cetak', 'Cetak Laporan']];   // v1.49 · v1.50 · v1.63
  setMain('<div class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (S.f.set === t[0] ? ' aktif' : '') + '" onclick="S.f.set=\'' + t[0] + '\';VIEWS.pengaturan()">' + t[1] + '</button>'; }).join('') + '</div><div id="setv" class="card"><div class="loading">Memuat…</div></div>');
  if (S.f.set === 'wajib') { gambarWajibAdmin(); return; }   // v1.63
  if (S.f.set === 'cetak') { tabCetak169(); return; }   // v1.69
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
    } else if (S.f.set === 'prodi') {
      tabRapikanProdi();   // v1.49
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
        '<div class="card" style="margin-bottom:14px;background:#FFF8E6;border-left:4px solid #D97706"><b>Kode Akses form</b> <span class="st info">v1.53.1</span><div class="muted" style="margin:4px 0 8px;font-size:13px">Form Output, Outcome, Perbaikan, dan Laporan Antara hanya sah bila dibuka dari tombol di SIPENA (kode berlaku 24 jam untuk akun yang mengklik). Tautan yang disalin/dikirim ke orang lain ditolak otomatis. Email SIPENA berisi tautan ke SIPENA, bukan ke form.</div><div id="ka-info" style="margin-bottom:8px">Memuat…</div>' +
        '<button class="btn primer" onclick="pasangKaUI(this)">Pasang Kode Akses ke semua form</button></div>' +
        '<div class="card" style="margin-bottom:14px;background:#F6FAF6" id="fv154"><b>Catatan Litapdimas &amp; email Terverifikasi</b> <span class="st info">v1.54</span><div class="muted" style="margin:4px 0 8px;font-size:13px">Menambahkan catatan "berkas sama dengan yang diunggah ke Litapdimas" di Form Laporan Antara, Output, dan Outcome; mengubah pengumpulan email semua form SIPENA menjadi <b>Terverifikasi</b> (email diambil dari akun Google yang masuk, tanpa kolom isian Email); menambah pertanyaan "Juga terindeks Web of Science?" di Form Outcome. Aman diulang.</div><div id="fv154-info" style="margin-bottom:8px"></div>' +
        '<button class="btn primer" onclick="terapkanFormUI(this)">Terapkan ke semua form</button></div>' +
        '<div class="card" style="margin-bottom:14px" id="hg"><b>HKI tercatat dua kali</b> <span class="st info">v1.53.1</span><div id="hg-isi" style="margin-top:8px"><div class="muted">Memuat…</div></div></div>' +
        '<div class="card" style="margin-bottom:14px;background:#F6FAF6" id="fla"><b>Google Form Laporan Antara</b> <span class="st info">v1.53</span><div class="muted" id="fla-info" style="margin:4px 0 10px;font-size:13px">Memuat…</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" id="fla-btn" onclick="buatFormLaUI(this)">Buat Form Laporan Antara</button><button class="btn" onclick="infoFla(this)">Periksa kolom unggah</button></div><div id="fla-hasil" style="margin-top:10px"></div></div>' +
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
        '<div class="tbl-wrap"><table class="t"><thead><tr><th>Pengaturan</th><th>Nilai</th><th></th></tr></thead><tbody>' + d.app.map(function (a, i) {
        var link = /_URL$|_EDIT$/.test(a.Kunci) && a.Nilai ? ' <a target="_blank" href="' + h(a.Nilai) + '">buka</a>' : '';
        return '<tr><td><b>' + h(a.Kunci) + '</b><br><span class="muted">' + h(a.Keterangan) + '</span></td><td><input class="i" id="ap' + i + '" value="' + h(a.Nilai) + '" style="min-width:320px">' + link + '</td><td><button class="btn kecil" onclick="run(\'simpanPengaturanApp\',S.set.app[' + i + '].Kunci,$(\'ap' + i + '\').value).then(function(){toast(\'Tersimpan.\')}).catch(gagal)">Simpan</button></td></tr>';
      }).join('') + '<tr><td><b>KOP_ALAMAT</b><br><span class="muted">Alamat di kop surat (opsional)</span></td><td><input class="i" id="apk" style="min-width:320px"></td><td><button class="btn kecil" onclick="run(\'simpanPengaturanApp\',\'KOP_ALAMAT\',$(\'apk\').value).then(function(){toast(\'Tersimpan.\')}).catch(gagal)">Simpan</button></td></tr></tbody></table></div>' +
        '<div class="note" style="margin-top:14px"><b>Pertanyaan upload yang perlu ditambahkan manual di setiap Google Form</b> (buka link FORM_..._EDIT, tambah pertanyaan tipe "Upload file" dengan judul persis):<br>' +
        Object.keys(d.upload).filter(function (k) { return d.upload[k].length; }).map(function (k) { return '<b>' + h(d.formJenis[k]) + ':</b> ' + d.upload[k].map(h).join(' · '); }).join('<br>') + '</div>';
      infoFormLu(); infoFormKel(); infoFla(); infoKa(); muatHkiGanda(); infoPso(); infoCdg(); muatInfoV118(); muatInfoV119(); muatInfoV132();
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
      '<div class="pso-baris"><div><b>Cara buka/tutup</b><div class="muted" style="font-size:12.5px"><b>Otomatis</b>: ' + (i.jadwal && i.jadwal.buka ? 'dibuka pada tanggal buka di Jadwal Tahapan ' + h(i.tahun) : 'dibuka 3 hari setelah Tanggal Seminar Hasil ' + h(i.tahun) + ' (bila belum diisi: mulai Batas Revisi Laporan Hasil)') + (i.tglBuka ? ', yaitu <b>' + h(i.tglBuka) + '</b>' : ' (tanggal belum diisi di Pengaturan Tahun)') + '. <b>Buka sekarang</b> / <b>Tutup sekarang</b>: langsung, tanpa menunggu tanggal.</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + tbl('OTOMATIS', 'Otomatis (ikut tanggal)') + tbl('BUKA', 'Buka sekarang') + tbl('TUTUP', 'Tutup sekarang') + '</div></div>' +
      '<div class="pso-baris"><div><b>Batas / tanggal tutup</b><div class="muted" style="font-size:12.5px">Bila "Tutup otomatis" aktif, penyerahan ditutup tepat pada tanggal dan jam ini (WIB). Bila "Ditampilkan", batas ini tampil di Dasbor Peneliti (dengan jam mundur), Form Output, dan email pengingat.</div></div>' +
      (i.jadwal ? '<div class="note ok" style="font-size:12.5px;margin:6px 0">🔗 Tanggal buka &amp; batas Output ' + h(i.tahun) + ' diambil dari <b>Jadwal Tahapan</b>: ' + h(i.jadwal.teks) + '. Ubah di sana; jam, tutup otomatis, dan tampil tetap diatur di sini.</div>' : '') +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><input class="i" type="date" id="pso-batas" style="max-width:170px" value="' + h(i.jadwal ? i.jadwal.batas : i.batas) + '"' + (i.jadwal ? ' readonly title="Diubah di Jadwal Tahapan"' : '') + '>' +
      '<input class="i" type="time" id="pso-jam" style="max-width:130px" value="' + h(i.jam || '23:59') + '" aria-label="Jam batas (WIB)"><span class="muted" style="font-size:12px">WIB</span>' +   // v1.34
      '<label class="saklar"><input type="checkbox" id="pso-oto"' + (i.tutupOto ? ' checked' : '') + '><i></i><span>' + (i.tutupOto ? 'Tutup otomatis' : 'Tidak tutup otomatis') + '</span></label>' +
      '<label class="saklar"><input type="checkbox" id="pso-tampil"' + (i.tampil ? ' checked' : '') + '><i></i><span>' + (i.tampil ? 'Ditampilkan' : 'Disembunyikan') + '</span></label></div></div>' +
      '<button class="btn primer" style="margin-top:10px" onclick="simpanPso(this)">Simpan tanggal & jam</button>' +
      kotakIzinOutput(i) +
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
      '<br>Pilihan Klaster diambil dari tab <b>Klaster & Dana</b> dan diperbarui otomatis saat klaster disimpan. Klaster dengan Aktif = TIDAK tidak ditampilkan. Ubah 4 pertanyaan bertanda ⚠ ADMIN menjadi "Upload file", lalu klik Periksa kolom unggah.' + blokKesediaanForm(i.kesediaan)
      : 'Form belum dibuat. Klik tombol di bawah (cukup sekali; form yang sama dipakai setiap tahun).') +
      (i.klasterTahunIni ? '' : '<div class="note warn" style="margin-top:8px">Klaster tahun ' + h(i.tahunIni) + ' belum diisi di tab Klaster & Dana.</div>');
    if (i.ada && ada('fkl-btn')) $('fkl-btn').textContent = 'Buat ulang form';
    tampilBangunKel(i.bangun);   // v1.50.1
  }).catch(function () { });
}
/* v1.50.1: kemajuan pembuatan form bertahap */
function tampilBangunKel(b) {
  if (!ada('fkl-hasil') || !b) return;
  clearTimeout(S.fklT);
  if (b.aktif) {
    var tahap = Math.min(b.a, b.n + 1), tot = b.n + 2;
    $('fkl-hasil').innerHTML = '<div class="note">⏳ Form sedang dibuat bertahap: tahap <b>' + tahap + ' dari ' + tot + '</b> (bagian ketua selesai · anggota ' + Math.min(b.a - 1, b.n) + ' dari ' + b.n + '). Halaman ini boleh ditutup; prosesnya berjalan sendiri. Form lama tetap aktif sampai form baru selesai.</div>';
    if (ada('fkl-btn')) $('fkl-btn').disabled = true;
    S.fklT = setTimeout(infoFormKel, 15000);
  } else if (b.galat) {
    $('fkl-hasil').innerHTML = '<div class="note err">Pembuatan form terhenti: ' + h(b.galat) + '. Form lama tetap aktif. Coba klik "Buat ulang form" lagi.</div>';
    if (ada('fkl-btn')) $('fkl-btn').disabled = false;
  } else if (b.selesai) {
    $('fkl-hasil').innerHTML = '<div class="note ok">✔ Form tahun ' + h(b.tahun) + ' selesai dibuat (' + h(String(b.selesai).substring(0, 16)) + '). <a target="_blank" href="' + h(b.edit) + '">Buka form</a>, ubah 4 pertanyaan ⚠ ADMIN menjadi "Upload file" (maks. 10 MB), dan pasang header berlogo. Form lama sudah ditutup (isiannya tetap tersimpan).</div>';
    if (ada('fkl-btn')) $('fkl-btn').disabled = false;
  }
}
/* v1.51: Proposal, RAB & Pernyataan Kesediaan di form yang sedang aktif */
function blokKesediaanForm(k) {
  if (!k || k.galat) return '';
  if (k.proposal && k.rab && k.setuju) return '<div class="note ' + (k.unggahOk ? 'ok' : 'warn') + '" style="margin-top:8px">' + (k.unggahOk ? '✔ Proposal, RAB & Pernyataan Kesediaan sudah ada di form.' : '⚠ Proposal & RAB sudah ditambahkan, tetapi masih perlu diubah menjadi "Upload file" (Proposal: PDF · RAB: PDF dan Spreadsheet · maks. 10 MB).') + '</div>';
  return '<div class="note warn" style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between"><span>Form ini belum memiliki unggahan <b>Proposal yang Telah Disetujui</b>, <b>RAB</b>, dan <b>Pernyataan Kesediaan</b> (v1.51).</span><button class="btn primer kecil" onclick="tambahKesediaanUI(this)">Tambahkan ke form</button></div>';
}
function tambahKesediaanUI(btn) {
  if (!confirm('Tambahkan Proposal, RAB, dan Pernyataan Kesediaan ke Form Konfirmasi Kelulusan yang sedang aktif?\n\nForm tidak dibuat ulang; isian lama tetap aman.')) return;
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menambahkan…';
  run('tambahKesediaanForm').then(function (r) {
    btn.textContent = l; infoFormKel();
    $('fkl-hasil').innerHTML = '<div class="note ok">✔ Ditambahkan: ' + h(r.ditambah.join(' · ') || 'sudah ada sebelumnya') + '. <a target="_blank" href="' + h(r.edit) + '">Buka form</a>, ubah 2 pertanyaan baru bertanda ⚠ ADMIN menjadi "Upload file" (Proposal: PDF · RAB: PDF dan Spreadsheet · maks. 10 MB), lalu klik Periksa kolom unggah.</div>';
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function buatFormKel(btn) {
  if (!confirm('Buat Form Konfirmasi Kelulusan baru?\n\nForm dibuat bertahap (±10 menit). Form lama tetap aktif sampai form baru selesai utuh, lalu ditutup (isiannya tetap tersimpan).')) return;
  btn.disabled = true; var l = btn.textContent; btn.textContent = 'Memulai… (±1 menit)';
  run('buatFormKelulusan').then(function (r) {
    btn.textContent = l;
    if (r && r.bertahap) { infoFormKel(); return; }   // v1.50.1: dilanjutkan otomatis, kemajuan tampil di bawah
    btn.disabled = false; infoFormKel();
    $('fkl-hasil').innerHTML = '<div class="note ok">Form tahun ' + h(r.tahun) + ' dibuat dengan ' + r.klaster + ' pilihan klaster. <a target="_blank" href="' + h(r.edit) + '">Buka form</a>, ubah 4 pertanyaan ⚠ ADMIN menjadi "Upload file" (maks. 10 MB), dan pasang header berlogo.</div>';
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
/* v1.59: formTahun dipindah ke bagian v1.59 (urut sesuai alur, tanggal 🔗 terkunci) */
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
    '<b>10 PROPOSAL DAN RAB PENELITIAN</b> / Tahun / Nama Ketua_No. Registrasi — proposal & RAB yang diunggah peneliti<br>' +
    '<b>11 LAPORAN ANTARA</b> / Tahun / Nama Ketua_No. Registrasi — berkas Laporan Antara<br>' +
    'Berkas baru otomatis masuk ke folder di atas. Tombol di bawah memindahkan berkas lama (dipindah, bukan disalin; tautan lama tetap berfungsi). Aman diklik berulang.</div>' +
    '<button class="btn primer" onclick="rapikanSemua(this)">Rapikan semua file lama</button><div id="rps-hasil" style="margin-top:10px"></div></div>';
  infoAks();
}
function infoAks() {
  run('infoAksesVerifikator').then(function (i) {
    if (!ada('aks')) return;
    $('aks').innerHTML = '<b>Akses folder untuk Tim Verifikator</b><div class="muted" style="font-size:13px;margin:6px 0 10px;line-height:1.6">Semua akun berperan <b>Admin</b> (Tim Verifikator) otomatis bisa membuka folder 03, 04, 07, dan 08 (termasuk scan rekening & NPWP). ' +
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
  return (p.bisaOutput ? tombolBesar('output', p.linkOutput, p.No_Registrasi) : '') +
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
  if (o && !r.bisaOutput) return '';   // v1.59.1: setelah batas tombol hilang (kecuali penelitian yang diizinkan)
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
  var semua = (d.riwayatSemua || []).filter(berjalan_), rows = semua.filter(jalan175), ocR = semua.filter(ocBelumPen175);   // v1.75
  if (!semua.length) return p0 ? '<div class="card"><h2 class="sec">Penelitian terbaru</h2><b>' + h(p0.Revisi_Judul || p0.Judul) + '</b><p class="muted">' + h(p0.Tahun) + ' · ' + h(p0.Klaster) + ' · Rp ' + h(p0.Jumlah_Biaya) + '</p>' + track(p0.Tahap) + '<div class="note ok" style="margin-top:10px">Output dan Outcome seluruh penelitian Anda sudah lengkap.</div></div>'
    : '<div class="kosong">Belum ada penelitian yang tercatat atas NIDN Anda.</div>';
  var kotak = function (r, i) {
    return '<div class="berjalan kotak57"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px"><span class="st abu">' + h(r.Tahun) + '</span><span class="st ' + (r.Peran === 'Ketua' ? 'ok' : 'info') + '">' + h(r.Peran) + '</span>' + pilKeadaan(keadaan_(r, true), 'Output') + pilKeadaan(keadaan_(r, false), 'Outcome') + '</div>' +
      '<b>' + h(r.Judul) + '</b><p class="muted">' + h(r.Klaster) + (r.Dana ? ' · Rp ' + h(r.Dana) : '') + (r.Peran !== 'Ketua' ? ' · Ketua: ' + h(r.Ketua) : '') + (r.batasOutcome && !r.ocLengkap ? ' · Batas Outcome: <b>' + h(r.batasOutcome) + '</b>' : '') + '</p>' + (r.tahapInfo ? trackV2(r.tahapInfo) : track(r.Tahap)) +
      kotakSuratOc(r) + kotakSiapOutput(r) + '<div class="serah-baris">' + tombolBerjalan(r) + '</div></div>';
  };
  return (rows.length ? '<div class="card"><h2 class="sec">Penelitian berjalan (' + rows.length + ')</h2>' + rows.map(kotak).join('') + '</div>' : '') +
    (ocR.length ? '<div class="card"><h2 class="sec">Outcome belum selesai (' + ocR.length + ')</h2>' + ocR.map(kotak).join('') + '</div>' : '');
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
/* ===== v1.63: Wajib Lengkap — abstrak semua tahun + Laporan Lengkap, Laporan Keuangan, Executive Summary (2024 & 2025) =====
   Hanya untuk peneliti/dosen yang masih terhutang. Pop-up tidak bisa ditutup; menu lain terkunci kecuali halaman pengisian & Profil Saya. */
var WL_BOLEH = ['pwajib', 'pprofil'];
function wlGayaPasang() {
  if (ada('wl-gaya')) return;
  var st = document.createElement('style'); st.id = 'wl-gaya';
  st.textContent = '.wl-tirai{position:fixed;inset:0;z-index:45;background:rgba(10,30,18,.62);display:flex;align-items:flex-start;justify-content:center;padding:32px 14px;overflow-y:auto}' +
    '.wl-kotak{background:#fff;border-radius:16px;max-width:680px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3);overflow:hidden}' +
    '.wl-kepala{background:#14532D;color:#fff;padding:18px 22px}.wl-kepala h3{margin:0 0 4px;font-size:19px}.wl-kepala p{margin:0;opacity:.9;font-size:13.5px;line-height:1.5}' +
    '.wl-isi{padding:16px 22px 6px}.wl-bar{height:9px;background:#E5E7EB;border-radius:99px;overflow:hidden;margin:4px 0 6px}.wl-bar i{display:block;height:100%;background:#16A34A;border-radius:99px}' +
    '.wl-item{border:1px solid var(--garis,#E5E7EB);border-radius:12px;padding:12px 14px;margin:10px 0}.wl-item b.j{display:block;margin:4px 0 8px;line-height:1.4}' +
    '.wl-butir{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0;border-top:1px dashed #E5E7EB;font-size:13.5px}.wl-butir:first-of-type{border-top:0}' +
    '.wl-butir .ok{color:#15803D}.wl-butir .no{color:#B91C1C}.wl-kaki{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:14px 22px 18px;border-top:1px solid #E5E7EB;background:#F9FAFB}' +
    '.wl-pita{background:#FEF3C7;border:2px solid #D97706;border-radius:12px;padding:12px 14px;margin-bottom:14px;font-size:13.5px;line-height:1.5}' +
    '.menu-btn.wl-kunci{opacity:.45}.menu-btn.wl-kunci span::after{content:" 🔒";font-size:11px}';
  document.head.appendChild(st);
}
function wlBaris() { return S.wl && S.wl.aktif ? (S.wl.rows || []) : []; }
function wlHitung(rows) {
  var n = 0; rows.forEach(function (r) { n += (r.abs ? 1 : 0) + r.lap.length; });
  return n;
}
/** Dipanggil buka(): mengembalikan view yang boleh dibuka, atau null bila sedang memeriksa */
function wlGerbang(v) {
  if (S.menu !== MENU_PENELITI || S.lihat || !S.init || !S.init.user) { wlTirai(false); return v; }
  var em = S.init.user.email;
  if (S.wlEmail !== em) { S.wl = undefined; S.wlEmail = em; S.wlTotal = 0; }
  if (S.wl === undefined) {
    if (!S.wlMuat) {
      S.wlMuat = true;
      run('kekuranganSaya').then(function (d) { S.wl = d || { rows: [] }; }, function () { S.wl = { rows: [] }; })
        .then(function () { S.wlMuat = false; buka(v); });
    }
    if (ada('view')) ada('view').innerHTML = '<div class="loading"><div class="spinner" style="margin:0 auto 10px"></div>Memeriksa kelengkapan data penelitian…</div>';
    return null;
  }
  var rows = wlBaris();
  if (!rows.length) { wlTirai(false); return v; }
  if (!S.wlTotal || S.wlTotal < wlHitung(rows)) S.wlTotal = wlHitung(rows);
  if (WL_BOLEH.indexOf(v) >= 0) { wlTirai(false); return v; }
  wlTirai(true);
  return 'pwajib';
}
function wlTandaiMenu() {
  var kunci = S.menu === MENU_PENELITI && !S.lihat && wlBaris().length;
  document.querySelectorAll('#menu .menu-btn').forEach(function (b) {
    var m = String(b.getAttribute('onclick') || '').match(/buka\('(\w+)'\)/);
    b.classList.toggle('wl-kunci', !!(kunci && m && WL_BOLEH.indexOf(m[1]) < 0));
  });
}
function wlButir(r, i, kecil) {
  var b = '';
  if (r.abs) b += '<div class="wl-butir"><span class="no">✗ Abstrak & keyword' + (r.absDitolak ? ' <span style="font-size:12px">(perlu diperbaiki: ' + h(r.absDitolak) + ')</span>' : '') + '</span>' +
    '<button class="btn kecil primer" onclick="wlIsiAbstrak(' + i + ')">' + (r.absDitolak ? 'Perbaiki abstrak' : 'Isi abstrak') + '</button></div>';
  (r.lap || []).forEach(function (j) { b += '<div class="wl-butir"><span class="no">✗ ' + h(j) + (r.lapAlasan && r.lapAlasan[j] !== undefined ? ' <span style="font-size:12px">(ditolak: ' + h(r.lapAlasan[j]) + ')</span>' : '') + '</span><button class="btn kecil primer" onclick="wlUnggah(' + i + ')">↑ Unggah</button></div>'; });
  return '<div class="wl-item"><span class="st abu">' + h(r.Tahun) + '</span> <span class="st ' + (r.Peran === 'Ketua' ? 'ok' : 'info') + '">' + h(r.Peran || '-') + '</span><b class="j">' + h(r.Judul) + '</b>' + b + '</div>';
}
function wlRingkas(rows) {
  var sisa = wlHitung(rows), tot = Math.max(S.wlTotal || sisa, sisa), sel = tot - sisa, pr = tot ? Math.round(sel / tot * 100) : 0;
  return '<div style="display:flex;justify-content:space-between;font-size:13px"><span><b>Kelengkapan</b></span><span><b>' + sel + '</b> dari ' + tot + ' butir</span></div><div class="wl-bar"><i style="width:' + pr + '%"></i></div>';
}
function wlTirai(tampil) {
  var t = ada('wl-tirai');
  if (!tampil) { if (t) t.remove(); wlTandaiMenu(); return; }
  wlGayaPasang();
  var rows = wlBaris(), thL = (S.wl.tahunLap || []).join(' dan ');
  if (!t) { t = document.createElement('div'); t.id = 'wl-tirai'; t.className = 'wl-tirai'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-modal', 'true'); ($('app') || document.body).appendChild(t); }
  t.innerHTML = '<div class="wl-kotak"><div class="wl-kepala"><h3>⚠ Lengkapi data penelitian Anda</h3><p>Sebelum memakai SIPENA, mohon lengkapi <b>abstrak & keyword</b> penelitian' +
    (thL ? ' serta <b>Laporan Lengkap, Laporan Keuangan, dan Executive Summary</b> penelitian tahun ' + h(thL) : '') + '. Menu lain terbuka otomatis setelah semua lengkap.</p></div>' +
    '<div class="wl-isi">' + wlRingkas(rows) + '<div style="max-height:46vh;overflow-y:auto;margin:0 -4px;padding:0 4px">' + rows.map(function (r, i) { return wlButir(r, i); }).join('') + '</div>' +
    '<p class="muted" style="font-size:12.5px;margin:8px 0 10px">Dapat dilengkapi oleh ketua maupun anggota yang memiliki akun SIPENA. Dianggap lengkap sejak disimpan/diunggah. PDF maks. 10 MB per berkas.</p></div>' +
    '<div class="wl-kaki"><button class="btn" onclick="keluarSipena()">⎋ Keluar</button><button class="btn primer" onclick="wlTirai(false);buka(\'pwajib\')">Mulai melengkapi →</button></div></div>';
  wlTandaiMenu();
}
VIEWS.pwajib = function () {
  $('judul').textContent = 'Lengkapi Data Penelitian';
  var rows = wlBaris();
  if (!rows.length) { setMain('<div class="card"><div class="note ok">✓ Data penelitian Anda sudah lengkap. Terima kasih.</div><button class="btn primer" style="margin-top:12px" onclick="buka(\'pberanda\')">Ke Beranda →</button></div>'); return; }
  wlGayaPasang();
  setMain('<div class="stack"><div class="wl-pita">🔒 <b>Menu lain terkunci sementara.</b> Lengkapi butir di bawah ini; setelah semuanya lengkap, seluruh menu SIPENA terbuka otomatis. Anda tetap bisa membuka <a href="#" onclick="event.preventDefault();buka(\'pprofil\')">Profil Saya</a>.</div>' +
    '<div class="card">' + wlRingkas(rows) + rows.map(function (r, i) { return wlButir(r, i); }).join('') + '</div></div>');
  wlTandaiMenu();
};
function wlIsiAbstrak(i) { var r = wlBaris()[i]; if (r && r.absRow) formAbstrak(r.absRow); }
function wlUnggah(i) { var r = wlBaris()[i]; if (r) bukaArsip(r.ID); }
/** Setelah abstrak disimpan / laporan diunggah: hitung ulang */
function wlSegarkan() {
  if (S.menu !== MENU_PENELITI || S.lihat || !S.wl || !wlBaris().length) return;
  run('kekuranganSaya').then(function (d) {
    S.wl = d || { rows: [] };
    var rows = wlBaris();
    if (!rows.length) { wlTirai(false); if (ada('modal') && !ada('modal').classList.contains('hidden')) tutupModal(); toast('Terima kasih, data penelitian Anda sudah lengkap. Semua menu SIPENA kini terbuka.'); buka('pberanda'); return; }
    if (ada('wl-tirai')) wlTirai(true);
    if (S.view === 'pwajib') VIEWS.pwajib();
  }).catch(function () { });
}
/* ----- Tim Puslitpen: Pengaturan → Wajib Lengkap ----- */
function gambarWajibAdmin() {
  $('setv').innerHTML = '<div class="loading">Memuat rekap…</div>';
  run('rekapWajibLengkap').then(isiWajibAdmin).catch(gagal);
}
function isiWajibAdmin(d) {
  S.wlAdm = d;
  var thPil = [], t0 = Math.max(Number(d.tahunIni) || 2026, 2026);
  for (var t = t0; t >= 2015; t--) thPil.push(String(t));
  var perL = Object.keys(d.perLap || {}).map(function (j) { return j + ': <b>' + d.perLap[j] + '</b>'; }).join(' · ');
  var perT = Object.keys(d.perTahun || {}).sort().reverse().map(function (t) { return t + ': <b>' + d.perTahun[t] + '</b>'; }).join(' · ');
  $('setv').innerHTML = '<h2 class="sec" style="margin-top:0">Wajib Lengkap: abstrak & laporan</h2>' +
    '<p class="muted" style="margin-top:0">Peneliti/dosen (ketua dan anggota yang memiliki akun SIPENA) yang belum melengkapi akan melihat pop-up yang tidak bisa ditutup saat masuk SIPENA, sampai semuanya lengkap. Tim Puslitpen dan Verifikator tidak dikunci. Dianggap lengkap sejak diunggah/disimpan; data hasil impor ikut dihitung. Konfirmasi Kelulusan juga ditolak otomatis di server selama masih ada kekurangan.</p>' +
    '<div class="form-grid" id="fwl" style="align-items:end">' +
    '<label class="f">Status<select class="i" id="wl-aktif"><option value="1"' + (d.aktif ? ' selected' : '') + '>Aktif</option><option value=""' + (d.aktif ? '' : ' selected') + '>Nonaktif</option></select></label>' +
    '<label class="f">Abstrak wajib untuk penelitian sampai tahun<select class="i" id="wl-sampai">' + thPil.filter(function (t) { return Number(t) <= Number(d.tahunIni); }).map(function (t) { return '<option' + (String(d.sampai) === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label>' +
    '<div class="f"><span>Laporan Lengkap, Laporan Keuangan, Executive Summary wajib untuk penelitian DIPA tahun</span><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px">' +
    thPil.slice(0, 6).map(function (t) { return '<label style="display:flex;gap:5px;align-items:center"><input type="checkbox" class="wl-th" value="' + t + '"' + ((d.tahunLap || []).indexOf(t) >= 0 ? ' checked' : '') + '> ' + t + '</label>'; }).join('') + '</div></div></div>' +
    '<button class="btn primer" id="wl-simpan" style="margin-top:12px" onclick="simpanWajibAdmin()">Simpan pengaturan</button>' +
    '<div class="note ' + (d.aktif ? 'ok' : 'warn') + '" style="margin-top:14px">Status sekarang: <b>' + (d.aktif ? 'Aktif' : 'Nonaktif') + '</b> · Abstrak s.d. <b>' + h(d.sampai) + '</b> · Laporan tahun <b>' + h((d.tahunLap || []).join(', ') || '-') + '</b></div>' +
    '<h3 style="margin:18px 0 6px">Rekap penelitian belum lengkap: ' + d.nPenelitian + ' judul</h3>' +
    '<p class="muted" style="margin:0 0 8px;font-size:13px">Abstrak kosong: <b>' + d.nAbs + '</b> judul · Laporan belum lengkap: <b>' + d.nLap + '</b> judul' + (perL ? ' (' + perL + ')' : '') + (perT ? '<br>Per tahun: ' + perT : '') +
    '<br>Rekap ini menghitung Penelitian Litapdimas. Abstrak yang menunggu verifikasi dianggap sudah diisi.</p>' +
    '<div class="bar"><input class="i" id="wl-cari" placeholder="Cari judul / ketua / tahun…" oninput="saringWajibAdmin()" style="max-width:320px"></div>' +
    '<div class="tbl-wrap"><table class="t" style="min-width:860px"><thead><tr><th>Tahun</th><th>Judul / No. Reg.</th><th>Ketua</th><th>Abstrak</th>' +
    ['Laporan Lengkap', 'Laporan Keuangan', 'Executive Summary'].map(function (j) { return '<th>' + j + '</th>'; }).join('') + '</tr></thead><tbody id="wl-tb"></tbody></table></div>';
  saringWajibAdmin();
}
function saringWajibAdmin() {
  var d = S.wlAdm, q = String((ada('wl-cari') && ada('wl-cari').value) || '').toLowerCase().trim();
  var wajibTh = function (r) { return (d.tahunLap || []).indexOf(r.Tahun) >= 0; };
  var sel = function (ok, berlaku) { return !berlaku ? '<td class="muted">–</td>' : ok ? '<td style="color:var(--ok,#15803D)">✓</td>' : '<td style="color:var(--err);font-weight:700">✗</td>'; };
  var rows = d.rows.filter(function (r) { return !q || (r.Tahun + ' ' + r.Judul + ' ' + r.Ketua + ' ' + r.Reg).toLowerCase().indexOf(q) >= 0; });
  $('wl-tb').innerHTML = rows.length ? rows.slice(0, 500).map(function (r) {
    var adaLap = r.lap.length || wajibTh(r);
    return '<tr><td>' + h(r.Tahun) + '</td><td>' + h(r.Judul) + '<div class="muted" style="font-size:12px">' + h(r.Reg) + '</div></td><td>' + h(r.Ketua) + '</td>' + sel(!r.abs, Number(r.Tahun) <= Number(d.sampai)) +
      ['Laporan Lengkap', 'Laporan Keuangan', 'Executive Summary'].map(function (j) { return sel(r.lap.indexOf(j) < 0, adaLap); }).join('') + '</tr>';
  }).join('') + (rows.length > 500 ? '<tr><td colspan="7" class="muted">… ' + (rows.length - 500) + ' baris lain, persempit dengan pencarian.</td></tr>' : '') : '<tr><td colspan="7" class="muted">Tidak ada penelitian yang belum lengkap.</td></tr>';
}
function simpanWajibAdmin() {
  var th = [].map.call(document.querySelectorAll('.wl-th:checked'), function (x) { return x.value; });
  var o = { aktif: !!$('wl-aktif').value, sampai: $('wl-sampai').value, tahunLap: th.join(',') };
  var b = $('wl-simpan'); b.disabled = true; b.textContent = 'Menyimpan…';
  run('simpanWajibLengkap', o).then(function (d) { toast('Pengaturan Wajib Lengkap tersimpan (' + (d.aktif ? 'Aktif' : 'Nonaktif') + ').'); isiWajibAdmin(d); })
    .catch(function (e) { b.disabled = false; b.textContent = 'Simpan pengaturan'; gagal(e); });
}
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
    tutupModal(); toast(x && x.menunggu ? 'Abstrak tersimpan dan menunggu verifikasi Tim Puslitpen.' : 'Abstrak tersimpan.'); S.pd = null; S.rwSaya = null;
    if (wlBaris().length && !S.lihat) { wlSegarkan(); return; }   // v1.63
    buka(S.view);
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
    var tolak = d.pengajuan.filter(function (g) { return g.Status === 'Ditolak' && g.perlu !== false; });   // v1.47: yang sudah selesai tidak ditampilkan
    setMain('<div class="stack">' + kotakSambutan(ringkasPeneliti(d)) + kartuPengumumanSaya(d) + bannerNuptk174(d) + bannerBatas(d) + kartuKelulusan(d) + kartuProposalSaya(d) + kartuJadwalSaya(d) + kartuJadwalTahapan(d) + kartuLapAntara(d) + kartuLewat(d) + kartuPerbaikan(d) + kartuCetak169(d) + kartuPeringatan(d) + kartuAbstrak(d) + kartuRingkasan(d) + kartuTanggalPenting(d) + '<div class="grid">' +
      statCard('Penelitian saya', (d.riwayatSemua || []).length, (d.riwayatSemua || []).filter(function (r) { return r.Peran === 'Ketua'; }).length + ' ketua · ' + (d.riwayatSemua || []).filter(function (r) { return r.Peran !== 'Ketua'; }).length + ' anggota', "buka('priwayatpen')") +
      statCard('Pengajuan diproses', d.pengajuan.filter(function (g) { return g.Status === 'Menunggu'; }).length, 'menunggu verifikasi', "buka('priwayat')") +
      statCard('Dokumen terbit', d.dokumen.length, 'siap diunduh PDF', "buka('priwayat')") +
      statCard('Luaran terverifikasi', d.luaran.filter(function (l) { return l.Terverifikasi === 'YA'; }).length, d.luaran.filter(function (l) { return l.Publik === 'YA'; }).length + ' tampil di portal publik', "buka('ppenelitian')") + '</div>' +
      kartuBerjalan(d, p) +
      (tolak.length ? '<div class="card"><h2 class="sec">Perlu diperbaiki</h2>' + tolak.map(function (g) { return '<div class="note err" style="margin-bottom:8px"><b>' + h(g.Jenis) + ' ditolak.</b> Alasan: ' + h(g.Alasan) + '</div>'; }).join('') + '</div>' : '') + '</div>');
    setTimeout(function () { if (!document.querySelector('.wl-tirai') && S.view === 'pberanda') popupPerbaikan169(d); }, 600);   // v1.69: pop-up luaran ditolak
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
      return '<div class="card pp-kartu" id="pp175_' + h(r.ID) + '"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px"><span class="st abu">' + h(r.Tahun) + '</span><span class="st ' + (ketua ? 'ok' : 'info') + '">' + h(r.Peran) + '</span><span class="st ' + (ketua ? 'info' : 'abu') + '">' + h(r.Klaster) + '</span></div>' +
        '<b>' + h(r.Judul) + '</b><p class="muted">' + (ketua ? '' : 'Ketua: ' + h(r.Ketua) + ' · ') + 'No. Registrasi ' + h(r.No_Registrasi) + (r.Dana ? ' · Rp ' + h(r.Dana) : '') + (kontrak ? ' · Kontrak No. ' + h(kontrak) : '') + '</p>' +
        (r.tahapInfo ? trackV2(r.tahapInfo) : track(r.Tahap)) +
        '<p class="pp-dana"><b>Sumber Dana:</b> ' + h(r.Sumber_Dana || 'DIPA UIN Ar-Raniry') + ' TA ' + h(r.Tahun) + '</p>' +
        (r.out && r.Sumber_Dana === 'DIPA UIN Ar-Raniry' ? '<div class="pp-chip">' + (r.lbLama ? '<span class="chip lama" title="Output diserahkan sebelum Logbook diwajibkan">✓ Logbook (dianggap lengkap)</span>' : '') + r.out.filter(function (b) { return b.st !== 'no'; }).map(function (b) {
          return r.anggap && !(r.asliOut && r.asliOut[b.t]) ? '<span class="chip lama" title="Dianggap lengkap: diserahkan sebelum SIPENA">✓ ' + h(b.t) + '</span>' : chipLuaran(b.t, b.st, r.ID, 'output');   // v1.36
        }).join('') + '</div>' + (r.anggap ? '<p class="muted" style="font-size:12px;margin:4px 0 0">Output ' + h(r.Tahun) + ' dianggap lengkap (diserahkan sebelum SIPENA).</p>' : '') : '') +
        (r._lama ? serahDari(d, r.ID, r) : kotakSuratOc(r) + kotakSiapOutput(r) + (r.Sumber_Dana === 'DIPA UIN Ar-Raniry' ? '<div class="serah-baris tiga">' + tombolBerjalan(r) + tombolLuaranSaya(r) + '</div>' : '<div class="serah-baris">' + tombolBerjalan(r) + '</div>') + kotakArsip(r)) +
        (ketua ? '<div style="margin-top:10px"><button class="btn kecil" onclick="detailPen(\'' + h(r.ID) + '\')">Lihat detail</button></div>' : '') + '</div>';
    };
    setMain(bannerBatas(d) + kartuLapAntara(d) + kartuPerbaikan(d) + kartuPeringatan(d) + kartuTanggalPenting(d) +
      '<div class="card"><div class="bar" style="justify-content:space-between"><span class="muted">' + lit.length + ' penelitian · ' + nK + ' sebagai ketua · ' + (lit.length - nK) + ' sebagai anggota</span><div style="display:flex;gap:8px">' + tombolUnduh('riwayat_saya', '{}') + '</div></div>' +
      (lit.length ? lit.map(kartu).join('') : '<div class="kosong">Belum ada penelitian yang tercatat atas NIDN Anda. Bila ada yang terlewat, hubungi Tim Puslitpen.</div>') + '</div>');
    if (S.lompat175) { var el175 = document.getElementById('pp175_' + S.lompat175); S.lompat175 = ''; if (el175) setTimeout(function () { el175.scrollIntoView({ behavior: 'smooth', block: 'start' }); el175.style.outline = '3px solid #E08A2E'; setTimeout(function () { el175.style.outline = ''; }, 2500); }, 150); }   // v1.75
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
      }).join('') + '<p class="muted" style="font-size:12px;margin:8px 0 0">Bila Tim Puslitpen mengubah Jadwal Tahapan, kartu ini ikut berubah.</p></div>';
  }).join('');
}
/* v1.35: tombol ke-3 "Luaran Diserahkan" */
function tombolLuaranSaya(r) {
  var n = Number(r.nSerah) || 0;   // v1.36: hanya yang benar-benar masuk lewat SIPENA
  if (!n) return '<div class="btn-serah ld nol" role="status"><i class="ti-ikon">📋</i><span>Luaran Diserahkan (0)<small>' + (r.anggap ? 'Belum ada yang lewat SIPENA' : 'Belum ada') + '</small></span></div>';
  return '<button class="btn-serah ld" onclick="luaranSaya(\'' + h(r.ID) + '\')"><i class="ti-ikon">📋</i><span>Luaran Diserahkan (' + n + ')<small>Lihat & unduh file</small></span><i class="ti-panah">→</i></button>';
}
/* v1.36: arsip Output (tanpa verifikasi): ketua, anggota, dan Tim Puslitpen · v1.63: tahun 2024 dan 2025 */
function kotakArsip(r) {
  if (!r.arsip) return '';
  var a = r.arsip;
  return '<div class="arsip-kotak"><span>📁 <b>' + (a.ada >= a.total ? 'Arsip Output ' + h(a.tahun) + ' lengkap' : 'Lengkapi arsip Output ' + h(a.tahun)) + ':</b> Laporan Lengkap, Laporan Keuangan, Executive Summary · <b>' + a.ada + ' dari ' + a.total + '</b></span>' +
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
      (f ? '✓ ' + h(f.nama) + (f.ukuran ? ' · ' + ukuranTeks(f.ukuran) : '') + (x.arsip ? ' · diunggah ' + h(x.waktu) + (x.oleh ? ' oleh ' + h(x.oleh) : '') : ' · diserahkan lewat Form Output') : 'Belum diunggah') + '</span>' +
      (x.status === 'Menunggu' ? '<br><span class="st warn">⏳ Menunggu verifikasi Tim Puslitpen</span>' : x.status === 'Ditolak' ? '<br><span class="st err">✕ Ditolak: ' + h(x.alasan) + '</span> <span class="muted" style="font-size:12px">unggah perbaikan dengan tombol Ganti</span>' : x.status === 'Diterima' ? '<br><span class="st ok">✓ Diterima</span>' : '') + '</span><span class="bk-aksi">' +   // v1.69
      (f && !f.hilang ? '<button class="btn kecil" onclick="aksiBerkas(this,\'' + h(f.id) + '\',\'' + h(pid) + '\',1)">👁 Lihat</button>' : '') +
      (r.bisaUnggah && !x.lewatSipena ? '<label class="btn kecil' + (f ? '' : ' primer') + '" style="cursor:pointer">' + (f ? 'Ganti' : '↑ Pilih PDF') + '<input type="file" accept="application/pdf" style="display:none" onchange="kirimArsip(this,\'' + h(pid) + '\',' + i + ',' + (f ? 1 : 0) + ')"></label>' : '') + '</span></div>';
  }).join('') + '<div id="arsip-st" class="muted" style="font-size:12.5px;margin-top:8px"></div>' +
    '<p class="muted" style="font-size:12px;margin-bottom:0">Unggah ketiga berkas agar laporan penelitian tersimpan lengkap di SIPENA. PDF maks. 10 MB per berkas. Unggahan baru diverifikasi Tim Puslitpen; hanya Executive Summary yang tampil di portal setelah diterima. <b>Ganti</b> menghapus permanen file lama setelah file baru tersimpan.</p>';
  S.arsipRows = r.rows;
}
function kirimArsip(inp, pid, i, ganti) {   // v1.59.2: pilih → periksa → Unggah/Batal; file lama dihapus permanen
  var jenis = S.arsipRows[i].jenis;
  konfirmUnggah1592(inp, {
    ganti: !!ganti, anchor: '.bk-baris', label: jenis,
    cek: function (f) { if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') return 'File harus berformat PDF.'; if (f.size > 10485760) return 'Ukuran PDF melebihi 10 MB. Pilih file lain.'; },
    lanjut: function (f) {
      var semua = document.querySelectorAll('#modal-body input[type=file]');
      [].forEach.call(semua, function (x) { x.disabled = true; });
      return new Promise(function (ok, no) { var rd = new FileReader(); rd.onload = function () { ok(String(rd.result).split(',')[1]); }; rd.onerror = function () { no(new Error('File tidak bisa dibaca.')); }; rd.readAsDataURL(f); })
        .then(function (b64) { return run('unggahArsipOutput', pid, jenis, { nama: f.name, mime: 'application/pdf', b64: b64 }); })
        .then(function (r) { toast(jenis + (ganti ? ' diganti.' : ' tersimpan.')); gambarArsip(pid, r); S.pd = null; if (S.view === 'ppenelitian') VIEWS.ppenelitian(); wlSegarkan(); },
          function (e) { [].forEach.call(semua, function (x) { x.disabled = false; }); throw e; });
    }
  });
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
    setMain('<div class="stack"><div class="card"><h2 class="sec">Dokumen saya</h2><p class="muted" style="margin:0 0 6px;font-size:13px">Dokumen per tahun, dikelompokkan: <b>Proposal</b> (Proposal &amp; PPT yang Anda unggah), <b>Laporan Antara</b> (bahan yang dikirim &amp; Surat Penerimaan), dan <b>Kontrak &amp; Surat</b> (Kontrak, BAST, Surat Izin/Tugas, Lembar Output, Surat Pernyataan Outcome, dll.) untuk penelitian Anda sebagai ketua maupun anggota. File langsung tersimpan di perangkat Anda. Surat berwarna oranye perlu dicetak dan ditandatangani.</p>' +
      (d.dokumen.length ? dokPerTahun(d.dokumen) : '<p class="muted">Belum ada dokumen terbit.</p>') + '</div>' +
      kartuArsipJadwal(d) + kartuSkRektor(d.sk || []) + tombolRiwayatPg(d.riwayatPg || []) + '</div>');
  }).catch(gagal);
};
/* v1.36.1: Dokumen Saya per tahun; keterangan menyambung; surat yang perlu dicetak berwarna oranye sampai diunduh */
function titik(t) { t = String(t || '').trim(); return !t ? '' : /[.!?:)]$/.test(t) ? t : t + '.'; }
function dokPerTahun(list) {
  var g = {}, urut = [], kini = String(new Date().getFullYear());
  list.forEach(function (x) { var t = String(x.tahun || '–'); if (!g[t]) { g[t] = []; urut.push(t); } g[t].push(x); });
  urut.sort(function (a, b) { return b.localeCompare(a); });
  return urut.map(function (t) {
    var rows = g[t], perlu = rows.filter(function (x) { return x.perlu && !x.diunduh; }).length, buka = t === kini || t === urut[0] || perlu > 0 || urut.length === 1;   // v1.59.1: tahun terbaru juga terbuka
    return '<details class="dok-thn"' + (buka ? ' open' : '') + '><summary><span><i class="ik">▶</i>Tahun ' + h(t) + '</span><span class="r">' + rows.length + ' dokumen' + (perlu ? ' <span class="dok-tag">' + perlu + ' perlu dicetak</span>' : '') + '</span></summary><div class="isi">' + ['Proposal', 'Laporan Antara', 'Kontrak & Surat', 'Cetak Laporan'].map(function (gr) {   // v1.59.1: kelompok per tahun · v1.69.3: + Cetak Laporan
      var rg = rows.filter(function (x) { return (x.grp || 'Kontrak & Surat') === gr; });
      if (!rg.length) return '';
      return '<div class="dok-grp">' + h(gr) + '</div>' + rg.map(function (x) {
      var oranye = x.perlu && !x.diunduh;
      return '<div class="dok-item' + (oranye ? ' perlu' : '') + '"><div class="dt"><div class="dj"><b>' + h(x.nama) + '</b>' + (oranye ? ' <span class="dok-tag">Perlu dicetak &amp; ditandatangani</span>' : x.perlu ? ' <span class="dok-tag ok">✓ Sudah diunduh ' + h(x.diunduh) + '</span>' : '') + '</div>' +
        '<div class="dm">' + h(titik(x.peran + ' · ' + (x.judul || ''))) + (x.ket ? ' ' + h(titik(x.ket)) : '') + (x.tebal ? ' <b>' + h(titik(x.tebal)) + '</b>' : '') + '</div></div>' +
        '<button class="btn kecil' + (oranye ? ' oranye' : '') + '" onclick="unduhDokSaya(this,\'' + x.jenis + '\',\'' + h(x.id) + '\')">⬇ Unduh</button></div>';
      }).join('');
    }).join('') + '</div></details>';
  }).join('');
}
function unduhDokSaya(btn, jenis, id) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  (jenis === 'kwitansi' ? run('unduhDrafKwitansi', id) : jenis === 'kwcetak' ? run('unduhKwitansiCetak', id) : run('unduhDokumenSaya', jenis, id)).then(function (r) {   // v1.69: + draf kwitansi · v1.69.3: + kwitansi cetak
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
/* v1.51: Detail Penelitian → Surat Pernyataan Kesediaan, Proposal & RAB (Tim Puslitpen) */
function blokKesediaan(x, pid, admin) {
  var pv = admin ? '<button class="btn kecil" onclick="pratinjauKsUI(this,\'' + h(pid) + '\')">👁 Pratinjau Surat Kesediaan</button>' : '';   // v1.51.1
  if (!x) return pv ? '<div class="dok-luaran"><span class="muted" style="font-size:12.5px;width:100%">Konfirmasi Kelulusan · belum ada persetujuan Pernyataan Kesediaan</span>' + pv + '</div>' : '';
  var b = function (jenis, label) { return '<button class="btn kecil" onclick="unduhDok(this,\'' + jenis + '\',\'' + h(pid) + '\')">📄 ' + label + '</button>'; };
  return '<div class="dok-luaran"><span class="muted" style="font-size:12.5px;width:100%">Konfirmasi Kelulusan' + (x.waktu ? ' · disetujui ' + h(x.waktu) : '') + '</span>' +
    (x.surat ? b('kesediaan', 'Surat Pernyataan Kesediaan') : '') + (x.proposal ? b('proposal', 'Proposal disetujui') : '') + (x.rab ? b('rab', 'RAB') : '') +
    (x.setuju ? '<button class="btn kecil aksen" onclick="buatUlangKsUI(this,\'' + h(pid) + '\')">↻ Buat ulang surat</button>' : '') + pv + '</div>';
}
function pratinjauKsUI(btn, pid) {   // v1.51.1: tidak menyimpan apa pun
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Membuat pratinjau…';
  run('pratinjauKesediaan', pid).then(function (r) { btn.disabled = false; btn.textContent = l; tampilPdf(r); })
    .catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function buatUlangKsUI(btn, pid) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Membuat…';
  run('buatUlangKesediaan', pid).then(function () { btn.disabled = false; btn.textContent = l; toast('Surat Pernyataan Kesediaan dibuat ulang.'); S.pd = null; })
    .catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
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
    setMain('<div class="stack"><div class="card" style="max-width:900px;display:block">' + formProfilHtml(m) +
      '<div style="margin-top:14px"><button class="btn primer" id="prof-btn" onclick="simpanProfil(VIEWS.pprofil)">Simpan Profil</button></div></div>' + kartuProfilPublik() + '</div>');
    muatProfilPublik();   // v1.44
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
  pen = pen.filter(function (p) { return TAHUN_LAMA_UI.indexOf(String(p.Tahun)) < 0 || p.ID === a.Penelitian_ID; });   // v1.56: 2020–2024 lewat usulan
  if (!pen.length) return '';
  return '<label class="f" style="max-width:560px;margin-top:6px">Luaran (Outcome Artikel Jurnal) dari penelitian<select class="i" onchange="tautkanArtikel(\'' + a.ID + '\', this)">' +
    '<option value="">— bukan luaran Litapdimas —</option>' + pen.map(function (p) { return '<option value="' + h(p.ID) + '"' + (p.ID === a.Penelitian_ID ? ' selected' : '') + '>' + h(p.Tahun + ' · ' + (p.Revisi_Judul || p.Judul).substring(0, 80)) + '</option>'; }).join('') + '</select></label>';
}
function tautkanArtikel(id, el) {
  el.disabled = true;
  run('setArtikelPenelitian', id, el.value).then(function () { el.disabled = false; toast(el.value ? 'Artikel ditautkan ke penelitian.' : 'Tautan dilepas.'); }).catch(function (e) { el.disabled = false; gagal(e); });
}
/* v1.80: daftar di Artikel/Publikasi Saya dikelompokkan per tahun, terbuka saat diklik */
function grupTahun180(items, satuan) {
  var g = {}, urut = [];
  items.forEach(function (x) { var t = String(x.t || '').slice(0, 4); if (!/^\d{4}$/.test(t)) t = 'Tanpa Tahun'; if (!g[t]) { g[t] = []; urut.push(t); } g[t].push(x.html); });
  urut.sort(function (a, b) { return b.localeCompare(a); });
  return urut.map(function (t) {
    return '<details class="dok-thn"><summary><span><i class="ik">▶</i>' + (t === 'Tanpa Tahun' ? t : 'Tahun ' + h(t)) + '</span><span class="r">' + g[t].length + ' ' + satuan + '</span></summary><div class="isi">' + g[t].join('') + '</div></details>';
  }).join('');
}
/* v1.81: Publikasi & HKI Saya — tab berwarna (Artikel Jurnal · Buku · Artikel Populer & Opini · Makalah · Policy Brief · HKI) */
// v1.85: warna lebih tegas · [kunci, label, latar, warna aktif, judul, garis, teks]
var TAB181 = [['art', 'Artikel Jurnal', '#B5D4F4', '#185FA5', '#0C447C', '#378ADD', '#042C53'], ['bk', 'Buku', '#9FE1CB', '#0F6E56', '#085041', '#1D9E75', '#04342C'], ['kp', 'Artikel Populer & Opini', '#FAC775', '#854F0B', '#633806', '#BA7517', '#412402'],
  ['mk', 'Makalah', '#CECBF6', '#534AB7', '#3C3489', '#7F77DD', '#26215C'], ['pb', 'Policy Brief', '#C0DD97', '#3B6D11', '#27500A', '#639922', '#173404'], ['hk', 'HKI', '#F5C4B3', '#993C1D', '#712B13', '#D85A30', '#4A1B0C']];
function pilihTabPub181(t) {
  S.pubTab = t;
  TAB181.forEach(function (x) {
    var b = ada('pt-' + x[0]), p = ada('pp-' + x[0]), on = x[0] === t;
    if (b) { b.style.background = on ? x[3] : x[2]; b.style.color = on ? '#fff' : x[6]; b.style.borderColor = on ? x[3] : x[5]; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    if (p) p.style.display = on ? '' : 'none';
  });
  pilihTambahPub('');
}
function barisArtikel181(a, pen) {
  var buku = a.Jenis === 'Buku', bab = buku && a.Status_Jurnal === 'Bab Buku';
  return '<div class="art-baris" data-st="' + (a.Status === 'Tampil' ? 'tampil' : a.Status === 'Ditolak' ? 'tolak' : 'tunggu') + '" style="padding:10px 0;border-top:1px solid var(--garis)"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px"><span class="st abu">' + h(a.Tahun) + '</span><span class="st info">' + h(a.Sumber) + '</span>' +
    (a.Status === 'Tampil' ? '<span class="st ok">Tampil di portal</span>' : a.Status === 'Ditolak' ? '<span class="st err">Ditolak</span>' : '<span class="st warn">Menunggu verifikasi</span>') +
    (buku ? '<span class="st abu">📖 ' + (bab ? 'Bab buku' : 'Buku') + (a.ISBN_Buku ? ' · ISBN ' + h(a.ISBN_Buku) : '') + '</span>' : (a.Status_Jurnal ? ix194Label(a.Status_Jurnal) : '')) +
    '</div><b>' + h(a.Judul) + '</b><br><span class="muted" style="font-size:13px">' + h(a.Penulis) + (a.Jurnal ? ' · ' + h(a.Jurnal) : '') +
    (a.Link_Jurnal ? ' · <a target="_blank" rel="noopener" href="' + h(a.Link_Jurnal) + '">' + (buku ? 'Tautan ↗' : 'Link jurnal ↗') + '</a>' : '') + (a.DOI ? ' · DOI ' + h(a.DOI) : '') + '</span>' +
    (a.Alasan ? '<div class="note err" style="margin-top:6px">Alasan: ' + h(a.Alasan) + '</div>' : '') + (a.Status !== 'Ditolak' && !buku ? kontrolOutcome(a, pen) : '') + '</div>';   // v1.56.1: satu pilihan
}
function barisLuaran181(l, label) {
  return '<div style="padding:10px 0;border-top:1px solid var(--garis)"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px"><span class="st abu">' + h(l.Tahun) + '</span><span class="st oc56">★ Luaran penelitian ' + h(l.Tahun_Penelitian) + '</span><span class="st info">' + h(l.Jenis || label) + '</span>' +
    (l.Status === 'Publik' ? '<span class="st ok">Tampil di portal</span>' : l.Status === 'Terverifikasi' ? '<span class="st ok">Terverifikasi</span>' : '<span class="st warn">Menunggu verifikasi</span>') + '</div><b>' + h(l.Judul) + '</b><br><span class="muted" style="font-size:13px">' +
    (l.No_Registrasi ? 'No. Reg ' + h(l.No_Registrasi) + ' · ' : '') + 'dikelola lewat Serahkan Output/Outcome</span></div>';
}
function panelPub181(k, n, tombol, isi, kosong) {
  var x = TAB181.filter(function (t) { return t[0] === k; })[0];
  return '<div class="card" id="pp-' + k + '" style="display:none;border-top:3px solid ' + x[3] + '"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px"><h2 class="sec" style="margin:0;color:' + x[4] + '">' + x[1] + ' (' + n + ')</h2>' +
    (tombol ? '<button class="btn primer" onclick="pilihTambahPub(\'' + k + '\')">' + tombol + '</button>' : '<span class="muted" style="font-size:12.5px">Diisi lewat Serahkan Output</span>') + '</div>' +
    (isi || '<div class="kosong">' + kosong + '</div>') + '</div>';
}
VIEWS.partikel = function () {
  loading();
  Promise.all([run('artikelSayaLengkap'), run('luaranPubSaya181').catch(function () { return { pb: [], buku: [] }; })]).then(function (x) {
    var hasil = x[0], lp = x[1] || { pb: [], buku: [] };
    var rows = hasil.rows || [], pen = hasil.penelitian || [], karya = hasil.karya || [];
    S.usul = { pen: hasil.usulPen || [], list: hasil.usulan || [], tautan: hasil.tautan || {} };   // v1.56 · v1.56.1
    S.karya = karya.filter(function (k) { return k.Kelompok !== 'hki'; });
    var art = rows.filter(function (a) { return a.Jenis !== 'Buku'; }), bk = rows.filter(function (a) { return a.Jenis === 'Buku'; });
    var kunci = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 60); }, adaBk = {};
    bk.forEach(function (b) { adaBk[kunci(b.Judul)] = 1; });
    var bkL = (lp.buku || []).filter(function (l) { return !adaBk[kunci(l.Judul)]; });
    var kp = karya.filter(function (k) { return k.Kelompok === 'populer'; }), mk = karya.filter(function (k) { return k.Kelompok === 'makalah'; });
    var hkD = karya.filter(function (k) { return k.Kelompok === 'hki'; }), hkL = hasil.hkiLuaran || [], pb = lp.pb || [];
    var n = { art: art.length, bk: bk.length + bkL.length, kp: kp.length, mk: mk.length, pb: pb.length, hk: hkD.length + hkL.length };
    var t = S.pubTab && n.hasOwnProperty(S.pubTab) ? S.pubTab : 'art';
    var hkHtml = kartuHkiSaya(karya, hkL).replace(/^<div class="card"><h2 class="sec">HKI Saya \(\d+\)<\/h2>/, '').replace(/<\/div>$/, '');
    setMain('<div class="stack"><p class="muted" style="margin:0">Artikel ber-DOI yang nama Anda tercantum sebagai penulis <b>langsung tampil</b> di portal dan di Profil Dosen Peneliti Anda; buku ber-ISBN juga langsung tampil. Selain itu tampil setelah dicek Tim Puslitpen. Klik tahun untuk membuka daftarnya.</p>' +
      '<div class="pub-tab181" style="display:flex;gap:8px;flex-wrap:wrap">' + TAB181.map(function (x) {
        return '<button type="button" id="pt-' + x[0] + '" aria-pressed="false" onclick="pilihTabPub181(\'' + x[0] + '\')" style="border:1px solid ' + x[5] + ';color:' + x[6] + ';background:' + x[2] + ';border-radius:999px;padding:7px 14px;font-size:13.5px;font-weight:700;cursor:pointer">' + x[1] + ' (' + n[x[0]] + ')</button>';
      }).join('') + '</div>' +
      '<div class="card" id="pub-kartu" style="display:none"><span id="art-tambah" style="display:none"></span>' +
      '<div id="art-form" style="display:none"><h2 class="sec" style="margin:0 0 6px">+ Tambah artikel jurnal</h2><div class="muted" style="font-size:13px;margin-bottom:8px">Untuk artikel ber-DOI yang belum muncul otomatis dari OpenAlex/SINTA.</div><div class="form-grid" id="fart">' +
      '<label class="f">DOI' + wajib() + '<span class="doi-cari"><input class="i" data-k="DOI" id="art-doi" placeholder="10.xxxx/xxxxx" onkeydown="if(event.key===\'Enter\'){event.preventDefault();cariDoiUI()}"><button type="button" class="btn primer" id="doi-btn" onclick="cariDoiUI()">🔎 Cari</button></span></label><label class="f">Tahun terbit' + wajib() + '<input class="i" data-k="Tahun" inputmode="numeric" maxlength="4"></label>' +
      '<div id="doi-info" style="grid-column:1/-1;display:none"></div>' +
      '<label class="f" style="grid-column:1/-1">Judul artikel' + wajib() + '<textarea class="i" data-k="Judul"></textarea></label>' +
      '<label class="f" style="grid-column:1/-1">Semua nama penulis (pisahkan dengan titik koma)' + wajib() + '<input class="i" data-k="Penulis" placeholder="Penulis 1; Penulis 2; Penulis 3"></label>' +
      '<label class="f">Nama jurnal<input class="i" data-k="Jurnal"></label><label class="f">Link jurnal<input class="i" data-k="Link_Jurnal" placeholder="https://… (halaman jurnal)"></label>' +
      '<div class="f" style="grid-column:1/-1"><div>Status jurnal' + wajib() + ' <span class="muted" style="font-weight:400">· centang semua indeks jurnal ini (boleh lebih dari satu)</span></div>' + ix194Html('fa194', '') + '</div>' +   // v1.94
      (penPilih(pen).length ? '<label class="f" style="grid-column:1/-1">Luaran dari penelitian (bila artikel ini Outcome penelitian Anda)<select class="i" data-k="Penelitian_ID"><option value="">— bukan luaran Litapdimas —</option>' + opsiPenOutcome(pen, '') + '</select></label>' : '') + '</div>' +
      '<div id="art-err" class="note err" style="display:none;margin-top:12px"></div><div style="margin-top:14px"><button class="btn primer" id="art-btn" onclick="kirimArtikel()">Kirim untuk diverifikasi</button> <button class="btn" onclick="bukaFormArtikel(false)">Batal</button></div></div>' + kartuBukuSaya() + formKaryaSaya() + formHkiSaya() + '</div>' +
      panelPub181('art', n.art, '+ Tambah artikel jurnal', art.length ? saringArtikel(art) + grupTahun180(art.map(function (a) { return { t: a.Tahun, html: barisArtikel181(a, pen) }; }), 'artikel') : '', 'Belum ada artikel jurnal yang terhubung.') +
      panelPub181('bk', n.bk, '+ Tambah buku / bab buku', (bk.length || bkL.length) ? grupTahun180(bk.map(function (a) { return { t: a.Tahun, html: barisArtikel181(a, pen) }; }).concat(bkL.map(function (l) { return { t: l.Tahun, html: barisLuaran181(l, 'Buku') }; })), 'buku') : '', 'Belum ada buku.') +
      panelPub181('kp', n.kp, '+ Tambah artikel populer / opini', kp.length ? grupTahun180(kp.map(function (d) { return { t: d.Tahun || d.Tanggal, html: barisKarya181(d) }; }), 'tulisan') : '', 'Belum ada artikel populer atau opini.') +
      panelPub181('mk', n.mk, '+ Tambah makalah', mk.length ? grupTahun180(mk.map(function (d) { return { t: d.Tahun || d.Tanggal, html: barisKarya181(d) }; }), 'makalah') : '', 'Belum ada makalah konferensi/seminar.') +
      panelPub181('pb', n.pb, '', pb.length ? grupTahun180(pb.map(function (l) { return { t: l.Tahun, html: barisLuaran181(l, 'Policy Brief') }; }), 'item') : '', 'Belum ada Policy Brief. Policy Brief diserahkan lewat Serahkan Output.') +
      panelPub181('hk', n.hk, '+ Tambah HKI', hkHtml, 'Belum ada HKI.') + '</div>');
    pilihTabPub181(t);
  }).catch(gagal);
};
/* v1.44: Buku di Artikel/Publikasi Saya */
function kartuBukuSaya() {
  return '<div id="bk-form" style="display:none;margin-top:12px"><h2 class="sec" style="margin:0 0 6px">+ Tambah buku / bab buku</h2><div class="muted" style="font-size:13px;margin-bottom:8px">Buku ber-ISBN langsung tampil di Profil Dosen Peneliti Anda. Buku tanpa ISBN tampil setelah dicek Tim Puslitpen. Buku luaran penelitian diserahkan lewat Serahkan Outcome.</div><div class="form-grid" id="fbk">' +
    '<label class="f">Jenis' + wajib() + '<select class="i" data-k="Jenis_Buku" onchange="$(\'bk-induk\').style.display=this.value===\'Bab Buku\'?\'\':\'none\'"><option>Buku</option><option value="Bab Buku">Bab buku (book chapter)</option></select></label><span></span>' +
    '<label class="f" style="grid-column:1/-1">Judul buku / judul bab' + wajib() + '<input class="i" data-k="Judul"></label>' +
    '<label class="f" id="bk-induk" style="grid-column:1/-1;display:none">Judul buku tempat bab dimuat' + wajib() + '<input class="i" data-k="Buku_Induk" placeholder="mis. Emerging Perspectives and Trends in Innovative Technology..."></label>' +   // v1.81
    '<label class="f" style="grid-column:1/-1">Semua nama penulis (pisahkan dengan titik koma)' + wajib() + '<input class="i" data-k="Penulis" placeholder="Penulis 1; Penulis 2"></label>' +
    '<label class="f">Penerbit' + wajib() + '<input class="i" data-k="Penerbit" placeholder="mis. Ar-Raniry Press"></label><label class="f">Tahun terbit' + wajib() + '<input class="i" data-k="Tahun" inputmode="numeric" maxlength="4"></label>' +
    '<label class="f">ISBN<input class="i" data-k="ISBN" placeholder="978-623-xxx-xxx-x"></label><label class="f">Tautan buku (opsional)<input class="i" data-k="Link" placeholder="https://… (penerbit / Google Books)"></label></div>' +
    '<div id="bk-err" class="note err" style="display:none;margin-top:12px"></div><div style="margin-top:14px"><button class="btn primer" id="bk-btn" onclick="kirimBuku()">Simpan buku</button> <button class="btn" onclick="pilihTambahPub(\'\')">Batal</button></div></div>';
}
function kirimBuku() {
  var err = $('bk-err'); err.style.display = 'none';
  var o = collect($('fbk')), kurang = [];
  [['Judul', 'judul'], ['Penulis', 'nama penulis'], ['Penerbit', 'penerbit'], ['Tahun', 'tahun terbit']].forEach(function (k) { if (!String(o[k[0]] || '').trim()) kurang.push(k[1]); });
  if (o.Jenis_Buku === 'Bab Buku' && !String(o.Buku_Induk || '').trim()) kurang.push('judul buku tempat bab dimuat');   // v1.81
  if (kurang.length) { err.textContent = 'Lengkapi dulu: ' + kurang.join(', ') + '.'; err.style.display = 'block'; return; }
  $('bk-btn').disabled = true;
  run('kirimBukuSaya', o).then(function (r) { toast(r === 'tampil' ? 'Buku tersimpan dan langsung tampil di profil Anda.' : 'Buku tersimpan, menunggu pengecekan Tim Puslitpen.'); VIEWS.partikel(); })
    .catch(function (e) { $('bk-btn').disabled = false; err.textContent = (e && e.message) || String(e); err.style.display = 'block'; });
}
/* v1.44: Profil Publik di menu Profil Saya */
/* ===== v1.49: isian label (Interest). Tab / Enter / klik di luar / koma → satu label ===== */
var TAGS = {};
function tagHtml(id, arr, maks, ph) { TAGS[id] = { v: arr, maks: maks || 5, ph: ph || '' }; return '<div class="tag-in" id="' + id + '" onclick="tagFokus(\'' + id + '\')">' + tagIsi(id) + '</div>'; }
function tagIsi(id) {
  var t = TAGS[id];
  return t.v.map(function (x, i) { return '<span class="tag-chip">' + h(x) + '<button type="button" title="Hapus" onmousedown="event.preventDefault()" onclick="event.stopPropagation();TAGS[\'' + id + '\'].v.splice(' + i + ',1);tagGambar(\'' + id + '\',1)">×</button></span>'; }).join('') +
    '<input type="text" placeholder="' + h(t.v.length >= t.maks ? 'Maksimal ' + t.maks + ' Interest' : t.ph) + '" onkeydown="tagKey(event,\'' + id + '\')" oninput="if(/[,;|]/.test(this.value))tagTambah(\'' + id + '\')" onblur="if(this.value.trim())tagTambah(\'' + id + '\',1)">';
}
function tagGambar(id, fokus) { var el = ada(id); if (!el) return; el.innerHTML = tagIsi(id); if (fokus) tagFokus(id); }
function tagFokus(id) { var i = document.querySelector('#' + id + ' input'); if (i) i.focus(); }
function tagTambah(id, diam) {
  var t = TAGS[id], el = ada(id), inp = el && el.querySelector('input'); if (!t || !inp) return;
  var v = inp.value.split(/[,;|]/).map(function (x) { return x.replace(/\s+/g, ' ').trim().substring(0, 60); }).filter(String), penuh = false, ganda = false;
  inp.value = '';
  v.forEach(function (x) {
    if (t.v.some(function (y) { return y.toLowerCase() === x.toLowerCase(); })) { ganda = true; return; }
    if (t.v.length >= t.maks) { penuh = true; return; }
    t.v.push(x);
  });
  if (penuh) toast('Maksimal ' + t.maks + ' Interest.', true); else if (ganda) toast('Interest itu sudah ada.', true);
  tagGambar(id, !diam);
}
function tagKey(e, id) {
  var inp = e.target, t = TAGS[id];
  if ((e.key === 'Tab' || e.key === 'Enter') && inp.value.trim()) { e.preventDefault(); tagTambah(id); }
  else if (e.key === 'Enter') e.preventDefault();
  else if (e.key === 'Backspace' && !inp.value && t.v.length) { t.v.pop(); tagGambar(id, 1); }
}
function tagNilai(id) { var t = TAGS[id]; if (!t) return []; var el = ada(id), inp = el && el.querySelector('input'); if (inp && inp.value.trim()) tagTambah(id, 1); return t.v.slice(); }

/* ===== v1.49: Pengaturan → Rapikan Program Studi ===== */
/* ===== v1.50: Pengaturan → Fakultas & Program Studi ===== */
function tabRapikanProdi() {
  S.fpTab = S.fpTab || 'daftar';
  var sub = [['daftar', 'Daftar Program Studi & Bidang Ilmu'], ['rapikan', 'Rapikan nama di data'], ['akun', 'Akun bukan dosen UIN']];
  $('setv').innerHTML = '<div class="seg" style="margin-bottom:14px">' + sub.map(function (x) { return '<button class="btn kecil' + (S.fpTab === x[0] ? ' primer' : '') + '" onclick="S.fpTab=\'' + x[0] + '\';tabRapikanProdi()">' + x[1] + '</button>'; }).join(' ') + '</div><div id="fpv"><div class="loading">Memuat…</div></div>';
  if (S.fpTab === 'daftar') tabDaftarProdi(); else if (S.fpTab === 'rapikan') tabRapikanNama(); else tabAkunLuar();
}
function tabDaftarProdi() {
  run('daftarProdiAdmin').then(function (r) {
    S.dp = { rows: r.rows.map(function (x) { return { f: x.f, p: x.p, b: x.b, lama: x.p }; }), bidang: r.bidang, fak: r.fakultas, f: (S.dp && S.dp.f) || r.fakultas[0] };
    gambarDaftarProdi();
  }).catch(function (e) { $('fpv').innerHTML = '<div class="note err">' + h(e.message || e) + '</div>'; });
}
function gambarDaftarProdi() {
  var D = S.dp, L = D.rows.map(function (x, i) { return [x, i]; }).filter(function (x) { return x[0].f === D.f; });
  $('fpv').innerHTML = '<p class="muted" style="margin:0 0 10px;font-size:13px">Daftar resmi yang dipakai di Profil Saya, Data Peneliti, anggota tim, dan Form Konfirmasi Kelulusan (urutan sesuai daftar). Bidang Ilmu dipakai grafik "Penelitian berdasarkan Bidang Ilmu" di portal. Tulis nama lengkap dengan jenjang (S1/S2/S3), tanpa singkatan.</p>' +
    '<label class="f" style="max-width:360px">Fakultas<select class="i" onchange="S.dp.f=this.value;gambarDaftarProdi()">' + opsi(D.fak, D.f) + '</select></label>' +
    '<div class="tbl-wrap"><table class="t"><thead><tr><th style="width:44%">Program Studi</th><th>Bidang Ilmu</th><th style="width:150px"></th></tr></thead><tbody data-urut="dp">' +
    L.map(function (x, k) {
      var r = x[0], i = x[1];
      return '<tr data-u><td><div style="display:flex;gap:6px;align-items:center"><span class="nou1594">' + pg1594() + no1594(k + 1) + '</span><input class="i" value="' + h(r.p) + '" onchange="S.dp.rows[' + i + '].p=this.value.trim()"></div>' + (r.lama && r.lama !== r.p ? '<div class="muted" style="font-size:12px">sebelumnya: ' + h(r.lama) + '</div>' : '') + '</td>' +
        '<td><select class="i" onchange="S.dp.rows[' + i + '].b=this.value">' + opsi(D.bidang, r.b, 'Pilih bidang ilmu') + '</select></td>' +
        '<td style="white-space:nowrap">' + tbUrut1594('dp', k, L.length) + ' <button class="btn kecil" style="color:var(--err)" onclick="hapusDp(' + i + ')">Hapus</button></td></tr>';
    }).join('') + '</tbody></table></div>' +
    '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><select class="i" id="dp-j" style="width:110px"><option>S1</option><option>S2</option><option>S3</option><option value="">Profesi / lainnya</option></select><input class="i" id="dp-n" style="flex:1;min-width:220px" placeholder="Nama program studi lengkap (tanpa singkatan)"><button class="btn kecil" onclick="tambahDp()">+ Tambah</button></div>' +
    '<div style="margin-top:14px"><button class="btn primer" id="dp-btn" onclick="simpanDp()">Simpan Daftar</button> <span class="muted" style="font-size:12.5px">Mengganti nama prodi juga mengganti nama prodi dosen yang memakainya. Menghapus prodi dari daftar tidak mengubah data dosen.</span></div>';
}
function geserDp(i, d) { var R = S.dp.rows, j = i; do { j += d; } while (j >= 0 && j < R.length && R[j].f !== R[i].f); if (j < 0 || j >= R.length) return; var t = R[i]; R[i] = R[j]; R[j] = t; gambarDaftarProdi(); }
function hapusDp(i) { var r = S.dp.rows[i]; if (!confirm('Hapus "' + r.p + '" dari daftar?\n\nData dosen yang sudah memakainya tidak berubah.')) return; S.dp.rows.splice(i, 1); gambarDaftarProdi(); }
function tambahDp() {
  var n = $('dp-n').value.replace(/\s+/g, ' ').trim(), j = $('dp-j').value;
  if (!n) return;
  if (/^[A-Z.]{2,6}$/.test(n)) { toast('Tulis nama lengkap, bukan singkatan.', true); return; }
  var p = (j ? j + ' ' : '') + n.replace(/^S[123]\s+/i, ''), ada = S.dp.rows.some(function (r) { return r.f === S.dp.f && r.p.toLowerCase() === p.toLowerCase(); });
  if (ada) { toast('Program studi itu sudah ada.', true); return; }
  var last = -1; S.dp.rows.forEach(function (r, i) { if (r.f === S.dp.f) last = i; });
  S.dp.rows.splice(last + 1, 0, { f: S.dp.f, p: p, b: '', lama: '' }); gambarDaftarProdi();
}
function simpanDp() {
  var b = $('dp-btn'); b.disabled = true;
  run('simpanDaftarProdi', S.dp.rows, true).then(function (c) {
    if (c.ganti && !confirm(c.ganti + ' data dosen memakai nama prodi yang diganti dan akan ikut diganti. Lanjutkan?')) { b.disabled = false; return null; }
    return run('simpanDaftarProdi', S.dp.rows, false);
  }).then(function (r) {
    if (!r) return;
    toast('Daftar disimpan: ' + r.jumlah + ' program studi' + (r.ganti ? ', ' + r.ganti + ' data dosen diganti' : '') + '.');
    if (r.form && r.form !== 'diperbarui') alert(r.form);
    run('initApp').then(function (x) { S.init.prodiFak = x.prodiFak; }).catch(function () { });
    tabDaftarProdi();
  }).catch(function (e) { b.disabled = false; gagal(e); });
}
function tabRapikanNama() {
  run('pratinjauRapikanNama').then(function (r) {
    S.rn = r;
    var lbl = { MASTER_PENELITI: 'Data Peneliti', PENELITIAN: 'Data Penelitian (ketua)', ANGGOTA_TIM: 'Anggota tim' };
    $('fpv').innerHTML = '<p class="muted" style="margin:0 0 12px;font-size:13px">Hanya <b>penulisan nama</b> fakultas & program studi yang dibenarkan sesuai daftar resmi. Prodi & fakultas yang tercatat pada tahun itu <b>tidak diganti</b> dengan prodi dosen sekarang. Dosen perguruan tinggi lain tidak disentuh. Sebelum menulis, sistem membuat salinan cadangan sheet.</p>' +
      (r.total || r.manual.length ? '' : '<div class="note ok">Semua nama fakultas & program studi sudah sesuai daftar resmi.</div>') +
      (r.otomatis.length ? '<p><b>A. Otomatis</b></p><div class="tbl-wrap" style="max-height:360px;overflow:auto"><table class="t"><thead><tr><th>Data</th><th>Tercatat</th><th>Dibenarkan menjadi</th><th style="text-align:right">Baris</th></tr></thead><tbody>' +
        r.otomatis.map(function (o) { return '<tr><td>' + h(lbl[o.tabel]) + '</td><td>' + h(o.dari) + '</td><td><b>' + h(o.ke) + '</b></td><td style="text-align:right">' + o.n + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
      (r.manual.length ? '<p style="margin-top:16px"><b>B. Perlu dipilih (' + r.manual.length + ')</b> <span class="muted" style="font-size:12.5px">— nama tidak ada di daftar resmi. Pilih prodi yang benar, atau biarkan.</span></p><div class="tbl-wrap" style="max-height:420px;overflow:auto"><table class="t"><thead><tr><th>Data</th><th>Tahun · Nama</th><th>Tercatat</th><th>Pilih</th></tr></thead><tbody>' +
        r.manual.map(function (m, i) { return '<tr><td>' + h(lbl[m.tabel]) + '</td><td>' + h(m.tahun) + ' · <b>' + h(m.nama) + '</b>' + (m.judul ? '<div class="muted" style="font-size:12px">' + h(m.judul) + '</div>' : '') + '</td><td>' + h(m.f) + ' · ' + h(m.p) + '</td>' +
          '<td><select class="i" data-rn="' + h(m.tabel + '|' + m.kunci) + '">' + opsi(m.opsi, m.opsi.indexOf(m.saran) >= 0 ? m.saran : '', '— biarkan —') + '</select></td></tr>'; }).join('') + '</tbody></table></div>' : '') +
      (r.total || r.manual.length ? '<button class="btn primer" id="rn-btn" style="margin-top:14px" onclick="terapkanNama()">Terapkan</button>' : '') + '<div id="rn-hasil" style="margin-top:12px"></div>';
  }).catch(function (e) { $('fpv').innerHTML = '<div class="note err">' + h(e.message || e) + '</div>'; });
}
function terapkanNama() {
  var pil = {}, n = 0; document.querySelectorAll('[data-rn]').forEach(function (el) { if (el.value) { pil[el.getAttribute('data-rn')] = el.value; n++; } });
  if (!confirm('Terapkan: ' + S.rn.total + ' baris otomatis' + (n ? ' + ' + n + ' baris pilihan' : '') + '?\n\nSalinan cadangan sheet dibuat otomatis sebelum data diubah.')) return;
  var b = $('rn-btn'); b.disabled = true; b.textContent = 'Menerapkan…';
  run('terapkanRapikanNama', pil).then(function (r) {
    var h0 = r.hasil || {};
    tabRapikanNama();
    setTimeout(function () { var x = ada('rn-hasil'); if (x) x.innerHTML = '<div class="note ok">✔ Dirapikan: Data Peneliti ' + (h0.MASTER_PENELITI || 0) + ', Data Penelitian ' + (h0.PENELITIAN || 0) + ', anggota tim ' + (h0.ANGGOTA_TIM || 0) + '. Cadangan: <b>' + h((r.cadangan || []).join(', ') || '-') + '</b>. Tercatat di Log.</div>'; }, 1500);
  }).catch(function (e) { b.disabled = false; b.textContent = 'Terapkan'; gagal(e); });
}
function tabAkunLuar() {
  run('daftarAkunLuar').then(function (L) {
    $('fpv').innerHTML = '<p class="muted" style="margin:0 0 12px;font-size:13px">SIPENA dan Profil Dosen hanya untuk dosen UIN Ar-Raniry. Akun milik mahasiswa dan dosen perguruan tinggi lain dihapus; <b>nama, penelitian, luaran, dan riwayatnya tetap utuh</b> dan tetap dihitung sebagai peneliti. Ke depan mereka tidak bisa masuk SIPENA.</p>' +
      (L.length ? '<div class="tbl-wrap"><table class="t"><thead><tr><th>Email</th><th>Nama</th><th>Status</th><th>Login terakhir</th></tr></thead><tbody>' + L.map(function (x) { return '<tr><td>' + h(x.email) + '</td><td>' + h(x.nama) + '</td><td>' + h(x.status) + (x.pt ? ' · ' + h(x.pt) : '') + '</td><td>' + h(String(x.login || '-').substring(0, 10)) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<button class="btn" style="margin-top:12px;color:var(--err)" id="al-btn" onclick="hapusAkunLuarUI(' + L.length + ')">🗑 Hapus ' + L.length + ' akun (data tetap ada)</button>' : '<div class="note ok">Tidak ada akun milik mahasiswa atau dosen perguruan tinggi lain.</div>');
  }).catch(function (e) { $('fpv').innerHTML = '<div class="note err">' + h(e.message || e) + '</div>'; });
}
function hapusAkunLuarUI(n) {
  if (!confirm('Hapus ' + n + ' akun ini?\n\nHanya akunnya yang dihapus; data peneliti dan penelitiannya tetap ada.')) return;
  $('al-btn').disabled = true;
  run('hapusAkunLuar').then(function (r) { toast(r.dihapus + ' akun dihapus. Data tetap ada.'); tabAkunLuar(); }).catch(gagal);
}

function kartuProfilPublik() {
  return '<div class="card" style="max-width:900px;display:block" id="pp-kartu"><div class="loading">Memuat profil publik…</div></div>';
}
function muatProfilPublik() {
  run('profilPublikSaya').then(function (p) { S.pp = p; S.ppExp = (p.exp || []).slice(); S.ppSegar = true; gambarProfilPublik(); }).catch(function (e) { var k = $('pp-kartu'); if (k) k.innerHTML = '<div class="note err">' + h(e.message || e) + '</div>'; });
}
function gambarProfilPublik() {
  var p = S.pp, k = $('pp-kartu'); if (!k) return;
  var w0 = ada('pp-web'), b0 = ada('pp-brief');   // ketikan yang belum disimpan tetap ada saat baris Experience ditambah/dihapus
  if (w0 && b0 && !S.ppSegar) { p.web = w0.value; p.brief = b0.value; }
  if (S.ppSegar || !S.ppIt) S.ppIt = (p.it || []).slice();   // v1.49
  if (S.ppSegar || !S.ppPd) S.ppPd = pdAwal170(p.pd);   // v1.70
  S.ppSegar = false;
  var url = 'https://sipena.ar-raniry.ac.id/dosen/' + (p.slug || '');   // v1.61: alamat profil /dosen/nama-dosen
  var kat = p.kategori || [];
  k.innerHTML = '<h2 class="sec" style="margin:0">Profil Publik</h2><p class="muted" style="margin:4px 0 12px">Tampil di <b>Profil Dosen Peneliti</b> portal publik dan langsung berlaku setelah disimpan. Isian yang kosong tidak ditampilkan. Publikasi dan HKI dikelola di menu <a href="#" onclick="buka(\'partikel\');return false">Publikasi &amp; HKI Saya</a>.</p>' +
    (p.slug ? '<div class="note" style="margin-bottom:12px">Alamat profil Anda: <a href="' + h(url) + '" target="_blank" rel="noopener"><b>' + h(url) + '</b></a> <button class="btn" style="margin-left:6px" onclick="salinTeks(\'' + h(url) + '\')">Salin</button> <button class="btn" onclick="unduhProfilPdfSaya(this)">⬇ Unduh PDF profil</button></div>' : '') +   // v1.54
    '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div class="pp-foto">' + (p.foto ? '<img src="' + h(p.foto) + '" alt="">' : '<span>Belum ada foto</span>') + '</div>' +
    '<div><label class="btn primer" style="cursor:pointer">Unggah foto<input type="file" accept="image/jpeg,image/png" style="display:none" onchange="unggahFotoPP(this)"></label> ' + (p.foto && !pwWajib().length ? '<button class="btn" onclick="hapusFotoPP()">Hapus foto</button>' : '') +
    '<div class="muted" style="font-size:12.5px;margin-top:6px">JPG/PNG, wajah terlihat jelas. Foto otomatis dikecilkan sebelum diunggah.</div></div></div>' +
    '<div class="f" style="margin-top:14px"><b>Interest</b> <span class="muted">(bidang keilmuan atau minat penelitian, maksimal ' + (p.maksIt || 5) + ')</span>' + tagHtml('pp-it', S.ppIt, p.maksIt || 5, 'Ketik satu bidang, lalu tekan Tab atau Enter') +
    '<div class="muted" style="font-size:12.5px;margin-top:4px">Contoh: ketik <i>Pendidikan Islam</i> → Tab → <i>Metodologi Penelitian</i> → Tab. Tidak perlu koma. Hapus dengan ×. Tampil di Profil Dosen portal publik; bila kosong tampil "-".</div>' +
      (/^SINTA/.test(p.itSumber || '') ? '<div class="muted" style="font-size:12.5px;margin-top:4px">↻ Diambil otomatis dari profil SINTA Anda (' + h(String(p.itSumber).replace(/^SINTA\s*/, '')) + '). Bila Anda mengubahnya di sini, Interest Anda tidak ditimpa lagi oleh tarikan SINTA.</div>' : '') + '</div>' +   // v1.86
    '<label class="f" style="margin-top:10px">Personal Website <span class="muted">(opsional)</span><input class="i" id="pp-web" value="' + h(p.web) + '" placeholder="https://…"></label>' +
    '<label class="f" style="margin-top:10px">Brief Profile <span class="muted">(riwayat singkat, maksimal ' + p.maksKata + ' kata)</span><textarea class="i" id="pp-brief" rows="8" oninput="hitungBrief()">' + h(p.brief) + '</textarea></label><div class="pp-hit" id="pp-hit"></div>' +
    pdBlok170('ppPd', 'gambarProfilPublik') +   // v1.70: Riwayat Pendidikan sesudah Brief Profile
    '<div style="font-weight:700;margin:16px 0 6px;padding-top:12px;border-top:1px solid var(--garis)">Experience</div><div class="muted" style="font-size:13px;margin-bottom:8px">Pilih kategori, tahun mulai, tahun selesai (kosongkan bila masih berjalan → "sekarang"), dan keterangan. Di portal dikelompokkan per kategori, yang terbaru di atas.</div>' +
    '<div id="pp-exp">' + S.ppExp.map(function (e, i) {
      return '<div class="pp-ex"><select class="i" onchange="S.ppExp[' + i + '].k=this.value">' + kat.map(function (x) { return '<option' + (x === e.k ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>' +
        '<input class="i" placeholder="Mulai" maxlength="4" inputmode="numeric" value="' + h(e.m) + '" oninput="S.ppExp[' + i + '].m=this.value"><input class="i" placeholder="Selesai" maxlength="4" inputmode="numeric" value="' + h(e.s) + '" oninput="S.ppExp[' + i + '].s=this.value">' +
        '<input class="i" placeholder="Keterangan, mis. Section Editor, Jurnal Ilmiah Peuradeun" value="' + h(e.ket) + '" oninput="S.ppExp[' + i + '].ket=this.value"><button class="btn" title="Hapus" onclick="S.ppExp.splice(' + i + ',1);gambarProfilPublik()">✕</button></div>';
    }).join('') + '</div><button class="btn" onclick="S.ppExp.push({k:\'Pengalaman Kerja\',m:\'\',s:\'\',ket:\'\'});gambarProfilPublik()">+ Tambah pengalaman</button>' +
    '<div id="pp-err" class="note err" style="display:none;margin-top:12px"></div><div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" id="pp-btn" onclick="simpanPP()">Simpan Profil Publik</button>' +
    (p.slug ? '<a class="btn" href="' + h(url) + '" target="_blank" rel="noopener">Lihat profil publik saya ↗</a>' : '') + '</div>';
  hitungBrief();
}
function hitungBrief() {
  var t = $('pp-brief'), e = $('pp-hit'); if (!t || !e) return;
  var n = (t.value.trim().match(/\S+/g) || []).length, mx = (S.pp || {}).maksKata || 500;
  e.textContent = n + ' / ' + mx + ' kata'; e.className = 'pp-hit' + (n > mx ? ' lebih' : '');
}
function simpanPP() {
  var err = $('pp-err'); err.style.display = 'none';
  var o = { web: $('pp-web').value, brief: $('pp-brief').value, exp: S.ppExp, it: tagNilai('pp-it') };   // v1.49: Interest
  var n = (o.brief.trim().match(/\S+/g) || []).length;
  if (pwWajib().length && !o.it.length) { err.textContent = 'Interest wajib diisi (minimal 1).'; err.style.display = 'block'; return; }   // v1.65
  if (n > S.pp.maksKata) { err.textContent = 'Brief Profile maksimal ' + S.pp.maksKata + ' kata (sekarang ' + n + ').'; err.style.display = 'block'; return; }
  var kp = pdKurang170(S.ppPd); if (kp.length) { err.innerHTML = 'Lengkapi <b>' + h(kp.join(' dan ')) + '</b>: program studi, perguruan tinggi, dan tahun lulus (4 angka).'; err.style.display = 'block'; pdTandai170('ppPd'); return; }   // v1.70
  o.pd = S.ppPd;
  $('pp-btn').disabled = true;
  run('simpanProfilPublikSaya', o).then(function (p) { S.pp = p; S.ppExp = (p.exp || []).slice(); S.ppSegar = true; gambarProfilPublik(); toast('Profil publik tersimpan.'); })
    .catch(function (e) { $('pp-btn').disabled = false; err.textContent = (e && e.message) || String(e); err.style.display = 'block'; });
}
/* ---------- v1.70: Riwayat Pendidikan (wajib S1 & S2) ---------- */
var JENJANG170 = ['S1', 'S2', 'S3', 'Profesi', 'Spesialis', 'Post-doc'];
function pdAwal170(pd) {
  var a = (pd || []).map(function (x) { return { j: x.j, p: x.p || '', u: x.u || '', t: x.t || '' }; });
  ['S2', 'S1'].forEach(function (jj) { if (!a.some(function (x) { return x.j === jj; })) a.unshift({ j: jj, p: '', u: '', t: '' }); });
  var ur = { S1: 0, S2: 1, S3: 2, Profesi: 3, Spesialis: 4, 'Post-doc': 5 };
  return a.sort(function (x, y) { return ur[x.j] - ur[y.j]; });
}
function pdWajib170(a, i) { var x = a[i]; return (x.j === 'S1' || x.j === 'S2') && a.map(function (y) { return y.j; }).indexOf(x.j) === i; }
function pdBlok170(kunci, ulang) { return '<div id="pdw-' + kunci + '">' + pdIsi170(kunci, ulang) + '</div>'; }
function pdIsi170(kunci, ulang) {
  var a = S[kunci] || [];
  return '<div style="font-weight:700;margin:16px 0 4px;padding-top:12px;border-top:1px solid var(--garis)">Riwayat Pendidikan <span style="color:var(--err)">*</span></div>' +
    '<div class="muted" style="font-size:12.5px;margin-bottom:8px">Wajib diisi minimal <b>S1 dan S2</b>. S3 dan pendidikan lain (Profesi, Spesialis, Post-doc) diisi bila ada. Tampil di Profil Dosen portal publik, urut dari jenjang tertinggi.</div>' +
    '<div id="pd-' + kunci + '">' + a.map(function (x, i) {
      var w = pdWajib170(a, i), on = function (f) { return ' oninput="S.' + kunci + '[' + i + '].' + f + '=this.value;this.style.borderColor=\'\';this.style.background=\'\'"'; };
      return '<div class="pd170" data-i="' + i + '"><select class="i"' + (w ? ' disabled' : ' onchange="S.' + kunci + '[' + i + '].j=this.value"') + '>' + JENJANG170.map(function (j) { return '<option' + (j === x.j ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select>' +
        '<input class="i" data-f="p" placeholder="Program studi / bidang, mis. Pendidikan Agama Islam" value="' + h(x.p) + '"' + on('p') + '>' +
        '<input class="i" data-f="u" placeholder="Perguruan tinggi, mis. UIN Ar-Raniry" value="' + h(x.u) + '"' + on('u') + '>' +
        '<input class="i" data-f="t" placeholder="Tahun lulus" maxlength="4" inputmode="numeric" value="' + h(x.t) + '"' + on('t') + '>' +
        (w ? '<span class="pd170-w" title="Wajib">*</span>' : '<button class="btn" title="Hapus" onclick="S.' + kunci + '.splice(' + i + ',1);' + ulang + '()">✕</button>') + '</div>';
    }).join('') + '</div><button class="btn" onclick="S.' + kunci + '.push({j:\'S3\',p:\'\',u:\'\',t:\'\'});' + ulang + '()">+ Tambah pendidikan</button>';
}
function gambarPdLk170() { var e = document.getElementById('pdw-lkPd'); if (e) e.innerHTML = pdIsi170('lkPd', 'gambarPdLk170'); }
function pdKurang170(a) {
  a = a || [];
  return ['S1', 'S2'].filter(function (jj) { return !a.some(function (x) { return x.j === jj && String(x.p).trim() && String(x.u).trim() && /^\d{4}$/.test(String(x.t).trim()); }); }).map(function (jj) { return 'Riwayat Pendidikan ' + jj; });
}
function pdTandai170(kunci) {
  document.querySelectorAll('#pd-' + kunci + ' .pd170').forEach(function (r) {
    var x = (S[kunci] || [])[Number(r.getAttribute('data-i'))] || {}, wj = x.j === 'S1' || x.j === 'S2', isiAda = x.p || x.u || x.t;
    if (!wj && !isiAda) return;
    r.querySelectorAll('input').forEach(function (el) { var f = el.getAttribute('data-f'), v = String(x[f] || '').trim(); if (!v || (f === 't' && !/^\d{4}$/.test(v))) { el.style.borderColor = 'var(--err)'; el.style.background = '#FEF2F2'; } });
  });
}
(function () { try { var st = document.createElement('style'); st.textContent = '.pd170{display:grid;grid-template-columns:110px 1.3fr 1.3fr 96px 38px;gap:8px;margin-bottom:8px;align-items:center}.pd170-w{color:var(--err);font-weight:800;text-align:center}@media(max-width:700px){.pd170{grid-template-columns:1fr 1fr}}'; document.head.appendChild(st); } catch (e) { } })();
function kecilkanFoto(file) {
  return new Promise(function (ok, gagalF) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var mx = 600, w = img.width, hh = img.height, r = Math.min(1, mx / Math.max(w, hh));
        var c = document.createElement('canvas'); c.width = Math.round(w * r); c.height = Math.round(hh * r);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', 0.85).split(',')[1]);
      };
      img.onerror = function () { gagalF(new Error('File bukan gambar yang bisa dibaca.')); };
      img.src = fr.result;
    };
    fr.onerror = function () { gagalF(new Error('Gagal membaca file.')); };
    fr.readAsDataURL(file);
  });
}
function unggahFotoPP(inp) {   // v1.59.2: pratinjau → Unggah/Batal
  konfirmUnggah1592(inp, {
    foto: true, ganti: !!(S.pp && S.pp.foto), label: 'Foto profil',
    cek: function (f) { if (!/^image\/(jpeg|png)$/.test(f.type)) return 'Foto harus JPG atau PNG.'; },
    lanjut: function (f) { return kecilkanFoto(f).then(function (b64) { return run('unggahFotoProfil', { b64: b64, nama: f.name }); }).then(function (url) { S.pp.foto = url; gambarProfilPublik(); toast('Foto tersimpan.'); }); }
  });
}
function hapusFotoPP() {
  if (!confirm('Hapus foto profil? Foto dihapus permanen.')) return;
  run('hapusFotoProfil').then(function () { S.pp.foto = ''; gambarProfilPublik(); toast('Foto dihapus.'); }).catch(gagal);
}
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
  if (!buka) { pilihTambahPub(''); return; }   // v1.55
  $('art-form').style.display = buka ? 'block' : 'none';
  $('art-tambah').style.display = buka ? 'none' : '';
  if (buka) { var i = document.querySelector('#fart [data-k="DOI"]'); if (i) i.focus(); }
}
function kirimArtikel() {
  var err = $('art-err'); err.style.display = 'none';
  var o = collect($('fart')), kurang = [];
  o.Status_Jurnal = ix194Baca('fa194'); if (ix194Kurang('fa194')) kurang.push(ix194Kurang('fa194'));   // v1.94
  [['DOI', 'DOI'], ['Tahun', 'tahun terbit'], ['Judul', 'judul'], ['Penulis', 'nama penulis'], ['Status_Jurnal', 'status jurnal']].forEach(function (k) { if (!String(o[k[0]] || '').trim()) kurang.push(k[1]); });
  if (kurang.length) { err.textContent = 'Lengkapi dulu: ' + kurang.join(', ') + '.'; err.style.display = 'block'; return; }
  $('art-btn').disabled = true;
  run('kirimArtikelSaya', o).then(function (r) { toast(r === 'tampil' ? 'Artikel langsung tampil di portal: nama Anda cocok dengan penulis di DOI.' : 'Artikel terkirim, menunggu pengecekan Tim Puslitpen.'); VIEWS.partikel(); })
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
  setMain('<div class="stack"><div class="card"><div class="grpk-dua"><div class="grpk"><h4>Ambil data artikel</h4><div class="grp-btn" style="justify-content:flex-start">' +
    '<button class="btn primer" id="ar-oa" onclick="ambilArtikel(\'ambilOpenAlex\', this)">Ambil dari OpenAlex</button>' +
    '<button class="btn primer" id="ar-sinta" onclick="ambilArtikel(\'ambilSinta\', this)">Ambil dari SINTA</button>' +
    '<button class="btn" onclick="cekSinta()">Cek koneksi SINTA</button><button class="btn" onclick="bookmarkSinta()">Tombol bookmark SINTA</button><button class="btn" onclick="bookmarkInterestSinta()">Tombol bookmark Interest SINTA</button>' +
    '<button class="btn" onclick="unggahArtikel()">Unggah file (Scopus / PoP / Garuda)</button></div></div>' +
    '<div class="grpk"><h4>Periksa & lengkapi</h4><div class="grp-btn" style="justify-content:flex-start">' +
    '<button class="btn primer" id="ar-info-btn" onclick="lengkapiInfoArtikel(this, false)">Lengkapi link artikel & status jurnal</button>' +
    '<button class="btn" onclick="lengkapiInfoArtikel(this, true)">Periksa ulang semua artikel</button>' +
    '<button class="btn" onclick="ambilSjr(this)">Ambil daftar SJR (Scopus)</button><button class="btn" onclick="imporSjrFile()">Impor file SJR</button>' +
    '<button class="btn" onclick="cocokUlang(this)" title="Mengisi kolom Penulis cocok yang masih kosong. Status artikel tidak diubah.">Cocokkan ulang penulis</button></div></div></div>' +   // v1.36.1 · v1.45: dua kelompok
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
      '<select class="i" id="arc" onchange="cariArtikel()">' + opsi(['YA', 'TIDAK', 'ID SINTA'], f.cocok, 'Cocok dosen: semua') + '</select>' +
      (f.jenis === 'buku' ? '' : '<select class="i" id="arsj" onchange="cariArtikel()"><option value="">Scopus: semua</option>' + [['Scopus Q1', 'Scopus Q1'], ['Scopus Q2', 'Scopus Q2'], ['Scopus Q3', 'Scopus Q3'], ['Scopus Q4', 'Scopus Q4'], ['Scopus Non Q', 'Scopus Non-Q'], ['Belum', 'Belum terindeks / lainnya']].map(function (x) { return '<option value="' + h(x[0]) + '"' + (f.sj === x[0] ? ' selected' : '') + '>' + h(x[1]) + '</option>'; }).join('') + '</select>' +
        '<select class="i" id="arwf" onchange="cariArtikel()"><option value="">WoS: semua</option>' + [['Semua', 'Terindeks WoS'], ['SCIE', 'WoS SCIE'], ['SSCI', 'WoS SSCI'], ['AHCI', 'WoS AHCI'], ['ESCI', 'WoS ESCI']].map(function (x) { return '<option value="' + x[0] + '"' + (f.wos === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
        '<select class="i" id="arsi" onchange="cariArtikel()"><option value="">Sinta: semua</option>' + ['Sinta 1', 'Sinta 2', 'Sinta 3', 'Sinta 4', 'Sinta 5', 'Sinta 6', 'Non Sinta'].map(function (x) { return '<option' + (f.si === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>') +   // v1.94
      '<button class="btn" onclick="cariArtikel()">Cari</button><button class="btn xls" onclick="unduhRekap193()">⬇ Unduh Rekap (Excel)</button></div>' +
      (f.status === 'Antre' && c.antreCocok ? '<div class="note ok" style="margin-bottom:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><span>' + c.antreCocok + ' artikel menunggu dengan penulis cocok Data Peneliti / dosen SINTA.</span>' +
        '<button class="btn primer kecil" onclick="setujuiCocok()">Setujui semua yang cocok' + (f.tahun ? ' (tahun ' + h(f.tahun) + ')' : '') + '</button></div>' : '') +
      (f.status === 'Antre' && c.antrePasti ? '<div class="note ok" style="margin-bottom:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><span><b>' + c.antrePasti + ' artikel</b> pemiliknya pasti: ditarik dari halaman SINTA dosen dan ID SINTA-nya cocok dengan Data Peneliti.</span>' +
        '<button class="btn primer kecil" onclick="setujuiCocok(1)">Setujui yang pasti (ID SINTA)' + (f.tahun ? ' (tahun ' + h(f.tahun) + ')' : '') + '</button></div>' : '') +
      '<p class="muted" style="margin:0 0 8px">' + d.total + (f.jenis === 'buku' ? ' buku' : ' artikel') + ' · halaman ' + (d.hal + 1) + ' dari ' + Math.max(1, Math.ceil(d.total / d.per)) + '</p>' +
      (d.rows.length ? d.rows.map(function (a) {
        return '<div class="card" style="margin-bottom:10px"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px"><span class="st abu">' + h(a.Tahun) + '</span><span class="st info">' + h(a.Sumber) + '</span>' + (a.Cocok_Via === 'ID SINTA' ? '<span class="st ok">✓ Pemilik pasti (ID SINTA)</span>' : '') +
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
function cariArtikel() { Object.assign(S.f.ar, { q: $('arq').value, tahun: $('art').value, sumber: $('ars').value, cocok: $('arc').value, sj: ada('arsj') ? $('arsj').value : '', wos: ada('arwf') ? $('arwf').value : '', si: ada('arsi') ? $('arsi').value : '', hal: 0 }); muatArtikel(); }
function putuskanArt(id, status) { (status === 'Tampil' ? simpanInfoArtikel(id, true) : Promise.resolve()).then(function () { return run('setArtikel', [id], status, ''); }).then(function () { toast(status === 'Tampil' ? 'Disetujui, tampil di Portal Publik.' : 'Ditolak.'); muatArtikel(); }).catch(gagal); }
function setujuiCocok(pasti) { run('setujuiArtikelCocok', S.f.ar.tahun || '', pasti ? 1 : 0).then(function (n) { toast(n + ' artikel disetujui.'); muatArtikel(); }).catch(gagal); }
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
/* v1.86: tombol bookmark Interest SINTA — membaca bidang minat di profil SINTA dosen dari browser admin */
function bookmarkInterestSinta() {
  run('infoBookmarkSinta', false).then(function (b) {
    var api = (window.SIPENA_CFG && window.SIPENA_CFG.API_URL) || b.apiUrl;
    var kode = kodeBookmarkInterest186(api, b.kunci);
    bukaModal('Tombol bookmark Interest SINTA', '<p style="margin:0;line-height:1.6">Menarik bidang minat (Interest) dosen dari profil SINTA ke SIPENA. Yang ditarik: dosen yang punya ID SINTA dan Interest-nya masih kosong atau sebelumnya juga dari SINTA. <b>Interest yang diisi sendiri oleh dosen tidak diubah.</b></p><ol style="margin:0;padding-left:20px;line-height:1.8">' +
      '<li>Tampilkan bilah bookmark (Ctrl + Shift + B).</li><li><b>Seret</b> tombol hijau di bawah ke bilah bookmark.</li><li>Buka <b>sinta.kemdiktisaintek.go.id</b>, lalu klik bookmark <b>Interest SINTA → SIPENA</b>. Biarkan tab terbuka sampai selesai.</li></ol>' +
      '<p><a class="btn primer" href="' + h(kode) + '" onclick="event.preventDefault();toast(\'Seret tombol ini ke bilah bookmark, jangan diklik.\')">Interest SINTA → SIPENA</a></p>' +
      '<p class="muted" style="font-size:13px">Memakai kunci yang sama dengan tombol bookmark SINTA (artikel); jangan dibagikan. Ulangi kira-kira sebulan sekali agar dosen yang baru mengisi ID SINTA ikut tertarik.</p>');
  }).catch(gagal);
}
function kodeBookmarkInterest186(api, kunci) {
  var f = function (API, K) {
    if (!/sinta\.kemdiktisaintek\.go\.id$/.test(location.hostname)) { alert('Buka situs sinta.kemdiktisaintek.go.id dulu, lalu klik bookmark ini lagi.'); return; }
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;z-index:99999;right:16px;bottom:16px;max-width:360px;background:#14532D;color:#fff;padding:14px 16px;border-radius:12px;font:14px/1.5 sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3)';
    document.body.appendChild(box);
    var tulis = function (t) { box.innerHTML = '<b>SIPENA · Interest SINTA</b><br>' + t; };
    var kirim = function (fn, args) { return fetch(API, { method: 'POST', body: JSON.stringify({ fn: fn, args: args }) }).then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.error); return j.data; }); };
    var dom = function (u) { return fetch(u, { credentials: 'include' }).then(function (r) { return r.text(); }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); }); };
    (async function () {
      try {
        tulis('Mengambil daftar dosen dari SIPENA…');
        var ids = await kirim('_interestSintaDaftar', [K]);
        var start = Number(localStorage.getItem('sipena_interest_idx') || 0); if (start >= ids.length) start = 0;
        var antre = [], diisi = 0, lewat = 0, kosong = 0;
        var flush = async function () { if (!antre.length) return; var r = await kirim('_kirimInterestSinta', [K, antre.splice(0)]); diisi += r.diisi; lewat += r.dilewati; };
        for (var i = start; i < ids.length; i++) {
          var d = await dom('/authors/profile/' + ids[i]), it = [];
          d.querySelectorAll('ul.subject-list li').forEach(function (li) { var t = li.textContent.replace(/\s+/g, ' ').trim(); if (t && it.indexOf(t) < 0) it.push(t); });
          if (it.length) antre.push({ s: ids[i], it: it.slice(0, 5) }); else kosong++;
          localStorage.setItem('sipena_interest_idx', String(i + 1));
          if (antre.length >= 40) await flush();
          tulis('Dosen ' + (i + 1) + ' dari ' + ids.length + ' · diperbarui ' + diisi + ' · antre ' + antre.length);
        }
        await flush();
        localStorage.removeItem('sipena_interest_idx');
        tulis('Selesai ✓<br>' + diisi + ' dosen diperbarui Interest-nya.<br>' + kosong + ' profil SINTA belum punya bidang minat.' + (lewat ? '<br>' + lewat + ' dilewati (diisi sendiri oleh dosen).' : ''));
      } catch (e) { tulis('Terhenti: ' + (e.message || e) + '<br>Klik bookmark lagi untuk melanjutkan.'); }
    })();
  };
  return 'javascript:(' + f.toString().replace(/\n\s*/g, ' ') + ')(' + JSON.stringify(api) + ',' + JSON.stringify(kunci) + ');void 0';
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
        var tag = {}, ditandai = 0, statusDiisi = 0; var flush = async function () { if (!antre.length) return; var kirimIni = antre.splice(0); kirimIni.forEach(function (x) { if (!x.tag) known[x.doi] = 1; }); var r = await kirim('_kirimSinta', [K, kirimIni, []]); baru += r.baru; ganda += r.ganda - (r.tag || 0); ditandai += r.ditandai || 0; statusDiisi += r.statusDiisi || 0; };
        await kirim('_kirimSinta', [K, [], dosen]);
        for (var i = start; i < dosen.length; i++) {
          for (var v of ['garuda', 'scopus']) {
            var p = await dom('/authors/profile/' + dosen[i].SINTA_ID + '/?view=' + v);
            p.querySelectorAll('.ar-list-item').forEach(function (it) {
              var metas = it.querySelectorAll('.ar-meta'), m2 = metas[1], doi = '';
              var c = it.querySelector('.ar-cited'); var mm = c && c.textContent.match(/10\.\d{4,9}\/\S+/); if (mm) doi = mm[0].toLowerCase().replace(/[.,;)]+$/, '');
              if (!doi) return;
              var sid = String(dosen[i].SINTA_ID);
              var qa = it.querySelector('.ar-quartile'), mq = qa && qa.textContent.match(/Sinta\s*(\d)/i), sj = mq ? 'Sinta ' + mq[1] : '';
              if (known[doi]) { if (known[doi] === 1) { if (!tag[doi + '|' + sid]) { tag[doi + '|' + sid] = 1; antre.push({ doi: doi, sid: sid, tag: 1, statusJurnal: sj }); } } else { if (known[doi].sids.indexOf(sid) < 0) known[doi].sids.push(sid); if (sj && !known[doi].statusJurnal) known[doi].statusJurnal = sj; } return; }
              var links = m2 ? m2.querySelectorAll('a') : [];
              var item = { doi: doi, sids: [sid], statusJurnal: sj, judul: teks(it.querySelector('.ar-title a')), jurnal: teks(it.querySelector('.ar-pub')), tahun: teks(it.querySelector('.ar-year')).replace(/\D/g, '').slice(0, 4), penulis: links.length > 1 ? teks(links[1]).split(/\s*;\s*/) : [] };
              known[doi] = item;
              antre.push(item);
            });
          }
          localStorage.setItem('sipena_sinta_idx', String(i + 1));
          if (antre.length >= 100) await flush();
          tulis('Dosen ' + (i + 1) + ' dari ' + dosen.length + ' · baru ' + (baru + antre.filter(function (x) { return !x.tag; }).length) + ' artikel ber-DOI · ditandai ' + ditandai);
        }
        await flush();
        localStorage.removeItem('sipena_sinta_idx');
        tulis('Selesai ✓<br>' + baru + ' artikel ber-DOI baru masuk antrean SIPENA, ' + ganda + ' dilewati karena sudah ada.<br>' + ditandai + ' artikel di antrean ditandai pemiliknya lewat ID SINTA.<br>' + statusDiisi + ' artikel dilengkapi status jurnal SINTA.<br>Periksa di menu Artikel Jurnal.');
      } catch (e) { tulis('Terhenti: ' + (e.message || e) + '<br>Klik bookmark lagi untuk melanjutkan.'); }
    })();
  };
  return 'javascript:(' + f.toString().replace(/\n\s*/g, ' ') + ')(' + JSON.stringify(api) + ',' + JSON.stringify(kunci) + ',' + JSON.stringify(afil) + ');void 0';
}

/* =================== v1.9: STATUS OUTPUT/OUTCOME, INFO JURNAL =================== */
var L_OUT = ['Laporan Lengkap', 'Draf Artikel', 'Bukti Submit ke Jurnal', 'Executive Summary', 'Dokumen Kemanfaatan', 'Laporan Keuangan', 'Artikel Populer/Policy Brief'], L_OUT_OPSI = ['URL Video', 'Bukti Submit Akreditasi'];
var L_OC = ['HKI', 'Artikel Jurnal'], L_OC_OPSI = ['Buku', 'Laporan Progress Jurnal'];
var STATUS_JURNAL = ['Scopus Q1', 'Scopus Q2', 'Scopus Q3', 'Scopus Q4', 'Scopus Non Q', 'WoS', 'Sinta 1', 'Sinta 2', 'Sinta 3', 'Sinta 4', 'Sinta 5', 'Sinta 6', 'Non Sinta'];   // v1.70: + Scopus (Q belum diketahui), Non Sinta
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
function sjPecah(v) {   // v1.54: "Scopus Q1; WoS" → {utama:'Scopus Q1', wos:true}
  var b = String(v || '').split(/\s*;\s*/).filter(String), wos = b.some(function (x) { return /\bwos\b|web of science/i.test(x); });
  var u = b.filter(function (x) { return !/\bwos\b|web of science/i.test(x); })[0] || (wos ? 'WoS' : '');
  return { utama: u, wos: wos && u !== 'WoS' };
}
function sjGabung(utama, wos) { utama = String(utama || '').trim(); return wos && utama !== 'WoS' ? (utama ? utama + '; WoS' : 'WoS') : utama; }
function kotakInfoArtikel(a) {   // v1.94: multi indeks
  return '<div class="form-grid" style="margin-top:10px"><div class="f" style="grid-column:1/-1"><div>Status jurnal <span class="muted" style="font-weight:400">· boleh lebih dari satu indeks</span></div>' + ix194Html('ix' + a.ID, a.Status_Jurnal) + '</div>' +
    '<label class="f">Link jurnal<input class="i" id="arlk-' + a.ID + '" value="' + h(a.Link_Jurnal || '') + '" placeholder="https://…"></label></div>';
}
function simpanInfoArtikel(id, diam) {
  if (!ix194Ada('ix' + id)) return Promise.resolve();   // v1.94
  var sj = ix194Baca('ix' + id), kr = ix194Kurang('ix' + id);
  if (kr) { if (diam) return Promise.reject(new Error('Pilih ' + kr + '.')); toast('Pilih ' + kr + '.'); return Promise.resolve(); }
  var btn = ada('arsv-' + id);
  if (btn) { btn.disabled = true; btn.textContent = 'Menyimpan…'; }
  return run('setArtikelInfo', id, { Status_Jurnal: sj, Link_Jurnal: $('arlk-' + id).value.trim() }).then(function () {
    if (btn) { btn.disabled = false; btn.textContent = '✓ Tersimpan'; setTimeout(function () { if (ada('arsv-' + id)) $('arsv-' + id).textContent = '💾 Simpan status & link'; }, 2000); }
    if (!diam) toast('Status dan link jurnal disimpan.');
  }).catch(function (e) { if (btn) { btn.disabled = false; btn.textContent = '💾 Simpan status & link'; } if (diam) throw e; gagal(e); });
}
/* =================== v1.21: PENGATURAN → UNDUHAN PORTAL =================== */
/* v1.51.1: Pimpinan di beranda portal (Rektor di samping judul; Ketua LP2M & Koordinator Puslitpen di bawahnya) */
function muatPimpinan() { if (!ada('pimbox')) return; run('pimpinanPortalAdmin').then(gambarPimpinan).catch(function (e) { if (ada('pimbox')) $('pimbox').innerHTML = '<div class="note err">' + h(e.message || e) + '</div>'; }); }
function gambarPimpinan(rows) {
  S.pim = rows;
  var av = '<svg viewBox="0 0 64 64" style="width:100%;height:100%;display:block"><rect width="64" height="64" fill="#DCE7DF"/><circle cx="32" cy="25" r="11" fill="#9FB3A7"/><path d="M11 64c1-13 10-20 21-20s20 7 21 20z" fill="#9FB3A7"/></svg>';
  $('pimbox').innerHTML = '<b>Pimpinan di beranda portal</b><div class="muted" style="font-size:13px;margin:3px 0 12px">Rektor tampil di samping judul portal (foto besar); Ketua LP2M dan Koordinator Puslitpen di bawahnya. Slot tampil bila <b>nama</b> diisi; slot kosong tidak tampil, dan bila ketiganya kosong portal tampil seperti biasa. Foto JPG/PNG maks. 1,5 MB (dipotong bulat otomatis).</div>' +
    '<div class="pim-grid">' + rows.map(function (r, i) {
      return '<div class="pim-slot"><div style="font-weight:700;font-size:13.5px;margin-bottom:8px">' + h(r.label) + '</div>' +
        '<div class="pim-ft">' + (r.foto ? '<img id="pim-img' + i + '" src="' + h(r.foto) + '" alt="" style="' + gayaFotoPim(r.geser, r.zoom) + '">' : av) + '</div>' +
        (r.foto ? '<div class="pim-atur"><label>Atur posisi foto — Naik ↕ Turun<input type="range" id="pim-y' + i + '" min="-30" max="30" value="' + r.geser + '" oninput="aturFotoPim(' + i + ')"></label>' +
          '<label>Perkecil ↔ Perbesar<input type="range" id="pim-z' + i + '" min="80" max="160" value="' + r.zoom + '" oninput="aturFotoPim(' + i + ')"></label>' +
          '<div style="text-align:center"><button class="btn kecil" onclick="$(\'pim-y' + i + '\').value=4;$(\'pim-z' + i + '\').value=108;aturFotoPim(' + i + ')">Kembalikan bawaan</button></div></div>' : '') +
        '<div style="text-align:center;margin:6px 0 4px"><label class="btn kecil" style="cursor:pointer">Unggah foto<input type="file" accept="image/jpeg,image/png" style="display:none" onchange="unggahFotoPim(this,\'' + r.posisi + '\')"></label>' + (r.foto ? '<button class="btn kecil" onclick="hapusFotoPim(\'' + r.posisi + '\')">Hapus foto</button>' : '') + '</div>' +
        '<label class="f">Nama (dengan gelar)<input class="i" id="pim-n' + i + '" value="' + h(r.nama) + '"></label>' +
        '<label class="f">Jabatan<input class="i" id="pim-j' + i + '" value="' + h(r.jabatan) + '"></label>' +
        '<label class="f">Kata hikmah <span class="muted" id="pim-c' + i + '">' + r.kata.length + '/' + r.maks + '</span><textarea class="i" id="pim-q' + i + '" rows="3" maxlength="' + r.maks + '" oninput="$(\'pim-c' + i + '\').textContent=this.value.length+\'/' + r.maks + '\'">' + h(r.kata) + '</textarea></label>' +
        '<label class="f">Sumber (boleh kosong)<input class="i" id="pim-s' + i + '" value="' + h(r.sumber) + '" placeholder="mis. QS. Al-Mujadilah: 11"></label></div>';
    }).join('') + '</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn primer" id="pim-btn" onclick="simpanPim(this)">Simpan</button><a class="btn" target="_blank" rel="noopener" href="' + h(S.init.portalUrl || './') + '">Lihat di portal ↗</a></div>';
}
/* v1.51.3: pengatur posisi & ukuran foto (pratinjau langsung, sama dengan portal) */
function gayaFotoPim(y, z) { y = isFinite(+y) && y !== '' && y != null ? +y : 4; z = isFinite(+z) && z !== '' && z != null ? +z : 108; return 'object-position:50% 0;transform:translateY(' + y + '%) scale(' + (z / 100) + ')'; }
function aturFotoPim(i) { var im = $('pim-img' + i); if (im) im.setAttribute('style', gayaFotoPim($('pim-y' + i).value, $('pim-z' + i).value)); }
function simpanPim(btn) {
  var rows = S.pim.map(function (r, i) { return { posisi: r.posisi, nama: $('pim-n' + i).value, jabatan: $('pim-j' + i).value, kata: $('pim-q' + i).value, sumber: $('pim-s' + i).value,
    geser: ada('pim-y' + i) ? $('pim-y' + i).value : r.geser, zoom: ada('pim-z' + i) ? $('pim-z' + i).value : r.zoom }; });   // v1.51.3
  btn.disabled = true;
  run('simpanPimpinanPortal', rows).then(function (r) { gambarPimpinan(r); toast('Pimpinan di portal tersimpan.'); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function unggahFotoPim(inp, posisi) {   // v1.59.2: pratinjau → Unggah/Batal
  var slot = inp.closest('.pim-slot');
  konfirmUnggah1592(inp, {
    foto: true, ganti: !!(slot && slot.querySelector('.pim-ft img')), label: 'Foto',
    cek: function (f) { if (!/^image\/(jpeg|png)$/.test(f.type)) return 'Foto harus JPG atau PNG.'; },
    lanjut: function (f) { return kecilkanFoto(f).then(function (b64) { return run('unggahFotoPimpinan', posisi, { b64: b64, nama: f.name }); }).then(function (r) { gambarPimpinan(r); toast('Foto tersimpan.'); }); }
  });
}
function hapusFotoPim(posisi) {
  if (!confirm('Hapus foto ini? Foto dihapus permanen.')) return;
  run('hapusFotoPimpinan', posisi).then(function (r) { gambarPimpinan(r); toast('Foto dihapus.'); }).catch(gagal);
}
function tabUnduhan() {
  S.f.unTab = S.f.unTab || 'SK';
  $('setv').innerHTML = '<div class="loading">Memuat…</div>';
  run('daftarUnduhanPortal').then(function (rows) {
    S.unduhan = rows;
    var sk = S.f.unTab === 'SK', L = rows.filter(function (r) { return r.Jenis === S.f.unTab; });
    var nSk = rows.filter(function (r) { return r.Jenis === 'SK'; }).length, nFm = rows.length - nSk;
    setTimeout(muatPimpinan, 0);   // v1.51.1
    $('setv').innerHTML = '<div class="card" id="pimbox" style="margin-bottom:14px;background:#F6FAF6"><b>Pimpinan di beranda portal</b><div class="muted">Memuat…</div></div>' + '<div class="stack"><div class="kc-info" style="background:#F6FAF6;border-color:#D6E6DC;color:var(--teks)"><div style="font-size:20px">⬇</div><div>Isi daftar yang tampil di menu <b>Download</b> portal publik. ' +
      '<b>Unduh Kontrak</b> terisi otomatis dari Kontrak bertanda tangan, jadi tidak diatur di sini. Untuk SK Rektor dan Format Laporan, tempel <b>tautan file Google Drive</b> (SK Rektor juga bisa diunggah langsung sebagai PDF). Format Laporan juga boleh berupa <b>tautan folder</b>: isinya dikemas menjadi satu file .zip. ' +
      'Saat diklik di portal, file <b>langsung terunduh</b> (Google Docs/Sheets otomatis menjadi Word/Excel). SIPENA mengatur akses file menjadi "Siapa saja yang memiliki link".</div></div>' +
      '<div class="tabs" style="margin:0"><button class="tab' + (sk ? ' aktif' : '') + '" onclick="S.f.unTab=\'SK\';tabUnduhan()">SK Rektor (' + nSk + ')</button><button class="tab' + (!sk ? ' aktif' : '') + '" onclick="S.f.unTab=\'FORMAT\';tabUnduhan()">Format Laporan (' + nFm + ')</button></div>' +
      '<div class="bar" style="margin:0"><button class="btn primer" onclick="formUnduhan(-1)">+ Tambah ' + (sk ? 'SK Rektor' : 'Format Laporan') + '</button></div>' +
      (L.length ? '<div class="tbl-wrap"><table class="t' + (sk ? '' : ' lekat1594 un1594') + '" style="min-width:820px"><thead><tr>' + (sk ? '<th>Tahun</th><th>Judul SK</th>' : '<th class="l1">No.</th><th class="l2">Nama format</th><th>Keterangan</th>') + '<th>File</th><th>Tampil di portal</th><th></th></tr></thead><tbody' + (sk ? '' : ' data-urut="un"') + '>' +
        L.map(function (r, i) {
          var idx = rows.indexOf(r);
          return '<tr' + (sk ? '' : ' data-u data-id="' + h(r.ID) + '"') + '>' + (sk ? '<td><b>' + h(r.Tahun) + '</b></td><td>' + h(r.Judul) + '</td>' : '<td class="nou1594 l1">' + pg1594() + no1594((i + 1) + '.') + '</td><td class="l2"><b>' + h(r.Judul) + '</b></td><td class="muted">' + h(r.Keterangan) + '</td>') +
            '<td>' + (r.Jenis_File === 'folder' ? '<div style="font-size:12.5px;margin-bottom:4px">🗂 <b>Folder</b> · ' + (r.zip.galat ? '<span style="color:var(--err)">' + h(r.zip.galat) + '</span>' : 'ZIP ' + (r.zip.n || 0) + ' file' + (r.zip.ukuran ? ' · ' + ukuranMb(r.zip.ukuran) : '') + (r.zip.waktu ? '<br><span class="muted">dikemas ' + h(String(r.zip.waktu).substring(0, 16)) + '</span>' : '')) + '</div>' : '') +
              (r.url ? '<button class="btn kecil" onclick="unduhUrl(\'' + r.url + '\')">⬇ Uji unduh</button>' : '<span class="muted">–</span>') +
              (r.Jenis_File === 'folder' ? ' <button class="btn kecil" onclick="perbaruiZip(this,\'' + h(r.ID) + '\')">↻ Perbarui zip sekarang</button>' : '') + '</td>' +   // v1.31
            '<td><button class="up-tg' + (r.Tampil !== 'TIDAK' ? ' on' : '') + '" onclick="tampilUnduhan(' + idx + ')"><i></i>' + (r.Tampil !== 'TIDAK' ? 'Ya' : 'Tidak') + '</button></td>' +
            '<td style="white-space:nowrap">' + (!sk ? tbUrut1594('un', i, L.length) + ' ' : '') +
            '<button class="btn kecil" onclick="formUnduhan(' + idx + ')">Ubah</button> <button class="btn kecil bahaya" onclick="hapusUnduhan(' + idx + ')">Hapus</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="kosong">Belum ada ' + (sk ? 'SK Rektor' : 'Format Laporan') + '. Klik + Tambah.</div>') +
      '<p class="muted" style="margin:0;font-size:12.5px">' + (sk ? 'Di portal, SK diurutkan otomatis dari tahun terbaru.' : 'Urutan di portal mengikuti urutan tabel ini. Pindahkan baris: klik ↑/↓ berkali-kali, seret ⠿, atau klik nomor lalu ketik nomor tujuan; urutan disimpan sekali setelah Anda berhenti.') + ' Hapus hanya mengeluarkan dari daftar portal; file di Google Drive tidak dihapus.</p></div>';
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

/* =================== v1.53: LAPORAN ANTARA & SEMINAR =================== */
var LA_KOL = [['LA', 'Lap. Antara'], ['KEU', 'Keu. Sementara'], ['LOG', 'Logbook'], ['PPT', 'PPT']];
var LA_TAB = [['semua', 'Semua'], ['lengkap', 'Lengkap'], ['belum', 'Belum lengkap'], ['perbaikan', 'Perlu perbaikan'], ['menunggu', 'Menunggu diperiksa']];
function labelTanpaAkun(akunTim, k) { return k && akunTim && akunTim.tanpa && akunTim.tanpa[k] ? ' <span class="muted" style="font-size:11.5px" title="Belum punya akun SIPENA">(belum pernah masuk)</span>' : ''; }
function laCocokTab(x, t) {
  if (t === 'lengkap') return x.lengkap;
  if (t === 'belum') return !x.lengkap;
  if (t === 'perbaikan') return x.butir.some(function (b) { return b.st === 'Perbaiki'; });
  if (t === 'menunggu') return x.butir.some(function (b) { return b.st === 'Menunggu'; });
  return true;
}
function laSel(b) {
  if (!b.st) return '<span class="la-sel abu">Belum</span>';
  if (b.st === 'Diterima') return '<span class="la-sel ok" title="Diterima · dikirim ' + h(b.tgl) + '">✓</span><small>' + h(b.tgl) + '</small>';
  if (b.st === 'Perbaiki') return '<span class="la-sel err" title="' + h(b.catatan) + '">Perbaiki</span><small>' + h(b.tgl) + '</small>';
  return '<span class="la-sel warn">Menunggu</span><small>' + h(b.tgl) + '</small>';
}
VIEWS.antara = function () {
  S.f.la = S.f.la || { tab: 'la', tahun: '', kel: 'semua', klaster: '', jenis: 'SA', tahunU: '' };
  var f = S.f.la;
  f.tab = 'la';   // v1.57.5: Laporan Antara berdiri sendiri; Undangan Seminar pindah ke Seminar & Reviewer
  setMain('<div id="la-isi"><div class="loading">Memuat…</div></div>');
  muatLa();
};
function muatLa() {
  var f = S.f.la;
  run('daftarLapAntara', f.tahun).then(function (d) { S.la = d; f.tahun = d.tahun; gambarLa(); }).catch(gagal);
}
function gambarLa() {
  var d = S.la, f = S.f.la;
  if (!d || !ada('la-isi')) return;
  var rows = d.rows.filter(function (x) { return !f.klaster || x.klaster === f.klaster; });
  var hit = {}; LA_TAB.forEach(function (t) { hit[t[0]] = rows.filter(function (x) { return laCocokTab(x, t[0]); }).length; });
  var tampil = rows.filter(function (x) { return laCocokTab(x, f.kel); });
  var fl = '{tahun:S.f.la.tahun,klaster:S.f.la.klaster}';
  $('la-isi').innerHTML = '<div class="card"><div class="bar" style="justify-content:space-between;align-items:end"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">' +
    '<label class="f">Tahun<select class="i" onchange="S.f.la.tahun=this.value;muatLa()">' + opsi(d.tahunList, d.tahun) + '</select></label>' +
    '<label class="f">Klaster<select class="i" onchange="S.f.la.klaster=this.value;gambarLa()">' + opsi(d.klaster, f.klaster, 'Semua klaster') + '</select></label></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="formUnduhLa()">⬇ Unduh berkas sekaligus</button>' +
    '<button class="btn xls" onclick="unduh(\'rekap_antara\',\'xlsx\',{tahun:S.f.la.tahun,klaster:S.f.la.klaster,xls:1})">Rekap Excel</button><button class="btn pdf" onclick="unduh(\'rekap_antara\',\'pdf\',' + fl + ')">Rekap PDF</button>' +
    '<button class="btn" onclick="pratinjauSlaUI(this)">👁 Pratinjau surat</button></div></div>' +
    '<div class="note' + (d.form.ada ? '' : ' warn') + '" style="margin-top:10px;font-size:13px">' + (d.form.ada ? 'Form Laporan Antara aktif.' : '⚠ Form Laporan Antara belum dibuat: Pengaturan → Aplikasi & Google Form → <b>Buat Form Laporan Antara</b>.') +
    ' Dibuka: <b>' + (d.buka ? h(d.buka) : '7 hari setelah tanggal kontrak masing-masing') + '</b> · Batas: <b>' + (d.batas ? h(d.batas) : 'belum diisi') + '</b> (Pengaturan → Tahun Anggaran ' + h(d.tahun) + '). Berlaku mulai penelitian ' + h(d.mulai) + ' (DIPA UIN Ar-Raniry).</div></div>' +
    '<div class="card"><div class="tabs kecil" style="margin-bottom:10px">' + LA_TAB.map(function (t) { return '<button class="tab' + (f.kel === t[0] ? ' aktif' : '') + '" onclick="S.f.la.kel=\'' + t[0] + '\';gambarLa()">' + t[1] + ' (' + hit[t[0]] + ')</button>'; }).join('') + '</div>' +
    (!d.rows.length ? '<div class="kosong">Belum ada penelitian ' + h(d.tahun) + ' (DIPA UIN Ar-Raniry) yang memakai Laporan Antara SIPENA. Laporan Antara berlaku mulai penelitian ' + h(d.mulai) + '.</div>' :
      !tampil.length ? '<div class="kosong">Tidak ada penelitian pada pilihan ini.</div>' :
      '<div class="tbl-wrap"><table class="t la-t"><thead><tr><th>Ketua · No. Reg</th>' + LA_KOL.map(function (k) { return '<th>' + k[1] + '</th>'; }).join('') + '<th>Aksi</th></tr></thead><tbody>' +
      tampil.map(function (x) {
        var adaKirim = x.butir.some(function (b) { return b.st; }), tunggu = x.butir.some(function (b) { return b.st === 'Menunggu'; });
        return '<tr><td><b>' + h(x.ketua) + '</b><br><span class="muted" style="font-size:12px">' + h(x.reg) + ' · ' + h(x.klaster) + '</span>' +
          (x.lengkap ? '<br><span class="st ok">Lengkap ' + h(x.lengkapPada) + '</span>' : x.izinAktif ? '<br><span class="st info">Izin unggah s.d. ' + h(x.izin) + '</span>' : x.lewat ? '<br><span class="st err">Lewat batas</span>' : '') + '</td>' +
          x.butir.map(function (b) { return '<td class="la-c">' + laSel(b) + '</td>'; }).join('') + '<td class="la-aksi">' +
          (x.lengkap ? (x.surat ? '<button class="btn kecil" onclick="unduhDokSaya(this,\'sla\',\'' + h(x.id) + '\')">📄 Surat Penerimaan</button>' : '<button class="btn kecil aksen" onclick="ulangSlaUI(this,\'' + h(x.id) + '\')">Buat surat</button>') :
            (adaKirim ? '<button class="btn kecil primer" onclick="periksaLa(\'' + h(x.id) + '\')">Periksa</button>' : '') +
            (tunggu ? '<button class="btn kecil" onclick="terimaSemuaLaUI(this,\'' + h(x.id) + '\')">✓ Terima semua</button>' : '') +
            (x.lewat || x.izin ? '<button class="btn kecil" onclick="izinLa(\'' + h(x.id) + '\')">' + (x.izin ? 'Izin s.d. ' + h(x.izin) : 'Izinkan unggah s.d. …') + '</button>' : '')) + '</td></tr>';
      }).join('') + '</tbody></table></div>') + '</div>';
}
function periksaLa(pid) {
  bukaModal('Periksa Laporan Antara', '<div class="loading">Memuat…</div>');
  run('lapAntaraPenelitian', pid).then(function (d) {
    S.laP = d;
    var kirim = d.butir.filter(function (b) { return b.st; });
    $('modal-body').innerHTML = '<div><b>' + h(d.ketua) + '</b> · ' + h(d.reg) + '<br><span class="muted">' + h(d.judul) + ' · ' + h(d.klaster) + '</span></div>' +
      (d.lengkap ? '<div class="note ok">✓ Laporan Antara lengkap ' + h(d.lengkapPada) + '. Surat Penerimaan sudah terbit.</div>' : '') +
      '<div class="tbl-wrap"><table class="t"><thead><tr><th>Bahan</th><th>Dikirim</th><th>File</th><th>Keputusan</th><th>Catatan</th></tr></thead><tbody>' + d.butir.map(function (b) {
        var bisa = !!b.st && !d.lengkap;
        return '<tr><td><b>' + h(b.n) + '</b>' + (b.st ? '<br><span class="st ' + (b.st === 'Perbaiki' ? 'err' : b.st === 'Diterima' ? 'ok' : 'warn') + '">' + (b.st === 'Perbaiki' ? 'Perlu diperbaiki' : b.st === 'Diterima' ? 'Diterima' : 'Menunggu diperiksa') + '</span>' : '') + '</td>' +
          '<td>' + (b.st ? h(b.tgl) : '<span class="muted">Belum dikirim</span>') + '</td><td style="white-space:nowrap">' +
          b.files.map(function (fid, k) { var n = b.files.length > 1 ? ' ' + (k + 1) : ''; return '<button class="btn kecil" onclick="aksiBerkasLa(this,\'' + h(fid) + '\',\'' + h(d.id) + '\',1)">👁 Buka' + n + '</button> <button class="btn kecil" onclick="aksiBerkasLa(this,\'' + h(fid) + '\',\'' + h(d.id) + '\',0)">⬇' + n + '</button> '; }).join('') + '</td>' +
          '<td style="white-space:nowrap">' + (bisa ? '<label><input type="radio" name="lk' + b.k + '" value="Diterima"' + (b.st === 'Diterima' ? ' checked' : '') + '> Diterima</label> <label><input type="radio" name="lk' + b.k + '" value="Perbaiki"' + (b.st === 'Perbaiki' ? ' checked' : '') + '> Perbaiki</label>' : '–') + '</td>' +
          '<td>' + (bisa ? '<input class="i" id="lc' + b.k + '" value="' + h(b.catatan) + '" placeholder="Wajib bila Perbaiki" style="min-width:180px">' : h(b.catatan)) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      (kirim.length && !d.lengkap ? '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" onclick="document.querySelectorAll(\'#modal input[type=radio][value=Diterima]\').forEach(function(r){r.checked=true})">✓ Terima semuanya</button><button class="btn primer" id="la-simpan" onclick="simpanPeriksaLa(this)">Simpan &amp; kirim email hasil</button></div>' +
        '<p class="muted" style="font-size:12.5px">Bila keempat bahan sudah diterima → otomatis: email izin Seminar Antara + Surat Penerimaan Laporan Antara &amp; Persetujuan Mengikuti Seminar Antara (PDF, QR Koordinator Puslitpen).</p>' : '') +
      (!kirim.length ? '<div class="note">Belum ada bahan yang dikirim.</div>' : '') +
      '<div class="muted" style="font-size:12.5px;margin-top:6px">Dibuka ' + h(d.buka || '–') + ' · Batas ' + h(d.batas || '–') + (d.izinTeks ? ' · Izin unggah s.d. ' + h(d.izinTeks) : '') + '</div>' +
      (d.kiriman.length ? '<details style="margin-top:10px"><summary class="muted">Riwayat kiriman (' + d.kiriman.length + ')</summary><table class="t"><tbody>' + d.kiriman.map(function (k) { return '<tr><td>' + h(String(k.waktu).substring(0, 16)) + '</td><td>' + h(k.email) + '</td><td>' + h(k.butir || '–') + '</td><td>' + (k.status === 'Ditolak' ? '<span class="st err">Ditolak</span> ' : '<span class="st ok">' + h(k.status) + '</span> ') + h(k.alasan) + '</td></tr>'; }).join('') + '</tbody></table></details>' : '');
  }).catch(gagal);
}
function simpanPeriksaLa(btn) {
  var d = S.laP, k = {};
  d.butir.forEach(function (b) {
    var r = document.querySelector('#modal input[name=lk' + b.k + ']:checked');
    if (r) k[b.k] = { st: r.value, catatan: (ada('lc' + b.k) || {}).value || '' };
  });
  btn.disabled = true; btn.textContent = 'Menyimpan…';
  run('periksaLapAntara', d.id, k).then(function (r) {
    tutupModal();
    toast(r.lengkap ? 'Laporan Antara lengkap. ' + (r.surat ? 'Surat Penerimaan dibuat dan dikirim.' : 'Surat belum dapat dibuat: ' + (r.galatSurat || '') + ' (klik Buat surat).') : 'Hasil pemeriksaan tersimpan; ' + (r.email || ''), !!r.galatSurat);
    if (S.view === 'antara') muatLa();
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Simpan & kirim email hasil'; gagal(e); });
}
function terimaSemuaLaUI(btn, pid) {
  if (!confirm('Terima semua bahan Laporan Antara yang sudah dikirim penelitian ini? Email hasil langsung dikirim.')) return;
  btn.disabled = true;
  run('terimaSemuaLapAntara', pid).then(function (r) { toast(r.lengkap ? 'Laporan Antara lengkap. ' + (r.surat ? 'Surat Penerimaan dibuat dan dikirim.' : 'Surat belum dapat dibuat: ' + (r.galatSurat || '')) : 'Diterima. ' + (r.email || ''), !!r.galatSurat); muatLa(); })
    .catch(function (e) { btn.disabled = false; gagal(e); });
}
function izinLa(pid) {
  var x = (S.la && S.la.rows || []).filter(function (r) { return r.id === pid; })[0] || {};
  bukaModal('Izin unggah Laporan Antara', '<p><b>' + h(x.ketua || '') + '</b> · ' + h(x.reg || '') + '</p><p class="muted" style="font-size:13px">Setelah Batas Laporan Antara, form menolak kiriman. Dengan izin ini, penelitian ini dapat mengirim (dan tombol di Dasbor Peneliti muncul kembali) sampai tanggal berikut.</p>' +
    '<label class="f" style="max-width:220px">Izinkan sampai<input class="i" type="date" id="la-izin" value="' + h(x.izinIso || '') + '"></label>' +
    '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn primer" onclick="simpanIzinLa(this,\'' + h(pid) + '\',$(\'la-izin\').value)">Simpan izin</button>' + (x.izinIso ? '<button class="btn" onclick="simpanIzinLa(this,\'' + h(pid) + '\',\'\')">Cabut izin</button>' : '') + '</div>');
}
function simpanIzinLa(btn, pid, tgl) {
  if (!tgl && !confirm('Cabut izin unggah penelitian ini?')) return;
  btn.disabled = true;
  run('izinUnggahLapAntara', pid, tgl).then(function (r) { tutupModal(); toast(r.izin ? 'Izin unggah sampai ' + r.teks + '.' : 'Izin dicabut.'); if (S.view === 'antara') muatLa(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function ulangSlaUI(btn, pid) {
  btn.disabled = true; btn.textContent = 'Membuat…';
  run('buatUlangSuratLA', pid).then(function () { toast('Surat Penerimaan dibuat (kode & nomor tetap).'); if (S.view === 'antara') muatLa(); else if (ada('la-detail')) muatLaDetail(pid); }).catch(function (e) { btn.disabled = false; btn.textContent = 'Buat surat'; gagal(e); });
}
function pratinjauSlaUI(btn, pid) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('pratinjauSuratLA', pid || '').then(function (r) { btn.disabled = false; btn.textContent = l; tampilPdf(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function aksiBerkasLa(btn, fid, pid, lihat) {
  var l = btn.textContent, w = null;
  if (lihat) { try { w = window.open('', '_blank'); if (w) w.document.write('<p style="font-family:sans-serif;padding:24px">Membuka berkas…</p>'); } catch (e) { } }
  btn.disabled = true; btn.textContent = '…';
  run('unduhBerkasAntara', fid, pid).then(function (r) {
    btn.disabled = false; btn.textContent = l;
    if (!lihat) { simpanKePerangkat(r); return; }
    var bin = atob(r.b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], { type: r.mime || 'application/pdf' }));
    if (w && !w.closed) w.location.href = url; else window.open(url, '_blank');
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; if (w) w.close(); gagal(e); });
}
/* --- unduh berkas sekaligus --- */
function formUnduhLa() {
  var f = S.ula = S.ula || { bahan: 'semua', status: 'ok', susunan: 'klaster-peneliti' };
  f.tahun = S.f.la.tahun; f.klaster = S.f.la.klaster;
  var rb = function (nm, v, label) { return '<label><input type="radio" name="ula' + nm + '" value="' + v + '"' + (f[nm] === v ? ' checked' : '') + ' onchange="S.ula.' + nm + '=this.value;kiraUla()"> ' + label + '</label>'; };
  bukaModal('⬇ Unduh berkas Laporan Antara sekaligus', '<div class="muted" style="margin-bottom:8px">Tahun <b>' + h(f.tahun) + '</b> · ' + h(f.klaster || 'Semua klaster') + ' <span style="font-size:12px">(ubah di halaman Laporan Antara)</span></div>' +
    '<b>Bahan</b><div class="ub-pilih">' + rb('bahan', 'semua', 'Semua bahan') + rb('bahan', 'LA', 'Laporan Antara saja') + rb('bahan', 'KEU', 'Laporan Keuangan Sementara saja') + rb('bahan', 'LOG', 'Logbook Antara saja') + rb('bahan', 'PPT', 'PPT Seminar Antara saja') + '</div>' +
    '<b style="display:block;margin-top:10px">Status</b><div class="ub-pilih">' + rb('status', 'ok', 'Hanya yang sudah diterima') + rb('status', 'semua', 'Semua yang terkirim') + '</div>' +
    '<b style="display:block;margin-top:10px">Susunan folder di dalam ZIP</b><div class="ub-pilih">' + rb('susunan', 'klaster-peneliti', 'Per klaster → per penelitian (Ketua_NoReg) → 4 berkas') + rb('susunan', 'jenis', 'Per jenis bahan (folder Laporan Antara, Keuangan, Logbook, PPT)') + rb('susunan', 'rata', 'Satu folder rata (nama file berawalan klaster)') + '</div>' +
    '<div class="note" id="ula-kira" style="margin-top:12px">Menghitung perkiraan…</div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn primer" id="ula-btn" onclick="pesanUla()">⬇ Buat ZIP</button></div>' +
    '<p class="muted" style="font-size:12px">ZIP dibuat di latar belakang; tautannya muncul di bawah dan dikirim ke email Anda bila sudah siap. Berkas asli di Drive tidak diubah. ZIP dipindah ke Sampah setelah 7 hari.</p>' +
    '<h3 style="margin:16px 0 4px;font-size:15px">Pesanan terakhir</h3><div id="ub-daftar"><div class="muted">Memuat…</div></div>');
  kiraUla(); muatDaftarUla();
}
function kiraUla() {
  if (!ada('ula-kira')) return;
  $('ula-kira').textContent = 'Menghitung perkiraan…';
  var tanda = S.ulaT = Date.now();
  run('perkiraanBerkasLA', S.ula).then(function (k) {
    if (S.ulaT !== tanda || !ada('ula-kira')) return;
    $('ula-kira').innerHTML = k.jumlah ? 'Perkiraan: <b>' + k.jumlah + ' berkas</b> dari ' + k.penelitian + ' penelitian · ±' + ukuranTeks(k.ukuran) : 'Belum ada berkas untuk pilihan ini.';
    $('ula-btn').disabled = !k.jumlah;
  }).catch(function (e) { if (ada('ula-kira')) $('ula-kira').textContent = e.message || String(e); });
}
function muatDaftarUla(lagi) {
  clearTimeout(S.ulaPantau);
  run('statusUnduhBerkasLA').then(function (l) {
    if (!ada('ub-daftar') || !ada('ula-kira')) return;
    $('ub-daftar').innerHTML = daftarUb(l);
    if (l.some(function (j) { return j.status === 'Antre' || j.status === 'Proses'; })) S.ulaPantau = setTimeout(function () { muatDaftarUla(true); }, 20000);
  }).catch(function () { });
}
function pesanUla() {
  $('ula-btn').disabled = true;
  run('mintaUnduhBerkasLA', S.ula).then(function (r) {
    toast(r.ulang ? 'Pesanan yang sama sudah ada; memakai pesanan itu.' : 'ZIP sedang dibuat. Tautan muncul di bawah dan dikirim ke email Anda bila sudah siap.');
    $('ula-btn').disabled = false; setTimeout(function () { muatDaftarUla(); }, 1500);
  }).catch(function (e) { $('ula-btn').disabled = false; gagal(e); });
}
/* --- undangan seminar --- */
function muatUndangan() {
  var f = S.f.la;
  run('daftarUndangan', f.jenis, f.tahunU || f.tahun).then(function (d) { S.und = d; f.tahunU = d.tahun; gambarUndangan(); }).catch(gagal);
}
function gambarUndangan() {
  var d = S.und, f = S.f.la;
  if (!d || !ada('la-isi')) return;
  var lengkapJadwal = d.jadwal.hari && d.jadwal.jam && d.jadwal.tempat;
  $('la-isi').innerHTML = '<div class="card"><div class="bar" style="justify-content:space-between;align-items:end"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">' +
    '<div class="seg">' + [['SA', 'Seminar Antara'], ['SH', 'Seminar Hasil']].map(function (j) { return '<button class="' + (f.jenis === j[0] ? 'on' : '') + '" onclick="S.f.la.jenis=\'' + j[0] + '\';muatUndangan()">' + j[1] + '</button>'; }).join('') + '</div>' +
    '<label class="f">Tahun<select class="i" onchange="S.f.la.tahunU=this.value;muatUndangan()">' + opsi(d.tahunList, d.tahun) + '</select></label></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" id="und-semua" onclick="kirimUndanganUI(this,\'semua\')"' + (d.belum && lengkapJadwal ? '' : ' disabled') + '>✉ Kirim ke semua yang belum (' + d.belum + ')</button><button class="btn" onclick="pratinjauUndUI(this,\'\')">👁 Pratinjau surat</button></div></div>' +
    '<div class="note' + (lengkapJadwal ? '' : ' warn') + '" style="margin-top:10px;font-size:13px">' + (lengkapJadwal ? '<b>' + h(d.nama) + ' ' + h(d.tahun) + ':</b> ' + h(d.jadwal.hari) + ' · ' + h(d.jadwal.jam) + ' · ' + h(d.jadwal.tempat) + ' (dari Pengaturan Tahun).'
      : '⚠ Lengkapi Tanggal, Waktu, dan Tempat ' + h(d.nama) + ' di Pengaturan → Tahun Anggaran ' + h(d.tahun) + ' sebelum mengirim undangan.') +
    '<br>Berlaku untuk Seminar Antara dan Seminar Hasil: <b>hanya penelitian yang Laporan Antaranya lengkap</b> yang dikirimi undangan. Penerima: ketua dan anggota dosen UIN Ar-Raniry (mahasiswa &amp; dosen perguruan tinggi lain tidak).' +
    (f.jenis === 'SH' ? '<br>Undangan Seminar Hasil dikirim sebelum Tanggal Seminar Hasil, tanpa syarat Output (Output tetap diserahkan setelah Seminar Hasil sesuai aturan sekarang).' : '') + '</div></div>' +
    '<div class="card">' + (!d.rows.length ? '<div class="kosong">Belum ada penelitian ' + h(d.tahun) + ' yang memakai Laporan Antara SIPENA (berlaku mulai penelitian ' + h(d.mulai) + ').</div>' :
      '<div class="tbl-wrap"><table class="t"><thead><tr><th>Ketua · No. Reg</th><th>Penerima email</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' + d.rows.map(function (x) {
        var stat = !x.lengkap ? '<span class="st err">Laporan Antara belum lengkap</span>' : x.status === 'Terkirim' ? '<span class="st ok">Terkirim ' + h(x.dikirim) + '</span>' + (x.kali > 1 ? ' <span class="muted" style="font-size:12px">(' + x.kali + '×)</span>' : '') : x.status === 'Gagal' ? '<span class="st err">Gagal dikirim</span>' : '<span class="st abu">Belum dikirim</span>';
        var aksi = !x.lengkap ? '<span class="muted">Tidak dikirim</span>' : x.status === 'Terkirim' ? '<button class="btn kecil" onclick="unduhDokSaya(this,\'' + (d.jenis === 'SH' ? 'ush' : 'usa') + '\',\'' + h(x.id) + '\')">📄 Unduh</button> <button class="btn kecil" onclick="kirimUndanganUI(this,\'' + h(x.id) + '\',1)">Kirim ulang</button>'
          : '<button class="btn kecil primer" onclick="kirimUndanganUI(this,\'' + h(x.id) + '\')"' + (lengkapJadwal ? '' : ' disabled') + '>✉ Kirim</button> <button class="btn kecil" onclick="pratinjauUndUI(this,\'' + h(x.id) + '\')">👁 Pratinjau</button>';
        return '<tr' + (x.lengkap ? '' : ' class="la-redup"') + '><td><b>' + h(x.ketua) + '</b><br><span class="muted" style="font-size:12px">' + h(x.reg) + '</span></td><td>' + h(x.penerima) + (x.tanpaEmail.length ? '<br><span class="muted" style="font-size:12px;color:var(--warn)">Tanpa email: ' + h(x.tanpaEmail.join(', ')) + '</span>' : '') + '</td><td>' + stat + '</td><td style="white-space:nowrap">' + aksi + '</td></tr>';
      }).join('') + '</tbody></table></div>') + '</div>';
}
function kirimUndanganUI(btn, pid, ulang) {
  var d = S.und, semua = pid === 'semua';
  if (!confirm(semua ? 'Kirim undangan ' + d.nama + ' ke semua penelitian yang Laporan Antaranya lengkap dan belum dikirimi (' + d.belum + ')?' : (ulang ? 'Kirim ulang' : 'Kirim') + ' undangan ' + d.nama + ' ke ketua dan anggota dosen UIN penelitian ini?')) return;
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Mengirim…';
  run('kirimUndangan', d.jenis, d.tahun, semua ? 'semua' : [pid], !!ulang).then(function (r) {
    btn.disabled = false; btn.textContent = l;
    toast(r.terkirim + ' undangan terkirim.' + (r.sisa ? ' ' + r.sisa + ' belum (klik lagi untuk melanjutkan).' : '') + (r.gagal.length ? ' Gagal: ' + r.gagal.join('; ') : ''), !!r.gagal.length);
    muatUndangan();
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function pratinjauUndUI(btn, pid) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('pratinjauUndangan', S.und ? S.und.jenis : 'SA', pid || '').then(function (r) { btn.disabled = false; btn.textContent = l; tampilPdf(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
/* --- Detail Penelitian (Tim Puslitpen) --- */
function muatLaDetail(pid) {
  run('lapAntaraPenelitian', pid).then(function (d) {
    if (!ada('la-detail') || !d.berlaku) return;
    var und = function (j) { var u = d.undangan.filter(function (x) { return x.jenis === j; })[0]; return u && u.status === 'Terkirim' ? '<button class="btn kecil" onclick="unduhDokSaya(this,\'' + (j === 'SH' ? 'ush' : 'usa') + '\',\'' + h(d.id) + '\')">📄 Undangan ' + (j === 'SH' ? 'Seminar Hasil' : 'Seminar Antara') + '</button>' : ''; };
    $('la-detail').innerHTML = '<div class="card" style="padding:14px"><b>Laporan Antara</b> ' + (d.lengkap ? '<span class="st ok">Lengkap ' + h(d.lengkapPada) + '</span>' : d.izinAktif ? '<span class="st info">Izin unggah s.d. ' + h(d.izinTeks) + '</span>' : d.lewat ? '<span class="st err">Lewat batas</span>' : '') +
      '<div class="la-chips">' + d.butir.map(function (b) { return '<span class="la-chip ' + (b.st === 'Diterima' ? 'ok' : b.st === 'Perbaiki' ? 'err' : b.st ? 'warn' : '') + '">' + (b.st === 'Diterima' ? '✓ ' : b.st === 'Perbaiki' ? '✗ ' : b.st ? '⏳ ' : '– ') + h(b.n) + (b.tgl ? ' <small>' + h(b.tgl) + '</small>' : '') + '</span>'; }).join('') + '</div>' +
      '<div class="muted" style="font-size:12.5px">Dibuka ' + h(d.buka || '–') + ' · Batas ' + h(d.batas || '–') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' + (d.butir.some(function (b) { return b.st; }) ? '<button class="btn kecil primer" onclick="periksaLa(\'' + h(d.id) + '\')">Periksa / lihat berkas</button>' : '') +
      (d.surat ? '<button class="btn kecil" onclick="unduhDokSaya(this,\'sla\',\'' + h(d.id) + '\')">📄 Surat Penerimaan</button><button class="btn kecil" onclick="ulangSlaUI(this,\'' + h(d.id) + '\')">Buat ulang surat</button>' : d.lengkap ? '<button class="btn kecil aksen" onclick="ulangSlaUI(this,\'' + h(d.id) + '\')">Buat surat</button>' : '') + und('SA') + und('SH') + '</div></div>';
  }).catch(function () { });
}
/* --- Beranda admin --- */
function muatLaBeranda() {
  run('ringkasLapAntara').then(function (a) {
    if (!ada('rk-antara') || !a.n) return;
    $('rk-antara').innerHTML = '<div class="card"><div class="bar" style="justify-content:space-between;margin:0 0 4px"><h2 class="sec" style="margin:0">Laporan Antara menunggu diperiksa</h2><span class="st warn">' + a.n + ' penelitian</span></div>' +
      '<p class="muted" style="margin:0 0 4px;font-size:12.5px">Urutan: <b>terlama di atas</b>' + (a.n > 10 ? ' · tampil 10 dari ' + a.n : '') + '.</p>' +
      a.list.map(function (g, i) { return '<div class="antre"><div style="display:flex;align-items:flex-start;gap:8px"><span class="antre-no">' + (i + 1) + '</span><div><b>' + h(g.ketua) + '</b> · ' + h(g.reg) + '<br><span class="muted">' + h(g.bahan.join(', ')) + ' · dikirim ' + h(g.waktu) + '</span></div></div>' +
        '<button class="btn kecil primer" onclick="S.f.la=Object.assign(S.f.la||{},{tab:\'la\',tahun:\'' + h(g.tahun) + '\',kel:\'menunggu\'});buka(\'antara\');periksaLa(\'' + h(g.id) + '\')">Periksa →</button></div>'; }).join('') +
      '<div style="margin-top:10px"><button class="btn kecil" onclick="buka(\'antara\')">Buka menu Laporan Antara →</button></div></div>';
  }).catch(function () { });
}
/* --- Pengaturan → Aplikasi & Google Form --- */
function infoFla(btn) {
  if (btn) btn.disabled = true;
  run('infoFormLapAntara').then(function (i) {
    if (btn) btn.disabled = false;
    if (!ada('fla-info')) return;
    $('fla-info').innerHTML = !i.ada ? 'Belum dibuat. Form ini dipakai peneliti (mulai penelitian ' + h(i.mulai) + ') untuk mengirim 4 bahan Laporan Antara secara bertahap. Kiriman tidak masuk Pengajuan Masuk; diperiksa di menu <b>Laporan Antara &amp; Seminar</b>.'
      : (i.siap ? '✓ Form siap. ' : '') + '<a target="_blank" rel="noopener" href="' + h(i.edit) + '">Buka form (edit)</a>' +
        (i.belum.length ? '<div class="note warn" style="margin-top:6px">Ubah pertanyaan berikut menjadi <b>Upload file</b> (maks. 10 MB, <b>tidak wajib</b>): ' + i.belum.map(h).join(' · ') + '</div>' : '') +
        ((i.hilang || []).length ? '<div class="note err" style="margin-top:6px">Pertanyaan hilang: ' + i.hilang.map(h).join(' · ') + '. Buat ulang form.</div>' : '') + (i.galat ? '<div class="note err">' + h(i.galat) + '</div>' : '');
    if (ada('fla-btn')) $('fla-btn').textContent = i.ada ? 'Buat ulang Form Laporan Antara' : 'Buat Form Laporan Antara';
  }).catch(function (e) { if (btn) btn.disabled = false; if (ada('fla-info')) $('fla-info').textContent = e.message || e; });
}
function buatFormLaUI(btn) {
  if (btn.textContent.indexOf('ulang') >= 0 && !confirm('Buat ulang Form Laporan Antara? Form lama ditutup (isiannya tetap tersimpan) dan kolom unggah perlu diubah lagi.')) return;
  btn.disabled = true; btn.textContent = 'Membuat…';
  run('buatFormLapAntara').then(function (i) {
    btn.disabled = false;
    $('fla-hasil').innerHTML = '<div class="note ok">Form dibuat. <a target="_blank" rel="noopener" href="' + h(i.edit) + '">Buka form</a>, lalu ubah 4 pertanyaan bertanda ⚠ ADMIN menjadi <b>Upload file</b> (maks. 10 MB, jangan diwajibkan), kemudian klik <b>Periksa kolom unggah</b>.</div>';
    infoFla();
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Buat Form Laporan Antara'; gagal(e); });
}
/* --- Dasbor Peneliti: kartu Laporan Antara --- */
function kartuLapAntara(d) {
  var L = d.lapAntara || [];
  if (!L.length) return '';
  return L.map(function (x) {
    var stBahan = function (b) {
      if (b.st === 'Diterima') return '<span class="la-sel ok">✓ Diterima</span>';
      if (b.st === 'Perbaiki') return '<span class="la-sel err">Perlu diperbaiki</span>';
      if (b.st) return '<span class="la-sel warn">Menunggu diperiksa</span>';
      return '<span class="la-sel abu">Belum dikirim</span>';
    };
    var info = x.lengkap ? '' : x.belumBuka ? 'Dibuka pada ' + h(x.buka || '(belum ditetapkan)') : x.diterima + ' dari 4 bahan diterima' + (x.izin ? ' · Diizinkan Tim Puslitpen sampai ' + h(x.izin) : x.batas ? ' · Batas ' + h(x.batas) + (x.sisa != null && x.sisa >= 0 ? ' (sisa ' + x.sisa + ' hari)' : '') : '');
    return '<div class="card la-kartu"><h2 class="sec" style="margin:0 0 2px">Laporan Antara · Penelitian ' + h(x.tahun) + '</h2><div class="muted" style="font-size:13px">' + h(x.judul) + ' · No. Reg ' + h(x.reg) + (x.peran === 'Anggota' ? ' · Anda anggota' : '') + '</div>' +
      (info ? '<div class="la-info">' + info + '</div>' : '') +
      '<div class="la-daftar">' + x.butir.map(function (b) { return '<div class="la-bhn"><span class="n">' + h(b.n) + '</span>' + stBahan(b) + '<span class="t">' + (b.st ? 'Dikirim ' + h(b.tgl) : '') + (b.st === 'Perbaiki' && b.catatan ? '<br><b>Catatan:</b> ' + h(b.catatan) : '') + '</span></div>'; }).join('') + '</div>' +
      (x.lengkap ? '<div class="note ok">✔ Laporan Antara lengkap dan diterima. Anda diizinkan mengikuti Seminar Antara' + (x.seminar ? ' pada <b>' + h(x.seminar) + '</b>' : '') + '. Surat Penerimaan &amp; Persetujuan ada di <a href="#" onclick="buka(\'priwayat\');return false">Dokumen Saya</a>.</div>'
        : x.bisaKirim ? '<div class="la-kirim"><a class="btn primer" target="_blank" rel="noopener" href="' + h(x.link) + '">Kirim / Lengkapi Laporan Antara ↗</a><span class="muted" style="font-size:12.5px">Boleh dikirim satu per satu; kirim ulang hanya bahan yang perlu diperbaiki.</span></div>'
        : x.lewat ? '<div class="note err">⛔ Batas Laporan Antara ' + h(x.batas) + ' sudah lewat. Pengiriman ditutup. Silakan hubungi Tim Puslitpen untuk izin melengkapi.</div>'
        : x.belumBuka ? '<div class="note">Form Laporan Antara dibuka ' + (x.buka ? 'pada <b>' + h(x.buka) + '</b>' : 'setelah tanggalnya ditetapkan Tim Puslitpen') + '.</div>'
        : '<div class="note">Form Laporan Antara belum tersedia. Silakan hubungi Tim Puslitpen.</div>') + '</div>';
  }).join('');
}

/* =================== v1.53.1: TAUTAN EMAIL → SIPENA, KODE AKSES, HKI GANDA =================== */
function keTujuanEmail() {
  var k = S.ke;
  if (!k) return false;
  S.ke = ''; try { sessionStorage.removeItem('sipenaKe'); } catch (e) { }
  var m = k.match(/^(\w+)-(\d+)$/); if (!m) return false;
  var jenis = m[1], reg = m[2];
  S.sudahSambut = 1;
  buka(jenis === 'antara' ? 'pberanda' : 'ppenelitian');
  var n = 0;
  (function cari() {
    var el = null;
    if (jenis === 'antara') el = [].filter.call(document.querySelectorAll('.la-kartu'), function (x) { return x.textContent.indexOf(reg) >= 0; })[0];
    else if (jenis === 'perbaikan') el = [].filter.call(document.querySelectorAll('#view .card'), function (x) { return /perbaik/i.test(x.textContent) && x.textContent.indexOf(reg) >= 0; })[0] || [].filter.call(document.querySelectorAll('.pp-kartu'), function (x) { return x.textContent.indexOf(reg) >= 0; })[0];
    else el = [].filter.call(document.querySelectorAll('.pp-kartu'), function (x) { return x.textContent.indexOf(reg) >= 0; })[0];
    if (!el) { if (++n < 40) setTimeout(cari, 250); return; }
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('sorot-ke'); setTimeout(function () { el.classList.remove('sorot-ke'); }, 4000);
    toast(jenis === 'perbaikan' ? 'Klik "Unggah perbaikan" pada penelitian ini.' : jenis === 'antara' ? 'Klik "Kirim / Lengkapi Laporan Antara".' : 'Klik tombol "' + (jenis === 'output' ? 'Serahkan Output' : 'Serahkan Outcome') + '" pada penelitian ini.');
  })();
  return true;
}
function infoKa(btn) {
  if (btn) btn.disabled = true;
  run('infoKodeAkses').then(function (L) {
    if (btn) btn.disabled = false;
    if (!ada('ka-info')) return;
    $('ka-info').innerHTML = L.map(function (x) { return '<span class="la-chip ' + (x.aktif ? 'ok' : '') + '">' + (x.aktif ? '✓ ' : x.ada ? '– ' : '· ') + h(x.nama) + (x.ada ? (x.aktif ? ' (aktif)' : ' (belum)') : ' (form belum dibuat)') + '</span>'; }).join(' ');
  }).catch(function (e) { if (btn) btn.disabled = false; if (ada('ka-info')) $('ka-info').textContent = e.message || e; });
}
function pasangKaUI(btn) {
  if (!confirm('Pasang Kode Akses di Form Output, Outcome, Perbaikan, dan Laporan Antara? Setelah ini isian yang tidak dibuka dari tombol di SIPENA ditolak otomatis.')) return;
  btn.disabled = true; btn.textContent = 'Memasang…';
  run('pasangKodeAkses').then(function () { btn.disabled = false; btn.textContent = 'Pasang Kode Akses ke semua form'; toast('Kode Akses terpasang.'); infoKa(); }).catch(function (e) { btn.disabled = false; btn.textContent = 'Pasang Kode Akses ke semua form'; gagal(e); });
}
function muatHkiGanda(btn) {
  if (btn) btn.disabled = true;
  run('daftarHkiGanda').then(function (L) {
    if (btn) btn.disabled = false;
    S.hkiG = L;
    if (!ada('hg-isi')) return;
    $('hg-isi').innerHTML = !L.length ? '<div class="note ok">✓ Tidak ada HKI yang tercatat dua kali.</div>' :
      '<p class="muted" style="font-size:12.5px;margin:0 0 8px">' + L.length + ' penelitian. Pilih baris yang <b>disimpan</b> (usulan sudah dipilih: nomor pencatatan, sudah diverifikasi, terbaru). Baris lain disalin ke cadangan LUARAN_DUPLIKAT, dihapus dari Output &amp; Outcome, dan berkasnya dipindah ke "Arsip ditolak".</p>' +
      L.map(function (g, i) {
        return '<div class="hg-grp"><b>' + h(g.ketua) + '</b> · ' + h(g.reg) + ' · ' + h(g.tahun) + '<table class="t" style="margin-top:4px"><tbody>' + g.rows.map(function (r) {
          return '<tr><td style="width:30px"><input type="radio" name="hg' + i + '" value="' + h(r.id) + '"' + (r.id === g.saran ? ' checked' : '') + '></td><td>' + h(r.jenis) + ' · <b>' + h(r.no || '-') + '</b>' + (r.tgl ? ' · ' + h(r.tgl) : '') + '<br><span class="muted" style="font-size:12px">' + h(r.sumber) + ' · ' + h(r.dibuat) + ' · ' + r.files + ' berkas · ' + (r.verif ? 'diverifikasi' : 'menunggu') + (r.publik ? ' · publik' : '') + '</span></td></tr>';
        }).join('') + '</tbody></table></div>';
      }).join('') + '<button class="btn primer" style="margin-top:8px" onclick="rapikanHkiUI(this)">Rapikan ' + L.length + ' penelitian</button>';
  }).catch(function (e) { if (btn) btn.disabled = false; if (ada('hg-isi')) $('hg-isi').textContent = e.message || e; });
}
function rapikanHkiUI(btn) {
  var pil = {};
  (S.hkiG || []).forEach(function (g, i) { var r = document.querySelector('input[name=hg' + i + ']:checked'); if (r) pil[g.pid] = r.value; });
  if (!confirm('Rapikan HKI ganda pada ' + Object.keys(pil).length + ' penelitian? Baris yang tidak dipilih dipindah ke cadangan (bisa dipulihkan Tim Puslitpen).')) return;
  btn.disabled = true; btn.textContent = 'Merapikan…';
  run('rapikanHkiGanda', pil).then(function (r) { toast(r.dirapikan + ' baris HKI ganda dirapikan; ' + r.berkas + ' berkas ke Arsip ditolak.' + (r.sisa ? ' Sisa ' + r.sisa + '.' : '')); muatHkiGanda(); }).catch(function (e) { btn.disabled = false; btn.textContent = 'Rapikan'; gagal(e); });
}

/* =================== v1.54: PROFIL PDF, CARI DOI, PENGATURAN FORM =================== */
function unduhProfilPdfSaya(btn) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan PDF…';
  run('profilPdfSaya').then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function cariDoiUI() {
  var doi = ($('art-doi').value || '').trim(), info = $('doi-info'), b = $('doi-btn');
  if (!doi) { info.style.display = 'block'; info.innerHTML = '<div class="note warn">Ketik DOI dulu, lalu klik Cari.</div>'; return; }
  b.disabled = true; b.textContent = 'Mencari…';
  run('cariDoi', doi).then(function (r) {
    b.disabled = false; b.textContent = '🔎 Cari'; info.style.display = 'block';
    if (!r.ok) { info.innerHTML = '<div class="note warn">⚠ ' + h(r.pesan) + '</div>'; return; }
    var isi = function (k, v) { var el = document.querySelector('#fart [data-k="' + k + '"]'); if (el && v) { el.value = v; el.classList.add('terisi-auto'); } };
    isi('DOI', r.doi); isi('Tahun', r.tahun); isi('Judul', r.judul); isi('Penulis', (r.penulis || []).join('; ')); isi('Jurnal', r.jurnal); isi('Link_Jurnal', r.link);
    if (r.status) {
      var bx194 = ada('fa194-ix') ? $('fa194-ix') : null;   // v1.94
      if (bx194) bx194.outerHTML = ix194Html('fa194', r.status);
    }
    info.innerHTML = (r.ada ? '<div class="note err">' + h(r.ada) + '</div>' : '') + '<div class="note ok">✓ Data ditemukan dari ' + h(r.sumber) + ' dan sudah diisi' + (r.status ? ' (status jurnal: ' + h(r.status) + ')' : '') + '. Periksa kembali sebelum dikirim; semua isian tetap bisa diubah.</div>';
  }).catch(function (e) { b.disabled = false; b.textContent = '🔎 Cari'; info.style.display = 'block'; info.innerHTML = '<div class="note warn">⚠ Pencarian gagal (' + h(e.message || e) + '). Silakan isi data artikel secara manual.</div>'; });
}
function terapkanFormUI(btn) {
  btn.disabled = true; btn.textContent = 'Menerapkan…';
  run('terapkanPengaturanForm').then(function (L) {
    btn.disabled = false; btn.textContent = 'Terapkan ke semua form';
    $('fv154-info').innerHTML = L.map(function (x) { return '<span class="la-chip ' + (x.galat ? 'err' : x.ada ? 'ok' : '') + '">' + (x.galat ? '✗ ' : x.ada ? '✓ ' : '· ') + h(x.nama) + (x.galat ? ': ' + h(x.galat) : !x.ada ? ' (belum dibuat)' : (x.email === false ? ' (email: ubah manual ke Terverifikasi)' : '')) + '</span>'; }).join(' ');
    toast('Pengaturan form diterapkan.');
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Terapkan ke semua form'; gagal(e); });
}

/* =================== v1.55: ARTIKEL POPULER / OPINI & MAKALAH =================== */
var JENIS_POP = ['Opini', 'Artikel Populer', 'Kolom / Esai', 'Lainnya'];
function pilihTambahPub(k, btn) {
  if (ada('pub-kartu')) $('pub-kartu').style.display = k ? '' : 'none';   // v1.81: formulir muncul di bawah tab
  [['art', 'art-form'], ['bk', 'bk-form'], ['kp', 'kp-form'], ['mk', 'mk-form'], ['hk', 'hk-form']].forEach(function (x) { var el = ada(x[1]); if (el) el.style.display = x[0] === k ? 'block' : 'none'; });
  document.querySelectorAll('.pub-seg button').forEach(function (b, i) { b.classList.toggle('on', ['art', 'bk', 'kp', 'mk', 'hk'][i] === k); });
  if (k === 'kp' || k === 'mk') isiFormKarya(k, null);
  if (k === 'hk') { isiFormHki('hs', null); $('hs-id').value = ''; $('hs-btn').textContent = 'Simpan'; }   // v1.56
  var f = k && k !== 'hk' && ada(k === 'art' ? 'art-doi' : k === 'bk' ? 'fbk' : k + '-form'); if (f) { var i = f.tagName === 'INPUT' ? f : f.querySelector('input'); if (i) i.focus(); }
}
function formKaryaSaya() {
  var tbl = function (k) { return '<div id="' + k + '-err" class="note err" style="display:none;margin-top:12px"></div><div style="margin-top:14px"><button class="btn primer" id="' + k + '-btn" onclick="simpanKarya(\'' + k + '\')">Simpan</button> <button class="btn" onclick="pilihTambahPub(\'\')">Batal</button></div>'; };
  return '<div id="kp-form" style="display:none;margin-top:12px"><input type="hidden" id="kp-id"><div class="form-grid" id="fkp">' +
    '<label class="f" style="grid-column:1/-1">Judul tulisan' + wajib() + '<input class="i" data-k="Judul" placeholder="Judul artikel populer / opini"></label>' +
    '<label class="f">Jenis' + wajib() + '<select class="i" data-k="Jenis">' + JENIS_POP.map(function (j) { return '<option>' + j + '</option>'; }).join('') + '</select></label>' +
    '<label class="f">Nama media' + wajib() + '<input class="i" data-k="Media" placeholder="mis. Serambi Indonesia, Kompas.com"></label>' +
    '<label class="f">Tanggal terbit' + wajib() + '<input class="i" type="date" data-k="Tanggal"></label>' +
    '<label class="f">Tautan publik' + wajib() + '<input class="i" data-k="Link" placeholder="https://…"></label></div>' + tbl('kp') + '</div>' +
    '<div id="mk-form" style="display:none;margin-top:12px"><input type="hidden" id="mk-id"><div class="form-grid" id="fmk">' +
    '<label class="f" style="grid-column:1/-1">Judul makalah' + wajib() + '<input class="i" data-k="Judul"></label>' +
    '<label class="f">Nama konferensi / seminar' + wajib() + '<input class="i" data-k="Forum" placeholder="mis. ARICIS V"></label>' +
    '<label class="f">Penyelenggara' + wajib() + '<input class="i" data-k="Penyelenggara" placeholder="mis. LP2M UIN Ar-Raniry"></label>' +
    '<label class="f">Tempat' + wajib() + '<input class="i" data-k="Tempat" placeholder="Kota, negara / Daring"></label>' +
    '<label class="f">Tanggal' + wajib() + '<input class="i" type="date" data-k="Tanggal"></label>' +
    '<label class="f">Tingkat<select class="i" data-k="Tingkat"><option>Internasional</option><option selected>Nasional</option><option>Lokal</option></select></label>' +
    '<label class="f">Status<select class="i" data-k="Status_Makalah"><option>Dipresentasikan</option><option>Terbit di prosiding</option></select></label>' +
    '<label class="f">Tautan publik' + wajib() + '<input class="i" data-k="Link" placeholder="tautan makalah / prosiding / laman acara"></label>' +
    '<label class="f">DOI / ISBN prosiding (bila ada)<input class="i" data-k="DOI_ISBN"></label>' +
    '<label class="f">Indeks prosiding (bila ada)<select class="i" data-k="Indeks"><option value="">—</option><option>Scopus</option><option>WoS</option><option>Lainnya</option></select></label></div>' + tbl('mk') + '</div>';
}
function isiFormKarya(k, d) {
  var f = ada('f' + k); if (!f) return;
  f.querySelectorAll('[data-k]').forEach(function (el) {
    var key = el.getAttribute('data-k');
    el.value = d ? (d[key] || '') : el.tagName === 'SELECT' ? (key === 'Tingkat' ? 'Nasional' : el.options[0].value) : '';
  });
  $(k + '-id').value = d ? d.ID : ''; $(k + '-btn').textContent = d ? 'Simpan perubahan' : 'Simpan'; $(k + '-err').style.display = 'none';
}
function ubahKarya(id) {
  var d = (S.karya || []).filter(function (x) { return x.ID === id; })[0]; if (!d) return;
  var k = d.Kelompok === 'makalah' ? 'mk' : 'kp', btns = document.querySelectorAll('.pub-seg button');
  pilihTambahPub(k, null); isiFormKarya(k, d);
  $('pub-kartu').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function simpanKarya(k) {
  var err = $(k + '-err'); err.style.display = 'none';
  var o = collect($('f' + k)); o.Kelompok = k === 'mk' ? 'makalah' : 'populer'; o.ID = $(k + '-id').value;
  var wjb = k === 'kp' ? [['Judul', 'judul tulisan'], ['Media', 'nama media'], ['Tanggal', 'tanggal terbit'], ['Link', 'tautan publik']]
    : [['Judul', 'judul makalah'], ['Forum', 'nama konferensi/seminar'], ['Penyelenggara', 'penyelenggara'], ['Tempat', 'tempat'], ['Tanggal', 'tanggal'], ['Link', 'tautan publik']];
  var kurang = wjb.filter(function (x) { return !String(o[x[0]] || '').trim(); }).map(function (x) { return x[1]; });
  if (kurang.length) { err.textContent = 'Lengkapi dulu: ' + kurang.join(', ') + '.'; err.style.display = 'block'; return; }
  $(k + '-btn').disabled = true;
  run('simpanKaryaSaya', o).then(function () { toast(o.ID ? 'Perubahan disimpan.' : 'Tersimpan dan tampil di Profil Dosen Anda.'); VIEWS.partikel(); })
    .catch(function (e) { $(k + '-btn').disabled = false; err.textContent = (e && e.message) || String(e); err.style.display = 'block'; });
}
function hapusKarya(id, btn) {
  if (!confirm('Hapus publikasi ini dari profil Anda?')) return;
  btn.disabled = true;
  run('hapusKaryaSaya', id).then(function () { toast('Dihapus.'); VIEWS.partikel(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function tglKaryaID(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? Number(m[3]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(m[2]) - 1] + ' ' + m[1] : h(s); }
function barisKarya181(d) {   // v1.81: dipakai tab Artikel Populer & Makalah
    var mk = d.Kelompok === 'makalah';
  return '<div style="padding:10px 0;border-top:1px solid var(--garis)"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px"><span class="st abu">' + h(d.Tahun) + '</span><span class="st info">' + (mk ? '🎤 Makalah · ' + h(d.Tingkat) : '🗞 ' + h(d.Jenis)) + '</span>' +
    (d.Status === 'Tampil' ? '<span class="st ok">Tampil di portal</span>' : '<span class="st warn">Disembunyikan Tim Puslitpen</span>') + (mk && d.Indeks ? '<span class="st abu">Prosiding ' + h(d.Indeks) + '</span>' : '') + '</div><b>' + h(d.Judul) + '</b><br><span class="muted" style="font-size:13px">' +
    (mk ? h([d.Forum, d.Penyelenggara, d.Tempat].filter(String).join(' · ')) + ' · ' + h(d.Status_Makalah) : h(d.Media)) + ' · ' + tglKaryaID(d.Tanggal) + ' · <a target="_blank" rel="noopener" href="' + h(d.Link) + '">Buka ↗</a></span>' +
    '<div style="margin-top:6px;display:flex;gap:6px"><button class="btn" onclick="ubahKarya(\'' + h(d.ID) + '\')">✏ Ubah</button><button class="btn" onclick="hapusKarya(\'' + h(d.ID) + '\',this)">Hapus</button></div></div>';
}
function kartuKaryaSaya(L) {
  S.karya = L;
  if (!L.length) return '';
  var baris = barisKarya181;
  return '<div class="card"><h2 class="sec">Artikel Populer, Opini &amp; Makalah (' + L.length + ')</h2>' + grupTahun180(L.map(function (d) { return { t: d.Tahun || d.Tanggal, html: baris(d) }; }), 'tulisan') + '</div>';   // v1.80
}
/* v1.56: pembaca sertifikat Hak Cipta DJKI. pages = [[{s, x, y}], ...] (y dari bawah, satuan pt) */
var BULAN_HKI = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
function tglHkiIso(s) {
  var m = String(s || '').match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/); if (!m) return '';
  var b = BULAN_HKI.indexOf(m[2].toLowerCase()); if (b < 0) return '';
  return m[3] + '-' + ('0' + (b + 1)).slice(-2) + '-' + ('0' + m[1]).slice(-2);
}
var AKRONIM_HKI = ['UIN', 'IAIN', 'STAIN', 'PTKIN', 'PTKI', 'PAI', 'PBA', 'PGMI', 'PIAUD', 'MI', 'MTS', 'MA', 'MAN', 'SD', 'SMP', 'SMA', 'SMK', 'LP2M', 'PPIPKM', 'HKI', 'ICT', 'AI', 'IT', 'IPA', 'IPS', 'PKM', 'KKN', 'TIK', 'BKD', 'NU', 'MUI', 'DPR', 'DPRA', 'ASN', 'PNS', 'UMKM', 'BUMN', 'BUMG', 'PAUD', 'TK', 'RA', 'STEM', 'STEAM', 'HOTS', 'LKPD', 'RPP', 'OBE', 'MBKM', 'IKU', 'SDGS', 'COVID-19', 'II', 'III', 'IV'];
var KECIL_HKI = ['dan', 'di', 'ke', 'dari', 'untuk', 'kepada', 'yang', 'pada', 'dengan', 'dalam', 'atau', 'terhadap', 'sebagai', 'oleh', 'bagi', 'tentang', 'melalui', 'antara', 'of', 'the', 'and', 'in', 'on', 'for', 'to', 'a', 'an', 'at', 'by', 'with'];
function judulRapiHki(s) {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  if (!s || s !== s.toUpperCase()) return s;   // sudah huruf campuran: biarkan
  return s.split(' ').map(function (w, i) {
    var polos = w.replace(/[^A-Za-z0-9\-]/g, '');
    if (AKRONIM_HKI.indexOf(polos.toUpperCase()) >= 0) return w;
    var lw = w.toLowerCase();
    if (i > 0 && KECIL_HKI.indexOf(polos.toLowerCase()) >= 0) return lw;
    return lw.replace(/(^|[\-\/("'])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }).join(' ');
}
function barisHki(items) {
  var rows = {};
  items.forEach(function (it) { if (!String(it.s).trim()) return; var y = Math.round(it.y / 3) * 3; (rows[y] = rows[y] || []).push(it); });
  return Object.keys(rows).map(Number).sort(function (a, b) { return b - a; }).map(function (y) {
    return { y: y, t: rows[y].sort(function (a, b) { return a.x - b.x; }).map(function (x) { return x.s; }).join(' ').replace(/\s+/g, ' ').trim(), it: rows[y] };
  });
}
function bacaHkiDariHalaman(pages) {
  var hasil = { ok: false, jenisHki: '', jenisCiptaan: '', judul: '', nomor: '', nomorMohon: '', tglMohon: '', tglUmum: '', tempatUmum: '', pencipta: [], pemegang: '' };
  if (!pages || !pages.length) return hasil;
  var B = barisHki(pages[0]), L = B.map(function (b) { return b.t; }), teks = L.join('\n');
  if (!/PENCATATAN CIPTAAN|Hak Cipta/i.test(teks)) return hasil;
  hasil.jenisHki = 'Hak Cipta';
  var nilai = function (re) { for (var i = 0; i < L.length; i++) { var m = L[i].match(re); if (m) return { i: i, v: (m[1] || '').trim() }; } return null; };
  var mh = teks.match(/(EC\d{8,})\s*,\s*(\d{1,2}\s+[A-Za-z]+\s+\d{4})/);
  if (mh) { hasil.nomorMohon = mh[1]; hasil.tglMohon = tglHkiIso(mh[2]); }
  var np = teks.match(/Nomor\s+Pencatatan\s*:?\s*(\d{6,})/i); if (np) hasil.nomor = np[1];
  var jc = nilai(/^Jenis\s+Ciptaan\s*:\s*(.+)$/i); if (jc) hasil.jenisCiptaan = jc.v;
  var jd = nilai(/^Judul\s+Ciptaan\s*:\s*(.*)$/i);
  if (jd) {
    var bag = [jd.v];
    for (var k = jd.i + 1; k < L.length && !/^(Tanggal dan tempat|Jangka waktu|Nomor Pencatatan)/i.test(L[k]); k++) bag.push(L[k]);
    hasil.judul = judulRapiHki(bag.join(' '));
  }
  var tu = teks.match(/(\d{1,2}\s+(?:Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+\d{4})\s*,\s*di\s+([^\n]+)/i);
  if (tu) { hasil.tglUmum = tglHkiIso(tu[1]); hasil.tempatUmum = tu[2].replace(/\s+Indonesia$/i, '').trim(); }
  var iPh = L.findIndex(function (x) { return /^Pemegang Hak Cipta/i.test(x); });
  if (iPh >= 0) { for (var q = iPh + 1; q < Math.min(L.length, iPh + 3); q++) { var mm = L[q].match(/^Nama\s*:\s*(.+)$/i); if (mm) { hasil.pemegang = mm[1].trim(); break; } } }
  // pencipta: Lampiran Pencipta (kolom Nama), cadangan baris "Nama :" setelah "Pencipta"
  var lamp = null;
  for (var p = 1; p < pages.length && !lamp; p++) {
    var it = pages[p], hNo = it.filter(function (x) { return /^No$/i.test(String(x.s).trim()); })[0], hNa = it.filter(function (x) { return /^Nama$/i.test(String(x.s).trim()); })[0], hAl = it.filter(function (x) { return /^Alamat$/i.test(String(x.s).trim()); })[0];
    if (!hNa || !hAl || !it.some(function (x) { return /LAMPIRAN PENCIPTA/i.test(x.s); })) continue;
    var bawah = it.filter(function (x) { return x.y < hNa.y - 2; });
    var nomor = bawah.filter(function (x) { return /^\d{1,3}$/.test(String(x.s).trim()) && x.x < hNa.x - 2; }).map(function (x) { return { n: Number(String(x.s).trim()), y: x.y, isi: [] }; });
    var kolom = barisHki(bawah.filter(function (x) { return x.x >= hNa.x - 6 && x.x < hAl.x - 4 && !/^\d{1,3}$/.test(String(x.s).trim()); }));
    if (!nomor.length || !kolom.length) continue;
    kolom.forEach(function (r) { var best = null; nomor.forEach(function (n) { if (!best || Math.abs(n.y - r.y) < Math.abs(best.y - r.y)) best = n; }); best.isi.push(r); });
    lamp = nomor.sort(function (a, b) { return a.n - b.n; }).map(function (n) { return n.isi.sort(function (a, b) { return b.y - a.y; }).map(function (r) { return r.t; }).join(' ').replace(/\s+/g, ' ').replace(/\s*,\s*$/, '').trim(); }).filter(String);
  }
  if (lamp && lamp.length) hasil.pencipta = lamp;
  else {
    var iP = L.findIndex(function (x) { return /^Pencipta$/i.test(x); });
    if (iP >= 0) {
      var bg = [];
      for (var r = iP + 1; r < L.length && !/^Alamat\s*:/i.test(L[r]); r++) bg.push(L[r].replace(/^Nama\s*:\s*/i, ''));
      var s = bg.join(' ').replace(/\s*dkk\.?\s*$/i, '').trim();
      // pisah per nama: "Dr. A, S.Pd.I., M.S.I., MA., Dr. B, M. Ag." → batas sebelum gelar depan/kata kapital setelah gelar belakang
      hasil.pencipta = s ? s.split(/,\s+(?=(?:Dr|Prof|Drs|Dra|Ir|H|Hj|Tgk)\.\s)/).map(function (x) { return x.trim(); }).filter(String) : [];
    }
  }
  hasil.ok = !!(hasil.nomor && hasil.judul);
  return hasil;
}

/* =================== v1.56: PERAN, HKI, OUTCOME 2020–2024, KARYA DOSEN =================== */
var TAHUN_LAMA_UI = ['2020', '2021', '2022', '2023', '2024'];   // v1.56.1
function isPetugasUI(p) { return ['Super Admin', 'Admin', 'Verifikator', 'Operator'].indexOf(p) >= 0; }
function bolehPengaturanUI() { var p = S.init && S.init.user && S.init.user.peran; return p === 'Admin' || p === 'Super Admin'; }
function chipCek(c) {
  if (!c) return '';
  var pn = c.penulis === 'hijau' ? 'ok' : c.penulis === 'merah' ? 'err' : 'warn';
  return '<span class="st ' + pn + '">' + (c.penulis === 'merah' ? 'Tidak ada anggota tim di penulis' : 'Penulis cocok ' + c.k + '/' + c.n) + '</span> ' +
    '<span class="st ' + (c.tahun ? 'ok' : 'warn') + '">' + (c.tahun ? 'Tahun sesuai' : 'Terbit sebelum tahun penelitian') + '</span> ' +
    '<span class="st ' + (c.dipakai ? 'err' : 'ok') + '">' + (c.dipakai ? 'Sudah dipakai penelitian lain' : 'Belum dipakai') + '</span>';
}

/* ---------- pembaca PDF (pdf.js dimuat hanya saat dibutuhkan) ---------- */
var PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
function muatPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  return new Promise(function (ok, no) {
    var s = document.createElement('script'); s.src = PDFJS_URL;
    s.onload = function () { try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; } catch (e) { } window.pdfjsLib ? ok(window.pdfjsLib) : no(new Error('Pembaca PDF tidak tersedia')); };
    s.onerror = function () { no(new Error('Pembaca PDF tidak dapat dimuat')); };
    document.head.appendChild(s);
  });
}
function halamanPdf(buf) {
  return muatPdfJs().then(function (lib) { return lib.getDocument({ data: buf }).promise; }).then(function (doc) {
    var ps = [];
    for (var i = 1; i <= Math.min(doc.numPages, 4); i++) ps.push(doc.getPage(i).then(function (pg) { return pg.getTextContent(); }).then(function (tc) { return tc.items.map(function (it) { return { s: it.str, x: it.transform[4], y: it.transform[5] }; }); }));
    return Promise.all(ps);
  });
}
function b64DariBuffer(buf) { var b = new Uint8Array(buf), s = '', n = 0x8000; for (var i = 0; i < b.length; i += n) s += String.fromCharCode.apply(null, b.subarray(i, i + n)); return btoa(s); }

/* ---------- form HKI (dipakai Tim Puslitpen & peneliti) ---------- */
var JENIS_HKI_UI = ['Hak Cipta', 'Paten', 'Paten Sederhana', 'Merek', 'Desain Industri', 'Lainnya'];
S.hkiBerkas = S.hkiBerkas || {};
function formHkiHtml(px, wajibFile) {
  return '<label class="hki-drop"><input type="file" accept="application/pdf,.pdf" onchange="pilihSertifikat(\'' + px + '\', this)">⬆ <b id="' + px + '-nf">Unggah sertifikat HKI (PDF, maks. 10 MB)</b><br><span class="muted" style="font-size:12.5px">Sertifikat Hak Cipta dari DJKI akan dibaca otomatis' + (wajibFile ? '' : ' · kosongkan bila tidak mengganti file') + '</span></label>' +
    '<div id="' + px + '-baca"></div><div class="form-grid" id="f' + px + '">' +
    '<label class="f">Jenis HKI' + wajib() + '<select class="i" data-k="Jenis_HKI">' + opsi(JENIS_HKI_UI, 'Hak Cipta') + '</select></label>' +
    '<label class="f">Jenis ciptaan<input class="i" data-k="Jenis_Ciptaan" placeholder="mis. Laporan Penelitian, Buku, Program Komputer"></label>' +
    '<label class="f" style="grid-column:1/-1">Judul' + wajib() + '<input class="i" data-k="Judul"></label>' +
    '<label class="f">Nomor pencatatan' + wajib() + '<input class="i" data-k="Nomor_HKI" onchange="cekHkiBaru(\'' + px + '\')"></label>' +
    '<label class="f">Nomor permohonan<input class="i" data-k="Nomor_Permohonan"></label>' +
    '<label class="f">Tanggal permohonan' + wajib() + '<input class="i" type="date" data-k="Tanggal_Permohonan"></label>' +
    '<label class="f">Tanggal diumumkan<input class="i" type="date" data-k="Tanggal_Umum"></label>' +
    '<label class="f" style="grid-column:1/-1">Pencipta (pisahkan dengan titik koma ;)' + wajib() + '<textarea class="i" rows="2" data-k="Pencipta" onchange="cekHkiBaru(\'' + px + '\')"></textarea></label>' +
    '<label class="f">Pemegang hak<input class="i" data-k="Pemegang"></label></div>' +
    '<div id="' + px + '-cocok"></div><div id="' + px + '-err" class="note err" style="display:none;margin-top:10px"></div>';
}
function isiFormHki(px, d) {
  var f = ada('f' + px); if (!f) return;
  f.querySelectorAll('[data-k]').forEach(function (el) { var k = el.getAttribute('data-k'); el.value = d && d[k] != null ? d[k] : (k === 'Jenis_HKI' ? 'Hak Cipta' : ''); el.classList.remove('terisi-auto'); });
  S.hkiBerkas[px] = null; if (ada(px + '-baca')) $(px + '-baca').innerHTML = ''; if (ada(px + '-cocok')) $(px + '-cocok').innerHTML = ''; if (ada(px + '-err')) $(px + '-err').style.display = 'none';
  if (ada(px + '-nf')) $(px + '-nf').textContent = 'Unggah sertifikat HKI (PDF, maks. 10 MB)';
}
function pilihSertifikat(px, inp) {
  var file = inp.files[0]; if (!file) return;
  var info = $(px + '-baca');
  if (file.size > 10 * 1024 * 1024) { info.innerHTML = '<div class="note err">Ukuran PDF melebihi 10 MB.</div>'; inp.value = ''; return; }
  $(px + '-nf').textContent = '📄 ' + file.name + ' · ' + Math.round(file.size / 1024) + ' KB';
  info.innerHTML = '<div class="note">Membaca sertifikat…</div>';
  var rd = new FileReader();
  rd.onload = function () {
    var buf = rd.result;
    S.hkiBerkas[px] = { nama: file.name, mime: 'application/pdf', b64: b64DariBuffer(buf), dibaca: false };
    halamanPdf(buf.slice(0)).then(function (pages) {
      var r = bacaHkiDariHalaman(pages);
      if (!r.ok) { info.innerHTML = '<div class="note warn">⚠ Data sertifikat tidak terbaca, silakan isi manual. File tetap tersimpan.</div>'; return; }
      var f = $('f' + px), isi = function (k, v) { var el = f.querySelector('[data-k="' + k + '"]'); if (el && v) { el.value = v; el.classList.add('terisi-auto'); } };
      isi('Jenis_HKI', r.jenisHki); isi('Jenis_Ciptaan', r.jenisCiptaan); isi('Judul', r.judul); isi('Nomor_HKI', r.nomor); isi('Nomor_Permohonan', r.nomorMohon);
      isi('Tanggal_Permohonan', r.tglMohon); isi('Tanggal_Umum', r.tglUmum); isi('Pencipta', r.pencipta.join('; ')); isi('Pemegang', r.pemegang);
      S.hkiBerkas[px].dibaca = true;
      info.innerHTML = '<div class="note ok">✓ Data dibaca dari sertifikat Hak Cipta DJKI. Periksa kembali sebelum disimpan.</div><div class="muted" style="font-size:12.5px;margin:-4px 0 8px">Tahun HKI diambil dari tanggal permohonan. Alamat pencipta tidak dibaca dan tidak disimpan.</div>';
      cekHkiBaru(px);
    }).catch(function () { info.innerHTML = '<div class="note warn">⚠ Data sertifikat tidak terbaca, silakan isi manual. File tetap tersimpan.</div>'; });
  };
  rd.readAsArrayBuffer(file);
}
function cekHkiBaru(px) {
  var o = collect($('f' + px)), el = ada(px + '-cocok'); if (!el) return;
  if (px === 'ho' && S.hkiPid) {
    run('cocokPenciptaTim', S.hkiPid, o.Pencipta, o.Nomor_HKI).then(function (r) {
      el.innerHTML = (o.Pencipta ? '<div class="note ' + (r.status === 'hijau' ? 'ok' : r.status === 'merah' ? 'err' : 'warn') + '">👥 ' + r.tim.map(function (t) { return '<b>' + h(t.peran) + (t.hadir ? ' ✓' : ' ✗') + '</b> ' + h(t.nama); }).join(' · ') + '<br>' + h(r.pesan) + '</div>' : '') +
        (r.dobel ? '<div class="note err">Nomor pencatatan ' + h(o.Nomor_HKI) + ' sudah tercatat di SIPENA (' + h(r.dobel.ket) + '). HKI yang sama tidak bisa disimpan dua kali.</div>' : '');
    }).catch(function () { });
  } else if (o.Nomor_HKI) {
    run('cekNomorHki', o.Nomor_HKI, ($('hs-id') || {}).value || '').then(function (r) { el.innerHTML = r ? '<div class="note err">Nomor pencatatan ' + h(o.Nomor_HKI) + ' sudah tercatat di SIPENA (' + h(r.ket) + ').</div>' : ''; }).catch(function () { });
  }
}
function isianHki(px) {
  var o = collect($('f' + px)), err = $(px + '-err'); err.style.display = 'none';
  var kurang = [['Judul', 'judul'], ['Nomor_HKI', 'nomor pencatatan'], ['Tanggal_Permohonan', 'tanggal permohonan'], ['Pencipta', 'pencipta']].filter(function (x) { return !String(o[x[0]] || '').trim(); }).map(function (x) { return x[1]; });
  if (kurang.length) { err.textContent = 'Lengkapi dulu: ' + kurang.join(', ') + '.'; err.style.display = 'block'; return null; }
  o.Dibaca = !!(S.hkiBerkas[px] && S.hkiBerkas[px].dibaca);
  return o;
}

/* ---------- Tim Puslitpen: Tambah Outcome HKI ---------- */
function formOutcomeHki(pid, kembali) {
  S.hkiPid = pid; S.hkiKembali = kembali || '';
  var p = (S.detail && S.detail.p && S.detail.p.ID === pid) ? S.detail.p : ((S.lk && S.lk.rows || []).filter(function (r) { return r.ID === pid; })[0] || {});
  bukaModal('+ Tambah Outcome HKI', '<div class="muted" style="font-size:13px;margin-bottom:8px">' + h([p.Tahun, p.Klaster, p.No_Registrasi ? 'No. Reg ' + p.No_Registrasi : ''].filter(String).join(' · ')) + '<br><b style="color:var(--ink)">' + h(p.Revisi_Judul || p.Judul || '') + '</b></div>' +
    '<div class="note" style="margin-bottom:10px">HKI yang ditambahkan Tim Puslitpen langsung <b>terverifikasi</b> dan tampil di portal.</div>' + formHkiHtml('ho', true) +
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn primer" id="ho-btn" onclick="simpanOutcomeHki()">Simpan sebagai Outcome HKI</button><button class="btn" onclick="tutupHkiAdmin()">Batal</button></div>');
  isiFormHki('ho', null);
}
function tutupHkiAdmin() { if (S.hkiKembali === 'detail') detailPen(S.hkiPid); else tutupModal(); }
function simpanOutcomeHki() {
  var o = isianHki('ho'); if (!o) return;
  if (!S.hkiBerkas.ho) { $('ho-err').textContent = 'Unggah sertifikat HKI (PDF).'; $('ho-err').style.display = 'block'; return; }
  var b = $('ho-btn'); b.disabled = true; b.textContent = 'Menyimpan…';
  run('tambahOutcomeHki', S.hkiPid, o, S.hkiBerkas.ho).then(function () {
    toast('Outcome HKI tersimpan dan tampil di portal.');
    if (S.hkiKembali === 'detail') detailPen(S.hkiPid); else { tutupModal(); if (S.view === 'luaran') lengkapiView(); }
  }).catch(function (e) { b.disabled = false; b.textContent = 'Simpan sebagai Outcome HKI'; $('ho-err').textContent = e.message || e; $('ho-err').style.display = 'block'; });
}

/* ---------- Tim Puslitpen: Tetapkan Outcome Artikel ---------- */
function formTetapkanArtikel(pid, kembali) {
  S.taPid = pid; S.taKembali = kembali || ''; S.taDoi = null;
  bukaModal('+ Tetapkan Outcome Artikel', '<div class="loading">Memuat artikel tim…</div>');
  run('kandidatArtikelOutcome', pid).then(function (L) {
    S.taL = L;
    $('modal-body').innerHTML = '<p class="muted" style="margin-top:0;font-size:13px">Pilih artikel tim penelitian yang sudah ada di SIPENA, atau ketik DOI. Artikel yang ditetapkan langsung tampil sebagai luaran penelitian di portal.</p>' +
      (L.length ? '<div class="tbl-wrap"><table class="t"><tbody>' + L.map(function (a, i) { return '<tr><td style="width:30px"><input type="radio" name="ta" value="' + h(a.ID) + '" onchange="S.taDoi=null"></td><td><b>' + h(a.Judul) + '</b><br><span class="muted">' + h([a.Jurnal, a.Status_Jurnal, a.Tahun].filter(String).join(' · ')) + '</span><div style="margin-top:4px">' + chipCek(a.cek) + '</div></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="note">Belum ada artikel tim yang tercatat di SIPENA. Ketik DOI di bawah.</div>') +
      '<div style="margin-top:12px"><b>Atau dengan DOI</b><div class="doi-cari" style="margin-top:6px"><input class="i" id="ta-doi" placeholder="10.xxxx/xxxxx" onkeydown="if(event.key===\'Enter\'){event.preventDefault();cariDoiTa()}"><button class="btn" id="ta-cari" onclick="cariDoiTa()">🔎 Cari</button></div><div id="ta-hasil"></div></div>' +
      '<div id="ta-err" class="note err" style="display:none;margin-top:10px"></div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn primer" id="ta-btn" onclick="simpanTetapkanArtikel()">Tetapkan</button><button class="btn" onclick="tutupTa()">Batal</button></div>';
  }).catch(gagal);
}
function tutupTa() { if (S.taKembali === 'detail') detailPen(S.taPid); else tutupModal(); }
function cariDoiTa() {
  var d = ($('ta-doi').value || '').trim(), out = $('ta-hasil'), b = $('ta-cari'); if (!d) return;
  b.disabled = true; out.innerHTML = '<div class="note">Mencari…</div>';
  run('cariDoiAdmin', d).then(function (r) {
    b.disabled = false;
    if (!r.ok) { out.innerHTML = '<div class="note warn">⚠ ' + h(r.pesan) + '</div>'; S.taDoi = null; return; }
    document.querySelectorAll('input[name="ta"]').forEach(function (x) { x.checked = false; });
    S.taDoi = { doi: r.doi, judul: r.judul, penulis: (r.penulis || []).join('; '), tahun: r.tahun, jurnal: r.jurnal, status: r.status || '', link: r.link || '' };
    out.innerHTML = (r.ada ? '<div class="note">' + h(r.ada) + ' Artikel yang ada akan ditautkan.</div>' : '') + '<div class="note ok"><b>' + h(r.judul) + '</b><br>' + h([r.jurnal, r.status, r.tahun].filter(String).join(' · ')) + '<br><span class="muted">' + h((r.penulis || []).join('; ')) + '</span></div>';
  }).catch(function (e) { b.disabled = false; out.innerHTML = '<div class="note warn">⚠ ' + h(e.message || e) + '</div>'; });
}
function simpanTetapkanArtikel() {
  var pil = document.querySelector('input[name="ta"]:checked'), o = pil ? { artikelId: pil.value } : S.taDoi, err = $('ta-err'); err.style.display = 'none';
  if (!o) { err.textContent = 'Pilih artikel atau cari dengan DOI.'; err.style.display = 'block'; return; }
  var b = $('ta-btn'); b.disabled = true;
  run('tetapkanOutcomeArtikel', S.taPid, o).then(function () {
    toast('Outcome Artikel ditetapkan.');
    if (S.taKembali === 'detail') detailPen(S.taPid); else { tutupModal(); if (S.view === 'luaran') lengkapiView(); }
  }).catch(function (e) { b.disabled = false; err.textContent = e.message || e; err.style.display = 'block'; });
}
/** Detail Penelitian (admin): tombol Outcome untuk penelitian 2020–2024 */
function blokOutcomeLama(d) {
  var p = d.p; if (TAHUN_LAMA_UI.indexOf(String(p.Tahun)) < 0 || !ada('modal-body')) return;
  var div = document.createElement('div'); div.className = 'card'; div.style.padding = '14px';
  div.innerHTML = '<b>Lengkapi Outcome penelitian ' + h(p.Tahun) + '</b><div class="muted" style="font-size:12.5px;margin:4px 0 8px">Penelitian 2020–2024: Outcome ditambahkan atau ditetapkan Tim Puslitpen.</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn kecil primer" onclick="formOutcomeHki(\'' + h(p.ID) + '\',\'detail\')">+ Tambah Outcome HKI</button><button class="btn kecil primer" onclick="formTetapkanArtikel(\'' + h(p.ID) + '\',\'detail\')">+ Tetapkan Outcome Artikel</button></div>';
  $('modal-body').appendChild(div);
}

/* ---------- Tim Puslitpen: Output & Outcome → Lengkapi Outcome 2020–2024 ---------- */
function tabLuaranHtml(aktif) {
  return '<div class="tabs">' + [['Output', 'Output'], ['Outcome', 'Outcome'], ['Lengkapi', 'Lengkapi Outcome 2020–2024'], ['Lap2425', 'Laporan 2024–2025']].map(function (k) { return '<button class="tab' + (aktif === k[0] ? ' aktif' : '') + '" onclick="S.f.lr={kategori:\'' + k[0] + '\',tahun:\'\',sar:(S.f.lr||{}).sar};S.lrBuka={};gambarLuaran()">' + k[1] + '</button>'; }).join('') + '</div>';
}
function lengkapiView() {
  S.f.lk = S.f.lk || { seg: 'usulan', tahun: '', jenis: '' };
  var f = S.f.lk;
  setMain(tabLuaranHtml('Lengkapi') + '<div class="card"><div class="lr-seg" id="lk-seg"></div><div id="lk-isi"><div class="loading">Memuat…</div></div></div>');
  var seg = function (n1, n2) { $('lk-seg').innerHTML = [['usulan', 'Usulan peneliti (' + n1 + ')'], ['belum', 'Belum ada Outcome (' + n2 + ')']].map(function (x) { return '<button class="' + (f.seg === x[0] ? 'on' : '') + '" onclick="S.f.lk.seg=\'' + x[0] + '\';lengkapiView()">' + x[1] + '</button>'; }).join(''); };
  run('lengkapiOutcomeLama', f.seg === 'belum' ? { tahun: f.tahun, jenis: f.jenis } : {}).then(function (d) {
    S.lk = d;
    var belum = d.rows.length;
    if (f.seg === 'usulan') {
      seg(d.menunggu, d.hitung.artBelum + ' artikel · ' + d.hitung.hkiBelum + ' HKI');
      run('daftarUsulanOutcome', 'Menunggu').then(function (L) {
        S.lkUs = L;
        $('lk-isi').innerHTML = L.length ? '<div class="tbl-wrap"><table class="t"><thead><tr><th>Diusulkan</th><th>Penelitian</th><th>Artikel</th><th>Cek otomatis</th><th></th></tr></thead><tbody>' + L.map(function (x, i) {
          return '<tr><td style="white-space:nowrap">' + h(String(x.Dibuat).substring(0, 10)) + '<br><span class="muted">' + h(x.Pengusul) + '</span></td><td>' + h(x.pen.Tahun) + ' · ' + h(x.pen.No_Registrasi || '') + '<br>' + h(x.pen.Judul || '') + '<br><span class="muted">Ketua: ' + h(x.pen.Ketua || '') + '</span></td>' +
            '<td><b>' + h(x.art.Judul) + '</b><br><span class="muted">' + h([x.art.Jurnal, x.art.Status_Jurnal, x.art.Tahun].filter(String).join(' · ')) + '</span>' + (x.art.DOI ? '<br><a target="_blank" rel="noopener" href="https://doi.org/' + h(x.art.DOI) + '">doi:' + h(x.art.DOI) + '</a>' : '') + '</td>' +
            '<td>' + chipCek(x.cek).replace(/ <span/g, '<br><span') + '</td><td style="white-space:nowrap"><button class="btn kecil primer" onclick="putuskanUsulan(' + i + ',true,this)">Tetapkan</button><br><button class="btn kecil" style="margin-top:4px;color:var(--err)" onclick="putuskanUsulan(' + i + ',false,this)">Tolak…</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted">Tidak ada usulan yang menunggu.</p>';
      }).catch(gagal);
    } else {
      seg(d.menunggu, belum);
      var pill = function (k, v, label) { return '<button class="pill' + (f[k] === v ? ' aktif' : '') + '" onclick="S.f.lk.' + k + '=\'' + v + '\';lengkapiView()">' + label + '</button>'; };
      $('lk-isi').innerHTML = '<div class="bar" style="justify-content:space-between"><div class="pills" style="margin:0">' + pill('tahun', '', 'Semua tahun') + d.tahun.map(function (t) { return pill('tahun', t, t); }).join('') +
        ' · ' + pill('jenis', '', 'Artikel atau HKI belum') + pill('jenis', 'artikel', 'Artikel belum') + pill('jenis', 'hki', 'HKI belum') + '</div><button class="btn" onclick="unduhLengkapi()">⬇ Unduh (Excel)</button></div>' +
        (d.rows.length ? '<div class="tbl-wrap"><table class="t"><thead><tr><th>Tahun</th><th>Penelitian</th><th>Ketua</th><th>Outcome yang ada</th><th></th></tr></thead><tbody>' + d.rows.map(function (r) {
          return '<tr><td>' + h(r.Tahun) + '</td><td>' + h(r.Judul) + '<br><span class="muted">' + h(r.No_Registrasi || '') + ' · ' + h(r.Klaster || '') + '</span></td><td>' + h(r.Ketua) + '</td>' +
            '<td><span class="st ' + (r.hki ? 'ok' : 'err') + '">' + (r.hki ? 'HKI' : 'HKI belum') + '</span> <span class="st ' + (r.art ? 'ok' : 'err') + '">' + (r.art ? 'Artikel' : 'Artikel belum') + '</span>' + (r.usulan ? ' <span class="st warn">' + r.usulan + ' usulan</span>' : '') + '</td>' +
            '<td style="white-space:nowrap">' + (r.hki ? '' : '<button class="btn kecil" onclick="formOutcomeHki(\'' + h(r.ID) + '\')">+ Tambah HKI</button> ') + (r.art ? '' : '<button class="btn kecil" onclick="formTetapkanArtikel(\'' + h(r.ID) + '\')">+ Tetapkan Artikel</button>') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted">Semua penelitian pada pilihan ini sudah memiliki Outcome.</p>');
    }
  }).catch(gagal);
}
function putuskanUsulan(i, tetapkan, btn) {
  var x = S.lkUs[i];
  if (tetapkan) {
    if (!confirm('Tetapkan "' + x.art.Judul + '" sebagai Outcome penelitian ' + x.pen.Tahun + '?')) return;
    btn.disabled = true;
    run('putuskanUsulanOutcome', x.ID, true, '').then(function () { toast('Ditetapkan. Email dikirim ke pengusul.'); lengkapiView(); }).catch(function (e) { btn.disabled = false; gagal(e); });
    return;
  }
  S.lkTolak = x;
  bukaModal('Tolak usulan Outcome Artikel', '<p style="margin-top:0"><b>' + h(x.art.Judul) + '</b><br><span class="muted">Penelitian ' + h(x.pen.Tahun) + ' · ' + h(x.pen.Judul || '') + '</span></p><label class="f">Alasan (dikirim ke pengusul lewat email)' + wajib() + '<textarea class="i" id="lk-alasan" rows="3"></textarea></label>' +
    '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn" style="color:var(--err)" id="lk-tolak" onclick="kirimTolakUsulan()">Tolak usulan</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
}
function kirimTolakUsulan() {
  var a = ($('lk-alasan').value || '').trim(); if (!a) { toast('Tulis alasan penolakan.', true); return; }
  $('lk-tolak').disabled = true;
  run('putuskanUsulanOutcome', S.lkTolak.ID, false, a).then(function () { toast('Usulan ditolak. Email dikirim ke pengusul.'); tutupModal(); lengkapiView(); }).catch(function (e) { $('lk-tolak').disabled = false; gagal(e); });
}
function unduhLengkapi() {
  var L = (S.lk && S.lk.rows) || [], q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
  var csv = '\ufeff' + [['Tahun', 'No. Registrasi', 'Klaster', 'Judul', 'Ketua', 'Outcome HKI', 'Outcome Artikel', 'Usulan menunggu']].concat(L.map(function (r) { return [r.Tahun, r.No_Registrasi, r.Klaster, r.Judul, r.Ketua, r.hki ? 'Ada' : 'Belum', r.art ? 'Ada' : 'Belum', r.usulan || '']; }))
    .map(function (r) { return r.map(q).join(','); }).join('\r\n');
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'Penelitian 2020-2024 belum lengkap Outcome.csv'; document.body.appendChild(a); a.click(); a.remove();
}
function muatUsulanBeranda() {
  if (!ada('rk-usulan')) return;
  run('daftarUsulanOutcome', 'Menunggu').then(function (L) {
    if (!ada('rk-usulan') || !L.length) return;
    $('rk-usulan').innerHTML = '<div class="card"><div class="bar" style="justify-content:space-between;margin:0"><h2 class="sec" style="margin:0">Usulan Outcome Artikel menunggu</h2><span class="st warn">' + L.length + ' usulan</span></div>' +
      '<p class="muted" style="margin:6px 0 8px;font-size:13px">Usulan peneliti untuk penelitian 2020–2024.</p><button class="btn kecil primer" onclick="S.f.lr={kategori:\'Lengkapi\'};S.f.lk={seg:\'usulan\',tahun:\'\',jenis:\'\'};buka(\'luaran\')">Periksa →</button></div>';
  }).catch(function () { });
}

/* ---------- v1.93: Tim Puslitpen → Publikasi Ilmiah (7 tab berwarna) ---------- */
var _viewArtikel155 = VIEWS.artikel;
var PUB193 = [['jurnal', '📰 Artikel Jurnal', '#0B4A8F', '#8FC0EE'], ['pop', '✍️ Artikel Populer', '#9A3F05', '#F8B664'], ['opi', '💬 Opini', '#9D124C', '#F39AC6'], ['pb', '📑 Policy Brief', '#5020B0', '#B9A4F5'],
  ['mk', '🎤 Makalah', '#075D74', '#7FCFE0'], ['bk', '📚 Buku', '#075A44', '#7DD5B6'], ['hki', '🏅 HKI', '#7A4A00', '#F3CF4A']];
var SJ193 = [['Scopus Q1', 'Scopus Q1'], ['Scopus Q2', 'Scopus Q2'], ['Scopus Q3', 'Scopus Q3'], ['Scopus Q4', 'Scopus Q4'], ['Scopus Non Q', 'Scopus Non Q'], ['Web of Science', 'Web of Science'],
  ['Sinta 1', 'Sinta 1'], ['Sinta 2', 'Sinta 2'], ['Sinta 3', 'Sinta 3'], ['Sinta 4', 'Sinta 4'], ['Sinta 5', 'Sinta 5'], ['Sinta 6', 'Sinta 6'], ['Non Sinta', 'Non Sinta'], ['Belum', 'Belum terindeks / lainnya']];
function css193() {
  if (ada('css193')) return;
  var st = document.createElement('style'); st.id = 'css193';
  st.textContent = '.pt193{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.pt193 button{--m:#0B4A8F;--t:#8FC0EE;border:0;border-radius:12px;padding:9px 14px;font:inherit;font-weight:800;font-size:13.5px;cursor:pointer;background:var(--t);color:var(--m);box-shadow:0 3px 0 rgba(0,0,0,.22);transition:transform .12s,box-shadow .12s;position:relative;overflow:hidden;user-select:none}' +
    '.pt193 button:hover{transform:translateY(-2px);box-shadow:0 5px 0 rgba(0,0,0,.22)}.pt193 button:active{transform:translateY(3px) scale(.96);box-shadow:0 0 0 rgba(0,0,0,.22)}' +
    '.pt193 button.on{background:var(--m);color:#fff;box-shadow:0 3px 0 rgba(0,0,0,.35),0 6px 14px rgba(0,0,0,.2)}.pt193 .rk{position:absolute;border-radius:50%;background:rgba(255,255,255,.55);transform:scale(0);animation:rk193 .5s ease-out;pointer-events:none}@keyframes rk193{to{transform:scale(4);opacity:0}}' +
    '#grid193{grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}#grid193 .stat{padding:12px 14px;min-width:0}#grid193 .stat .v{font-size:26px}#grid193 .stat .l,#grid193 .stat .n{font-size:12px}' +
    '@media(max-width:900px){#grid193{grid-template-columns:repeat(2,minmax(0,1fr))}}.r193{display:grid;grid-template-columns:1fr auto 1fr auto;gap:1px 6px;font-size:11.5px;margin-top:4px;color:#3B4A42;text-align:left}.r193 b{font-size:11.5px}';
  document.head.appendChild(st);
}
function tabs193() {
  css193();
  return '<div class="pt193" id="ar-tabs">' + PUB193.map(function (k) {
    return '<button class="' + (S.arTab === k[0] ? 'on' : '') + '" style="--m:' + k[2] + ';--t:' + k[3] + '" onclick="klikTab193(event,this,\'' + k[0] + '\')">' + k[1] + '</button>';
  }).join('') + '</div>';
}
function klikTab193(e, b, t) {
  try { var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), k = document.createElement('i'); k.className = 'rk'; k.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px'; b.appendChild(k); if (navigator.vibrate) navigator.vibrate(12); } catch (x) { }
  setTimeout(function () { if (S.arTab !== t && S.f.ar) S.f.ar.hal = 0; S.arTab = t; S.f.kd193 = null; VIEWS.artikel(); }, 110);
}
VIEWS.artikel = function () {
  if (!PUB193.some(function (k) { return k[0] === S.arTab; })) S.arTab = 'jurnal';
  if (S.arTab === 'jurnal' || S.arTab === 'bk') {
    S.f.ar = S.f.ar || { status: 'Antre', tahun: '', sumber: '', cocok: '', q: '', hal: 0 };
    S.f.ar.jenis = S.arTab === 'bk' ? 'buku' : 'jurnal'; if (S.arTab === 'bk') S.f.ar.sj = '';
    _viewArtikel155();
    if (ada('view') && !ada('ar-tabs')) $('view').insertAdjacentHTML('afterbegin', tabs193());
    return;
  }
  setMain(tabs193() + '<div class="card" id="kd-isi"><div class="loading">Memuat…</div></div>');
  if (S.arTab === 'pb') muatPb193(); else muatKarya193();
};
/* data portal publik (Policy Brief, HKI, Artikel Populer Output) — sama persis dengan yang tampil di portal */
function dataPublik193() {
  if (S.pub193) return Promise.resolve(S.pub193);
  var C = window.SIPENA_CFG || {};
  return fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ fn: '_publik', args: [] }), credentials: 'omit', redirect: 'follow' })
    .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.error); S.pub193 = j.data; return j.data; });
}
function bagianCari193(f, tahun, ket) {
  return '<div class="bar" style="margin-top:10px"><input class="i grow" id="k193q" placeholder="' + h(ket) + '" value="' + h(f.q || '') + '" onkeydown="if(event.key===\'Enter\'){S.f.kd193.q=this.value;gambarKarya193()}">' +
    '<select class="i" onchange="S.f.kd193.tahun=this.value;gambarKarya193()">' + opsi(tahun, f.tahun, 'Semua tahun') + '</select>' +
    '<button class="btn" onclick="S.f.kd193.q=$(\'k193q\').value;gambarKarya193()">Cari</button><button class="btn xls" onclick="unduhRekap193()">⬇ Unduh Rekap (Excel)</button></div>';
}
function muatKarya193() {
  var t = S.arTab, kel = t === 'mk' ? 'makalah' : t === 'hki' ? 'hki' : 'populer';
  S.f.kd193 = S.f.kd193 || { status: '', tahun: '', q: '', seg: t === 'hki' ? 'portal' : '' };
  Promise.all([run('daftarKaryaAdmin', { status: '', kelompok: kel, tahun: '', q: '' }), (t === 'pop' || t === 'hki') ? dataPublik193().catch(function () { return null; }) : Promise.resolve(null)]).then(function (a) {
    var rows = a[0].rows || [];
    if (t === 'opi') rows = rows.filter(function (k) { return /opini/i.test(k.Jenis || ''); });
    if (t === 'pop') rows = rows.filter(function (k) { return !/opini/i.test(k.Jenis || ''); });
    S.k193 = { rows: rows, pub: a[1] };
    gambarKarya193();
  }).catch(gagal);
}
function gambarKarya193() {
  var t = S.arTab, f = S.f.kd193, d = S.k193, all = d.rows, pub = d.pub || {};
  var q = String(f.q || '').toLowerCase();
  var cocok = function (k) { return (!f.status || k.Status === f.status) && (!f.tahun || String(k.Tahun) === String(f.tahun)) && (!q || [k.Judul, k.Dosen, k.Media, k.Forum, k.Nomor_HKI, k.Pencipta].join(' ').toLowerCase().indexOf(q) >= 0); };
  var rows = all.filter(cocok); S.kd = rows; S.kdView193 = rows;
  var hit = { '': all.length }; all.forEach(function (k) { hit[k.Status] = (hit[k.Status] || 0) + 1; });
  var thn = {}; all.forEach(function (k) { if (k.Tahun) thn[k.Tahun] = 1; });
  var seg = function (v, label) { return '<button class="' + (f.status === v ? 'on' : '') + '" onclick="S.f.kd193.status=\'' + v + '\';gambarKarya193()">' + label + ' (' + (hit[v] || 0) + ')</button>'; };
  var out = '';
  /* HKI: dua bagian — semua HKI di portal & HKI milik dosen yang dicek Tim Puslitpen */
  if (t === 'hki') {
    var ph = (pub.hki || []);
    out += '<div class="lr-seg"><button class="' + (f.seg === 'portal' ? 'on' : '') + '" onclick="S.f.kd193.seg=\'portal\';gambarKarya193()">Semua HKI tampil di portal (' + ph.length + ')</button><button class="' + (f.seg === 'dosen' ? 'on' : '') + '" onclick="S.f.kd193.seg=\'dosen\';gambarKarya193()">HKI milik dosen — cek Tim Puslitpen (' + all.length + ')</button></div>';
    if (f.seg === 'portal') {
      var th2 = {}; ph.forEach(function (x) { if (x.t) th2[x.t] = 1; });
      var L = ph.filter(function (x) { return (!f.tahun || String(x.t) === String(f.tahun)) && (!q || [x.j, x.pc, x.no, x.jh].join(' ').toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return String(b.t).localeCompare(String(a.t)); });
      S.kdView193 = L;
      $('kd-isi').innerHTML = out + bagianCari193(f, Object.keys(th2).sort().reverse(), 'Cari judul / pencipta / nomor HKI') + '<p class="muted" style="margin:8px 0">' + L.length + ' HKI</p>' +
        (L.length ? '<div class="tbl-wrap"><table class="t"><thead><tr><th>Tahun</th><th>Judul</th><th>Jenis</th><th>Pencipta</th><th>Nomor</th><th>Sumber</th></tr></thead><tbody>' + L.slice(0, 300).map(function (x) {
          return '<tr><td>' + h(x.t) + '</td><td><b>' + h(x.j) + '</b>' + ((x.fl || [])[0] ? '<br><a target="_blank" rel="noopener" href="' + h(x.fl[0]) + '">Sertifikat ↗</a>' : '') + '</td><td>' + h(x.jh || 'HKI') + '</td><td>' + h(x.pc || '') + '</td><td>' + h(x.no || '') + '</td><td>' + h(x.ot ? 'Outcome ' + x.ot : String(x.id).indexOf('HM') === 0 ? 'Data lama' : String(x.id).indexOf('HLD') === 0 ? 'HKI milik dosen' : 'Output') + '</td></tr>';
        }).join('') + '</tbody></table></div>' + (L.length > 300 ? '<p class="muted">Menampilkan 300 pertama. Gunakan pencarian/tahun, atau unduh rekap untuk semuanya.</p>' : '') : '<p class="muted">Tidak ada data.</p>');
      return;
    }
  }
  var ketCari = t === 'mk' ? 'Cari judul / nama dosen / forum' : t === 'hki' ? 'Cari judul / nama dosen / nomor HKI' : 'Cari judul / nama dosen / media';
  out += '<p class="muted" style="margin-top:' + (t === 'hki' ? '10' : '0') + 'px;font-size:13px">Diisi dosen sendiri. Tim Puslitpen bisa <b>menyembunyikan</b> (wajib alasan, dikirim ke dosen lewat email) atau <b>menampilkan</b> kembali.' + (t === 'pop' || t === 'opi' ? ' Bila jenisnya keliru, pindahkan dengan tombol <b>Pindah ke ' + (t === 'pop' ? 'Opini' : 'Artikel Populer') + '</b>.' : '') + '</p>' +
    '<div class="lr-seg">' + seg('', 'Semua') + seg('Menunggu', 'Menunggu') + seg('Tampil', 'Tampil') + seg('Disembunyikan', 'Disembunyikan') + '</div>' + bagianCari193(f, Object.keys(thn).sort().reverse(), ketCari);
  out += rows.length ? '<div class="tbl-wrap" style="margin-top:8px"><table class="t"><thead><tr><th>Tanggal</th><th>Dosen</th><th>Judul</th><th>Jenis</th><th>Status</th><th></th></tr></thead><tbody>' + rows.map(function (k, i) {
    var jenis = k.Kelompok === 'hki' ? '🏅 ' + h(k.Jenis_HKI || 'HKI') + (k.Nomor_HKI ? '<br><span class="muted">No. ' + h(k.Nomor_HKI) + '</span>' : '') : k.Kelompok === 'makalah' ? '🎤 Makalah' + (k.Tingkat ? ' · ' + h(k.Tingkat) : '') : h(k.Jenis || '');
    var ket = k.Kelompok === 'hki' ? h(k.Pencipta || '') + (k.Dibaca === 'YA' ? '' : ' · <span class="st warn">sertifikat tidak terbaca otomatis</span>') : k.Kelompok === 'makalah' ? h([k.Forum, k.Penyelenggara].filter(Boolean).join(' · ')) : h(k.Media || '');
    return '<tr><td style="white-space:nowrap">' + h(k.Tanggal) + '</td><td>' + h(k.Dosen) + '</td><td><b>' + h(k.Judul) + '</b><br><span class="muted">' + ket + (k.Link ? ' · <a target="_blank" rel="noopener" href="' + h(k.Link) + '">' + (k.Kelompok === 'hki' ? 'Sertifikat' : 'Buka') + ' ↗</a>' : '') + '</span></td><td>' + jenis + '</td>' +
      '<td>' + (k.Status === 'Tampil' ? '<span class="st ok">Tampil</span>' : k.Status === 'Menunggu' ? '<span class="st warn">Menunggu cek</span>' : '<span class="st err">Disembunyikan</span>' + (k.Alasan ? '<br><span class="muted" style="font-size:12px">' + h(k.Alasan) + '</span>' : '')) + '</td>' +
      '<td style="white-space:nowrap">' + (k.Status !== 'Tampil' ? '<button class="btn kecil primer" onclick="aturKaryaUI(' + i + ',true,this)">Tampilkan' + (k.Status === 'Menunggu' ? '' : ' lagi') + '</button> ' : '') + (k.Status !== 'Disembunyikan' ? '<button class="btn kecil" style="color:var(--err)" onclick="aturKaryaUI(' + i + ',false,this)">Sembunyikan</button>' : '') +
      (t === 'pop' || t === 'opi' ? ' <button class="btn kecil" onclick="pindahJenis193(' + i + ',this)">Pindah ke ' + (t === 'pop' ? 'Opini' : 'Artikel Populer') + '</button>' : '') + '</td></tr>';
  }).join('') + '</tbody></table></div>' : '<p class="muted">Tidak ada data untuk pilihan ini.</p>';
  /* Artikel Populer dari Output penelitian (sudah diverifikasi, tampil di portal) */
  if (t === 'pop') {
    var op = (pub.pb || []).filter(function (x) { return x.jp === 'Artikel Populer' && (!f.tahun || String(x.t) === String(f.tahun)) && (!q || [x.j, x.n, x.pj].join(' ').toLowerCase().indexOf(q) >= 0); });
    S.popOut193 = op;
    if (op.length) out += '<h3 style="margin:18px 0 6px;font-size:15px">Artikel Populer dari Output penelitian (' + op.length + ')</h3><p class="muted" style="margin:0 0 6px;font-size:13px">Sudah diverifikasi lewat Output & Outcome; tampil di portal.</p><div class="tbl-wrap"><table class="t"><thead><tr><th>Tahun</th><th>Judul</th><th>Penulis</th><th>Tautan</th></tr></thead><tbody>' +
      op.map(function (x) { return '<tr><td>' + h(x.t) + '</td><td><b>' + h(x.j) + '</b><br><span class="muted">' + h(x.pj || '') + '</span></td><td>' + h(x.n || '') + '</td><td>' + (x.lk ? '<a target="_blank" rel="noopener" href="' + h(x.lk) + '">Buka ↗</a>' : '-') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  $('kd-isi').innerHTML = out;
}
muatKaryaAdmin = function () { if (S.arTab === 'pb') muatPb193(); else muatKarya193(); };   // v1.93: setelah tampil/sembunyi, muat ulang tab yang sedang dibuka
function pindahJenis193(i, btn) {
  var k = S.kd[i], ke = S.arTab === 'pop' ? 'Opini' : 'Artikel Populer';
  btn.disabled = true;
  run('pindahJenisKarya193', k.ID, ke).then(function () { toast('Dipindah ke ' + ke + '.'); muatKarya193(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function muatPb193() {
  S.f.kd193 = S.f.kd193 || { status: '', tahun: '', q: '' };
  dataPublik193().then(function (D) {
    var f = S.f.kd193, q = String(f.q || '').toLowerCase(), all = (D.pb || []).filter(function (x) { return x.jp === 'Policy Brief'; });
    var th = {}; all.forEach(function (x) { if (x.t) th[x.t] = 1; });
    var L = all.filter(function (x) { return (!f.tahun || String(x.t) === String(f.tahun)) && (!q || [x.j, x.n, x.pj, x.ins].join(' ').toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) { return String(b.t).localeCompare(String(a.t)); });
    S.kdView193 = L;
    $('kd-isi').innerHTML = '<p class="muted" style="margin-top:0;font-size:13px">Policy Brief Output penelitian yang sudah diverifikasi dan tampil di portal. Mulai penelitian <b>2026</b>, PDF Policy Brief ikut tampil di portal; sebelum 2026 hanya ringkasan.</p>' +
      '<div class="bar"><input class="i grow" id="k193q" placeholder="Cari judul / ketua / judul penelitian" value="' + h(f.q || '') + '" onkeydown="if(event.key===\'Enter\'){S.f.kd193.q=this.value;muatPb193()}"><select class="i" onchange="S.f.kd193.tahun=this.value;muatPb193()">' + opsi(Object.keys(th).sort().reverse(), f.tahun, 'Semua tahun') + '</select>' +
      '<button class="btn" onclick="S.f.kd193.q=$(\'k193q\').value;muatPb193()">Cari</button><button class="btn xls" onclick="unduhRekap193()">⬇ Unduh Rekap (Excel)</button></div><p class="muted" style="margin:8px 0">' + L.length + ' Policy Brief</p>' +
      (L.length ? '<div class="tbl-wrap"><table class="t"><thead><tr><th>Tahun</th><th>Judul</th><th>Penulis</th><th>Dari penelitian</th><th>PDF di portal</th></tr></thead><tbody>' + L.map(function (x) {
        return '<tr><td>' + h(x.t) + '</td><td><b>' + h(x.j) + '</b>' + (x.lk ? '<br><a target="_blank" rel="noopener" href="' + h(x.lk) + '">Terbitan ↗</a>' : '') + '</td><td>' + h(x.n || '') + '</td><td>' + h(x.pj || '') + '</td><td>' +
          ((x.fl || [])[0] ? (x.pf || x.sp ? '<span class="st ok">Tampil</span> ' : '<span class="st abu">Internal</span> ') + '<a target="_blank" rel="noopener" href="' + h(x.fl[0]) + '">PDF ↗</a>' : '<span class="muted">ringkasan saja</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="muted">Belum ada Policy Brief.</p>');
  }).catch(gagal);
}
/* ---- Unduh Rekap (Excel) — lengkap dengan DOI/tautan yang bisa diklik ---- */
var XLSX_URL193 = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
function muatXlsx193() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = XLSX_URL193; s.onload = function () { ok(window.XLSX); }; s.onerror = function () { no(new Error('Pustaka Excel gagal dimuat. Periksa koneksi lalu coba lagi.')); }; document.head.appendChild(s); });
}
function tulisXlsx193(nama, judulSheet, head, rows, linkKol) {
  return muatXlsx193().then(function (X) {
    var ws = X.utils.aoa_to_sheet([head].concat(rows));
    rows.forEach(function (r, i) { (linkKol || []).forEach(function (c) { var v = r[c]; if (v && /^https?:\/\//.test(v)) { var ref = X.utils.encode_cell({ r: i + 1, c: c }); if (ws[ref]) ws[ref].l = { Target: v }; } }); });
    ws['!cols'] = head.map(function (hd, c) { var m = String(hd).length; rows.slice(0, 200).forEach(function (r) { m = Math.max(m, Math.min(60, String(r[c] == null ? '' : r[c]).length)); }); return { wch: Math.max(6, m + 2) }; });
    ws['!autofilter'] = { ref: X.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rows.length, c: head.length - 1 } }) };
    var wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, judulSheet.substring(0, 31));
    X.writeFile(wb, nama);
  });
}
function namaFile193(dasar) { var b = [dasar], f = S.arTab === 'jurnal' || S.arTab === 'bk' ? S.f.ar : S.f.kd193 || {}; if (f.sj) b.push(String(f.sj).replace(/\s+/g, '')); if (f.tahun) b.push(f.tahun); if (f.status) b.push(f.status); return b.join('_') + '.xlsx'; }
function unduhRekap193() {
  var t = S.arTab, dl = function (p) { return p.catch(gagal); };
  toast('Menyiapkan rekap Excel…');
  if (t === 'jurnal' || t === 'bk') return dl(run('daftarArtikel', Object.assign({}, S.f.ar, { semua: 1, hal: 0 })).then(function (d) {
    var R = d.rows || [], bk = t === 'bk';
    var head = bk ? ['No', 'Tahun', 'Judul', 'Penulis', 'Dosen UIN (SIPENA)', 'Penerbit', 'ISBN', 'DOI', 'Tautan', 'Luaran Penelitian', 'Sumber', 'Status']
      : ['No', 'Tahun', 'Judul', 'Penulis', 'Dosen UIN (SIPENA)', 'Jurnal', 'ISSN', 'Scopus', 'WoS', 'Sinta', 'Indeks Lain', 'DOI', 'Tautan DOI', 'Tautan Artikel/Jurnal', 'Luaran Penelitian', 'Sumber', 'Status'];
    var rows = R.map(function (a, i) {
      var doi = String(a.DOI || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, ''), ld = doi ? 'https://doi.org/' + doi : '', lk = a.URL || a.Link_Jurnal || '';
      var st = a.Status === 'Tampil' ? 'Tampil di portal' : a.Status === 'Antre' ? 'Menunggu diperiksa' : a.Status;
      return bk ? [i + 1, a.Tahun, a.Judul, a.Penulis, a.Dosen_Cocok || '', a.Penerbit || a.Jurnal || '', a.ISBN_Buku || '', doi, ld || lk, a.Penelitian_ID ? 'Ya (' + a.Penelitian_ID + ')' : '', a.Sumber, st]
        : [i + 1, a.Tahun, a.Judul, a.Penulis, a.Dosen_Cocok || '', a.Jurnal || '', a.ISSN || ''].concat((function (o) { return [o.sc ? 'Scopus ' + o.sc : '', o.wosAda ? (o.wos ? 'WoS ' + o.wos : 'WoS') : '', o.si ? 'Sinta ' + o.si : '', o.lain.join('; ') || (o.sc || o.wosAda || o.si ? '' : 'Belum terindeks / lainnya')]; })(ix194Pecah(a.Status_Jurnal))).concat([doi, ld, lk, a.Penelitian_ID ? 'Ya (' + a.Penelitian_ID + ')' : '', a.Sumber, st]);
    });
    return tulisXlsx193(namaFile193(bk ? 'Rekap_Buku' : 'Rekap_Artikel_Jurnal'), bk ? 'Buku' : 'Artikel Jurnal', head, rows, bk ? [8] : [12, 13]).then(function () { toast(rows.length + ' baris diunduh.'); });
  }));
  var L = S.kdView193 || [];
  if (t === 'pb') return dl(tulisXlsx193(namaFile193('Rekap_Policy_Brief'), 'Policy Brief', ['No', 'Tahun', 'Judul', 'Penulis', 'Judul Penelitian', 'Instansi Sasaran', 'Tautan Terbitan', 'File PDF', 'PDF Tampil di Portal'],
    L.map(function (x, i) { return [i + 1, x.t, x.j, x.n || '', x.pj || '', x.ins || '', x.lk || '', (x.fl || [])[0] || '', x.pf || x.sp ? 'Ya' : 'Tidak']; }), [6, 7]).then(function () { toast(L.length + ' baris diunduh.'); }));
  if (t === 'hki' && S.f.kd193.seg === 'portal') return dl(tulisXlsx193(namaFile193('Rekap_HKI_Portal'), 'HKI', ['No', 'Tahun', 'Judul', 'Jenis HKI', 'Pencipta', 'Nomor', 'Tanggal', 'Sumber', 'Sertifikat'],
    L.map(function (x, i) { return [i + 1, x.t, x.j, x.jh || 'HKI', x.pc || '', x.no || '', x.tg || '', x.ot ? 'Outcome ' + x.ot : String(x.id).indexOf('HM') === 0 ? 'Data lama' : 'Output', (x.fl || [])[0] || '']; }), [8]).then(function () { toast(L.length + ' baris diunduh.'); }));
  var mk = t === 'mk', hk = t === 'hki';
  var head = ['No', 'Tahun', 'Tanggal', 'Dosen', 'Judul', 'Jenis'].concat(mk ? ['Forum', 'Penyelenggara', 'Tingkat'] : hk ? ['Jenis HKI', 'Nomor HKI', 'Pencipta'] : ['Media']).concat(['Tautan', 'Status', 'Alasan']);
  var rows = L.map(function (k, i) { return [i + 1, k.Tahun, k.Tanggal, k.Dosen, k.Judul, k.Jenis || ''].concat(mk ? [k.Forum || '', k.Penyelenggara || '', k.Tingkat || ''] : hk ? [k.Jenis_HKI || '', k.Nomor_HKI || '', k.Pencipta || ''] : [k.Media || '']).concat([k.Link || '', k.Status, k.Alasan || '']); });
  if (t === 'pop') (S.popOut193 || []).forEach(function (x) { rows.push([rows.length + 1, x.t, '', x.n || '', x.j, 'Artikel Populer (Output penelitian)', '', x.lk || '', 'Tampil', '']); });
  var nm = { pop: 'Artikel_Populer', opi: 'Opini', mk: 'Makalah', hki: 'HKI_Dosen' }[t];
  return dl(tulisXlsx193(namaFile193('Rekap_' + nm), nm.replace(/_/g, ' '), head, rows, [head.length - 3]).then(function () { toast(rows.length + ' baris diunduh.'); }));
}
/* ---- Beranda admin: kartu Total Publikasi Ilmiah ---- */
function isiKartuPub193() {
  if (!ada('kpub193')) return;
  run('hitungPublikasi193').then(function (r) {
    var el = ada('kpub193'); if (!el) return;
    el.querySelector('.v').textContent = (r.total || 0).toLocaleString('id-ID');
    el.querySelector('.n').innerHTML = '<span class="r193"><span>Artikel Jurnal</span><b>' + r.artikel.toLocaleString('id-ID') + '</b><span>Artikel Populer</span><b>' + r.populer + '</b><span>Opini</span><b>' + r.opini + '</b><span>Makalah</span><b>' + r.makalah + '</b><span>Buku</span><b>' + r.buku + '</b></span>';
  }).catch(function () { var el = ada('kpub193'); if (el) el.querySelector('.n').textContent = 'gagal dimuat'; });
}
function muatKaryaAdmin() {
  S.f.kd = S.f.kd || { status: '', kelompok: '', tahun: '', q: '' };
  var f = S.f.kd;
  run('daftarKaryaAdmin', f).then(function (d) {
    S.kd = d.rows;
    var seg = function (k, v, label) { return '<button class="' + (f[k] === v ? 'on' : '') + '" onclick="S.f.kd.' + k + '=\'' + v + '\';muatKaryaAdmin()">' + label + '</button>'; };
    var hit = d.hitung;
    $('kd-isi').innerHTML = '<p class="muted" style="margin-top:0;font-size:13px">Artikel Populer/Opini, Makalah, dan HKI yang diisi dosen sendiri. Tim Puslitpen bisa <b>menyembunyikan</b> (wajib alasan, dikirim ke dosen lewat email) atau <b>menampilkan</b> kembali. HKI yang tidak terbaca otomatis menunggu dicek di sini.</p>' +
      '<div class="lr-seg">' + seg('status', '', 'Semua (' + hit.semua + ')') + seg('status', 'Menunggu', 'Menunggu (' + (hit.Menunggu || 0) + ')') + seg('status', 'Tampil', 'Tampil (' + (hit.Tampil || 0) + ')') + seg('status', 'Disembunyikan', 'Disembunyikan (' + (hit.Disembunyikan || 0) + ')') + '</div>' +
      '<div class="lr-seg" style="margin-top:6px">' + seg('kelompok', '', 'Semua jenis') + seg('kelompok', 'populer', '🗞 Opini/Populer (' + (hit.populer || 0) + ')') + seg('kelompok', 'makalah', '🎤 Makalah (' + (hit.makalah || 0) + ')') + seg('kelompok', 'hki', '🏅 HKI (' + (hit.hki || 0) + ')') + '</div>' +
      '<div class="bar" style="margin-top:10px"><label class="f grow">Cari judul / nama dosen / media / nomor HKI<input class="i" id="kd-q" value="' + h(f.q) + '" onkeydown="if(event.key===\'Enter\'){S.f.kd.q=this.value;muatKaryaAdmin()}"></label><label class="f">Tahun<select class="i" onchange="S.f.kd.tahun=this.value;muatKaryaAdmin()">' + opsi(d.tahun, f.tahun, 'Semua tahun') + '</select></label></div>' +
      (d.rows.length ? '<div class="tbl-wrap"><table class="t"><thead><tr><th>Tanggal</th><th>Dosen</th><th>Judul</th><th>Jenis</th><th>Status</th><th></th></tr></thead><tbody>' + d.rows.map(function (k, i) {
        var jenis = k.Kelompok === 'hki' ? '🏅 ' + h(k.Jenis_HKI || 'HKI') + (k.Nomor_HKI ? '<br><span class="muted">No. ' + h(k.Nomor_HKI) + '</span>' : '') : k.Kelompok === 'makalah' ? '🎤 Makalah · ' + h(k.Tingkat) : '🗞 ' + h(k.Jenis);
        var ket = k.Kelompok === 'hki' ? h(k.Pencipta || '') + (k.Dibaca === 'YA' ? '' : ' · <span class="st warn">sertifikat tidak terbaca otomatis</span>') : k.Kelompok === 'makalah' ? h([k.Forum, k.Penyelenggara].filter(Boolean).join(' · ')) : h(k.Media || '');
        return '<tr><td style="white-space:nowrap">' + h(k.Tanggal) + '</td><td>' + h(k.Dosen) + '</td><td><b>' + h(k.Judul) + '</b><br><span class="muted">' + ket + (k.Link ? ' · <a target="_blank" rel="noopener" href="' + h(k.Link) + '">' + (k.Kelompok === 'hki' ? 'Sertifikat' : 'Buka') + ' ↗</a>' : '') + '</span></td><td>' + jenis + '</td>' +
          '<td>' + (k.Status === 'Tampil' ? '<span class="st ok">Tampil</span>' : k.Status === 'Menunggu' ? '<span class="st warn">Menunggu cek</span>' : '<span class="st err">Disembunyikan</span>' + (k.Alasan ? '<br><span class="muted" style="font-size:12px">' + h(k.Alasan) + '</span>' : '')) + '</td>' +
          '<td style="white-space:nowrap">' + (k.Status !== 'Tampil' ? '<button class="btn kecil primer" onclick="aturKaryaUI(' + i + ',true,this)">Tampilkan' + (k.Status === 'Menunggu' ? '' : ' lagi') + '</button> ' : '') + (k.Status !== 'Disembunyikan' ? '<button class="btn kecil" style="color:var(--err)" onclick="aturKaryaUI(' + i + ',false,this)">Sembunyikan</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="muted">Tidak ada data untuk pilihan ini.</p>');
  }).catch(gagal);
}
function aturKaryaUI(i, tampil, btn) {
  var k = S.kd[i];
  if (tampil) { btn.disabled = true; run('aturKarya', k.ID, true, '').then(function () { toast('Ditampilkan di portal.'); muatKaryaAdmin(); }).catch(function (e) { btn.disabled = false; gagal(e); }); return; }
  S.kdPilih = k;
  bukaModal('Sembunyikan dari portal?', '<p style="margin-top:0"><b>' + h(k.Judul) + '</b><br><span class="muted">' + h(k.Dosen) + '</span></p><label class="f">Alasan (dikirim ke dosen lewat email)' + wajib() + '<textarea class="i" id="kd-alasan" rows="2" placeholder="mis. Tautan tidak dapat dibuka publik / bukan karya dosen / isi tidak sesuai"></textarea></label>' +
    '<div style="display:flex;gap:8px;margin-top:10px"><button class="btn" style="color:var(--err)" id="kd-btn" onclick="kirimSembunyikan()">Sembunyikan</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
}
function kirimSembunyikan() {
  var a = ($('kd-alasan').value || '').trim(); if (!a) { toast('Tulis alasan.', true); return; }
  $('kd-btn').disabled = true;
  run('aturKarya', S.kdPilih.ID, false, a).then(function () { toast('Disembunyikan. Email dikirim ke dosen.'); tutupModal(); muatKaryaAdmin(); }).catch(function (e) { $('kd-btn').disabled = false; gagal(e); });
}

/* ---------- Peneliti: HKI Saya & usulan Outcome Artikel ---------- */
function formHkiSaya() {
  return '<div id="hk-form" style="display:none;margin-top:12px"><input type="hidden" id="hs-id"><div class="muted" style="font-size:13px;margin-bottom:8px">Untuk HKI Anda di luar luaran penelitian Litapdimas. HKI langsung tampil bila sertifikat terbaca dan nama Anda tercantum sebagai pencipta; selain itu tampil setelah dicek Tim Puslitpen.</div>' +
    formHkiHtml('hs', true) + '<div style="margin-top:14px"><button class="btn primer" id="hs-btn" onclick="simpanHkiSayaUI()">Simpan</button> <button class="btn" onclick="pilihTambahPub(\'\')">Batal</button></div></div>';
}
function simpanHkiSayaUI() {
  var o = isianHki('hs'); if (!o) return;
  o.ID = $('hs-id').value;
  if (!o.ID && !S.hkiBerkas.hs) { $('hs-err').textContent = 'Unggah sertifikat HKI (PDF).'; $('hs-err').style.display = 'block'; return; }
  var b = $('hs-btn'); b.disabled = true; b.textContent = 'Menyimpan…';
  run('simpanHkiSaya', o, S.hkiBerkas.hs || null).then(function (r) {
    toast(r.status === 'Tampil' ? 'Tersimpan dan langsung tampil di Profil Dosen Anda.' : r.status === 'Disembunyikan' ? 'Perubahan disimpan. HKI masih disembunyikan Tim Puslitpen.' : 'Tersimpan. Menunggu cek Tim Puslitpen' + (r.alasan ? ' (' + r.alasan + ')' : '') + '.');
    VIEWS.partikel();
  }).catch(function (e) { b.disabled = false; b.textContent = 'Simpan'; $('hs-err').textContent = e.message || e; $('hs-err').style.display = 'block'; });
}
function ubahHkiSaya(id) {
  var d = (S.karyaHki || []).filter(function (x) { return x.ID === id; })[0]; if (!d) return;
  pilihTambahPub('hk');
  isiFormHki('hs', { Jenis_HKI: d.Jenis_HKI, Jenis_Ciptaan: d.Jenis, Judul: d.Judul, Nomor_HKI: d.Nomor_HKI, Nomor_Permohonan: d.Nomor_Permohonan, Tanggal_Permohonan: d.Tanggal, Tanggal_Umum: d.Tanggal_Umum, Pencipta: d.Pencipta, Pemegang: d.Pemegang });
  $('hs-id').value = d.ID; $('hs-btn').textContent = 'Simpan perubahan'; $('hs-nf').textContent = 'Ganti sertifikat (opsional)';
  $('pub-kartu').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function kartuHkiSaya(karya, luaran) {
  var L = (karya || []).filter(function (k) { return k.Kelompok === 'hki'; }), O = luaran || [];
  S.karyaHki = L;
  if (!L.length && !O.length) return '';
  var stTampil = function (s) { return s === 'Tampil' ? '<span class="st ok">Tampil di portal</span>' : s === 'Menunggu' ? '<span class="st warn">Menunggu cek Tim Puslitpen</span>' : '<span class="st err">Disembunyikan Tim Puslitpen</span>'; };
  return '<div class="card"><h2 class="sec">HKI Saya (' + (L.length + O.length) + ')</h2>' +
    grupTahun180(O.map(function (x) { return { t: x.Tahun, html: '<div style="padding:10px 0;border-top:1px solid var(--garis)"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px"><span class="st abu">' + h(x.Tahun) + '</span><span class="st oc56">★ Luaran Penelitian</span><span class="st info">' + h(x.Jenis_HKI || 'HKI') + '</span></div><b>' + h(x.Judul) + '</b><br><span class="muted" style="font-size:13px">No. ' + h(x.Nomor_HKI || '-') + ' · ' + h(x.Kategori) + ' penelitian ' + h(x.Tahun_Penelitian) + ' (dikelola Tim Puslitpen)</span></div>' }; }).concat(
    L.map(function (k) {
      return { t: k.Tahun, html: '<div style="padding:10px 0;border-top:1px solid var(--garis)"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px"><span class="st abu">' + h(k.Tahun) + '</span><span class="st info">' + h(k.Jenis_HKI || 'HKI') + (k.Jenis ? ' · ' + h(k.Jenis) : '') + '</span>' + stTampil(k.Status) + '</div><b>' + h(k.Judul) + '</b><br><span class="muted" style="font-size:13px">No. ' + h(k.Nomor_HKI) + ' · ' + h(k.Pencipta) + (k.Link ? ' · <a target="_blank" rel="noopener" href="' + h(k.Link) + '">Sertifikat ↗</a>' : '') + '</span>' +
        (k.Status === 'Disembunyikan' && k.Alasan ? '<div class="note err" style="margin-top:6px">Alasan: ' + h(k.Alasan) + '</div>' : '') +
        '<div style="margin-top:6px;display:flex;gap:6px"><button class="btn" onclick="ubahHkiSaya(\'' + h(k.ID) + '\')">✏ Ubah</button><button class="btn" onclick="hapusKarya(\'' + h(k.ID) + '\',this)">Hapus</button></div></div>' };
    })), 'HKI') + '</div>';   // v1.80: per tahun
}
function usulanArtikelHtml(a) {
  var U = S.usul || { pen: [], list: [] };
  if (a.Jenis === 'Buku' || a.Status === 'Ditolak') return '';
  var milik = U.list.filter(function (x) { return x.Artikel_ID === a.ID; });
  var tunggu = milik.filter(function (x) { return x.Status === 'Menunggu'; })[0];
  if (tunggu) return '<div style="margin-top:6px"><span class="st warn">Usulan Outcome penelitian ' + h(tunggu.Tahun_Penelitian) + ' · menunggu penetapan Tim Puslitpen</span>' + (tunggu.Saya ? ' <a href="#" onclick="batalUsulan(\'' + h(tunggu.ID) + '\',this);return false">Batalkan usulan</a>' : '') + '</div>';
  var tolak = milik.filter(function (x) { return x.Status === 'Ditolak'; }).slice(-1)[0];
  if (a.Penelitian_ID || !U.pen.length) return tolak && !a.Penelitian_ID ? '<div class="note err" style="margin-top:6px">Usulan Outcome tidak dapat ditetapkan: ' + h(tolak.Alasan) + '</div>' : '';
  return (tolak ? '<div class="note err" style="margin-top:6px">Usulan Outcome sebelumnya tidak dapat ditetapkan: ' + h(tolak.Alasan) + '</div>' : '') +
    '<div style="margin-top:6px"><button class="btn kecil" onclick="bukaUsulan(\'' + h(a.ID) + '\')">📌 Usulkan sebagai Outcome</button></div><div id="us-' + h(a.ID) + '" class="usulan56" style="display:none"></div>';
}
function bukaUsulan(aid) {
  var el = $('us-' + aid);
  if (el.style.display === 'block') { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.innerHTML = '<b>📌 Usulkan sebagai Outcome penelitian</b><div class="muted" style="font-size:12.5px;margin:2px 0 6px">Penelitian 2020–2024 tempat Anda menjadi ketua/anggota dan belum punya Outcome Artikel. Tim Puslitpen yang menetapkan.</div>' +
    '<label class="f">Penelitian<select class="i" id="us-p-' + h(aid) + '" onchange="cekUsulan(\'' + h(aid) + '\')"><option value="">Pilih penelitian</option>' + S.usul.pen.map(function (p) { return '<option value="' + h(p.ID) + '">' + h(p.Tahun + ' · ' + (p.Klaster || '') + ' · ' + String(p.Judul || '').substring(0, 70) + ' (' + p.Peran + ')') + '</option>'; }).join('') + '</select></label>' +
    '<div id="us-c-' + h(aid) + '" style="margin:6px 0"></div><button class="btn kecil primer" id="us-b-' + h(aid) + '" onclick="kirimUsulan(\'' + h(aid) + '\')">Kirim usulan</button> <button class="btn kecil" onclick="bukaUsulan(\'' + h(aid) + '\')">Batal</button>';
}
function cekUsulan(aid) {
  var pid = $('us-p-' + aid).value, c = $('us-c-' + aid); c.innerHTML = '';
  if (!pid) return;
  c.innerHTML = '<span class="muted">Memeriksa…</span>';
  run('cekUsulanOutcome', aid, pid).then(function (r) { c.innerHTML = '<span class="muted" style="font-size:12.5px">Cek otomatis:</span> ' + chipCek(r); }).catch(function () { c.innerHTML = ''; });
}
function kirimUsulan(aid) {
  var pid = $('us-p-' + aid).value; if (!pid) { toast('Pilih penelitiannya.', true); return; }
  $('us-b-' + aid).disabled = true;
  run('usulkanOutcomeArtikel', aid, pid).then(function () { toast('Usulan terkirim. Tim Puslitpen akan menetapkan, dan Anda menerima email.'); VIEWS.partikel(); }).catch(function (e) { $('us-b-' + aid).disabled = false; gagal(e); });
}
function batalUsulan(id, el) {
  if (!confirm('Batalkan usulan Outcome ini?')) return;
  run('batalkanUsulanOutcome', id).then(function () { toast('Usulan dibatalkan.'); VIEWS.partikel(); }).catch(gagal);
}

function penPilihLama_(pen) {   // v1.56 (tidak dipakai lagi sejak v1.56.1)
  var L = (pen || []).filter(function (p) { return TAHUN_LAMA_UI.indexOf(String(p.Tahun)) < 0; });
  return L.concat(((S.usul || {}).pen || []).map(function (p) { return { ID: p.ID, Tahun: p.Tahun, Judul: p.Judul, usul: 1 }; }));
}
function peranBolehUI() {
  var p = S.init.user.peran;
  return p === 'Super Admin' ? ['Peneliti', 'Verifikator', 'Operator', 'Admin', 'Super Admin'] : p === 'Admin' ? ['Peneliti', 'Verifikator', 'Operator'] : ['Peneliti'];
}
function ketPeranUI() {
  var p = S.init.user.peran;
  return 'Verifikator dan Operator memiliki kewenangan sama dengan Admin, kecuali menu Pengaturan. ' + (p === 'Super Admin' ? 'Super Admin dapat menambah semua peran.' : p === 'Admin' ? 'Admin dapat menambah Verifikator, Operator, dan Peneliti.' : 'Anda dapat menambah akun Peneliti.');
}

/* ---------- v1.56.1: satu pilihan "Luaran dari penelitian" (usulan 2020–2024 digabung) ---------- */
function opsiPenOutcome(pen, pilih) {
  var biasa = (pen || []).filter(function (p) { return TAHUN_LAMA_UI.indexOf(String(p.Tahun)) < 0 || p.ID === pilih; }), U = (S.usul || {}).pen || [];
  return biasa.map(function (p) { return '<option value="' + h(p.ID) + '"' + (p.ID === pilih ? ' selected' : '') + '>' + h(p.Tahun + ' · ' + String(p.Revisi_Judul || p.Judul || '').substring(0, 80)) + '</option>'; }).join('') +
    (U.length ? '<optgroup label="Penelitian 2020–2024 · usulan, ditetapkan Tim Puslitpen">' + U.map(function (p) { return '<option value="' + h(p.ID) + '" data-usul="1">' + h(p.Tahun + ' · ' + String(p.Judul || '').substring(0, 70) + ' (' + String(p.Peran || '').toLowerCase() + ')') + '</option>'; }).join('') + '</optgroup>' : '');
}
function penPilih(pen) { return ((pen || []).filter(function (p) { return TAHUN_LAMA_UI.indexOf(String(p.Tahun)) < 0; })).concat((S.usul || {}).pen || []); }
function kontrolOutcome(a, pen) {
  var U = S.usul || { pen: [], list: [], tautan: {} }, milik = (U.list || []).filter(function (x) { return x.Artikel_ID === a.ID; });
  var tunggu = milik.filter(function (x) { return x.Status === 'Menunggu'; })[0];
  if (tunggu) return '<div style="margin-top:6px"><span class="st warn">Usulan Outcome penelitian ' + h(tunggu.Tahun_Penelitian) + ' · menunggu penetapan Tim Puslitpen</span>' + (tunggu.Saya ? ' <a href="#" onclick="batalUsulan(\'' + h(tunggu.ID) + '\',this);return false">Batalkan usulan</a>' : '') + '</div>';
  var t = a.Penelitian_ID && (U.tautan || {})[a.Penelitian_ID];
  if (t && t.lama) return '<div style="margin-top:6px"><span class="st oc56">★ Outcome penelitian ' + h(t.Tahun) + ' · ditetapkan Tim Puslitpen</span></div>';
  var tolak = !a.Penelitian_ID && milik.filter(function (x) { return x.Status === 'Ditolak'; }).slice(-1)[0];
  var biasa = (pen || []).filter(function (p) { return TAHUN_LAMA_UI.indexOf(String(p.Tahun)) < 0 || p.ID === a.Penelitian_ID; });
  if (!biasa.length && !(U.pen || []).length && !a.Penelitian_ID) return tolak ? '<div class="note err" style="margin-top:6px">Usulan Outcome tidak dapat ditetapkan: ' + h(tolak.Alasan) + '</div>' : '';
  return (tolak ? '<div class="note err" style="margin-top:6px">Usulan Outcome sebelumnya tidak dapat ditetapkan: ' + h(tolak.Alasan) + '</div>' : '') +
    '<label class="f" style="max-width:560px;margin-top:6px">Luaran (Outcome Artikel Jurnal) dari penelitian<select class="i" data-lama="' + h(a.Penelitian_ID || '') + '" onchange="ubahOutcome(\'' + h(a.ID) + '\', this)">' +
    '<option value="">— bukan luaran Litapdimas —</option>' + opsiPenOutcome(pen, a.Penelitian_ID) + '</select></label><div id="us-' + h(a.ID) + '" class="usulan56" style="display:none"></div>';
}
function ubahOutcome(aid, el) {
  var opt = el.options[el.selectedIndex], box = $('us-' + aid);
  if (opt && opt.getAttribute('data-usul')) {
    box.style.display = 'block';
    box.innerHTML = '<b>Usulkan sebagai Outcome penelitian ' + h(opt.textContent.split(' · ')[0]) + '?</b><div id="us-c-' + h(aid) + '" style="margin:6px 0"><span class="muted">Memeriksa…</span></div><div class="muted" style="font-size:12.5px">Tim Puslitpen yang menetapkan; Anda menerima email.</div>' +
      '<div style="margin-top:8px"><button class="btn kecil primer" id="us-b-' + h(aid) + '" onclick="kirimUsulanPilih(\'' + h(aid) + '\')">Kirim usulan</button> <button class="btn kecil" onclick="batalPilihUsulan(\'' + h(aid) + '\')">Batal</button></div>';
    run('cekUsulanOutcome', aid, el.value).then(function (r) { if (ada('us-c-' + aid)) $('us-c-' + aid).innerHTML = '<span class="muted" style="font-size:12.5px">Cek otomatis:</span> ' + chipCek(r); }).catch(function () { if (ada('us-c-' + aid)) $('us-c-' + aid).innerHTML = ''; });
    return;
  }
  box.style.display = 'none'; box.innerHTML = '';
  el.setAttribute('data-lama', el.value);
  tautkanArtikel(aid, el);
}
function batalPilihUsulan(aid) {
  var el = document.querySelector('select[onchange*="\'' + aid + '\'"]'); if (el) el.value = el.getAttribute('data-lama') || '';
  $('us-' + aid).style.display = 'none'; $('us-' + aid).innerHTML = '';
}
function kirimUsulanPilih(aid) {
  var el = document.querySelector('select[onchange*="\'' + aid + '\'"]'); if (!el || !el.value) return;
  $('us-b-' + aid).disabled = true;
  run('usulkanOutcomeArtikel', aid, el.value).then(function () { toast('Usulan terkirim. Tim Puslitpen akan menetapkan, dan Anda menerima email.'); VIEWS.partikel(); }).catch(function (e) { $('us-b-' + aid).disabled = false; gagal(e); });
}
/* =====================================================================================
 * v1.57 · Seminar & Reviewer (Nomine Proposal · Reviewer · Jadwal Seminar) · Pengumuman
 * ===================================================================================== */
var SEM_UI = { SP: 'Seminar Proposal', SA: 'Seminar Antara', SH: 'Seminar Hasil' };
var PAKET_UI = [['P', 'Penelitian'], ['PP', 'Pengabdian & Publikasi Ilmiah'], ['G', 'Gabungan']];
var JENIS_UI = { Penelitian: 'Penelitian', Pengabdian: 'Pengabdian', Publikasi: 'Publikasi Ilmiah' };
function chipJenis(j) { return j ? '<span class="jk57 ' + h(j) + '">' + h(JENIS_UI[j] || j) + '</span>' : '<span class="st warn">Belum dipilih</span>'; }
function js57(s) { return "'" + String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"; }
VIEWS.seminar = function () {
  S.f.sem = S.f.sem || { tab: 'nom', tahun: '', seminar: 'SP', q: '', jenis: '', klaster: '', fj: '', fk: '', fla: '', paket: 'G' };
  var f = S.f.sem;
  var tb = function (k, l) { return '<button class="tab' + (f.tab === k ? ' aktif' : '') + '" onclick="if(!cekTinggalJd())return;S.f.sem.tab=\'' + k + '\';VIEWS.seminar()">' + l + '</button>'; };
  setMain('<div class="tabs">' + tb('nom', 'Nomine Proposal') + tb('rev', 'Reviewer') + tb('jad', 'Jadwal Seminar') + tb('und', 'Undangan Seminar') + '</div><div id="sem-isi"><div class="loading">Memuat…</div></div>');
  if (f.tab === 'und') { S.f.la = S.f.la || { tab: 'la', tahun: '', kel: 'semua', klaster: '', jenis: 'SA', tahunU: '' }; $('sem-isi').innerHTML = '<div id="la-isi"><div class="loading">Memuat…</div></div>'; muatUndangan(); }   // v1.57.5: pindahan dari Laporan Antara
  else if (f.tab === 'rev') muatReviewer(); else if (f.tab === 'jad') muatJadwal(); else muatNomine();
};
function cekTinggalJd() { if (S.jdUbah && !confirm('Perubahan jadwal belum disimpan. Tinggalkan tanpa menyimpan?')) return false; S.jdUbah = false; return true; }
window.addEventListener('beforeunload', function (e) { if (S && S.jdUbah) { e.preventDefault(); e.returnValue = ''; } });
function pilihTahun57(list, val, fn) { return '<label class="f">Tahun Anggaran<select class="i" onchange="' + fn + '(this.value)">' + opsi(list, val) + '</select></label>'; }

/* ---------- Nomine ---------- */
/* v1.59: muatNomine dipindah ke bagian v1.59 (ikut memuat Penyerahan Proposal & PPT) */
function gambarNomine(hasil) {
  var d = S.nom, f = S.f.sem;
  if (!d || !ada('sem-isi')) return;
  var q = String(f.q || '').toLowerCase();
  var rows = d.rows.filter(function (r) { return (!f.jenis || (f.jenis === '-' ? !r.jenis : r.jenis === f.jenis)) && (!f.klaster || r.klaster === f.klaster) && (!q || (r.reg + ' ' + r.pengusul + ' ' + r.judul).toLowerCase().indexOf(q) >= 0); });
  if (f.fs && S.nomP) rows = rows.filter(function (r) { return selSerahNom(r).st === f.fs; });   // v1.59
  $('sem-isi').innerHTML = '<div class="note" style="font-size:13px">Nomine diunggah dari Excel Litapdimas (kolom: No, No. Register, Pengusul, Institusi, Judul, Klaster). Nomine <b>belum tentu penerima</b>; dipakai untuk jadwal Seminar Proposal dan tidak tampil di portal publik. <b>Jenis kegiatan</b> ditentukan dari nama <b>klaster</b> menurut daftar klaster di Pengaturan.</div>' +
    '<div class="card"><div class="bar" style="justify-content:space-between;align-items:end;gap:10px;flex-wrap:wrap">' + pilihTahun57(d.tahunList, d.tahun, 'muatNomine') +
    '<div class="muted" style="font-size:13px"><b>' + d.rows.length + '</b> nomine · ' + d.hit.Penelitian + ' Penelitian · ' + d.hit.Pengabdian + ' Pengabdian · ' + d.hit.Publikasi + ' Publikasi Ilmiah' + (d.hit.kosong ? ' · <b style="color:var(--warn)">' + d.hit.kosong + ' jenis belum dipilih</b>' : '') + '</div></div>' +
    '<div class="drop57"><b>⬆ Unggah Excel nomine dari Litapdimas</b> (.xlsx) untuk Tahun Anggaran ' + h(d.tahun) + '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px"><input type="file" id="nom-f" accept=".xlsx,.xls" class="i" style="max-width:300px"><button class="btn primer" onclick="unggahNomine(this)">Unggah</button></div>' +
    '<div class="muted" style="font-size:12.5px;margin-top:4px">Kolom dikenali dari judulnya. No. Register yang sudah ada diperbarui, tidak dobel.</div></div>' + (hasil || '') + '</div>' +
    kartuSerahNom() +
    '<div class="card"><div class="bar" style="gap:8px;flex-wrap:wrap;align-items:end"><label class="f" style="flex:1;min-width:200px">Cari<input class="i" id="nom-q" placeholder="No. Register / pengusul / judul" value="' + h(f.q) + '" oninput="S.f.sem.q=this.value;gambarNomine();var i=$(\'nom-q\');i.focus();i.setSelectionRange(i.value.length,i.value.length)"></label>' +
    '<label class="f">Jenis kegiatan<select class="i" onchange="S.f.sem.jenis=this.value;gambarNomine()"><option value="">Semua jenis kegiatan</option>' + ['Penelitian', 'Pengabdian', 'Publikasi'].map(function (j) { return '<option value="' + j + '"' + (f.jenis === j ? ' selected' : '') + '>' + JENIS_UI[j] + '</option>'; }).join('') + '<option value="-"' + (f.jenis === '-' ? ' selected' : '') + '>Belum dipilih</option></select></label>' +
    '<label class="f">Klaster<select class="i" onchange="S.f.sem.klaster=this.value;gambarNomine()">' + opsi(d.klaster, f.klaster, 'Semua klaster') + '</select></label>' +
    '<button class="btn xls" onclick="unduh(\'nomine\',\'xlsx\',{tahun:S.nom.tahun,jenis:S.f.sem.jenis===\'-\'?\'\':S.f.sem.jenis,klaster:S.f.sem.klaster})">⬇ Unduh Excel</button></div>' +
    (!d.rows.length ? '<div class="kosong">Belum ada nomine ' + h(d.tahun) + '. Unggah Excel dari Litapdimas.</div>' : !rows.length ? '<div class="kosong">Tidak ada nomine pada pilihan ini.</div>' :
      '<div class="tbl-wrap"><table class="t nom57' + (S.nomP ? ' serah159' : '') + '"><thead><tr><th>No</th><th>No. Register</th><th>Pengusul</th><th>Institusi</th><th>Judul</th><th>Klaster</th><th>Jenis kegiatan</th>' + (S.nomP ? '<th>Proposal (PDF)</th><th>PPT</th><th>Izin</th>' : '') + '<th></th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr' + (r.jenis ? '' : ' class="kuning57"') + '><td>' + h(r.no) + '</td><td class="nowrap">' + h(r.reg) + '</td><td>' + h(r.pengusul) + (r.akun ? ' <span class="st ok" title="' + h(r.namaAkun) + '">✓ akun</span>' : ' <span class="st abu">belum ada akun</span>') + '</td><td>' + h(r.institusi) + '</td><td>' + h(r.judul) + '</td><td>' + h(r.klaster) + '</td>' +
          '<td>' + (r.jenis && !r.manual ? chipJenis(r.jenis) : '<select class="i kecil57" onchange="aturJenisNomUI(' + js57(r.id) + ',this)"><option value="">Pilih…</option>' + ['Penelitian', 'Pengabdian', 'Publikasi'].map(function (j) { return '<option value="' + j + '"' + (r.jenis === j ? ' selected' : '') + '>' + JENIS_UI[j] + '</option>'; }).join('') + '</select>' + (r.manual ? '<div class="muted" style="font-size:11px">dipilih manual</div>' : '')) + '</td>' +
          (S.nomP ? (function () { var x = selSerahNom(r); return '<td>' + x.prop + '</td><td>' + x.ppt + '</td><td>' + x.aksi + '</td>'; })() : '') +
          '<td><button class="btn kecil bahaya" title="Hapus nomine" onclick="hapusNomUI(' + js57(r.id) + ',' + js57(r.reg) + ')">✕</button></td></tr>';
      }).join('') + '</tbody></table></div>') + '</div>';
}
function unggahNomine(btn) {
  bacaBerkas('nom-f').then(function (b) {
    if (!b) return toast('Pilih file Excel nomine.', true);
    btn.disabled = true; btn.textContent = 'Membaca Excel…';
    return run('imporNomine', S.nom.tahun, b).then(function (r) {
      btn.disabled = false; btn.textContent = 'Unggah';
      var hs = '<div class="note ' + (r.tanpaJenis || r.galat.length ? 'warn' : 'ok') + '" style="margin-top:10px">✓ <b>' + r.jumlah + '</b> baris terbaca · ' + r.baru + ' baru · ' + r.diperbarui + ' diperbarui · ' + r.akun + ' pengusul tersambung ke akun' + (r.kosong ? ' · ' + r.kosong + ' baris kosong dilewati' : '') +
        (r.tanpaJenis ? '<br>⚠ <b>' + r.tanpaJenis + ' klaster tidak dikenal</b> di daftar klaster ' + h(r.tahun) + ' (baris kuning): pilih jenis kegiatannya di tabel, atau tambahkan klasternya di Pengaturan lalu unggah ulang.' : '') +
        (r.galat.length ? '<br>' + r.galat.map(h).join('<br>') : '') + '</div>';
      return run('daftarNomine', S.nom.tahun).then(function (d) { S.nom = d; gambarNomine(hs); });
    });
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Unggah'; gagal(e); });
}
function aturJenisNomUI(id, el) {
  run('aturJenisNomine', id, el.value).then(function (r) { var x = S.nom.rows.filter(function (y) { return y.id === id; })[0]; if (x) { x.jenis = r.jenis; x.manual = !!r.jenis; } toast(r.jenis ? 'Jenis kegiatan: ' + JENIS_UI[r.jenis] : 'Jenis dikosongkan.'); muatNomine(); }).catch(gagal);
}
function hapusNomUI(id, reg) {
  if (!confirm('Hapus nomine No. Register ' + reg + ' dari daftar?')) return;
  run('hapusNomine', id).then(function () { toast('Nomine dihapus.'); muatNomine(); }).catch(gagal);
}

/* ---------- Reviewer ---------- */
function muatReviewer(t) {
  if (t) S.f.sem.tahun = t;
  run('daftarReviewer', S.f.sem.tahun).then(function (d) { S.rev = d; S.f.sem.tahun = d.tahun; gambarReviewer(); }).catch(gagal);
}
function gambarReviewer(form, tarik) {
  var d = S.rev; if (!d || !ada('sem-isi')) return;
  $('sem-isi').innerHTML = '<div class="note" style="font-size:13px">Reviewer per <b>Tahun Anggaran</b>. Tahun baru dimulai kosong; nama tahun sebelumnya bisa <b>ditarik</b>. Data tahun lama tetap tersimpan sebagai arsip. NIP & NIRN hanya terlihat oleh Tim Puslitpen (tidak dicetak di jadwal).</div>' +
    '<div class="card"><div class="bar" style="justify-content:space-between;align-items:end;gap:10px;flex-wrap:wrap">' + pilihTahun57(d.tahunList, d.tahun, 'muatReviewer') +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (d.tahunLain.length ? '<button class="btn" onclick="bukaTarikRev()">⤵ Tarik dari tahun lain…</button>' : '') + '<button class="btn primer" onclick="formRev()">+ Tambah Reviewer</button></div></div>' +
    '<div id="rev-form">' + (form || '') + '</div><div id="rev-tarik">' + (tarik || '') + '</div>' +
    (!d.rows.length ? '<div class="kosong">Belum ada reviewer ' + h(d.tahun) + '.' + (d.tahunLain.length ? ' Gunakan <b>⤵ Tarik dari tahun lain</b> untuk memakai nama tahun sebelumnya.' : '') + '</div>' :
      '<div class="tbl-wrap"><table class="t"><thead><tr><th>Nama bergelar</th><th>NIP</th><th>NIRN</th><th>Afiliasi</th><th>Bidang ilmu</th><th>Dipakai di</th><th></th></tr></thead><tbody>' +
      d.rows.map(function (r) {
        return '<tr><td><b>' + h(r.nama) + '</b></td><td>' + h(r.nip || '—') + '</td><td>' + h(r.nirn || '—') + '</td><td>' + h(r.afiliasi || '—') + '</td><td>' + h(r.bidang || '—') + '</td><td>' + (r.pakai.length ? r.pakai.map(function (p) { return '<span class="st abu">' + h(p) + '</span>'; }).join(' ') : '<span class="muted">—</span>') + '</td>' +
          '<td class="nowrap"><button class="btn kecil" onclick="formRev(' + js57(r.id) + ')">✏ Ubah</button> <button class="btn kecil bahaya" onclick="hapusRevUI(' + js57(r.id) + ',' + js57(r.nama) + ')">✕</button></td></tr>';
      }).join('') + '</tbody></table></div>') + '</div>';
}
function formRev(id) {
  var r = id ? S.rev.rows.filter(function (x) { return x.id === id; })[0] || {} : {};
  var i = function (k, l, v, w) { return '<label class="f' + (w ? ' ' + w : '') + '">' + l + '<input class="i" id="rv-' + k + '" value="' + h(v || '') + '"></label>'; };
  $('rev-form').innerHTML = '<div class="rev-form57"><b>' + (id ? 'Ubah reviewer' : 'Tambah reviewer ' + h(S.rev.tahun)) + '</b><div class="grid57">' + i('nama', 'Nama bergelar', r.nama, 'g2') + i('nip', 'NIP', r.nip) + i('nirn', 'NIRN', r.nirn) + i('afiliasi', 'Afiliasi', r.afiliasi) + i('bidang', 'Bidang ilmu', r.bidang) + '</div>' +
    '<div style="display:flex;gap:8px;margin-top:8px"><button class="btn primer" onclick="simpanRevUI(' + js57(id || '') + ',this)">Simpan</button><button class="btn" onclick="$(\'rev-form\').innerHTML=\'\'">Batal</button></div></div>';
  $('rv-nama').focus();
}
function simpanRevUI(id, btn) {
  var o = { id: id }; ['nama', 'nip', 'nirn', 'afiliasi', 'bidang'].forEach(function (k) { o[k] = $('rv-' + k).value; });
  btn.disabled = true;
  run('simpanReviewer', S.rev.tahun, o).then(function (d) { S.rev = d; toast('Reviewer tersimpan.'); gambarReviewer(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function hapusRevUI(id, nama) {
  if (!confirm('Hapus ' + nama + ' dari daftar reviewer ' + S.rev.tahun + '?')) return;
  run('hapusReviewer', id).then(function (d) { S.rev = d; toast('Reviewer dihapus.'); gambarReviewer(); }).catch(gagal);
}
function bukaTarikRev(dari) {
  var L = S.rev.tahunLain; dari = dari || L[0].tahun;
  $('rev-tarik').innerHTML = '<div class="rev-form57"><div class="muted">Memuat…</div></div>';
  run('reviewerTahunLain', dari).then(function (rows) {
    var sudah = {}; S.rev.rows.forEach(function (r) { sudah[String(r.nama).toLowerCase()] = 1; });
    $('rev-tarik').innerHTML = '<div class="rev-form57"><b>⤵ Tarik nama ke ' + h(S.rev.tahun) + ' dari</b> <select class="i kecil57" onchange="bukaTarikRev(this.value)">' + L.map(function (x) { return '<option value="' + h(x.tahun) + '"' + (x.tahun === dari ? ' selected' : '') + '>' + h(x.tahun) + ' (' + x.n + ')</option>'; }).join('') + '</select>' +
      '<div class="muted" style="font-size:12.5px;margin:4px 0 6px">Centang nama yang dipakai lagi. Data disalin; perubahan di ' + h(S.rev.tahun) + ' tidak mengubah arsip ' + h(dari) + '.</div>' +
      rows.map(function (r) { var ad = sudah[String(r.nama).toLowerCase()]; return '<label class="cek57"><input type="checkbox" value="' + h(r.id) + '"' + (ad ? ' disabled' : ' checked') + '> ' + h(r.nama) + (r.bidang ? ' <span class="muted">· ' + h(r.bidang) + '</span>' : '') + (ad ? ' <span class="st abu">sudah ada</span>' : '') + '</label>'; }).join('') +
      '<div style="display:flex;gap:8px;margin-top:8px"><button class="btn primer" onclick="tarikRevUI(' + js57(dari) + ',this)">Tarik nama terpilih</button><button class="btn" onclick="$(\'rev-tarik\').innerHTML=\'\'">Batal</button></div></div>';
  }).catch(gagal);
}
function tarikRevUI(dari, btn) {
  var ids = Array.prototype.slice.call(document.querySelectorAll('#rev-tarik input[type=checkbox]:checked')).map(function (x) { return x.value; });
  if (!ids.length) return toast('Centang nama yang akan ditarik.', true);
  btn.disabled = true;
  run('tarikReviewer', dari, S.rev.tahun, ids).then(function (d) { S.rev = d; toast(d.ditarik + ' nama ditarik' + (d.dilewati ? ', ' + d.dilewati + ' sudah ada' : '') + '.'); gambarReviewer(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}

/* ---------- Jadwal: susun ---------- */
function muatJadwal(t, s) {
  if (t) S.f.sem.tahun = t;
  if (s) S.f.sem.seminar = s;
  run('dataJadwal', S.f.sem.tahun, S.f.sem.seminar).then(function (d) {
    S.jd = d; S.f.sem.tahun = d.tahun;
    S.jdK = JSON.parse(JSON.stringify(d.kelas)); S.jdSet = JSON.parse(JSON.stringify(d.set)); S.jdPilih = {}; S.jdUbah = false;
    S.jdCalon = {}; d.calon.forEach(function (c) { S.jdCalon[c.reg] = c; });
    S.jdRev = {}; d.reviewer.forEach(function (r) { S.jdRev[r.id] = r; });
    gambarJadwal();
  }).catch(gagal);
}
function gantiSeminarJd(s) { if (!cekTinggalJd()) return; S.f.sem.fla = ''; muatJadwal(null, s); }
function gantiTahunJd(t) { if (!cekTinggalJd()) return; muatJadwal(t); }
function ubahJd() { S.jdUbah = true; var b = $('jd-simpan'); if (b) b.classList.add('denyut57'); var n = $('jd-belum'); if (n) n.style.display = ''; }
function terpakaiJd() { var m = {}; S.jdK.forEach(function (k) { k.peserta.forEach(function (r) { m[r] = k.kelas; }); }); return m; }
function cocokFilterJd(c) {
  var f = S.f.sem;
  if (f.fj === 'P' && c.jenis !== 'Penelitian') return false;
  if (f.fj === 'PP' && !(c.jenis === 'Pengabdian' || c.jenis === 'Publikasi')) return false;
  if (f.fj === '-' && c.jenis) return false;
  if (f.fk && c.klaster !== f.fk) return false;
  if (f.fla && c.la !== f.fla) return false;
  return true;
}
function gambarJadwal() {
  var d = S.jd, f = S.f.sem; if (!d || !ada('sem-isi')) return;
  var pakai = terpakaiJd(), belum = d.calon.filter(function (c) { return !pakai[c.reg]; }), tampil = belum.filter(cocokFilterJd);
  var kl = {}; d.calon.forEach(function (c) { if (c.klaster) kl[c.klaster] = 1; });
  var sumber = d.seminar === 'SP' ? 'Peserta diambil dari <b>Nomine Proposal</b> ' + h(d.tahun) + '.' : d.seminar === 'SA' ? 'Peserta: semua penelitian DIPA UIN Ar-Raniry tahun ' + h(d.tahun) + ', dengan kode <b>Laporan Antara Lengkap/Belum</b>.' : 'Peserta Seminar Hasil hanya dari peserta <b>Seminar Antara</b> ' + h(d.tahun) + '.';
  var seg = Object.keys(SEM_UI).map(function (k) { return '<button class="seg57' + (d.seminar === k ? ' on' : '') + '" onclick="gantiSeminarJd(\'' + k + '\')">' + SEM_UI[k] + '</button>'; }).join('');
  var kosongCalon = !d.calon.length ? (d.seminar === 'SP' ? 'Belum ada Nomine Proposal ' + h(d.tahun) + '. Unggah dulu di tab Nomine Proposal.' : d.seminar === 'SH' ? 'Jadwal Seminar Antara ' + h(d.tahun) + ' belum disimpan.' : 'Belum ada penelitian ' + h(d.tahun) + ' (DIPA UIN Ar-Raniry).') : '';
  $('sem-isi').innerHTML = '<div class="card"><div class="bar" style="justify-content:space-between;align-items:end;gap:10px;flex-wrap:wrap"><div style="display:flex;gap:10px;align-items:end;flex-wrap:wrap">' + pilihTahun57(d.tahunList, d.tahun, 'gantiTahunJd') + '<div class="segs57">' + seg + '</div></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (d.seminar === 'SH' ? '<button class="btn" onclick="salinSaUI(false)"' + (d.adaSA ? '' : ' disabled title="Simpan dulu jadwal Seminar Antara"') + '>⤵ Salin dari Seminar Antara</button>' : '') +
    '<button class="btn primer" id="jd-simpan" onclick="simpanJdUI(this)">💾 Simpan jadwal</button><button class="btn" onclick="pratinjauJdUI(this)"' + (S.jdK.length ? '' : ' disabled') + '>👁 Pratinjau</button></div></div>' +
    '<div class="muted" style="font-size:12.5px;margin-top:8px">' + sumber + ' Satu No. Registrasi hanya boleh di satu kelas. Jadwal <b>tidak tampil di portal publik</b>.' + (d.set.diubah ? ' Terakhir disimpan ' + h(d.set.diubah) + '.' : '') + '</div>' +
    '<div class="note warn" id="jd-belum" style="display:' + (S.jdUbah ? '' : 'none') + ';margin-top:8px;font-size:13px">Ada perubahan yang belum disimpan.</div></div>' +
    '<div class="lay57"><div>' + S.jdK.map(kartuKelasJd).join('') + '<button class="btn" onclick="tambahKelasJd()">+ Tambah kelas</button></div>' +
    '<div><div class="card calon57"><b>Belum masuk kelas (' + belum.length + ')</b>' +
    (kosongCalon ? '<div class="kosong">' + kosongCalon + '</div>' :
      '<div class="bar" style="gap:6px;flex-wrap:wrap;margin:8px 0"><select class="i kecil57" onchange="S.f.sem.fj=this.value;gambarJadwal()"><option value="">Semua jenis kegiatan</option><option value="P"' + (f.fj === 'P' ? ' selected' : '') + '>Penelitian</option><option value="PP"' + (f.fj === 'PP' ? ' selected' : '') + '>Pengabdian & Publikasi Ilmiah</option>' + (d.seminar === 'SP' ? '<option value="-"' + (f.fj === '-' ? ' selected' : '') + '>Jenis belum dipilih</option>' : '') + '</select>' +
      '<select class="i kecil57" onchange="S.f.sem.fk=this.value;gambarJadwal()">' + opsi(Object.keys(kl).sort(), f.fk, 'Semua klaster') + '</select>' +
      (d.seminar !== 'SP' ? '<select class="i kecil57" onchange="S.f.sem.fla=this.value;gambarJadwal()"><option value="">Lap. Antara: semua</option><option value="Lengkap"' + (f.fla === 'Lengkap' ? ' selected' : '') + '>Lengkap</option><option value="Belum"' + (f.fla === 'Belum' ? ' selected' : '') + '>Belum</option></select>' : '') + '</div>' +
      (!tampil.length ? '<div class="kosong" style="padding:14px">' + (belum.length ? 'Tidak ada pada saringan ini.' : 'Semua calon sudah masuk kelas.') + '</div>' :
        '<div class="tbl-wrap calon-t57"><table class="t"><thead><tr><th><input type="checkbox" title="Pilih semua" onchange="pilihSemuaJd(this.checked)"></th><th>No. Registrasi</th><th>Ketua · Klaster</th>' + (d.seminar !== 'SP' ? '<th>Lap. Antara</th>' : '') + '</tr></thead><tbody>' +
        tampil.map(function (c) { return '<tr><td><input type="checkbox" ' + (S.jdPilih[c.reg] ? 'checked ' : '') + 'onchange="S.jdPilih[\'' + c.reg + '\']=this.checked;hitPilihJd()"></td><td class="nowrap">' + h(c.reg) + '</td><td>' + h(c.nama) + '<br><span class="muted" style="font-size:12px">' + h(c.klaster || '-') + ' · ' + (c.jenis ? h(JENIS_UI[c.jenis]) : '<b style="color:var(--warn)">jenis belum dipilih</b>') + '</span></td>' + (d.seminar !== 'SP' ? '<td>' + kodeLa57(c.la) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div>') +
      '<div class="bar" style="gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center"><span class="muted" id="jd-npilih">' + Object.keys(S.jdPilih).filter(function (k) { return S.jdPilih[k] && !pakai[k]; }).length + ' dipilih →</span><select class="i kecil57" id="jd-tujuan">' + S.jdK.map(function (k, i) { return '<option value="' + i + '">Kelas ' + h(k.kelas) + '</option>'; }).join('') + '</select><button class="btn primer kecil" onclick="masukkanJd()"' + (S.jdK.length ? '' : ' disabled') + '>Masukkan</button></div>' +
      '<div class="muted" style="font-size:12.5px;margin-top:6px">atau <button class="btn kecil" onclick="bagiOtomatisJd()"' + (S.jdK.length ? '' : ' disabled') + '>Bagi otomatis per klaster</button> — calon yang tampil (sesuai saringan) dibagi rata ke kelas yang ada; satu klaster tetap satu kelas.</div>') + '</div>' +
    '<div class="card"><b>Bagian penutup</b> <span class="muted" style="font-size:12.5px">(berlaku untuk semua kelas)</span>' +
    '<label class="f" style="margin-top:8px">NB <span class="muted" style="font-weight:400">(satu butir per baris)</span><textarea class="i" rows="5" oninput="S.jdSet.nb=this.value;ubahJd()">' + h(S.jdSet.nb) + '</textarea></label>' +
    '<div class="grid57" style="margin-top:8px"><label class="f">Tanggal surat<input class="i" type="date" value="' + h(S.jdSet.tgl) + '" onchange="S.jdSet.tgl=this.value;ubahJd()"></label>' +
    '<label class="f g2">Penandatangan <span class="muted" style="font-weight:400">(dari Master Penandatangan)</span><select class="i" onchange="S.jdSet.ttd=this.value;ubahJd()">' + (d.ttd.length ? '' : '<option value="">— isi Master Penandatangan di Pengaturan —</option>') + d.ttd.map(function (t) { return '<option value="' + h(t.id) + '"' + (t.id === S.jdSet.ttd ? ' selected' : '') + '>' + h(t.label) + '</option>'; }).join('') + '</select></label></div>' +
    '<label class="cek57" style="margin-top:10px"><input type="checkbox"' + (S.jdSet.tampil ? ' checked' : '') + ' onchange="S.jdSet.tampil=this.checked;ubahJd()"> <b>Tampilkan di akun peneliti</b> <span class="muted">(tanggal, kelas, Zoom, dan unduh jadwal kelasnya)</span></label>' +
    '<div class="muted" style="font-size:12.5px;margin-top:6px">Tanda tangan elektronik berupa QR yang dapat diverifikasi di portal (tanpa "dto.").</div></div></div></div>' +
    '<div id="jd-prev"></div>';
}
function kodeLa57(la) { return la === 'Lengkap' ? '<span class="st ok">Lengkap</span>' : la === 'Belum' ? '<span class="st warn">Belum</span>' : '<span class="muted">—</span>'; }
function kartuKelasJd(k, i) {
  var d = S.jd, sudahRev = {}; k.rev.forEach(function (r) { sudahRev[r] = 1; });
  var inp = function (f, l, tipe, w, ph) { return '<label class="f' + (w ? ' ' + w : '') + '">' + l + '<input class="i" ' + (tipe ? 'type="' + tipe + '" ' : '') + (ph ? 'placeholder="' + ph + '" ' : '') + 'value="' + h(k[f] || '') + '" oninput="S.jdK[' + i + '].' + f + '=this.value;ubahJd()"></label>'; };
  return '<div class="card kelas57"><div class="bar" style="justify-content:space-between;align-items:center"><label class="f" style="flex-direction:row;align-items:center;gap:6px"><span style="font-size:15px">Kelas</span><input class="i" style="width:80px;font-weight:700" value="' + h(k.kelas) + '" onchange="gantiNamaKelasJd(' + i + ',this.value)"></label>' + tandaKelasJd(k) + '<span class="muted">' + k.peserta.length + ' peserta</span>' +
    '<button class="btn kecil bahaya" onclick="hapusKelasJd(' + i + ')" title="Hapus kelas (peserta kembali ke daftar belum masuk kelas)">Hapus kelas</button></div>' +
    '<div class="grid57" style="margin-top:8px">' + inp('tanggal', 'Hari/Tanggal', 'date') + inp('waktu', 'Waktu', '', '', '08.30 WIB s.d Selesai') + inp('ruang', 'Ruang', '', '', 'A') + inp('mid', 'Meeting ID') + inp('zoom', 'Link Zoom', 'url', 'g3', 'https://…zoom.us/j/…') +
    '<label class="f g3">Narasumber (reviewer ' + h(d.tahun) + ')<div class="chips57">' + k.rev.map(function (id, j) { var r = S.jdRev[id]; return '<span class="chip57">' + h(r ? r.nama : '(reviewer dihapus)') + ' <button title="Keluarkan" onclick="S.jdK[' + i + '].rev.splice(' + j + ',1);ubahJd();gambarJadwal()">✕</button></span>'; }).join('') +
    '<select class="i kecil57" onchange="if(this.value){S.jdK[' + i + '].rev.push(this.value);ubahJd();gambarJadwal()}"><option value="">' + (d.reviewer.length ? '+ pilih reviewer' : 'Belum ada reviewer ' + h(d.tahun) + ' (tab Reviewer)') + '</option>' + d.reviewer.filter(function (r) { return !sudahRev[r.id]; }).map(function (r) { return '<option value="' + h(r.id) + '">' + h(r.nama) + (r.bidang ? ' · ' + h(r.bidang) : '') + '</option>'; }).join('') + '</select></div></label></div>' +
    (k.peserta.length ? '<div class="tbl-wrap" style="margin-top:8px"><table class="t"><thead><tr><th>No</th><th>No. Registrasi</th><th>Ketua · Klaster</th>' + (d.seminar !== 'SP' ? '<th>Lap. Antara</th>' : '') + '<th></th></tr></thead><tbody data-urut="jd:' + i + '">' +
      k.peserta.map(function (reg, j) { var c = S.jdCalon[reg] || { nama: '(tidak lagi menjadi calon)', klaster: '' };
        return '<tr data-u><td class="nou1594">' + pg1594() + no1594(j + 1) + '</td><td class="nowrap">' + h(reg) + '</td><td>' + h(c.nama) + '<br><span class="muted" style="font-size:12px">' + h(c.klaster || '-') + (c.jenis ? ' · ' + h(JENIS_UI[c.jenis]) : '') + '</span></td>' + (d.seminar !== 'SP' ? '<td>' + kodeLa57(c.la) + '</td>' : '') +
          '<td class="nowrap">' + tbUrut1594('jd', j, k.peserta.length) + '<button class="btn kecil bahaya" title="Keluarkan dari kelas" onclick="S.jdK[' + i + '].peserta.splice(' + j + ',1);ubahJd();gambarJadwal()">✕</button></td></tr>'; }).join('') + '</tbody></table></div>'
      : '<div class="kosong" style="padding:12px">Belum ada peserta. Pilih dari daftar "Belum masuk kelas".</div>') + '</div>';
}
function tandaKelasJd(k) {   // v1.57.4
  var t = String(k.tanggal || ''), ini = S.jd.hariIni || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return '';
  if (t < ini) return '<span class="st abu">✓ Selesai · arsip</span>';
  if (t === ini) return '<span class="st warn">Hari ini</span>';
  var n = Math.round((Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)) - Date.UTC(+ini.slice(0, 4), +ini.slice(5, 7) - 1, +ini.slice(8, 10))) / 86400000);
  return '<span class="st info">Akan datang · ' + n + ' hari lagi</span>';
}
function tambahKelasJd() {
  var ada0 = {}; S.jdK.forEach(function (k) { ada0[String(k.kelas).toUpperCase()] = 1; });
  var n = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(function (x) { return !ada0[x]; })[0] || String(S.jdK.length + 1);
  var akhir = S.jdK[S.jdK.length - 1] || {};
  S.jdK.push({ kelas: n, tanggal: akhir.tanggal || '', waktu: akhir.waktu || '', ruang: n, zoom: '', mid: '', rev: [], peserta: [] });
  ubahJd(); gambarJadwal();
}
function hapusKelasJd(i) {
  var k = S.jdK[i];
  if (k.peserta.length && !confirm('Hapus Kelas ' + k.kelas + '? ' + k.peserta.length + ' peserta kembali ke daftar "Belum masuk kelas".')) return;
  S.jdK.splice(i, 1); ubahJd(); gambarJadwal();
}
function gantiNamaKelasJd(i, v) {
  v = String(v || '').trim();
  if (!v) { toast('Nama kelas tidak boleh kosong.', true); gambarJadwal(); return; }
  if (S.jdK.some(function (k, j) { return j !== i && String(k.kelas).toLowerCase() === v.toLowerCase(); })) { toast('Nama kelas "' + v + '" sudah dipakai.', true); gambarJadwal(); return; }
  S.jdK[i].kelas = v; ubahJd(); gambarJadwal();
}
function geserJd(i, j, a) { var p = S.jdK[i].peserta, x = p[j]; p[j] = p[j + a]; p[j + a] = x; ubahJd(); gambarJadwal(); }
function hitPilihJd() { var p = terpakaiJd(), n = Object.keys(S.jdPilih).filter(function (k) { return S.jdPilih[k] && !p[k]; }).length; if (ada('jd-npilih')) $('jd-npilih').textContent = n + ' dipilih →'; }
function pilihSemuaJd(b) { var p = terpakaiJd(); S.jd.calon.filter(function (c) { return !p[c.reg] && cocokFilterJd(c); }).forEach(function (c) { S.jdPilih[c.reg] = b; }); gambarJadwal(); }
function masukkanJd() {
  var p = terpakaiJd(), i = Number($('jd-tujuan').value), regs = S.jd.calon.filter(function (c) { return S.jdPilih[c.reg] && !p[c.reg]; }).map(function (c) { return c.reg; });
  if (!regs.length) return toast('Centang peserta yang akan dimasukkan.', true);
  regs.forEach(function (r) { S.jdK[i].peserta.push(r); delete S.jdPilih[r]; });
  toast(regs.length + ' peserta masuk Kelas ' + S.jdK[i].kelas + '.'); ubahJd(); gambarJadwal();
}
function bagiOtomatisJd() {
  var p = terpakaiJd(), grup = {}, urut = [];
  S.jd.calon.filter(function (c) { return !p[c.reg] && cocokFilterJd(c); }).forEach(function (c) { var k = c.klaster || '-'; if (!grup[k]) { grup[k] = []; urut.push(k); } grup[k].push(c.reg); });
  if (!urut.length) return toast('Tidak ada calon pada saringan ini.', true);
  urut.sort(function (a, b) { return grup[b].length - grup[a].length; });
  urut.forEach(function (k) { var min = 0; S.jdK.forEach(function (x, j) { if (x.peserta.length < S.jdK[min].peserta.length) min = j; }); grup[k].forEach(function (r) { S.jdK[min].peserta.push(r); }); });
  toast('Calon dibagi ke ' + S.jdK.length + ' kelas (per klaster). Periksa lalu simpan.'); ubahJd(); gambarJadwal();
}
function isianJd() { return { set: S.jdSet, kelas: S.jdK.map(function (k) { return { id: k.id, kelas: k.kelas, tanggal: k.tanggal, waktu: k.waktu, ruang: k.ruang, zoom: k.zoom, mid: k.mid, rev: k.rev, peserta: k.peserta }; }) }; }
function simpanJdUI(btn, lanjut) {
  btn.disabled = true; var l = btn.textContent; btn.textContent = 'Menyimpan…';
  return run('simpanJadwal', S.jd.tahun, S.jd.seminar, isianJd()).then(function (d) {
    btn.disabled = false; btn.textContent = l; S.jdUbah = false;
    S.jd = d; S.jdK = JSON.parse(JSON.stringify(d.kelas)); S.jdSet = JSON.parse(JSON.stringify(d.set)); S.jdCalon = {}; d.calon.forEach(function (c) { S.jdCalon[c.reg] = c; });
    toast('Jadwal ' + SEM_UI[d.seminar] + ' ' + d.tahun + ' tersimpan.' + (d.set.tampil ? ' Tampil di akun peneliti.' : ''));
    gambarJadwal(); if (lanjut) lanjut();
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function salinSaUI(timpa) {
  run('salinJadwalAntara', S.jd.tahun, timpa).then(function (d) {
    if (d.perluTimpa) { if (confirm('Jadwal Seminar Hasil ' + S.jd.tahun + ' sudah ada. Ganti dengan salinan Seminar Antara?\n\nKelas, peserta, dan narasumber disalin; tanggal, Link Zoom, dan Meeting ID dikosongkan untuk diisi ulang.')) salinSaUI(true); return; }
    toast('Disalin dari Seminar Antara. Isi tanggal, Zoom, dan Meeting ID, lalu simpan.'); muatJadwal();
  }).catch(gagal);
}

/* ---------- Jadwal: pratinjau (bisa diketik) ---------- */
function pratinjauJdUI(btn) {
  var buka = function () { S.f.sem.paket = S.f.sem.paket || 'G'; muatPrevJd(); };
  if (S.jdUbah || !S.jd.set.diubah) return simpanJdUI($('jd-simpan'), buka);
  buka();
}
function muatPrevJd() {
  $('jd-prev').innerHTML = '<div class="card"><div class="loading">Menyusun pratinjau…</div></div>';
  $('jd-prev').scrollIntoView({ behavior: 'smooth' });
  run('pratinjauJadwal', S.jd.tahun, S.jd.seminar, S.f.sem.paket).then(function (d) { S.prev = d; S.prevUbah = false; gambarPrevJd(); }).catch(gagal);
}
function ed57(kunci, teks, tag, gaya) { tag = tag || 'span'; return '<' + tag + ' contenteditable="true" spellcheck="false" data-u="' + h(kunci) + '" oninput="this.setAttribute(\'data-ubah\',1);S.prevUbah=true"' + (gaya ? ' style="' + gaya + '"' : '') + '>' + h(teks) + '</' + tag + '>'; }
function gambarPrevJd() {
  var d = S.prev, f = S.f.sem, nbL = String(d.nb || '').split('\n').filter(function (x) { return x.trim(); }).map(function (x, i) { x = x.trim(); return /^\d+\./.test(x) ? x : (i + 1) + '. ' + x; });
  var kls = {}; d.halaman.forEach(function (p) { kls[p.kelasId] = p.kelas; });
  var pilihK = f.prevKelas && kls[f.prevKelas] ? f.prevKelas : '';
  var hal = d.halaman.filter(function (p) { return !pilihK || p.kelasId === pilihK; });
  var nHal = {}; d.halaman.forEach(function (p) { nHal[p.kelasId] = (nHal[p.kelasId] || 0) + 1; });
  $('jd-prev').innerHTML = '<div class="card prev-bar57"><div><b>Pratinjau Schedul ' + h(SEM_UI[d.seminar]) + ' ' + h(d.tahun) + '</b><div class="muted" style="font-size:12.5px">Teks bergaris putus-putus bisa diketik langsung. Perubahan disimpan saat <b>Simpan perubahan</b> atau <b>Unduh PDF</b>. Satu kelas = satu halaman (bila panjang, berlanjut); halaman penandatangan tidak pernah berdiri sendiri.</div></div>' +
    '<div class="segs57">' + PAKET_UI.map(function (x) { return '<button class="seg57' + (d.paket === x[0] ? ' on' : '') + '" onclick="gantiPaketJd(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><select class="i kecil57" onchange="S.f.sem.prevKelas=this.value;gambarPrevJd()"><option value="">Semua kelas</option>' + Object.keys(kls).map(function (k) { return '<option value="' + h(k) + '"' + (k === pilihK ? ' selected' : '') + '>Kelas ' + h(kls[k]) + '</option>'; }).join('') + '</select>' +
    '<button class="btn" onclick="kembalikanJdUI()"' + (d.ubah && Object.keys(d.ubah).length ? '' : ' disabled') + '>↺ Kembalikan isi awal</button><button class="btn" onclick="simpanPrevJdUI(this)">💾 Simpan perubahan</button><button class="btn pdf" onclick="unduhPdfJdUI(this)">⬇ Unduh PDF</button><button class="btn" onclick="$(\'jd-prev\').innerHTML=\'\'">✕ Tutup</button></div></div>' +
    (!d.halaman.length ? '<div class="kosong">Tidak ada peserta pada paket ' + h(PAKET_UI.filter(function (x) { return x[0] === d.paket; })[0][1]) + '.</div>' :
      hal.map(function (p) {
        var k = p.kepala;
        return '<div class="hal57"><div class="hal57-ket">Kelas ' + h(p.kelas) + ' · halaman ' + p.ke + ' dari ' + nHal[p.kelasId] + (p.pindah ? ' · <b>nomor terakhir halaman sebelumnya dipindah ke sini agar tanda tangan tidak sendirian</b>' : '') + '</div><div class="kertas57">' +
          (p.awal ? '<div class="jdl57">' + ed57('judul', d.judul[0], 'div') + '<div>' + h(d.judul[1]) + '</div><div>' + h(d.judul[2]) + '</div></div>' +
            '<table class="kp57"><tr><td style="width:105px">Hari/ Tanggal</td><td>: ' + ed57('k|' + p.kelasId + '|hari', k.hari) + '</td><td style="width:38%">Narasumber:</td></tr>' +
            '<tr><td>Waktu</td><td>: ' + ed57('k|' + p.kelasId + '|waktu', k.waktu) + '</td><td rowspan="3">' + ed57('k|' + p.kelasId + '|nara', (k.nara || []).join('\n'), 'div', 'white-space:pre-line') + '</td></tr>' +
            '<tr><td>Ruang</td><td>: ' + ed57('k|' + p.kelasId + '|ruang', k.ruang || p.kelas) + '</td></tr>' +
            '<tr><td>Link Zoom</td><td>: ' + ed57('k|' + p.kelasId + '|zoom', k.zoom || '-', 'span', 'color:#1D4ED8') + '</td></tr>' +
            '<tr><td></td><td></td><td>Meeting ID: ' + ed57('k|' + p.kelasId + '|mid', k.mid || '') + '</td></tr></table>' : '') +
          '<table class="tj57"><thead><tr><th style="width:4%">NO</th><th style="width:12%">NO. REGISTRASI</th><th style="width:26%">KETUA PENELITI/ PELAKSANA</th><th style="width:35%">JUDUL</th><th style="width:23%">KLASTER</th></tr></thead><tbody>' +
          p.rows.map(function (r) { return '<tr><td class="c">' + r.no + '</td><td class="c">' + h(r.reg) + '</td><td>' + ed57('b|' + r.reg + '|nama', r.nama) + '</td><td>' + ed57('b|' + r.reg + '|judul', r.judul) + '</td><td>' + h(r.klaster) + '</td></tr>'; }).join('') + '</tbody></table>' +
          (p.ttd ? '<div class="ttd57"><div><b>NB</b>' + ed57('nb', nbL.join('\n'), 'div', 'white-space:pre-line') + '</div><div>' + ed57('tgl', d.ttd.tgl, 'div') + d.ttd.baris.map(function (b) { return '<div>' + h(b) + '</div>'; }).join('') +
            '<div class="qr57"><svg viewBox="0 0 21 21" width="58" height="58"><rect width="21" height="21" fill="#fff"/><g fill="#111"><rect x="1" y="1" width="6" height="6"/><rect x="14" y="1" width="6" height="6"/><rect x="1" y="14" width="6" height="6"/><rect x="2" y="2" width="4" height="4" fill="#fff"/><rect x="15" y="2" width="4" height="4" fill="#fff"/><rect x="2" y="15" width="4" height="4" fill="#fff"/><rect x="3" y="3" width="2" height="2"/><rect x="16" y="3" width="2" height="2"/><rect x="3" y="16" width="2" height="2"/><rect x="9" y="3" width="2" height="3"/><rect x="8" y="9" width="5" height="2"/><rect x="14" y="10" width="2" height="3"/><rect x="10" y="14" width="2" height="5"/><rect x="15" y="15" width="4" height="2"/></g></svg><span>QR tanda tangan elektronik<br>(dibuat saat PDF diunduh)</span></div>' +
            '<div><b>' + h(d.ttd.nama) + '</b></div>' + (d.ttd.ada ? '' : '<div class="note err" style="font-size:12px">Penandatangan belum dipilih.</div>') + '</div></div>' : '') +
          '<div class="kaki57">' + h(d.kaki) + '</div></div></div>';
      }).join(''));
}
function gantiPaketJd(p) {
  var lanjut = function () { S.f.sem.paket = p; S.f.sem.prevKelas = ''; muatPrevJd(); };
  if (S.prevUbah) { if (!confirm('Simpan perubahan pratinjau sebelum pindah paket?')) return lanjut(); return run('simpanUbahanJadwal', S.jd.tahun, S.jd.seminar, ubahanPrevJd()).then(lanjut).catch(gagal); }
  lanjut();
}
function teksEd57(el) { var t = el.innerText != null ? el.innerText : el.textContent; return String(t).replace(/\u00a0/g, ' ').replace(/\n{2,}/g, '\n').replace(/^\s+|\s+$/g, ''); }
function ubahanPrevJd() {
  var u = JSON.parse(JSON.stringify(S.prev.ubah || {}));
  document.querySelectorAll('#jd-prev [data-ubah]').forEach(function (el) {
    var k = el.getAttribute('data-u').split('|'), v = teksEd57(el);
    if (k[0] === 'judul') { u.judul = u.judul || {}; u.judul[S.prev.paket] = v; }
    else if (k[0] === 'k') { u.kelas = u.kelas || {}; u.kelas[k[1]] = u.kelas[k[1]] || {}; u.kelas[k[1]][k[2]] = v; }
    else if (k[0] === 'b') { u.baris = u.baris || {}; u.baris[k[1]] = u.baris[k[1]] || {}; u.baris[k[1]][k[2]] = v; }
    else if (k[0] === 'nb') u.nb = v;
    else if (k[0] === 'tgl') u.tgl = v;
  });
  return u;
}
function simpanPrevJdUI(btn) {
  btn.disabled = true;
  run('simpanUbahanJadwal', S.jd.tahun, S.jd.seminar, ubahanPrevJd()).then(function () { btn.disabled = false; toast('Perubahan pratinjau disimpan.'); muatPrevJd(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function kembalikanJdUI() {
  if (!confirm('Kembalikan semua teks pratinjau ke isi awal (dari data jadwal)? Perubahan yang diketik di pratinjau akan hilang.')) return;
  run('kembalikanJadwal', S.jd.tahun, S.jd.seminar).then(function () { toast('Isi awal dikembalikan.'); muatPrevJd(); }).catch(gagal);
}
function unduhPdfJdUI(btn) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Membuat PDF…';
  run('unduhJadwalPdf', S.jd.tahun, S.jd.seminar, S.prev.paket, S.prevUbah ? ubahanPrevJd() : null).then(function (r) {
    btn.disabled = false; btn.textContent = l; S.prevUbah = false; simpanKePerangkat(r);
    document.querySelectorAll('#jd-prev [data-ubah]').forEach(function (el) { el.removeAttribute('data-ubah'); });
    run('pratinjauJadwal', S.jd.tahun, S.jd.seminar, S.prev.paket).then(function (d) { S.prev.ubah = d.ubah; S.prev.kode = d.kode; });
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}

/* ---------- Pengumuman (admin) ---------- */
VIEWS.pengumuman = function () {
  S.f.pg = S.f.pg || { st: '' };
  setMain('<div id="pg-isi"><div class="loading">Memuat…</div></div>');
  muatPg();
};
function muatPg(pilih) { run('daftarPengumumanAdmin').then(function (d) { S.pgd = d; if (pilih !== undefined) S.pgSel = pilih; gambarPg(); }).catch(gagal); }
var ST_PG = { Terbit: 'ok', Draf: 'warn', Terjadwal: 'info', Arsip: 'abu' };
function gambarPg() {
  var d = S.pgd, f = S.f.pg; if (!d || !ada('pg-isi')) return;
  var hit = { '': d.rows.length }; d.rows.forEach(function (r) { hit[r.status] = (hit[r.status] || 0) + 1; });
  var rows = d.rows.filter(function (r) { return !f.st || r.status === f.st; });
  $('pg-isi').innerHTML = '<div class="note" style="font-size:13px">Pengumuman yang <b>Terbit</b> tampil di menu <b>Pengumuman</b> portal publik dan di Beranda peneliti; yang disematkan tampil paling atas dan di Beranda portal. Email <b>tidak terkirim otomatis</b>: gunakan tombol <b>✉ Kirim email…</b>.</div>' +
    '<div class="lay57 pg57"><div class="card"><div class="bar" style="justify-content:space-between;align-items:center"><b>Pengumuman</b><button class="btn primer kecil" onclick="S.pgSel=\'\';gambarEditorPg()">+ Buat Pengumuman</button></div>' +
    '<div class="segs57" style="margin:8px 0">' + [['', 'Semua'], ['Terbit', 'Terbit'], ['Draf', 'Draf'], ['Terjadwal', 'Terjadwal'], ['Arsip', 'Arsip']].map(function (x) { return '<button class="seg57' + (f.st === x[0] ? ' on' : '') + '" onclick="S.f.pg.st=\'' + x[0] + '\';gambarPg()">' + x[1] + ' (' + (hit[x[0]] || 0) + ')</button>'; }).join('') + '</div>' +
    (!rows.length ? '<div class="kosong">Belum ada pengumuman.</div>' : '<div class="pg-list57">' + rows.map(function (r) {
      var k = r.kirim[0];
      return '<button class="pg-it57' + (S.pgSel === r.id ? ' on' : '') + '" onclick="S.pgSel=' + js57(r.id) + ';gambarPg()">' + (r.adaFlyer ? '<img src="' + h(r.flyer) + '" alt="" loading="lazy">' : '<span class="pg-ft0">📣</span>') +
        '<span><b>' + (r.sematkan && r.status !== 'Arsip' ? '📌 ' : '') + h(r.judul) + '</b><small>' + h(r.kategori) + ' · ' + h(String(r.terbit || r.dibuat || '').substring(0, 10)) + (r.mulai || r.sampai ? ' · tayang ' + h(r.mulai || '…') + ' s.d. ' + h(r.sampai || '…') : '') + '</small>' +
        '<small><span class="st ' + ST_PG[r.status] + '">' + r.status + '</span> ' + (k ? '<span class="st info">✉ ' + k.jumlah + ' · ' + h(String(k.waktu).substring(0, 16)) + '</span>' : '<span class="st abu">Belum dikirim</span>') + '</small></span></button>';
    }).join('') + '</div>') + '</div><div id="pg-ed"></div></div>';
  gambarEditorPg();
}
function gambarEditorPg() {
  if (!ada('pg-ed')) return;
  var r = S.pgSel ? S.pgd.rows.filter(function (x) { return x.id === S.pgSel; })[0] : null;
  if (S.pgSel && !r) S.pgSel = '';
  r = r || { judul: '', kategori: S.pgd.kategori[0], isi: '', sematkan: false, mulai: '', sampai: '', kirim: [] };
  document.querySelectorAll('.pg-it57').forEach(function (b) { b.classList.toggle('on', b.getAttribute('onclick').indexOf("'" + S.pgSel + "'") > 0 && !!S.pgSel); });
  var tb = function (c, l, t) { return '<button type="button" title="' + t + '" onmousedown="event.preventDefault()" onclick="perintahPg(\'' + c + '\')">' + l + '</button>'; };
  $('pg-ed').innerHTML = '<div class="card"><h3 style="margin:0 0 8px">' + (r.id ? '✏ Ubah pengumuman' : '+ Pengumuman baru') + (r.id ? ' <span class="st ' + ST_PG[r.status] + '">' + r.status + '</span>' : '') + '</h3>' +
    '<label class="f">Judul<input class="i" id="pg-j" value="' + h(r.judul) + '" maxlength="200"></label>' +
    '<div class="grid57" style="margin-top:8px"><label class="f">Kategori<select class="i" id="pg-k">' + opsi(S.pgd.kategori, r.kategori) + '</select></label><label class="f">Tayang mulai<input class="i" type="date" id="pg-m" value="' + h(r.mulai) + '"></label><label class="f">Tayang s.d.<input class="i" type="date" id="pg-s" value="' + h(r.sampai) + '"></label></div><div class="muted" style="font-size:12px;margin-top:4px">Tayang mulai kosong = langsung tampil saat terbit. Tayang s.d. kosong = tetap tampil; lewat tanggal itu masuk Arsip.</div>' +
    '<label class="f" style="margin-top:8px">Isi</label><div class="pg-ed57"><div class="su-tb">' + tb('bold', '<b>B</b>', 'Tebal') + tb('italic', '<i>I</i>', 'Miring') + tb('underline', '<u>U</u>', 'Garis bawah') + tb('insertUnorderedList', '• Daftar', 'Daftar berbutir') + tb('insertOrderedList', '1. Daftar', 'Daftar bernomor') + tb('link', '🔗 Tautan', 'Sisipkan tautan') + tb('removeFormat', 'Hapus format', 'Hapus format') + '</div>' +
    '<div class="su-ed" id="pg-isi-ed" contenteditable="true" onpaste="tempelPg(event)">' + (r.isi || '') + '</div></div>' +
    '<div class="grid57 dua57" style="margin-top:8px"><div class="drop57 kecil"><b>🖼 Flyer</b> (JPG/PNG, maks. 2 MB)<br>' + (r.adaFlyer ? '<img src="' + h(r.flyer) + '" alt="Flyer" style="max-height:90px;margin:6px 0;border-radius:6px"><br><label class="cek57"><input type="checkbox" id="pg-hf"> hapus flyer</label><br>' : '') + '<input type="file" id="pg-ff" accept="image/jpeg,image/png" class="i"></div>' +
    '<div class="drop57 kecil"><b>📎 Lampiran PDF</b> (maks. 10 MB)<br>' + (r.adaLampiran ? '<span class="muted">' + h(r.lampiran) + '</span><br><label class="cek57"><input type="checkbox" id="pg-hl"> hapus lampiran</label><br>' : '') + '<input type="file" id="pg-fl" accept="application/pdf" class="i"></div></div>' +
    '<label class="cek57" style="margin-top:8px"><input type="checkbox" id="pg-pin"' + (r.sematkan ? ' checked' : '') + '> 📌 Sematkan (tampil paling atas &amp; di Beranda portal)</label>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn" onclick="simpanPgUI(\'Draf\',this)">Simpan sebagai Draf</button><button class="btn primer" onclick="simpanPgUI(\'Terbit\',this)">Simpan &amp; Terbitkan</button>' +
    (r.id ? '<button class="btn" onclick="bukaKirimPg()">✉ Kirim email…</button><button class="btn" onclick="salinTautanPg(' + js57(r.url) + ')">🔗 Salin tautan</button><button class="btn bahaya" onclick="hapusPgUI()">Hapus</button>' : '') + '</div>' +
    (r.id && r.status === 'Terbit' ? '<div class="muted" style="font-size:12.5px;margin-top:6px">Mengubah pengumuman yang sudah terbit langsung memperbarui portal. Pilih <b>Simpan sebagai Draf</b> untuk menariknya dari portal.</div>' : '') +
    '<div id="pg-prog175"></div><div id="pg-kirim"></div>' +
    (r.kirim.length ? '<div class="pg-riw57"><b>Riwayat kirim email</b>' + r.kirim.map(function (k) { var q = k.q; return '<div>' + h(String(k.waktu).substring(0, 16)) + ' · ' + h(labelKelPg(k.kelompok, k.tahun)) + ' · <b>' + (q ? k.jumlah + '/' + q.total : k.jumlah) + '</b> email' + (q && q.antri ? ' · <span class="st info">berjalan</span>' : '') + (q && q.batal ? ' · <span class="st abu">' + q.batal + ' dihentikan</span>' : '') + (q && q.gagal ? ' · <span class="st err">' + q.gagal + ' gagal</span>' : '') + (k.kelompok === 'tim' ? ' · <span class="st abu">uji coba</span>' : '') + (k.perbaikan ? ' · <span class="st warn">[Perbaikan]</span>' : '') + ' <span class="muted">oleh ' + h(k.oleh) + '</span></div>'; }).join('') + '</div>' : '') + '</div>';
  pantauKirim175(r.id);   // v1.75
}
function labelKelPg(k, t) { return k === 'dosen' ? 'Semua dosen UIN Ar-Raniry di SIPENA' : k === 'semua' ? 'Semua pengguna SIPENA aktif' : k === 'tim' ? 'Tim Puslitpen' : k === 'ketua' ? 'Ketua penelitian ' + t : 'Peneliti ' + t + ' (ketua & anggota dosen)'; }
function perintahPg(c) {
  var e = $('pg-isi-ed'); if (!e) return; e.focus();
  if (c === 'link') { var u = prompt('Alamat tautan (diawali https://):', 'https://'); if (!u || !/^https?:\/\/\S+$/i.test(u)) { if (u) toast('Tautan harus diawali https://', true); return; } document.execCommand('createLink', false, u); return; }
  document.execCommand(c, false, null);
}
function tempelPg(ev) {
  var cd = ev.clipboardData || window.clipboardData; if (!cd) return;
  var t = cd.getData('text/html'), p = cd.getData('text/plain');
  ev.preventDefault();
  if (t) document.execCommand('insertHTML', false, bersihHtmlSurat(t).replace(/<(table|thead|tbody|tr|td|th|blockquote|span|sub|sup)\b[^>]*>|<\/(table|thead|tbody|tr|td|th|blockquote|span|sub|sup)>/gi, ' '));
  else document.execCommand('insertText', false, p);
}
function bacaBerkas57(id, maks) {
  var el = ada(id);
  if (!el || !el.files || !el.files.length) return Promise.resolve(null);
  if (el.files[0].size > maks) return Promise.reject(new Error('Ukuran ' + el.files[0].name + ' melebihi ' + Math.round(maks / 1048576) + ' MB.'));
  return bacaBerkas(id);
}
function simpanPgUI(status, btn) {
  var o = { id: S.pgSel || '', judul: $('pg-j').value, kategori: $('pg-k').value, mulai: $('pg-m').value, sampai: $('pg-s').value, isi: $('pg-isi-ed').innerHTML, sematkan: $('pg-pin').checked, status: status,
    hapusFlyer: ada('pg-hf') ? $('pg-hf').checked : false, hapusLampiran: ada('pg-hl') ? $('pg-hl').checked : false };
  if (status === 'Draf' && S.pgSel) { var r0 = S.pgd.rows.filter(function (x) { return x.id === S.pgSel; })[0]; if (r0 && r0.status !== 'Draf' && !confirm('Simpan sebagai Draf akan menarik pengumuman ini dari portal. Lanjutkan?')) return; }
  btn.disabled = true; var l = btn.textContent; btn.textContent = 'Menyimpan…';
  Promise.all([bacaBerkas57('pg-ff', 2 * 1048576), bacaBerkas57('pg-fl', 10 * 1048576)]).then(function (b) {
    return run('simpanPengumuman', o, b[0], b[1]);
  }).then(function (r) {
    btn.disabled = false; btn.textContent = l;
    toast(status === 'Terbit' ? (r.status === 'Terjadwal' ? 'Tersimpan. Tampil di portal mulai tanggal tayang.' : 'Pengumuman terbit di portal.') : 'Draf tersimpan.');
    muatPg(r.id);
  }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function hapusPgUI() {
  var r = S.pgd.rows.filter(function (x) { return x.id === S.pgSel; })[0]; if (!r) return;
  if (!confirm('Hapus pengumuman "' + r.judul + '"? Flyer dan lampirannya ikut dihapus, dan pengumuman hilang dari portal.')) return;
  run('hapusPengumuman', r.id).then(function () { toast('Pengumuman dihapus.'); S.pgSel = ''; muatPg(); }).catch(gagal);
}
function salinTautanPg(u) {
  var ok = function () { toast('Tautan disalin: ' + u); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { prompt('Salin tautan ini:', u); });
  else prompt('Salin tautan ini:', u);
}
function bukaKirimPg() {
  var r = S.pgd.rows.filter(function (x) { return x.id === S.pgSel; })[0]; if (!r) return;
  if (r.status !== 'Terbit') return toast('Terbitkan pengumuman dulu (status sekarang: ' + r.status + ').', true);
  var th = S.pgd.kelompok, t0 = th.filter(function (t) { return Number(t) <= new Date().getFullYear(); })[0] || th[0];
  var rad = function (v, l, tahun) { return '<label class="cek57"><input type="radio" name="pg-kel" value="' + v + '"' + (v === 'dosen' ? ' checked' : '') + ' onchange="hitungKirimPg()"> ' + l + (tahun ? ' <select class="i kecil57" id="pg-t-' + v + '" onchange="hitungKirimPg()">' + opsi(th, t0) + '</select>' : '') + ' <b id="pg-n-' + v + '"></b></label>'; };
  $('pg-kirim').innerHTML = '<div class="kirim57"><b>✉ Kirim email pengumuman</b>' + rad('dosen', 'Semua dosen UIN Ar-Raniry di SIPENA <span class="muted">(punya akun maupun belum; tanpa mahasiswa &amp; peneliti luar)</span>') + rad('semua', 'Semua pengguna SIPENA yang aktif') + rad('peneliti', 'Peneliti tahun anggaran', 1) + rad('ketua', 'Ketua penelitian tahun', 1) + rad('tim', 'Tim Puslitpen saja (uji coba)') +
    '<div class="muted" style="font-size:12.5px;margin:6px 0">Dikirim <b>per orang</b>: Kepada = email penerima sendiri, sapaan nama (Bapak/Ibu), nama penerima di akhir subjek, tanpa BCC. Pengiriman berjalan bertahap di latar belakang; halaman boleh ditutup. Isi email: judul, flyer, isi, lampiran, dan tautan ke portal.</div>' +
    '<div id="pg-rinci" class="note warn" style="font-size:13px;display:none"></div>' +   // v1.74: rincian baru / sudah menerima
    '<div id="pg-kuota" class="muted" style="font-size:12.5px"></div><div style="display:flex;gap:8px;margin-top:8px"><button class="btn primer" id="pg-kb" onclick="kirimPgUI(this)">Kirim</button><button class="btn" onclick="$(\'pg-kirim\').innerHTML=\'\'">Batal</button></div></div>';
  hitungKirimPg();
}
function kelKirimPg() { var el = document.querySelector('input[name=pg-kel]:checked'), k = el ? el.value : 'dosen'; return { k: k, t: ada('pg-t-' + k) ? $('pg-t-' + k).value : '' }; }
function hitungKirimPg() {
  var x = kelKirimPg(), b = $('pg-kb'); if (b) { b.disabled = true; b.textContent = 'Menghitung…'; }
  run('hitungPenerimaPengumuman', x.k, x.t, S.pgSel).then(function (r) {
    var y = kelKirimPg(); if (y.k !== x.k || y.t !== x.t || !ada('pg-kb')) return;
    S.pgN = r.jumlah;
    if (ada('pg-n-' + x.k)) $('pg-n-' + x.k).textContent = '(' + r.jumlah + ' email)';
    $('pg-kuota').textContent = (r.kuota >= 0 ? 'Sisa kuota email Google hari ini: ' + r.kuota + '. ' : '') + (r.nonaktif ? r.nonaktif + ' alamat dosen ' + LABEL_NA + ' tidak dikirimi.' : '');
    S.pgR = r; var w = $('pg-rinci'), pb0 = ada('pg-pb') && $('pg-pb').checked;   // v1.74
    if (w) {
      if (r.uji) { w.style.display = ''; w.innerHTML = '<b>Uji coba:</b> kiriman ke Tim Puslitpen tidak dihitung sebagai "sudah dikirim".'; }
      else if (r.sudah) { w.style.display = ''; w.innerHTML = '<b>Rincian penerima:</b><br>• <b>' + r.baru + '</b> belum pernah menerima → email biasa<br>• <b>' + r.sudah + '</b> sudah menerima → <label class="cek57" style="display:inline-flex"><input type="checkbox" id="pg-pb"' + (pb0 ? ' checked' : '') + ' onchange="tombolPg174()"> kirim juga dengan label <b>[Perbaikan]</b></label><div class="muted" style="font-size:12px">Bila tidak dicentang, alamat yang sudah menerima dilewati.</div>'; }
      else { w.style.display = 'none'; w.innerHTML = ''; }
    }
    tombolPg174();
  }).catch(gagal);
}
function tombolPg174() {
  var r = S.pgR || {}, b = $('pg-kb'); if (!b) return;
  var pb = ada('pg-pb') && $('pg-pb').checked, n = (r.baru || 0) + (pb ? (r.sudah || 0) : 0);
  S.pgN = n;
  b.disabled = !n || (r.kuota >= 0 && r.kuota < n);
  b.textContent = !r.jumlah ? 'Tidak ada penerima' : !n ? 'Semua sudah menerima' : (r.sudah && !r.uji ? 'Kirim ke ' + r.baru + ' email baru' + (pb && r.sudah ? ' + ' + r.sudah + ' [Perbaikan]' : '') : 'Kirim ke ' + n + ' email');
}
function kirimPgUI(btn) {
  var x = kelKirimPg(), pb = ada('pg-pb') ? $('pg-pb').checked : false, r = S.pgd.rows.filter(function (y) { return y.id === S.pgSel; })[0];
  var rc = S.pgR || {};   // v1.74
  if (!S.pgN) return toast('Semua alamat sudah menerima. Centang [Perbaikan] bila ingin mengirim ulang.', true);
  if (!confirm('Kirim "' + r.judul + '" (' + labelKelPg(x.k, x.t) + '):\n• ' + (rc.baru || 0) + ' email biasa' + (pb && rc.sudah ? '\n• ' + rc.sudah + ' email dengan label [Perbaikan]' : '') + '?')) return;
  btn.disabled = true; btn.textContent = 'Mengirim…';
  run('kirimPengumuman', r.id, x.k, x.t, pb).then(function (h0) {
    toast(h0.antre ? 'Pengiriman dimulai: ' + h0.total + ' email (' + h0.terkirim + ' sudah terkirim). Sisanya dikirim bertahap di latar belakang.' : 'Terkirim ke ' + h0.terkirim + ' email.');
    muatPg(r.id);
  }).catch(function (e) { btn.disabled = false; btn.textContent = 'Kirim'; gagal(e); muatPg(r.id); });
}
/* v1.75: kemajuan pengiriman email per orang */
var _pk175 = null;
function pantauKirim175(id) {
  clearTimeout(_pk175);
  if (!id || !ada('pg-prog175')) return;
  run('statusKirim175', id).then(function (s) {
    if (!ada('pg-prog175') || S.pgSel !== id) return;
    var el = $('pg-prog175');
    if (!s.berjalan) { el.innerHTML = s.gagal ? '<div class="note warn" style="font-size:13px">' + s.gagal + ' email gagal dikirim (lihat Log). Kirim lagi: alamat yang sudah menerima tidak dikirimi dua kali.</div>' : ''; if (el.getAttribute('data-jalan')) { el.removeAttribute('data-jalan'); muatPg(id); } return; }
    el.setAttribute('data-jalan', '1');
    var pct = s.total ? Math.round(100 * s.terkirim / s.total) : 0, menit = Math.max(1, Math.ceil(s.antri / 120));
    el.innerHTML = '<div class="card" style="background:#F6FAF6;margin:10px 0"><b>✉ Pengiriman berjalan</b> · <b>' + s.terkirim + ' dari ' + s.total + '</b> terkirim' + (s.tunda ? ' · <span class="st warn">kuota Google habis, dilanjutkan ' + h(s.tunda) + '</span>' : ' · ±' + menit + ' menit lagi') +
      '<div style="height:10px;background:#EEF0EC;border-radius:99px;overflow:hidden;margin:8px 0"><i style="display:block;height:100%;width:' + pct + '%;background:var(--primer,#1F5C3A)"></i></div>' +
      '<div class="muted" style="font-size:12.5px">Halaman boleh ditutup; pengiriman tetap berjalan.' + (s.antrianLain ? ' Ada ' + s.antrianLain + ' email pengumuman lain di antrean.' : '') + '</div>' +
      '<button class="btn kecil" style="margin-top:8px;color:var(--err)" onclick="hentikanKirim175UI(\'' + h(id) + '\',this)">Hentikan pengiriman</button></div>';
    _pk175 = setTimeout(function () { pantauKirim175(id); }, 8000);
  }).catch(function () { _pk175 = setTimeout(function () { pantauKirim175(id); }, 20000); });
}
function hentikanKirim175UI(id, b) {
  if (!confirm('Hentikan pengiriman? Email yang belum terkirim tidak jadi dikirim. Yang sudah terkirim tetap tercatat.')) return;
  b.disabled = true;
  run('hentikanKirim175', id).then(function (x) { toast(x.batal + ' email tidak jadi dikirim.'); muatPg(id); }).catch(function (e) { b.disabled = false; gagal(e); });
}

/* ---------- Beranda peneliti ---------- */
function kartuPengumumanSaya(d) {
  var L = d.pengumuman || []; if (!L.length) return '';
  return '<div class="card pgs57"><h2 class="sec" style="margin:0 0 6px">📣 Pengumuman terbaru</h2>' + L.map(function (x) {
    return '<a class="pgs57-it" href="' + h(x.url) + '" target="_blank" rel="noopener">' + (x.baru ? '<span class="st err">Baru</span> ' : '') + (x.pin ? '📌 ' : '') + '<b>' + h(x.j) + '</b><span class="muted">' + h(tglPendek57(x.t)) + ' · Buka →</span></a>';
  }).join('') + '</div>';
}
function tglPendek57(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return s || ''; return Number(m[3]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(m[2]) - 1] + ' ' + m[1]; }
function kartuJadwalSaya(d) {
  var L0 = d.jadwalSeminar || [], L = L0.filter(function (j) { return !j.lewat; }), nArsip = L0.length - L.length;   // v1.57.4: yang sudah lewat → Arsip
  if (!L.length) return '';
  S.selisihJam = (d.serverMs || Date.now()) - (d._diterima || Date.now());
  setTimeout(detakSeminar, 0);
  return '<div class="card jds57"><h2 class="sec" style="margin:0 0 6px">📅 Jadwal Seminar Anda</h2>' + L.map(function (j) {
    var kepala = '<div class="jds57-k"><b>' + h(j.nama) + ' ' + h(j.tahun) + '</b><span class="muted">No. Reg ' + h(j.reg) + (j.peran === 'Anggota' ? ' · Anda anggota' : '') + '</span></div>';
    if (j.belum) return '<div class="jds57-it">' + kepala + '<div class="muted">Belum dijadwalkan.</div></div>';
    return '<div class="jds57-it">' + kepala + (j.mulaiMs ? '<div class="cd57" data-mulai="' + Number(j.mulaiMs) + '" data-tgl="' + h(j.tanggal) + '" data-jam="' + h(jamDari57(j.waktu)) + '" data-kelas="' + h(j.kelas) + '" data-zoom="' + h(j.zoom || '') + '"></div>' : '') +
      '<div class="jds57-g"><div><span class="l">Hari/Tanggal</span>' + h(j.hari || 'Tanggal menyusul') + (j.waktu ? '<br>' + h(j.waktu) : '') + '</div>' +
      '<div><span class="l">Kelas</span><b>Kelas ' + h(j.kelas) + '</b>' + (j.ruang && j.ruang !== j.kelas ? ' · Ruang ' + h(j.ruang) : '') + (j.zoom ? '<br><a href="' + h(j.zoom) + '" target="_blank" rel="noopener">Buka Zoom ↗</a>' : '') + (j.mid ? ' <span class="muted">Meeting ID ' + h(j.mid) + '</span>' : '') + '</div>' +
      '<div><span class="l">Narasumber</span>' + (j.nara.length ? j.nara.map(h).join('<br>') : '—') + '</div></div>' +
      (j.laBelum ? '<div class="note warn" style="margin:8px 0 0;font-size:13px">Laporan Antara Anda <b>belum lengkap</b>. Mohon dilengkapi sebelum Seminar Antara.</div>' : '') +
      '<button class="btn kecil pdf" style="margin-top:8px" onclick="unduhJadwalSayaUI(this,' + js57(j.kelasId) + ')">⬇ Jadwal lengkap Kelas ' + h(j.kelas) + '</button></div>';
  }).join('') + '<div class="muted" style="font-size:12.5px;margin-top:6px">Jadwal seminar hanya terlihat di akun Anda (tidak tampil di portal publik).' +
    (nArsip ? ' Jadwal yang sudah lewat ada di <a href="#" onclick="buka(\'priwayat\');return false">Dokumen Saya → Arsip Jadwal Seminar</a>.' : '') + '</div></div>';
}
function jamDari57(w) { var m = String(w || '').match(/(\d{1,2})\s*[.:]\s*(\d{2})/); return m ? ('0' + m[1]).slice(-2) + '.' + m[2] : '08.00'; }
/* v1.57.4: hitung mundur seminar (jam server WIB) · Hari ini · Sedang berlangsung */
function detakSeminar() {
  var el = document.querySelectorAll('.cd57');
  if (!el.length) { clearInterval(S.tikSem); S.tikSem = null; return; }
  if (!S.tikSem) S.tikSem = setInterval(detakSeminar, 1000);
  var kini = Date.now() + (S.selisihJam || 0), hariWib = new Date(kini + 7 * 3600000).toISOString().slice(0, 10), p = function (n) { return (n < 10 ? '0' : '') + n; };
  el.forEach(function (x) {
    var ms = Number(x.getAttribute('data-mulai')) - kini, tgl = x.getAttribute('data-tgl'), jam = x.getAttribute('data-jam'), kl = x.getAttribute('data-kelas'), zoom = x.getAttribute('data-zoom');
    var kotak = function (v) { return '<div class="cd57-k">' + v.map(function (a) { return '<div><b>' + a[0] + '</b><span>' + a[1] + '</span></div>'; }).join('') + '</div>'; };
    var s = Math.max(0, Math.floor(ms / 1000)), isi, kelas;
    if (ms > 0 && tgl !== hariWib) { kelas = ''; isi = '<div><div class="t">Seminar dimulai dalam</div><div class="b">' + h(hariTglUI57(tgl)) + ' · ' + h(jam) + ' WIB</div></div>' + kotak([[Math.floor(s / 86400), 'hari'], [p(Math.floor(s % 86400 / 3600)), 'jam'], [p(Math.floor(s % 3600 / 60)), 'menit'], [p(s % 60), 'detik']]); }
    else if (ms > 0) { kelas = 'hari'; isi = '<div><div class="t">Hari ini</div><div class="b">Seminar dimulai pukul ' + h(jam) + ' WIB · Kelas ' + h(kl) + '</div></div>' + kotak([[p(Math.floor(s / 3600)), 'jam'], [p(Math.floor(s % 3600 / 60)), 'menit'], [p(s % 60), 'detik']]); }
    else if (tgl >= hariWib) { kelas = 'jalan'; isi = '<div><div class="t">Sedang berlangsung</div><div class="b">Silakan masuk kelas' + (zoom ? ' melalui Zoom' : '') + ' · Kelas ' + h(kl) + '</div></div>' + (zoom ? '<a class="cd57-z" href="' + h(zoom) + '" target="_blank" rel="noopener">Buka Zoom ↗</a>' : ''); }
    else { kelas = 'usai'; isi = '<div><div class="t">Seminar telah selesai</div><div class="b">Jadwal ini pindah ke Arsip Jadwal Seminar.</div></div>'; }
    var kunci = kelas + '|' + (kelas === 'jalan' || kelas === 'usai' ? '' : s);
    if (x._k === kunci) return;
    x._k = kunci; x.className = 'cd57' + (kelas ? ' ' + kelas : ''); x.innerHTML = isi;
  });
}
function hariTglUI57(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return iso || ''; var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][d.getUTCDay()] + ', ' + (+m[3]) + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][+m[2] - 1] + ' ' + m[1]; }
/* v1.57.4: Arsip Jadwal Seminar di Dokumen Saya */
function kartuArsipJadwal(d) {
  var L = (d.jadwalSeminar || []).filter(function (j) { return j.lewat; }).sort(function (a, b) { return String(b.tanggal).localeCompare(String(a.tanggal)); });
  if (!L.length) return '';
  return '<div class="card"><h2 class="sec">🗂 Arsip Jadwal Seminar</h2><p class="muted" style="margin:0 0 8px;font-size:13px">Seminar yang sudah lewat, terbaru di atas. PDF jadwal kelas tetap bisa diunduh.</p><div class="tbl-wrap"><table class="t"><thead><tr><th>Seminar</th><th>Hari/Tanggal</th><th>Kelas</th><th>Narasumber</th><th></th></tr></thead><tbody>' +
    L.map(function (j) { return '<tr><td><b>' + h(j.nama) + ' ' + h(j.tahun) + '</b><br><span class="muted" style="font-size:12px">' + h(j.reg) + (j.peran === 'Anggota' ? ' · anggota' : '') + '</span></td><td>' + h(j.hari) + '</td><td>Kelas ' + h(j.kelas) + '</td><td>' + (j.nara.length ? j.nara.map(h).join('<br>') : '—') + '</td>' +
      '<td><button class="btn kecil pdf" onclick="unduhJadwalSayaUI(this,' + js57(j.kelasId) + ')">⬇ PDF Kelas ' + h(j.kelas) + '</button></td></tr>'; }).join('') + '</tbody></table></div></div>';
}
function unduhJadwalSayaUI(btn, id) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('unduhJadwalKelasSaya', id).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
/* =====================================================================================================
 * v1.59 · Jadwal Tahapan PPIPKM (Admin) · Pengaturan Tahun terkunci · Penyerahan Proposal & PPT (Nomine)
 * ===================================================================================================== */
var BLN159 = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function tgl159(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + BLN159[Number(m[2]) - 1] + ' ' + m[1] : String(iso || ''); }
function rentang159(a, b) {
  var x = String(a || '').match(/^(\d{4})-(\d{2})-(\d{2})/), y = String(b || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!x) return ''; if (!y || a === b) return tgl159(a);
  if (x[1] === y[1] && x[2] === y[2]) return Number(x[3]) + '–' + tgl159(b);
  if (x[1] === y[1]) return Number(x[3]) + ' ' + BLN159[Number(x[2]) - 1] + ' s.d ' + tgl159(b);
  return tgl159(a) + ' s.d ' + tgl159(b);
}
function tglTampil159(r) { return r.teks ? r.teks : (r.awalan ? r.awalan + ' ' : '') + rentang159(r.mulai, r.selesai); }
function hariIniWib159() { return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); }

/* ---------- Admin: menu Jadwal Tahapan ---------- */
VIEWS.jadwaltahapan = function () {
  S.f.jt = S.f.jt || { tahun: '' };
  setMain('<div id="jt-isi"><div class="loading">Memuat…</div></div>');
  muatJT();
};
function muatJT(t) {
  if (t) S.f.jt.tahun = t;
  run('dataJadwalTahapan', S.f.jt.tahun).then(function (d) { S.jt = d; S.f.jt.tahun = d.tahun; gambarJT(); }).catch(gagal);
}
function jtTerima(d, pesan) { S.jt = d; gambarJT(); if (pesan) toast(pesan); if (d.efek && d.efek.length) setTimeout(function () { toast(d.efek.join(' ')); }, pesan ? 2600 : 0); }
function gambarJT() {
  var d = S.jt; if (!d || !ada('jt-isi')) return;
  var ub = d.bisaUbah, st = d.set || {};
  var kepala = '<div class="bar" style="justify-content:space-between;align-items:end;gap:10px;flex-wrap:wrap"><div style="display:flex;gap:10px;align-items:end;flex-wrap:wrap">' + pilihTahun57(d.tahunList, d.tahun, 'muatJT') +
    (d.ada ? '<span class="st ' + (st.status === 'Terbit' ? 'ok' : 'warn') + '" style="margin-bottom:8px">' + (st.status === 'Terbit' ? '👁 Terbit · tampil di peneliti' : 'Draf · belum tampil di peneliti') + '</span>' : '') + '</div>' +
    (d.ada && d.rows.length ? '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (ub ? '<button class="btn' + (st.status === 'Terbit' ? '' : ' primer') + '" onclick="terbitJT(this)">' + (st.status === 'Terbit' ? '🙈 Sembunyikan dari Peneliti' : '👁 Tampilkan Jadwal ke Peneliti') + '</button><button class="btn" onclick="formJT()">+ Tambah baris</button>' : '') +
      '<button class="btn pdf" onclick="pdfJT(this,\'lengkap\')">⬇ PDF Lengkap</button><button class="btn pdf" onclick="pdfJT(this,\'peneliti\')">⬇ PDF untuk Peneliti</button>' + (ub ? '<button class="btn" onclick="lampiranJT()">📎 Jadikan lampiran Pengumuman</button>' : '') + '</div>' : '') + '</div>';
  if (!d.ada) {
    $('jt-isi').innerHTML = '<div class="card">' + kepala + '<div class="note" style="margin-top:10px">Belum ada Jadwal Tahapan ' + h(d.tahun) + '.</div>' +
      (ub ? '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' + (d.adaTahunLalu ? '<button class="btn primer" onclick="mulaiJT(this,\'salin\')">⤵ Salin dari Jadwal ' + (Number(d.tahun) - 1) + ' (tanggal digeser 1 tahun)</button>' : '') +
        '<button class="btn' + (d.adaTahunLalu ? '' : ' primer') + '" onclick="mulaiJT(this,\'baku\')">📄 Isi dari format Jadwal Tahapan TA 2026</button><button class="btn" onclick="mulaiJT(this,\'kosong\')">+ Mulai kosong</button></div>' +
        '<p class="muted" style="font-size:12.5px;margin:10px 0 0">Format TA 2026 = baris dari file Word Jadwal Tahapan PPIPKM 2026 (tanggal digeser ke ' + h(d.tahun) + '). Tanggal yang tersambung ke SIPENA (🔗) diambil dari <b>Pengaturan Tahun</b> bila sudah terisi. Setelah dibuat, periksa semua tanggal 🔗.</p>'
        : '<p class="muted">Hanya Admin dan Super Admin yang dapat membuat Jadwal Tahapan.</p>') + '</div>';
    return;
  }
  var kunci = d.dok.kontrak || d.dok.bast ? '<div class="note ' + (st.kunciBuka ? 'err' : 'ok') + '" style="margin-top:10px;font-size:13px">' +
    (st.kunciBuka ? '🔓 Kunci tanggal kontrak/BAST <b>dibuka</b> (alasan: ' + h(st.alasan) + '). Kontrak yang sudah ditandatangani &amp; diunggah <b>tidak diubah</b>; PDF kontrak yang belum ditandatangani bisa dibuat ulang dari menu Surat, SK &amp; Kontrak.' + (ub ? ' <button class="btn kecil" onclick="kunciLagiJT(this)">🔒 Kunci lagi</button>' : '')
      : '🔒 ' + (d.dok.kontrak ? d.dok.kontrak + ' kontrak ' + h(d.tahun) + ' sudah dibuat, jadi tanggal yang terkait kontrak <b>terkunci</b>.' : '') + (d.dok.bast ? ' Tanggal BAST terkunci tersendiri karena ' + d.dok.bast + ' BAST sudah dibuat.' : '') + (ub ? ' <button class="btn kecil" onclick="bukaKunciJT()">Buka kunci…</button>' : '')) + '</div>' : '';
  var w = d.peringatan.length ? '<div class="note" style="margin-top:10px;font-size:13px">⚠ <b>Periksa urutan tanggal</b> (boleh tetap disimpan):<br>' + d.peringatan.map(h).join('<br>') + '</div>' : '';
  var pg = st.status === 'Terbit' && st.ubahPg.length && ub ? '<div class="note" style="margin-top:10px;font-size:13px">✏ ' + st.ubahPg.length + ' tanggal yang tampil di peneliti berubah setelah terbit. <button class="btn kecil primer" onclick="drafPgJT()">Buat draf Pengumuman "Perubahan Jadwal"</button></div>' : '';
  var ttd = '<div class="bar" style="gap:8px;align-items:end;flex-wrap:wrap;margin-top:8px"><label class="f">Penandatangan PDF (Master Penandatangan)<select class="i" ' + (ub ? 'onchange="run(\'aturTtdJadwalTahapan\',S.jt.tahun,this.value).then(function(d){jtTerima(d,\'Penandatangan disimpan.\')}).catch(gagal)"' : 'disabled') + '>' +
    d.ttdList.map(function (x) { return '<option value="' + h(x.id) + '"' + (x.id === st.ttd ? ' selected' : '') + '>' + h(x.label) + '</option>'; }).join('') + '</select></label></div>';
  var no = 0;
  var tabel = '<div class="tbl-wrap"><table class="t jt159 lekat1594"><thead><tr><th class="l1">No</th><th class="l2">Tahapan kegiatan</th><th class="tg1594">Tanggal pelaksanaan</th><th class="tgh1594">Durasi</th><th class="tgh1594">Tanggal perubahan</th><th class="ket1594">Ket.</th><th title="Tampil ke peneliti">👁</th>' + (ub ? '<th></th>' : '') + '</tr></thead><tbody' + (ub ? ' data-urut="jt"' : '') + '>' +
    d.rows.map(function (r, i) {
      var nm = ub ? '<span class="nm159" contenteditable="true" spellcheck="false" title="Klik untuk mengubah nama tahapan" data-id="' + h(r.id) + '" onkeydown="kunciNamaJT(event,this)" onblur="simpanNamaJT(this)">' + h(r.tahap) + '</span>' : h(r.tahap);
      var lk = r.link ? '<span class="lk159" title="' + h(jtLink(r.link).efek) + '">🔗 ' + h(jtLink(r.link).label) + '</span>' : '';
      return '<tr data-u class="' + (r.tampil ? '' : 'int159 ') + (r.tebal ? 'tb159 ' : '') + (r.sub ? 'sub159' : '') + '"><td class="c159 nou1594 l1">' + (ub ? pg1594() + no1594(r.sub ? '•' : r.no) : h(r.no)) + '</td><td class="l2">' + (r.sub ? '• ' : '') + nm + lk + (r.terkunci ? '<span class="kc159">🔒 terkunci</span>' : '') + (!r.tampil ? '<span class="muted" style="font-size:11.5px"> · internal</span>' : '') + '</td>' +
        '<td class="tg1594">' + h(r.tgl) + '</td><td class="nowrap tgh1594">' + h(r.durasi) + '</td><td class="ub159 tgh1594">' + (r.ubah ? '<b>' + h(r.ubah.baru) + '</b><br><s>semula ' + h(r.ubah.lama) + '</s><br><span class="muted">diubah ' + h(tgl159(r.ubah.tgl)) + '</span>' : '') + '</td><td class="ket1594">' + h(r.ket) + '</td>' +
        '<td class="c159"><button class="eye159' + (r.tampil ? '' : ' off') + '" title="' + (r.tampil ? 'Tampil di peneliti — klik untuk jadikan internal' : 'Internal Tim Puslitpen — klik untuk tampilkan ke peneliti') + '" ' + (ub ? 'onclick="tampilJT(' + js57(r.id) + ',' + (r.tampil ? 0 : 1) + ')"' : 'disabled') + '>👁</button></td>' +
        (ub ? '<td class="nowrap">' + tbUrut1594('jt', i, d.rows.length) + '<button class="btn kecil" title="Ubah" onclick="formJT(' + js57(r.id) + ')">✏</button></td>' : '') + '</tr>';
    }).join('') + '</tbody></table></div>';
  $('jt-isi').innerHTML = '<div class="card">' + kepala + (!ub ? '<div class="note" style="margin-top:10px;font-size:13px">Anda masuk sebagai <b>' + h(d.peran) + '</b>: hanya melihat dan mengunduh. Mengubah jadwal hanya Admin &amp; Super Admin.</div>' : '') + kunci + w + pg + ttd +
    '<p class="muted" style="font-size:12.5px;margin:8px 0">' + (ub ? '<b style="color:var(--ok)">💾 Setiap perubahan langsung tersimpan.</b> · ' : '') + (ub ? '✎ Klik nama tahapan untuk langsung mengubahnya (Enter = simpan, Esc = batal) · ⇅ Pindahkan baris: klik ↑/↓ berkali-kali, seret ⠿, atau klik nomor lalu ketik nomor tujuan · ' : '') + '🔗 = tanggal dipakai SIPENA (diubah hanya di sini) · 🔒 = terkunci · 👁 = tampil di peneliti, baris abu-abu = internal Tim Puslitpen · Durasi dihitung otomatis.</p>' +
    (d.rows.length ? tabel : '<div class="kosong">Belum ada baris. ' + (ub ? 'Klik <b>+ Tambah baris</b>.' : '') + '</div>') + (ub ? '<div style="margin-top:10px"><button class="btn" onclick="formJT()">+ Tambah baris</button></div>' : '') + '</div>';
}
function jtLink(k) { return (S.jt.link || []).filter(function (x) { return x.k === k; })[0] || { label: k, efek: '' }; }
function mulaiJT(btn, cara) {
  var pesan = { baku: 'Isi Jadwal Tahapan ' + S.jt.tahun + ' dari format TA 2026?', salin: 'Salin Jadwal Tahapan ' + (Number(S.jt.tahun) - 1) + ' ke ' + S.jt.tahun + '? Semua tanggal dan tulisan tahun digeser 1 tahun.', kosong: 'Mulai Jadwal Tahapan ' + S.jt.tahun + ' kosong?' }[cara];
  if (!confirm(pesan + '\n\nTanggal yang tersambung (🔗) akan dipakai SIPENA (Pengaturan Tahun). Status awal: Draf.')) return;
  btn.disabled = true; run('mulaiJadwalTahapan', S.jt.tahun, cara).then(function (d) { jtTerima(d, 'Jadwal Tahapan ' + d.tahun + ' dibuat (' + d.rows.length + ' baris). Periksa tanggal 🔗.'); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function kunciNamaJT(ev, el) {
  if (ev.key === 'Enter') { ev.preventDefault(); el.blur(); }
  if (ev.key === 'Escape') { var r = S.jt.rows.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; el.textContent = r ? r.tahap : el.textContent; el.blur(); }
}
function simpanNamaJT(el) {
  var id = el.getAttribute('data-id'), r = S.jt.rows.filter(function (x) { return x.id === id; })[0], t = el.textContent.replace(/\s+/g, ' ').trim();
  if (!r) return;
  if (!t) { el.textContent = r.tahap; return toast('Nama tahapan tidak boleh kosong.', true); }
  if (t === r.tahap) return;
  run('ubahNamaTahapan', id, t).then(function (x) { r.tahap = x.tahap; toast('Nama tahapan disimpan.'); }).catch(function (e) { el.textContent = r.tahap; gagal(e); });
}
function tampilJT(id, v) { run('aturTampilTahapan', id, !!v).then(function () { toast(v ? 'Ditampilkan ke peneliti.' : 'Dijadikan internal Tim Puslitpen.'); muatJT(); }).catch(gagal); }
function geserJT(id, a) { run('geserTahapan', id, a).then(function (d) { jtTerima(d); }).catch(gagal); }
function terbitJT(btn) {
  var t = S.jt.set.status !== 'Terbit';
  if (t && !confirm('Tampilkan Jadwal Tahapan ' + S.jt.tahun + ' ke peneliti?\n\nHanya baris 👁 yang terlihat oleh peneliti. Setelah terbit, setiap perubahan tanggal dicatat di kolom Tanggal Perubahan.')) return;
  if (!t && !confirm('Sembunyikan Jadwal Tahapan ' + S.jt.tahun + ' dari peneliti? Data dan riwayat tetap ada.')) return;
  btn.disabled = true; run('terbitkanJadwalTahapan', S.jt.tahun, t).then(function (d) { jtTerima(d, t ? 'Jadwal tampil di Dasbor Peneliti.' : 'Jadwal disembunyikan dari peneliti.'); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function formJT(id) {
  var d = S.jt, r = id ? d.rows.filter(function (x) { return x.id === id; })[0] : { tahap: '', awalan: '', mulai: '', selesai: '', teks: '', durTeks: '', ket: '', tebal: false, sub: false, tampil: false, link: '' };
  var kunci = id && r.terkunci, L = r.link ? jtLink(r.link) : null;
  var linkBaru = d.link.filter(function (x) { return !x.dipakai; });
  bukaModal(id ? '✏ Ubah baris' : '+ Tambah baris',
    (kunci ? '<div class="note err" style="font-size:13px">🔒 Tanggal ini terkunci karena ' + (L.bast ? 'BAST' : 'kontrak') + ' ' + h(d.tahun) + ' sudah dibuat. Buka kunci dulu (Admin, wajib alasan). Nama, keterangan, dan tampilan tetap bisa diubah.</div>' : '') +
    (L ? '<div class="note ok" style="font-size:13px;margin-top:6px">🔗 Tersambung ke <b>' + h(L.label) + '</b>: tanggal ini dipakai SIPENA (' + h(L.efek) + ').</div>' : '') +
    '<div class="form-grid" id="fjt" style="margin-top:8px"><label class="f" style="grid-column:1/-1">Tahapan kegiatan<input class="i" id="jt-t" value="' + h(r.tahap) + '"></label>' +
    '<label class="f">Awalan (opsional)<select class="i" id="jt-a"><option value="">—</option>' + ['Maksimal', 'Paling Lambat', 'Mulai'].map(function (a) { return '<option' + (r.awalan === a ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label>' +
    '<label class="f">Tanggal mulai<input class="i" type="date" id="jt-m" value="' + h(r.mulai) + '"' + (kunci ? ' disabled' : '') + '></label>' +
    '<label class="f">Tanggal selesai (kosong = 1 hari)<input class="i" type="date" id="jt-s" value="' + h(r.selesai) + '"' + (kunci ? ' disabled' : '') + '></label>' +
    (r.link ? '' : '<label class="f" style="grid-column:1/-1">Atau teks bebas (contoh "Selama proses pelaksanaan kegiatan")<input class="i" id="jt-x" value="' + h(r.teks) + '"></label><label class="f">Durasi untuk teks bebas<input class="i" id="jt-dx" value="' + h(r.durTeks) + '" placeholder="Menyesuaikan"></label>') +
    '<label class="f" style="grid-column:1/-1">Keterangan<input class="i" id="jt-k" value="' + h(r.ket) + '"></label>' +
    (id ? '<label class="f" style="grid-column:1/-1">Sambungan ke tanggal SIPENA / kontrak<select class="i" id="jt-l" data-ubah="1"' + (kunci ? ' disabled title="Terkunci karena dokumen sudah dibuat"' : '') + '><option value="">— tidak tersambung —</option>' + (r.link ? [jtLink(r.link)] : []).concat(linkBaru).map(function (x) { return '<option value="' + (x.k || r.link) + '"' + ((x.k || r.link) === r.link ? ' selected' : '') + '>' + h(x.label) + '</option>'; }).join('') + '</select><span class="muted" style="font-size:12px">Satu sambungan hanya untuk satu baris. Untuk memindahkan, lepaskan dulu dari baris lama (pilih "tidak tersambung").</span></label>' : '') +
    (id ? '' : '<label class="f" style="grid-column:1/-1">Sambungkan ke tanggal SIPENA (opsional)<select class="i" id="jt-l"><option value="">— tidak tersambung —</option>' + linkBaru.map(function (x) { return '<option value="' + x.k + '">' + h(x.label) + '</option>'; }).join('') + '</select></label>') + '</div>' +
    '<label class="cek57" style="display:flex;gap:8px;margin-top:10px"><input type="checkbox" id="jt-b"' + (r.tebal ? ' checked' : '') + '> Cetak tebal (tahapan utama)</label>' +
    '<label class="cek57" style="display:flex;gap:8px;margin-top:6px"><input type="checkbox" id="jt-u"' + (r.sub ? ' checked' : '') + '> Butir anak (menjorok, tanpa nomor)</label>' +
    '<label class="cek57" style="display:flex;gap:8px;margin-top:6px"><input type="checkbox" id="jt-v"' + (r.tampil ? ' checked' : '') + '> 👁 Tampilkan ke peneliti</label>' +
    '<p class="muted" style="font-size:12.5px">Durasi dihitung otomatis. ' + (d.set.status === 'Terbit' ? 'Jadwal sudah terbit: perubahan tanggal dicatat di kolom Tanggal Perubahan.' : 'Jadwal masih Draf: perubahan tidak dicatat sebagai "perubahan".') + '</p>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn primer" onclick="simpanJT(this,' + js57(id || '') + ')">Simpan</button><button class="btn" onclick="tutupModal()">Batal</button>' +
    (id && !r.link ? '<button class="btn bahaya" style="margin-left:auto" onclick="hapusJT(' + js57(id) + ')">Hapus baris</button>' : '') + '</div>');
}
function simpanJT(btn, id) {
  var d = S.jt, r = id ? d.rows.filter(function (x) { return x.id === id; })[0] : null, v = function (k) { return ada(k) ? ada(k).value : ''; };
  var o = { id: id, tahap: v('jt-t'), awalan: v('jt-a'), mulai: v('jt-m'), selesai: v('jt-s'), teks: v('jt-x'), durTeks: v('jt-dx'), ket: v('jt-k'), tebal: $('jt-b').checked, sub: $('jt-u').checked, tampil: $('jt-v').checked, link: v('jt-l'), ubahLink: !!(id && ada('jt-l') && ada('jt-l').getAttribute('data-ubah') && !ada('jt-l').disabled) };
  if (!o.tahap.trim()) return toast('Isi nama tahapan.', true);
  if (!o.teks && !o.mulai) return toast('Isi tanggal mulai, atau teks bebas.', true);
  if (o.selesai && o.selesai < o.mulai) return toast('Tanggal selesai tidak boleh sebelum tanggal mulai.', true);
  if (r) {
    var lama = tglTampil159(r), baru = tglTampil159(o), kini = hariIniWib159();
    if (lama !== baru && (r.link || (r.selesai || r.mulai) < kini)) {
      var L = r.link ? jtLink(r.link) : null, ef = '';
      if (r.link === 'Batas_LA') ef = ((o.selesai || o.mulai) >= kini ? 'penyerahan Laporan Antara TERBUKA KEMBALI sampai ' + tgl159(o.selesai || o.mulai) + ' bagi yang belum menyerahkan' : 'penyerahan Laporan Antara ditutup pada tanggal baru');
      else if (r.link === 'Output') ef = ((o.selesai || o.mulai) >= kini ? 'Penyerahan Output TERBUKA KEMBALI sampai ' + tgl159(o.selesai || o.mulai) + ' (bila mode Otomatis)' : 'Penyerahan Output ditutup pada tanggal baru');
      else if (r.link === 'PPT_Proposal') ef = ((o.selesai || o.mulai) >= kini ? 'form Penyerahan Proposal & PPT terbuka sampai ' + tgl159(o.selesai || o.mulai) : 'form Penyerahan Proposal & PPT ditutup pada tanggal baru');
      else if (r.link === 'Tgl_Seminar_Antara' || r.link === 'Tgl_Seminar_Hasil') ef = 'tahapan & hitung mundur menyesuaikan. Undangan yang sudah terkirim TIDAK dikirim ulang otomatis (kirim ulang dari Undangan Seminar bila perlu)';
      else if (L && (L.kontrak || L.bast)) ef = 'dokumen yang dibuat sesudah ini memakai tanggal baru. Kontrak/BAST yang sudah ditandatangani tidak berubah';
      else if (L) ef = L.efek + ' memakai tanggal baru';
      else ef = 'tanggal di jadwal berubah';
      if (!confirm(((r.selesai || r.mulai) < kini ? 'Tanggal ini sudah lewat (' + lama + ').\n' : '') + 'Ubah menjadi ' + baru + '?\n\nAkibat: ' + ef + '.' + (d.set.status === 'Terbit' ? '\nTanggal lama tetap tercatat di kolom Tanggal Perubahan.' : ''))) return;
    }
  }
  btn.disabled = true;
  run('simpanBarisTahapan', S.jt.tahun, o).then(function (x) { tutupModal(); jtTerima(x, 'Tersimpan.'); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function hapusJT(id) { if (!confirm('Hapus baris ini dari Jadwal Tahapan?')) return; run('hapusTahapan', id).then(function (d) { tutupModal(); jtTerima(d, 'Baris dihapus.'); }).catch(gagal); }
function bukaKunciJT() {
  bukaModal('🔓 Buka kunci tanggal kontrak/BAST ' + S.jt.tahun, '<div class="note" style="font-size:13px">' + (S.jt.dok.kontrak ? S.jt.dok.kontrak + ' kontrak' : '') + (S.jt.dok.bast ? (S.jt.dok.kontrak ? ' dan ' : '') + S.jt.dok.bast + ' BAST' : '') + ' sudah dibuat dengan tanggal saat ini. Bila tanggal diubah:<br>• Kontrak/BAST yang <b>sudah ditandatangani &amp; diunggah tidak diubah</b> (dokumen sah).<br>• PDF yang <b>belum ditandatangani</b> bisa dibuat ulang dengan tanggal baru.<br>• Tercatat di Log.</div>' +
    '<label class="f" style="margin-top:10px">Alasan (wajib)<textarea class="i" id="jt-al" rows="2"></textarea></label><div style="display:flex;gap:8px;margin-top:10px"><button class="btn bahaya" onclick="bukaKunciOk(this)">Buka kunci</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
}
function bukaKunciOk(btn) { var a = $('jt-al').value.trim(); if (!a) return toast('Isi alasan.', true); btn.disabled = true; run('bukaKunciJadwal', S.jt.tahun, a).then(function (d) { tutupModal(); jtTerima(d, 'Kunci dibuka.'); }).catch(function (e) { btn.disabled = false; gagal(e); }); }
function kunciLagiJT(btn) { btn.disabled = true; run('kunciLagiJadwal', S.jt.tahun).then(function (d) { jtTerima(d, 'Dikunci lagi.'); }).catch(function (e) { btn.disabled = false; gagal(e); }); }
function pdfJT(btn, jenis) {
  var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan PDF…';
  run('unduhJadwalTahapanPdf', S.jt.tahun, jenis).then(function (r) { btn.disabled = false; btn.textContent = l; tampilPdf(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); });
}
function drafPgJT() {
  var L = S.jt.set.ubahPg;
  bukaModal('📣 Draf Pengumuman: Perubahan Jadwal', '<p class="muted" style="margin-top:0;font-size:13px">Draf masuk ke menu <b>Pengumuman</b>. Tidak ada yang terbit atau terkirim sebelum Bapak/Ibu memeriksa dan menerbitkannya.</p>' +
    '<label class="f">Judul<input class="i" id="jt-pj" value="Perubahan Jadwal Tahapan PPIPKM Tahun Anggaran ' + h(S.jt.tahun) + '"></label><div class="card" style="margin-top:10px;font-size:13.5px">Diberitahukan kepada seluruh peneliti PPIPKM TA ' + h(S.jt.tahun) + ' bahwa terdapat perubahan jadwal sebagai berikut:<ol>' +
    L.map(function (x) { return '<li><b>' + h(x.tahap) + '</b>: <s>' + h(x.lama) + '</s> → <b>' + h(x.baru) + '</b></li>'; }).join('') + '</ol>Jadwal lengkap terbaru dapat dilihat di Dasbor Peneliti SIPENA.</div>' +
    '<label class="cek57" style="display:flex;gap:8px;margin-top:10px"><input type="checkbox" id="jt-pl" checked> Lampirkan PDF Jadwal untuk Peneliti (terbaru, bertanda tangan QR)</label>' +
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn primer" onclick="drafPgOk(this)">Simpan sebagai Draf Pengumuman</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
}
function drafPgOk(btn) {
  btn.disabled = true; btn.textContent = 'Menyiapkan…';
  run('drafPgPerubahanJadwal', S.jt.tahun, { judul: $('jt-pj').value, tanpaLampiran: !$('jt-pl').checked }).then(function () { tutupModal(); toast('Draf Pengumuman dibuat. Buka menu Pengumuman untuk memeriksa & menerbitkan.'); muatJT(); }).catch(function (e) { btn.disabled = false; btn.textContent = 'Simpan sebagai Draf Pengumuman'; gagal(e); });
}
function lampiranJT() {
  var d = S.jt;
  bukaModal('📎 Jadikan lampiran Pengumuman', '<p class="muted" style="margin-top:0;font-size:13px">Pilih baris yang masuk ke PDF lampiran. Awalnya tercentang: baris 👁 yang tampil di peneliti.</p>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn kecil" onclick="pilihLpJT(\'p\')">Hanya baris peneliti</button><button class="btn kecil" onclick="pilihLpJT(\'s\')">Semua</button><button class="btn kecil" onclick="pilihLpJT(\'k\')">Kosongkan</button></div>' +
    '<div style="max-height:46vh;overflow:auto;border:1px solid #E5E7EB;border-radius:10px;padding:6px 10px">' + d.rows.map(function (r) {
      return '<label style="display:flex;gap:8px;align-items:flex-start;margin:5px 0;font-size:13px' + (r.sub ? ';padding-left:20px' : '') + '"><input type="checkbox" class="lp159" data-id="' + h(r.id) + '" data-t="' + (r.tampil ? 1 : 0) + '"' + (r.tampil ? ' checked' : '') + '><span>' + h(r.tahap) + ' <span class="muted">' + h(r.tgl) + '</span>' + (r.tampil ? '' : ' <span class="st abu">internal</span>') + '</span></label>';
    }).join('') + '</div><label class="f" style="margin-top:10px">Judul pengumuman<input class="i" id="jt-lj" value="Jadwal Tahapan PPIPKM Tahun Anggaran ' + h(d.tahun) + '"></label>' +
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn primer" onclick="lampiranOk(this)">Buat PDF &amp; draf Pengumuman</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
}
function pilihLpJT(m) { document.querySelectorAll('.lp159').forEach(function (c) { c.checked = m === 's' ? true : m === 'k' ? false : c.getAttribute('data-t') === '1'; }); }
function lampiranOk(btn) {
  var c = [].slice.call(document.querySelectorAll('.lp159:checked')), intl = c.filter(function (x) { return x.getAttribute('data-t') !== '1'; }).length;
  if (!c.length) return toast('Centang minimal satu baris.', true);
  if (intl && !confirm(intl + ' baris INTERNAL Tim Puslitpen ikut dicentang dan akan terlihat oleh pembaca pengumuman. Lanjutkan?')) return;
  btn.disabled = true; btn.textContent = 'Menyiapkan PDF…';
  run('lampiranPgJadwal', S.jt.tahun, c.map(function (x) { return x.getAttribute('data-id'); }), $('jt-lj').value).then(function () { tutupModal(); toast('PDF ' + c.length + ' baris dibuat & dilampirkan ke draf Pengumuman.'); }).catch(function (e) { btn.disabled = false; btn.textContent = 'Buat PDF & draf Pengumuman'; gagal(e); });
}

/* ---------- Pengaturan Tahun: urut sesuai alur, tanggal 🔗 terkunci ---------- */
var GRUP_TAHUN159 = [
  ['Data Umum', ['Tahun', 'Aktif', 'Nomor_DIPA', 'Tanggal_DIPA', 'No_SK_Rektor', 'Tanggal_SK', 'No_SK_Rektor_Pengabdian', 'Tanggal_SK_Pengabdian', 'No_SK_Rektor_Publikasi', 'Tanggal_SK_Publikasi',
    'Format_No_Kontrak', 'Format_No_BAPP', 'Format_No_BAP', 'Format_No_BAST', 'Format_No_Surat_Seminar', 'Persen_Tahap1', 'Persen_Tahap2', 'Jumlah_Tahap_BAP', 'Dasar_Juknis_Penelitian', 'Dasar_Juknis_Pengabdian']],
  ['A. Tahap Proposal', ['Batas_Proposal_PPT']],
  ['B. Tahap Kontrak', ['Tgl_Kontrak', 'Tgl_Pernyataan', 'Tgl_BAPP', 'Tgl_BAP', 'Tgl_SPTJB', 'Tgl_SPTJM', 'Tanggal_Pelaksanaan', 'Lama_Waktu_Pelaksanaan', 'PPK_ID']],
  ['C. Tahap Pelaksanaan & Seminar Antara', ['Tgl_Buka_Lap_Antara', 'Unggah_Lap_Antara', 'Tgl_Seminar_Antara', 'Jam_Seminar_Antara', 'Tempat_Seminar_Antara']],
  ['D. Tahap Akhir', ['Unggah_Lap_Hasil', 'Tgl_Seminar_Hasil', 'Jam_Seminar_Hasil', 'Tempat_Seminar_Hasil', 'Tgl_Buka_Output', 'Batas_Output', 'Unggah_Revisi_Lap_Hasil', 'Penyerahan_Lap_Hasil_Cetak', 'Tgl_BAST']]
];
var LABEL_KUNCI159 = { Batas_Proposal_PPT: 'Penyerahan Proposal & PPT (batas)', Buka_Proposal_PPT: 'Buka Penyerahan Proposal & PPT', Tgl_Buka_Output: 'Tanggal Buka Penyerahan Output', Batas_Output: 'Batas Penyerahan Output' };
function nilaiKunci159(o, k) { var v = o[k]; if (/^\d{4}-\d{2}-\d{2}/.test(String(v || ''))) v = tgl159(v); return v || '—'; }
function formTahun(t) {
  var o = S.set.tahun.filter(function (x) { return String(x.Tahun) === String(t); })[0] || { Persen_Tahap1: 70, Persen_Tahap2: 30, Jumlah_Tahap_BAP: 1, Aktif: 'TIDAK', Format_No_Kontrak: '/PPK-UIN/PUSLIT/V/', Format_No_BAPP: '/PPK-UIN/PUSLIT/BAPP/V/', Format_No_BAP: '/PPK-UIN/PUSLIT/BAP/V/', Format_No_BAST: '/PPK-UIN/PUSLIT/BAST/XI/' };
  var ppk = S.set.ttd.filter(function (x) { return x.Peran === 'PPK'; }), jb = S.set.juknisBawaan || {};
  o = Object.assign({}, o);
  if (!o.Dasar_Juknis_Penelitian) o.Dasar_Juknis_Penelitian = jb.Penelitian || '';
  if (!o.Dasar_Juknis_Pengabdian) o.Dasar_Juknis_Pengabdian = jb.Pengabdian || '';
  var kunci = (S.set.kunciJadwal || {})[String(t)] || {}, F = {};
  FIELD_TAHUN.forEach(function (f) { F[f[0]] = f; });
  var sel = function (k) {
    if (k === 'PPK_ID') return '<label class="f">PPK tahun ini<select class="i" data-k="PPK_ID"><option value="">Pilih PPK</option>' + ppk.map(function (p) { return '<option value="' + p.ID + '"' + (p.ID === o.PPK_ID ? ' selected' : '') + '>' + h(p.Nama) + '</option>'; }).join('') + '</select></label>';
    var f = F[k] || [k, LABEL_KUNCI159[k] || k];
    if (kunci.hasOwnProperty(k)) return '<label class="f">' + h(f[1].replace(/\s*\(.*$/, '')) + '<input class="i kunci159" readonly value="' + h(nilaiKunci159(o, k)) + '"><span class="kunci159-k"><span class="lk159">🔗 dari Jadwal Tahapan</span> <button type="button" class="btn kecil" onclick="S.f.jt={tahun:\'' + h(t) + '\'};buka(\'jadwaltahapan\')">Ubah di sana →</button></span></label>';
    if (!F[k]) return '';   // kolom khusus Jadwal Tahapan yang belum tersambung tidak ditampilkan
    return inputField(f, o[f[0]]);
  };
  $('fth').innerHTML = '<p class="muted" style="font-size:12.5px;margin:0 0 6px">Urutan mengikuti alur kegiatan: proposal → kontrak → pelaksanaan &amp; seminar antara → tahap akhir. Tanggal bertanda 🔗 diubah hanya di <b>Jadwal Tahapan</b> (sumber tunggal).</p><div id="ftahun">' +
    GRUP_TAHUN159.map(function (g) {
      var isi = g[1].map(sel).join('');
      if (g[0] === 'A. Tahap Proposal' && !isi) isi = '<p class="muted" style="font-size:12.5px;margin:4px 0">Batas Penyerahan Proposal &amp; PPT diatur di <b>Jadwal Tahapan</b> (baris 🔗 Penyerahan Proposal &amp; PPT).</p>';
      return '<div class="grup159"><div class="grup159-j">' + h(g[0]) + '</div><div class="form-grid">' + isi + '</div></div>';
    }).join('') + '</div>' +
    '<div style="margin-top:14px"><button class="btn primer" onclick="run(\'simpanPengaturanTahun\',collect($(\'ftahun\'))).then(function(){toast(\'Tersimpan.\');VIEWS.pengaturan()}).catch(gagal)">Simpan Pengaturan Tahun</button></div>';
}

/* ---------- Nomine: Penyerahan Proposal & PPT ---------- */
function muatNomine(t) {
  if (t) S.f.sem.tahun = t;
  run('daftarNomine', S.f.sem.tahun).then(function (d) {
    S.nom = d; S.f.sem.tahun = d.tahun;
    return run('penyerahanProposalAdmin', d.tahun).then(function (p) { S.nomP = p; }).catch(function () { S.nomP = null; });
  }).then(function () { gambarNomine(); }).catch(gagal);
}
function kartuSerahNom() {
  var p = S.nomP; if (!p) return '';
  var hit = p.hit, ub = p.bisaUbah, k = p.ketentuan, f = S.f.sem;
  var st = !p.batas ? '<span class="st abu">Batas belum diatur di Jadwal Tahapan</span>' : p.terbuka ? '<span class="st ok">● Terbuka</span> <span class="muted" style="font-size:12.5px">batas ' + h(p.batas.teks) + ' pukul 23.59 WIB</span>' :
    '<span class="st err">' + (p.belumBuka ? 'Belum dibuka (mulai ' + h(tgl159(p.batas.buka)) + ')' : 'Ditutup sejak ' + h(tgl159(p.batas.batas)) + ' 23.59 WIB') + '</span>';
  return '<div class="card"><div class="bar" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><div><b>📤 Penyerahan Proposal &amp; PPT ' + h(p.tahun) + '</b> ' + st + '</div><div style="display:flex;gap:8px;flex-wrap:wrap">' +
    (p.folderUrl ? '<a class="btn" target="_blank" rel="noopener" href="' + h(p.folderUrl) + '">📂 Buka folder berkas (Drive)</a>' : '') + (ub ? '<button class="btn primer" onclick="pengingatNom()">✉ Kirim pengingat ke yang belum</button>' : '') + '</div></div>' +
    '<p class="muted" style="font-size:12.5px;margin:6px 0">Data utama tetap <b>Nomine dari Excel Litapdimas</b>. Ketua (pengusul yang punya akun SIPENA) menempelkan file Proposal &amp; PPT ke baris Nomine miliknya dari Dasbor Peneliti. Judul, jenis kegiatan, dan klaster mengikuti Excel Litapdimas dan tidak bisa diubah dosen. Batas diambil dari baris 🔗 di <a href="#" onclick="S.f.jt={tahun:S.nomP.tahun};buka(\'jadwaltahapan\');return false">Jadwal Tahapan</a>.</p>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span class="st ok">✅ Lengkap ' + hit.lengkap + '</span><span class="st warn">◐ Sebagian ' + hit.sebagian + '</span><span class="st err">✗ Belum ' + hit.belum + '</span>' +     '<label class="f" style="margin-left:auto">Status penyerahan<select class="i" onchange="S.f.sem.fs=this.value;gambarNomine()">' + [['', 'Semua'], ['lengkap', 'Lengkap'], ['sebagian', 'Sebagian'], ['belum', 'Belum']].map(function (o) { return '<option value="' + o[0] + '"' + ((f.fs || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>' +
    '<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">⚙ Ketentuan penyerahan ' + h(p.tahun) + '</summary><div class="form-grid" style="margin-top:8px">' +
    '<label class="f">Ukuran maks. Proposal PDF (MB)<input class="i" type="number" min="1" max="25" id="kt-pm" value="' + k.propMB + '"' + (ub ? '' : ' disabled') + '></label>' +
    '<label class="f">Format PPT<select class="i" id="kt-pf"' + (ub ? '' : ' disabled') + '><option value="1"' + (k.pptPdf ? ' selected' : '') + '>.pptx atau .pdf</option><option value="0"' + (k.pptPdf ? '' : ' selected') + '>Hanya .pptx</option></select></label>' +
    '<label class="f">Ukuran maks. PPT (MB)<input class="i" type="number" min="1" max="25" id="kt-tm" value="' + k.pptMB + '"' + (ub ? '' : ' disabled') + '></label></div>' +
    '<label style="display:flex;gap:8px;margin-top:8px"><input type="checkbox" id="kt-g"' + (k.ganti ? ' checked' : '') + (ub ? '' : ' disabled') + '> Dosen boleh <b>mengganti file</b> selama belum lewat batas (file lama <b>dihapus permanen</b> saat diganti)</label>' +
    '<p class="muted" style="font-size:12.5px;margin:6px 0">Setelah batas, form tertutup otomatis. Admin/Super Admin bisa membuka untuk dosen tertentu dengan tombol <b>Izinkan terlambat</b>.</p>' +
    (ub ? '<button class="btn" onclick="simpanKetNom(this)">Simpan ketentuan</button>' : '') + '</details></div>';
}
function simpanKetNom(btn) {
  btn.disabled = true;
  run('aturKetentuanProposal', S.nomP.tahun, { propMB: Number($('kt-pm').value), pptPdf: $('kt-pf').value === '1', pptMB: Number($('kt-tm').value), ganti: $('kt-g').checked })
    .then(function (k) { btn.disabled = false; S.nomP.ketentuan = k; toast('Ketentuan disimpan.'); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function selSerahNom(r) {
  var p = S.nomP && S.nomP.rows[r.id]; if (!p) return { prop: '', ppt: '', aksi: '', st: '' };
  var f = function (x, k) { return x ? '<div class="nowrap">✅ <a href="#" onclick="lihatBerkasNom(' + js57(r.id) + ',\'' + k + '\');return false">' + h(x.nama) + '</a></div><div class="muted" style="font-size:11.5px">' + x.mb + ' MB · ' + h(x.waktu) + (x.ganti ? ' · diganti ' + x.ganti + '×' : '') + '</div>' : '<span style="color:var(--err);font-weight:700">✗ Belum</span>'; };
  var ub = S.nomP.bisaUbah;
  var aksi = !ub ? '' : p.izin ? '<div class="st ok" style="margin-bottom:4px">Izin s.d ' + h(tgl159(p.izin.sampai)) + '</div><button class="btn kecil" onclick="cabutIzinNom(' + js57(r.id) + ')">Cabut izin</button>' : (p.st !== 'lengkap' && r.akun ? '<button class="btn kecil" onclick="izinNom(' + js57(r.id) + ',' + js57(r.pengusul) + ')">Izinkan terlambat…</button>' : '');
  return { prop: f(p.prop, 'prop'), ppt: f(p.ppt, 'ppt'), aksi: aksi, st: p.st };
}
function lihatBerkasNom(id, k) { toast('Menyiapkan file…'); run('unduhBerkasProposal', id, k).then(function (r) { if (/pdf/.test(r.mime)) tampilPdf(r); else simpanKePerangkat(r); }).catch(gagal); }
function izinNom(id, nama) {
  var b = S.nomP.batas, d0 = b && b.batas > hariIniWib159() ? b.batas : hariIniWib159(), x = new Date(d0 + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 2);
  bukaModal('⏱ Izinkan penyerahan terlambat', '<div><b>' + h(nama) + '</b></div><p class="muted" style="font-size:13px">Hanya dosen ini yang bisa mengunggah setelah batas. Tercatat di Log.</p>' +
    '<label class="f">Terbuka sampai<input class="i" type="date" id="iz-t" value="' + x.toISOString().slice(0, 10) + '"></label><label class="f" style="margin-top:8px">Alasan (wajib)<input class="i" id="iz-a" placeholder="contoh: kendala jaringan saat batas"></label>' +
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn primer" onclick="izinNomOk(this,' + js57(id) + ')">Simpan izin</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
}
function izinNomOk(btn, id) { btn.disabled = true; run('izinProposalTerlambat', id, $('iz-t').value, $('iz-a').value).then(function (p) { S.nomP = p; tutupModal(); toast('Izin terlambat disimpan.'); gambarNomine(); }).catch(function (e) { btn.disabled = false; gagal(e); }); }
function cabutIzinNom(id) { if (!confirm('Cabut izin terlambat dosen ini?')) return; run('cabutIzinProposal', id).then(function (p) { S.nomP = p; toast('Izin dicabut.'); gambarNomine(); }).catch(gagal); }
function pengingatNom() {
  var b = (S.nom.rows || []).filter(function (r) { var p = S.nomP.rows[r.id]; return p && p.st !== 'lengkap'; });
  if (!b.length) return toast('Semua nomine sudah lengkap.');
  var bt = S.nomP.batas;
  bukaModal('✉ Pengingat Penyerahan Proposal & PPT', '<p class="muted" style="margin-top:0;font-size:13px">Dikirim ke <b>ketua</b> yang belum lengkap (' + b.length + ' nomine), masing-masing dengan daftar file yang kurang. Pengusul tanpa akun/email dan dosen berstatus Pensiun/Meninggal Dunia/Non Aktif tidak dikirimi.</p>' +
    '<label class="f">Isi email<textarea class="i" id="pg-isi159" rows="4">Mohon segera mengunggah file yang belum lengkap (Proposal/PPT) untuk Seminar Proposal PPIPKM ' + h(S.nomP.tahun) + ' melalui Dasbor SIPENA.' + (bt ? ' Batas: ' + h(bt.teks) + ' pukul 23.59 WIB.' : '') + '</textarea></label>' +
    '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn primer" onclick="pengingatOk(this)">Kirim sekarang</button><button class="btn" onclick="tutupModal()">Batal</button></div>');
}
function pengingatOk(btn) {
  btn.disabled = true; btn.textContent = 'Mengirim…';
  run('kirimPengingatProposal', S.nomP.tahun, $('pg-isi159').value).then(function (r) { tutupModal(); toast('Pengingat terkirim ke ' + r.terkirim + ' ketua.' + (r.tanpa.length ? ' Tidak terkirim (tanpa email/akun): ' + r.tanpa.join(', ') : '')); }).catch(function (e) { btn.disabled = false; btn.textContent = 'Kirim sekarang'; gagal(e); });
}

/* ---------- Dasbor Peneliti ---------- */
function kartuProposalSaya(d) {
  S.propList = d.proposalSaya || [];
  return (d.proposalSaya || []).map(function (n) {
    var k = n.ketentuan, lengkap = n.prop && n.ppt;
    var slot = function (key, lbl, acc, mb) {
      var f = n[key];
      return '<div class="slot159' + (f ? ' ada' : '') + '"><b>' + lbl + '</b><div class="muted" style="font-size:12px">' + acc + ' · maks. ' + mb + ' MB</div>' +
        (f ? '<div class="fl159"><span>✅</span><b>' + h(f.nama) + '</b></div><div class="muted" style="font-size:12px">' + f.mb + ' MB · diunggah ' + h(f.waktu) + '</div>' : '<div style="color:var(--err);font-weight:700;margin-top:4px">Belum diunggah</div>') +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' + (f ? '<button class="btn kecil" onclick="lihatPropSaya(' + js57(n.id) + ',\'' + key + '\')">Lihat</button>' : '') +
        (n.terbuka && (!f || k.ganti) ? '<label class="btn kecil' + (f ? '' : ' primer') + '">' + (f ? 'Ganti file' : 'Pilih file') + '<input type="file" class="hidden" accept="' + acc + '" onchange="unggahPropSaya(this,' + js57(n.id) + ',\'' + key + '\',' + mb + ')"></label>' : '') + '</div></div>';
    };
    var bts = n.batas ? '<b>' + h(n.batas) + ' pukul 23.59 WIB</b> ' + (n.terbuka ? (n.izin ? '<span class="st ok">dibuka khusus untuk Anda s.d ' + h(tgl159(n.izin)) + '</span>' : '<span class="st ok">' + (n.sisa === 0 ? 'hari ini batasnya' : n.sisa + ' hari lagi') + '</span>') : '<span class="st err">' + (n.belum ? 'belum dibuka' : 'sudah ditutup') + '</span>') : '-';
    return '<div class="card prop159' + (lengkap ? ' ok' : '') + '"><div class="bar" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><h2 class="sec" style="margin:0">📤 Penyerahan Proposal &amp; PPT · Seminar Proposal ' + h(n.tahun) + '</h2>' + (lengkap ? '<span class="st ok">✅ Lengkap</span>' : '<span class="st warn">Belum lengkap</span>') + '</div>' +
      '<table class="pt159"><tr><td>No. Registrasi</td><td>' + h(n.reg) + '</td></tr><tr><td>Judul</td><td><b>' + h(n.judul) + '</b></td></tr><tr><td>Jenis kegiatan</td><td>' + h(n.jenis || '-') + '</td></tr><tr><td>Klaster</td><td>' + h(n.klaster) + '</td></tr><tr><td>Batas</td><td>' + bts + '</td></tr></table>' +
      '<p class="muted" style="font-size:12px;margin:4px 0 8px">Judul, jenis kegiatan, dan klaster diambil dari data Nomine Tim Puslitpen (Excel Litapdimas).</p>' +
      '<div class="grid159">' + slot('prop', '📄 File Proposal', '.pdf', k.propMB) + slot('ppt', '📊 File PPT Seminar Proposal', k.pptPdf ? '.pptx,.pdf' : '.pptx', k.pptMB) + '</div>' +
      (!n.terbuka && !lengkap && n.alasan ? '<div class="note err" style="margin-top:8px;font-size:13px">' + h(n.alasan) + '</div>' : '') + '<p class="muted" style="font-size:12px;margin:8px 0 0">Berkas yang diunggah juga tersimpan di <b>Dokumen Saya → Tahun ' + h(n.tahun) + ' → Proposal</b>.</p></div>';
  }).join('');
}
function bacaB64_159(f) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res({ nama: f.name, mime: f.type || '', b64: String(r.result).split(',')[1] }); }; r.onerror = function () { rej(new Error('Berkas ' + f.name + ' tidak dapat dibaca.')); }; r.readAsDataURL(f); }); }
function unggahPropSaya(el, id, key, mb) {   // v1.59.2: pilih → periksa → Unggah/Batal
  var acc = el.getAttribute('accept'), boleh = acc.split(',').map(function (x) { return x.replace('.', ''); });
  var p = (S.propList || []).filter(function (x) { return String(x.id) === String(id); })[0];
  konfirmUnggah1592(el, {
    ganti: !!(p && p[key]),
    cek: function (f) { var ext = (f.name.split('.').pop() || '').toLowerCase(); if (boleh.indexOf(ext) < 0) return 'Format tidak sesuai. Yang diterima: ' + acc; if (f.size > mb * 1048576) return 'Ukuran ' + f.name + ' melebihi ' + mb + ' MB. Pilih file lain.'; },
    lanjut: function (f) { return bacaB64_159(f).then(function (b) { return run('unggahBerkasProposal', id, key, b); }).then(function () { toast('File tersimpan. Tim Puslitpen langsung melihat statusnya.'); VIEWS.pberanda(); }); }
  });
}
function lihatPropSaya(id, k) { toast('Menyiapkan file…'); run('unduhBerkasProposalSaya', id, k).then(function (r) { if (/pdf/.test(r.mime)) tampilPdf(r); else simpanKePerangkat(r); }).catch(gagal); }
function kartuJadwalTahapan(d) {
  var j = d.jadwalTahapan; if (!j || !j.rows.length) return '';
  S.jtPen = j;
  var buka = !!S.jtPenBuka, rows = buka ? j.rows : j.rows.filter(function (r) { return r.st !== 'lewat'; }).slice(0, 4);
  return '<div class="card jtp159"><div class="bar" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><h2 class="sec" style="margin:0">📅 Jadwal Tahapan PPIPKM ' + h(j.tahun) + '</h2><button class="btn kecil pdf" onclick="unduhJTSaya(this,' + js57(j.tahun) + ')">⬇ Unduh Jadwal Tahapan (PDF)</button></div>' +
    '<p class="muted" style="font-size:12.5px;margin:4px 0 8px">Hari ini ' + h(tgl159(hariIniWib159())) + ' · ' + j.akan + ' tahapan belum lewat' + (buka ? '' : ' · tampil 4 tahapan terdekat') + '</p><div class="grid159 jt">' +
    (rows.length ? rows.map(function (r) {
      return '<div class="jt159i ' + r.st + '"><span class="pl159">' + ({ lewat: '✓ Sudah lewat', jalan: '● Sedang berlangsung', akan: 'Akan datang' }[r.st]) + '</span><div class="t"' + (r.tebal ? ' style="font-weight:800"' : '') + '>' + h(r.tahap) + '</div><div>' + h(r.tgl) + '</div>' +
        (r.lama ? '<div class="ub159">Diubah · <s>' + h(r.lama) + '</s></div>' : '') + (r.ket ? '<div class="muted" style="font-size:12px">' + h(r.ket) + '</div>' : '') + '</div>';
    }).join('') : '<div class="muted">Semua tahapan sudah lewat.</div>') + '</div>' +
    '<div style="margin-top:8px"><button class="btn kecil" onclick="S.jtPenBuka=!S.jtPenBuka;VIEWS.pberanda()">' + (buka ? 'Tampilkan tahapan terdekat saja' : 'Lihat semua tahapan (' + j.rows.length + ')') + '</button></div></div>';
}
function unduhJTSaya(btn, t) { var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…'; run('unduhJadwalTahapanSaya', t).then(function (r) { btn.disabled = false; btn.textContent = l; tampilPdf(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); }); }

/* ---------- v1.59.4: geser urutan seragam — klik cepat ↑/↓, seret ⠿, klik nomor ----------
   <tbody data-urut="nama"> + <tr data-u>. Handler URUT1594[nama].pindah(a, b, nama) → posisi akhir; keNo(i, n) opsional. */
var URUT1594 = {}, SR1594 = null, TUNDA1594 = {};
function pg1594() { return '<span class="pg1594" title="Tahan lalu seret ke atas/bawah" onpointerdown="seret1594(event)">⠿</span>'; }
function no1594(teks) { return '<button type="button" class="no1594" title="Klik, ketik nomor tujuan, lalu Enter" onclick="ketikNo1594(this)">' + h(teks) + '</button>'; }
function tbUrut1594(nama, i, n) { return '<button class="btn kecil" title="Naik" onclick="geser1594(this,-1)"' + (i > 0 ? '' : ' disabled') + '>↑</button><button class="btn kecil" title="Turun" onclick="geser1594(this,1)"' + (i < n - 1 ? '' : ' disabled') + '>↓</button>'; }
function posUrut1594_(el) {
  var tr = el && el.closest ? el.closest('tr[data-u]') : null, tb = tr && tr.closest('[data-urut]');
  if (!tb) return null;
  var rows = [].slice.call(tb.querySelectorAll('tr[data-u]')).filter(function (x) { return x.closest('[data-urut]') === tb; });
  return { tr: tr, tb: tb, nama: tb.getAttribute('data-urut'), rows: rows, i: rows.indexOf(tr) };
}
function hUrut1594_(nama) { return URUT1594[nama] || URUT1594[String(nama).split(':')[0]]; }
function pindah1594(nama, a, b) {
  var H = hUrut1594_(nama); if (!H || a === b || a < 0 || b < 0) return;
  var akhir = H.pindah(a, b, nama);
  if (typeof akhir === 'number') setTimeout(function () {
    var tb = document.querySelector('[data-urut="' + nama + '"]'); if (!tb) return;
    var r = tb.querySelectorAll('tr[data-u]')[akhir]; if (r) { r.classList.remove('kilat1594'); void r.offsetWidth; r.classList.add('kilat1594'); }
  }, 0);
}
function geser1594(btn, d) { var p = posUrut1594_(btn); if (p) pindah1594(p.nama, p.i, p.i + d); }
function ketikNo1594(btn) {
  var p = posUrut1594_(btn); if (!p) return;
  var t = String(btn.textContent).replace(/\D/g, ''), inp = document.createElement('input');
  inp.type = 'number'; inp.min = '1'; inp.className = 'noin1594'; inp.value = t; inp.title = 'Nomor tujuan, lalu Enter (Esc = batal)';
  btn.replaceWith(inp); inp.focus(); inp.select();
  var sls = false, balik = function () { if (inp.parentNode) inp.replaceWith(btn); };
  var ok = function () {
    if (sls) return; sls = true;
    var n = parseInt(inp.value, 10), H = hUrut1594_(p.nama);
    if (n >= 1 && H) { var j = H.keNo ? H.keNo(p.i, n, p.nama) : n - 1; j = Math.min(j, p.rows.length - 1); if (j !== p.i && j >= 0) { balik(); pindah1594(p.nama, p.i, j); return; } }
    balik();
  };
  inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); ok(); } else if (e.key === 'Escape') { sls = true; balik(); } };
  inp.onblur = ok;
}
function seret1594(e) {
  if (e.button > 0) return;
  var p = posUrut1594_(e.target); if (!p || p.i < 0) return;
  e.preventDefault();
  SR1594 = { nama: p.nama, i: p.i, j: p.i, tr: p.tr, tb: p.tr.parentNode, next: p.tr.nextSibling, rows: p.rows };
  p.tr.classList.add('seret1594');
  document.addEventListener('pointermove', gerak1594, { passive: false });
  document.addEventListener('pointerup', lepas1594); document.addEventListener('pointercancel', lepas1594);
}
function gerak1594(e) {
  var s = SR1594; if (!s) return; e.preventDefault();
  var rows = [].slice.call(s.tb.children).filter(function (x) { return x.hasAttribute('data-u'); }), j = s.j;
  rows.forEach(function (r, k) { var b = r.getBoundingClientRect(); if (e.clientY >= b.top && e.clientY < b.bottom) j = k; });
  if (j !== s.j && rows[j] && rows[j] !== s.tr) { s.tb.insertBefore(s.tr, j > s.j ? rows[j].nextSibling : rows[j]); s.j = j; }
  if (e.clientY < 70) window.scrollBy(0, -14); else if (e.clientY > window.innerHeight - 50) window.scrollBy(0, 14);
}
function lepas1594() {
  document.removeEventListener('pointermove', gerak1594); document.removeEventListener('pointerup', lepas1594); document.removeEventListener('pointercancel', lepas1594);
  var s = SR1594; SR1594 = null; if (!s) return;
  s.tr.classList.remove('seret1594');
  s.tb.insertBefore(s.tr, s.next);   // kembalikan dulu; handler yang memindahkan (data + tampilan)
  if (s.j !== s.i) pindah1594(s.nama, s.i, s.j);
}
function geserArr1594(R, a, b) { b = Math.max(0, Math.min(R.length - 1, b)); var x = R.splice(a, 1)[0]; R.splice(b, 0, x); return b; }
/** simpan sekali setelah berhenti ±1 detik; sukses dipanggil hanya bila tidak ada perubahan yang lebih baru */
function simpanTunda1594(kunci, kirim, sukses, galat) {
  var x = TUNDA1594[kunci] || (TUNDA1594[kunci] = { seq: 0 });
  var seq = ++x.seq; clearTimeout(x.tm); x.tunggu = true; stUrut1594('tunggu');
  x.tm = setTimeout(function () {
    stUrut1594('simpan');
    kirim().then(function (r) { if (seq !== x.seq) return; x.tunggu = false; stUrut1594('ok'); if (sukses) sukses(r); })
      .catch(function (e) { if (seq !== x.seq) return; x.tunggu = false; stUrut1594(''); gagal(e); if (galat) galat(e); });
  }, 1000);
}
function stUrut1594(st) {
  var e = ada('urut1594');
  if (!e) { e = document.createElement('div'); e.id = 'urut1594'; document.body.appendChild(e); }
  clearTimeout(e._t);
  if (!st) { e.style.display = 'none'; return; }
  e.className = st === 'ok' ? 'ok' : 'w'; e.style.display = 'block';
  e.textContent = { tunggu: '⏳ Urutan disimpan setelah Anda berhenti…', simpan: 'Menyimpan urutan…', ok: '✓ Urutan tersimpan' }[st];
  if (st === 'ok') e._t = setTimeout(function () { e.style.display = 'none'; }, 2500);
}
window.addEventListener('beforeunload', function (e) { for (var k in TUNDA1594) if (TUNDA1594[k].tunggu) { e.preventDefault(); e.returnValue = ''; return ''; } });
/* Jadwal Tahapan: tampil langsung, simpan sekali */
URUT1594.jt = {
  pindah: function (a, b) {
    var d = S.jt, R = d.rows; b = geserArr1594(R, a, b);
    var no = 0; R.forEach(function (r) { if (!r.sub) no++; r.no = r.sub ? '' : no; });
    gambarJT();
    var t = d.tahun, ids = R.map(function (r) { return r.id; });
    simpanTunda1594('jt', function () { return run('urutkanTahapan', t, ids); }, function (x) { if (S.jt && S.jt.tahun === t) jtTerima(x); }, function () { muatJT(t); });
    return b;
  },
  keNo: function (i, n) {   // nomor tahapan (butir • tidak bernomor)
    var R = S.jt.rows, no = 0, k, pos = R.length - 1;
    for (k = 0; k < R.length; k++) { if (k === i) continue; if (!R[k].sub) { no++; if (no === n) { pos = k < i ? k : k - 1; break; } } }
    return pos;
  }
};
/* Format Laporan (Unduhan Portal): pindah baris di layar, simpan sekali */
URUT1594.un = {
  pindah: function (a, b) {
    var tb = document.querySelector('[data-urut="un"]'); if (!tb) return;
    var rows = [].slice.call(tb.querySelectorAll('tr[data-u]')); b = Math.max(0, Math.min(rows.length - 1, b));
    var tr = rows[a]; tb.removeChild(tr);
    var sisa = [].slice.call(tb.querySelectorAll('tr[data-u]')); tb.insertBefore(tr, sisa[b] || null);
    rows = [].slice.call(tb.querySelectorAll('tr[data-u]'));
    rows.forEach(function (r, k) {
      var nb = r.querySelector('.no1594'); if (nb) nb.textContent = (k + 1) + '.';
      var bt = r.querySelectorAll('button[title="Naik"],button[title="Turun"]'); if (bt[0]) bt[0].disabled = k === 0; if (bt[1]) bt[1].disabled = k === rows.length - 1;
    });
    var ids = rows.map(function (r) { return r.getAttribute('data-id'); });
    simpanTunda1594('un', function () { return run('urutkanUnduhanPortal', ids); }, null, function () { tabUnduhan(); });
    return b;
  }
};
/* Anggota tim: Ketua tetap paling atas; disimpan dengan tombol Simpan seperti biasa */
URUT1594.tim = {
  pindah: function (a, b) {
    ambilTim(); var R = S.tim.rows, min = 0; while (R[min] && R[min].ketua) min++;
    if (!R[a] || R[a].ketua) { gambarTim(); return; }
    b = geserArr1594(R, a, Math.max(min, b)); gambarTim(); return b;
  }
};
/* Daftar Prodi: hanya di dalam fakultas yang dipilih; disimpan dengan Simpan Daftar */
URUT1594.dp = {
  pindah: function (a, b) {
    var D = S.dp, slot = []; D.rows.forEach(function (x, k) { if (x.f === D.f) slot.push(k); });
    var isi = slot.map(function (k) { return D.rows[k]; }); b = geserArr1594(isi, a, b);
    slot.forEach(function (k, n) { D.rows[k] = isi[n]; }); gambarDaftarProdi(); return b;
  }
};
/* Peserta kelas seminar: per kelas; disimpan dengan tombol Simpan jadwal */
URUT1594.jd = {
  pindah: function (a, b, nama) { var i = Number(String(nama).split(':')[1]); b = geserArr1594(S.jdK[i].peserta, a, b); ubahJd(); gambarJadwal(); return b; }
};

/* ---------- v1.59.2: konfirmasi sebelum unggah / ganti file (seragam) ----------
   o = { ganti, foto, label, anchor (selector induk; kotak disisipkan sesudahnya), cek(f) → teks galat, lanjut(f) → Promise } */
function konfirmUnggah1592(inp, o) {
  var f = inp.files && inp.files[0];
  var lbl = inp.closest('label'), anc = (o.anchor && inp.closest(o.anchor)) || (lbl && lbl.parentNode) || inp.parentNode;
  inp.value = '';
  if (!f || !anc) return;
  var lama = anc.nextElementSibling; if (lama && lama.classList.contains('pend1592')) lama.remove();
  var box = document.createElement('div'); box.className = 'pend1592'; anc.insertAdjacentElement('afterend', box);
  var salah = o.cek && o.cek(f);
  if (salah) { box.classList.add('err'); box.innerHTML = '<div>⚠ ' + h(salah) + '</div><div class="ak"><button class="btn kecil">Tutup</button></div>'; box.querySelector('button').onclick = function () { box.remove(); }; return; }
  var url = o.foto && window.URL ? URL.createObjectURL(f) : '';
  var benda = o.foto ? 'Foto' : 'File';
  box.innerHTML = (url ? '<img class="pv" src="' + url + '" alt="">' : '') + '<div class="nm">' + (o.foto ? '🖼 ' : '📄 ') + h(f.name) + ' · ' + h(ukuranTeks(f.size)) + '</div>' +
    (o.ganti ? '<div class="warn">⚠ ' + benda + ' sebelumnya akan dihapus permanen dan diganti ' + benda.toLowerCase() + ' ini.</div>' : '<div class="muted" style="font-size:12.5px">Periksa nama ' + benda.toLowerCase() + ' sebelum mengunggah.</div>') +
    '<div class="ak"><button class="btn primer kecil">⬆ Unggah</button><button class="btn kecil">Batal</button></div>';
  var bU = box.querySelectorAll('.ak button')[0], bB = box.querySelectorAll('.ak button')[1];
  var bersih = function () { if (url) try { URL.revokeObjectURL(url); } catch (e) { } box.remove(); };
  bB.onclick = function () { bersih(); toast('Dibatalkan. ' + benda + ' tidak diunggah.'); };
  bU.onclick = function () {
    bU.disabled = bB.disabled = true; bU.textContent = 'Mengunggah…';
    Promise.resolve().then(function () { return o.lanjut(f); })
      .then(function () { if (box.parentNode) bersih(); })
      .catch(function (e) { bU.disabled = bB.disabled = false; bU.textContent = '⬆ Unggah'; gagal(e); });
  };
}

/* ---------- v1.59.1: Izin terlambat Output per penelitian (kartu Penyerahan Output) ---------- */
function kotakIzinOutput(i) {
  var L = i.izin || [], ub = !!i.bisaIzin;
  return '<div class="pso-baris" style="margin-top:12px;display:block"><b>Izinkan terlambat (per penelitian)</b><div class="muted" style="font-size:12.5px;margin:2px 0 8px">Setelah batas, tombol Serahkan Output hilang untuk semua. Yang diberi izin di sini tetap bisa menyerahkan sampai tanggal izinnya; kiriman dari penelitian lain ditolak otomatis. Hanya penelitian tahun ' + h(i.tahun) + '.</div>' +
    (L.length ? '<div class="tbl-wrap"><table class="t"><thead><tr><th>No. Registrasi</th><th>Ketua · Judul</th><th>Izin sampai</th><th>Alasan</th><th></th></tr></thead><tbody>' + L.map(function (z) {
      return '<tr><td class="nowrap">' + h(z.reg) + '</td><td>' + h(z.ketua) + '<div class="muted" style="font-size:12px">' + h(z.judul) + '</div></td><td>' + (z.aktif ? '<span class="st info">s.d ' + h(tgl159(z.sampai)) + '</span>' : '<span class="st abu">' + h(tgl159(z.sampai)) + ' (habis)</span>') + '</td><td>' + h(z.alasan) + '</td><td>' + (ub ? '<button class="btn kecil" onclick="cabutIzinOut(' + js57(z.pid) + ')">Cabut izin</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="muted" style="font-size:12.5px">Belum ada izin.</div>') +
    (ub ? '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin-top:8px"><label class="f">No. Registrasi<input class="i" id="io-reg" inputmode="numeric" style="max-width:200px"></label><label class="f">Sampai<input class="i" type="date" id="io-t"></label><label class="f" style="flex:1;min-width:200px">Alasan (wajib)<input class="i" id="io-a" placeholder="contoh: kendala jaringan saat batas"></label><button class="btn primer" onclick="izinOutUI(this)">Izinkan</button></div>' : '') + '</div>';
}
function izinOutUI(btn) {
  btn.disabled = true;
  run('izinOutputTerlambat', $('io-reg').value, $('io-t').value, $('io-a').value).then(function () { btn.disabled = false; toast('Izin Output disimpan (hanya penelitian ini).'); infoPso(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function cabutIzinOut(pid) { if (!confirm('Cabut izin Output penelitian ini?')) return; run('cabutIzinOutput', pid).then(function () { toast('Izin dicabut.'); infoPso(); }).catch(gagal); }

/* =====================================================================
   v1.69 · No. 23 Draf Kwitansi kontrak · No. 24 Cetak Laporan Lengkap · No. 25 Laporan 2024–2025 · No. 26 Pop-up perbaikan
   ===================================================================== */
var MENU_PERCETAKAN = [['cantrean', 'Antrean Cetak'], ['crekap', 'Rekap Pembayaran']];
function rp169(n) { return 'Rp ' + rp(n); }
function rpKw169(n) { return 'Rp. ' + rp(n) + ',-'; }   // v1.69.4
function tgl169(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return h(s || ''); return Number(m[3]) + '-' + m[2] + '-' + m[1]; }
function stCetak169(s) {
  var k = { 'Menunggu bayar': 'warn', 'Bukti dikirim': 'warn', 'Lunas': 'info', 'Diproses': 'info', 'Selesai': 'ok', 'Selesai (form lama)': 'ok' }[s] || 'abu';
  var t = { 'Menunggu bayar': 'Menunggu pembayaran', 'Bukti dikirim': 'Bukti bayar dikirim', 'Lunas': 'Lunas · antre cetak', 'Diproses': 'Sedang diproses', 'Selesai': 'Selesai dicetak · hard copy diterima', 'Selesai (form lama)': 'Dicetak (form lama) · hard copy diterima' }[s] || s;
  var baris = String(t).split(' · ').map(function (x, n) { return n ? x.charAt(0).toUpperCase() + x.slice(1) : x; });   // v1.69.6: dua baris
  return '<span class="st ' + k + '" style="display:inline-block;white-space:nowrap;line-height:1.35;text-align:center">' + baris.map(h).join('<br>') + '</span>';
}
function bacaFile169(f, cb) { var rd = new FileReader(); rd.onload = function () { cb(String(rd.result).split(',')[1]); }; rd.readAsDataURL(f); }

/* ---------- No. 24 · Peneliti: kartu Cetak Laporan Lengkap (Beranda) ---------- */
function kartuCetak169(d) {
  var L = d.cetak || []; S.cetak169 = L;
  if (!L.length) return '';
  return L.map(function (c, i) {
    var bisaUbah = c.status === 'Menunggu bayar' || c.status === 'Bukti dikirim', lunas = ['Lunas', 'Diproses', 'Selesai'].indexOf(c.status) >= 0;
    var per = c.halaman * c.hargaHal + c.hargaCover;
    var hit = c.halaman ? '(' + c.halaman + ' halaman × ' + rp169(c.hargaHal) + ' + cover ' + rp169(c.hargaCover) + ') = <b>' + rp169(per) + '</b> per eksemplar<br>× ' + c.jumlah + ' eksemplar = <b style="font-size:17px">' + rp169(c.total) + '</b>'
      : '<span class="muted">Jumlah halaman belum terbaca. Tim Puslitpen akan melengkapinya.</span>';
    var alur = ['Menunggu bayar', 'Bukti dikirim', 'Lunas', 'Diproses', 'Selesai'], ix = alur.indexOf(c.status);
    var lbl = ['Pembayaran', 'Bukti dicek', 'Lunas', 'Dicetak', 'Selesai · hard copy diterima'];
    var track = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px">' + lbl.map(function (t, k) { return '<span class="st ' + (k < ix || (k === ix && k === 4) ? 'ok' : k === ix ? 'warn' : 'abu') + '">' + (k < ix ? '✓ ' : k === ix ? '● ' : '') + t + '</span>'; }).join('<span class="muted">→</span>') + '</div>';
    var bayar = '';
    if (bisaUbah) {
      bayar = '<div style="background:#F9FAFB;border:1px solid var(--garis,#E5E7EB);border-radius:10px;padding:10px 12px;margin-top:10px;line-height:1.7">' +
        (c.siapHarga ? 'Transfer ke: <b>' + h(c.bank || '-') + '</b> · No. Rek. <b>' + h(c.rek || '-') + '</b> a.n. <b>' + h(c.an || '-') + '</b>' + (c.rek ? ' <button class="btn kecil" onclick="navigator.clipboard&&navigator.clipboard.writeText(\'' + h(c.rek) + '\');toast(\'Nomor rekening disalin.\')">Salin</button>' : '') : '<span class="muted">Harga cetak belum diatur Tim Puslitpen.</span>') +
        (c.batas ? '<br><span class="muted" style="font-size:12.5px">Batas bayar: ' + tgl169(c.batas) + '</span>' : '') + '</div>' +
        (c.alasan ? '<div class="note err" style="margin:10px 0 0">✕ Bukti bayar belum diterima: <b>' + h(c.alasan) + '</b>. Perbaiki lalu unggah lagi.</div>' : '') +
        (c.status === 'Bukti dikirim' ? '<div class="note ok" style="margin:10px 0 0">✓ <b>Bukti bayar terkirim:</b> ' + h(c.bukti && c.bukti.nama ? c.bukti.nama : 'bukti transfer') + ' · ' + rp169(c.bukti ? c.bukti.nominal : 0) + ' · ' + tgl169(c.bukti ? c.bukti.tgl : '') + '<br>Menunggu dicek Tim Puslitpen. <button class="btn kecil" style="margin-left:6px" onclick="var x=$(\'cb169-' + i + '\');x.style.display=\'\';this.remove()">⬆ Ganti bukti</button></div>' : '') +   // v1.69.4
        '<div id="cb169-' + i + '" style="margin-top:10px' + (c.status === 'Bukti dikirim' ? ';display:none' : '') + '"><div class="bar" style="flex-wrap:wrap;gap:10px;align-items:flex-end">' +
        '<label class="f">Tanggal transfer<input type="date" class="i" id="cbt169-' + i + '"></label>' +
        '<label class="f">Nominal yang ditransfer (Rp)<input class="i" id="cbn169-' + i + '" inputmode="numeric" value="' + h(rp(c.total)) + '" style="width:150px"></label>' +
        '<label class="f">Catatan (opsional)<input class="i" id="cbc169-' + i + '" placeholder="mis. transfer dari rek. a.n. …"></label></div>' +
        '<div class="bar" style="flex-wrap:wrap;gap:10px;align-items:flex-end;margin-top:10px"><label class="f">Bukti transfer (JPG/PNG/PDF, maks. 1 MB)<input type="file" class="i" id="cbf169-' + i + '" accept="image/jpeg,image/png,application/pdf" onchange="pilihBukti169(' + i + ')"></label>' +
        '<span class="st abu" id="cbs169-' + i + '" style="align-self:center">Belum ada bukti terunggah</span></div>' +
        '<button class="btn primer" style="margin-top:10px" onclick="kirimBukti169(' + i + ',this)">Kirim bukti bayar</button></div>';   // v1.69.5: unggah otomatis saat file dipilih
    }
    return '<div class="card"><h2 class="sec">🖨 Cetak Laporan Lengkap ' + h(c.Tahun) + '</h2><div class="muted" style="font-size:12.5px;margin:-4px 0 6px">' + h(c.Judul) + ' · ' + h(c.reg) + ' · Anda sebagai ' + h(c.peran) + '</div>' + track +
      '<div class="muted" style="font-size:12.5px">Laporan Lengkap (dari Serahkan Output): ' + h(c.namaFile || '-') + '</div>' +
      '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:10px 0">Jumlah cetak ' + (bisaUbah ? '<span style="display:inline-flex;border:1px solid #D1D5DB;border-radius:10px;overflow:hidden"><button class="btn" style="border:0;border-radius:0;min-width:40px" onclick="ubahJml169(' + i + ',-2)">−</button><b style="min-width:56px;text-align:center;align-self:center;font-size:16px" id="cj169-' + i + '">' + c.jumlah + '</b><button class="btn" style="border:0;border-radius:0;min-width:40px" onclick="ubahJml169(' + i + ',2)">+</button></span>' : '<b>' + c.jumlah + '</b>') + ' <span class="muted">eksemplar</span> <span class="muted" style="font-size:12px" id="cs169-' + i + '"></span></div>' +
      '<div style="background:#F0FDF4;border:1px solid #86EFAC;border-radius:10px;padding:10px 12px;line-height:1.75" id="ch169-' + i + '">' + hit + '</div>' + bayar +
      (lunas ? '<div style="margin-top:10px"><button class="btn kecil" onclick="unduhKw169(\'' + h(c.ID) + '\',this)">⬇ Unduh kwitansi</button></div>' : '') + '</div>';
  }).join('');
}
/* v1.69.4: angka & biaya berubah seketika; simpan ke SIPENA setelah berhenti mengklik */
function teksHit169(c) { var per = c.halaman * c.hargaHal + c.hargaCover; return '(' + c.halaman + ' halaman × ' + rp169(c.hargaHal) + ' + cover ' + rp169(c.hargaCover) + ') = <b>' + rp169(per) + '</b> per eksemplar<br>× ' + c.jumlah + ' eksemplar = <b style="font-size:17px">' + rp169(c.total) + '</b>'; }
function ubahJml169(i, d) {
  var c = (S.cetak169 || [])[i]; if (!c) return;
  var j = Math.max(2, c.jumlah + d); if (j === c.jumlah) return;
  c.jumlah = j; c.total = (c.halaman * c.hargaHal + c.hargaCover) * j;
  $('cj169-' + i).textContent = j;
  if (c.halaman) $('ch169-' + i).innerHTML = teksHit169(c);
  var nm = $('cbn169-' + i); if (nm) nm.value = rp(c.total);
  var ss = $('cs169-' + i); if (ss) ss.textContent = '';
  S.tm169 = S.tm169 || {}; S.jp169 = S.jp169 || {};
  clearTimeout(S.tm169[i]);
  S.jp169[i] = new Promise(function (ok) {
    S.tm169[i] = setTimeout(function () {
      if (ss) ss.textContent = 'menyimpan…';
      run('ubahJumlahCetak', c.ID, c.jumlah).then(function (r) {
        S.pd = null;
        if (r.jumlah === c.jumlah) { c.total = r.total; if (c.halaman) $('ch169-' + i).innerHTML = teksHit169(c); var n2 = $('cbn169-' + i); if (n2) n2.value = rp(r.total); }
        if (ss) ss.textContent = '✓ tersimpan'; ok();
      }).catch(function (e) { if (ss) ss.textContent = ''; gagal(e); ok(); });
    }, 700);
  });
}
function pilihBukti169(i) {   // v1.69.5: file langsung terunggah saat dipilih
  var c = (S.cetak169 || [])[i], inp = $('cbf169-' + i), f = inp.files[0], st = $('cbs169-' + i); if (!c || !st) return;
  S.bk169 = S.bk169 || {}; delete S.bk169[i];
  var tanda = function (k, t) { st.className = 'st ' + k; st.textContent = t; };
  if (!f) { tanda('abu', 'Belum ada bukti terunggah'); return; }
  if (['image/jpeg', 'image/png', 'application/pdf'].indexOf(f.type) < 0) { tanda('err', '✕ Harus JPG, PNG, atau PDF. Pilih ulang file.'); inp.value = ''; return; }
  if (f.size > 1024 * 1024) { tanda('err', '✕ Lebih dari 1 MB. Kecilkan dulu lalu pilih ulang.'); inp.value = ''; return; }
  tanda('info', 'Mengunggah ' + f.name + '…');
  var no = (S.no169 = (S.no169 || 0) + 1);
  bacaFile169(f, function (b64) {
    run('kirimBuktiBayar', c.ID, { tahap: 'unggah', nama: f.name, mime: f.type, b64: b64 }).then(function (r) {
      if (no !== S.no169) return;   // sudah memilih file lain
      S.bk169[i] = r.fileId; tanda('ok', '✓ Bukti bayar terunggah: ' + f.name);
    }).catch(function (e) { if (no !== S.no169) return; tanda('err', '✕ Gagal diunggah. Pilih ulang file.'); inp.value = ''; gagal(e); });
  });
}
function kirimBukti169(i, btn) {   // v1.69.5: kirim bukti yang sudah terunggah + isian
  var c = (S.cetak169 || [])[i]; if (!c) return;
  var fid = S.bk169 && S.bk169[i], tgl = $('cbt169-' + i).value, cat = $('cbc169-' + i).value, st = $('cbs169-' + i);
  if (st && st.textContent.indexOf('Mengunggah') === 0) { toast('Tunggu, bukti bayar masih diunggah.', true); return; }
  if (!fid) { toast('Pilih file bukti transfer dulu.', true); return; }
  if (!tgl) { toast('Isi tanggal transfer.', true); return; }
  btn.disabled = true; btn.textContent = 'Mengirim…';
  var tunggu = (S.jp169 && S.jp169[i]) || Promise.resolve();   // jumlah cetak tersimpan dulu
  tunggu.then(function () {
    run('kirimBuktiBayar', c.ID, { fileId: fid, tgl: tgl, nominal: $('cbn169-' + i).value, catatan: cat }).then(function () {
      toast('Bukti bayar terkirim ke Tim Puslitpen.'); delete S.bk169[i]; S.pd = null; VIEWS.pberanda();
    }).catch(function (e) { btn.disabled = false; btn.textContent = 'Kirim bukti bayar'; gagal(e); });
  });
}
function unduhKw169(pid, btn) { var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…'; run('unduhKwitansiCetak', pid).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); }); }

/* v1.69.4: butir belum diserahkan di Data Penelitian berwarna merah */
(function () { try { var st = document.createElement('style'); st.textContent = 'table.tpen .chip.no{background:#FEE2E2;color:#B91C1C}table.ct169 th:nth-child(n+2):nth-child(-n+8),table.ct169 td:nth-child(n+2):nth-child(-n+8){text-align:center}'; document.head.appendChild(st); } catch (e) { } })();

/* ---------- No. 26 · Pop-up luaran ditolak (bisa ditutup, muncul lagi setiap masuk) ---------- */
function popupPerbaikan169(d) {
  if (S.lihat || S.pop169) return;
  var L = d.popupPerbaikan || [];
  if (!L.length) return;
  S.pop169 = 1;
  var g = {}; L.forEach(function (r) { var k = r.Judul + '|' + r.Tahun; (g[k] = g[k] || { r: r, list: [] }).list.push(r); });
  var n = 0;
  bukaModal('⚠ Ada luaran yang perlu diperbaiki', Object.keys(g).map(function (k) {
    var x = g[k];
    return '<p class="muted" style="margin:0 0 6px;font-size:12.5px">Penelitian ' + h(x.r.Tahun) + ' · ' + h(x.r.Judul) + '</p>' + x.list.map(function (r) {
      n++;
      return '<div class="note err" style="margin:0 0 8px"><b>' + n + '. ' + h(r.Butir) + '</b> (' + (r.Kategori === 'outcome' ? 'Outcome' : 'Output') + ')<br>Alasan: ' + h(r.Alasan) +
        '<div style="margin-top:6px">' + (r.link ? '<a class="btn kecil primer" target="_blank" rel="noopener" href="' + h(r.link) + '">✎ Perbaiki sekarang</a>' : '<button class="btn kecil primer" onclick="bukaPerbaikan(\'' + h(r.Kode) + '\')">✎ Perbaiki sekarang</button>') + '</div></div>';
    }).join('');
  }).join('') + '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><span class="muted" style="font-size:12px">Pemberitahuan ini muncul lagi saat Anda masuk berikutnya sampai semua butir diperbaiki.</span><button class="btn" onclick="tutupModal()">Nanti saja</button></div>');
}

/* ---------- No. 24 · Tim Puslitpen: menu Cetak Laporan ---------- */
VIEWS.cetak = function () {
  S.f.ct = S.f.ct || { tahun: '', seg: 'cek' };
  loading();
  run('cetakAdmin', S.f.ct.tahun).then(function (d) { S.ct = d; S.f.ct.tahun = d.tahun; gambarCetak169(); }).catch(gagal);
};
function gambarCetak169() {
  var d = S.ct, f = S.f.ct, R = d.rows;
  var hit = function (fn) { return R.filter(fn).length; };
  var seg = [['cek', 'Perlu cek bukti', hit(function (r) { return r.status === 'Bukti dikirim'; })], ['bayar', 'Menunggu bayar', hit(function (r) { return r.status === 'Menunggu bayar'; })],
    ['cetak', 'Antre / dicetak', hit(function (r) { return r.status === 'Lunas' || r.status === 'Diproses'; })], ['selesai', 'Selesai', hit(function (r) { return /^Selesai/.test(r.status); })], ['semua', 'Semua', R.length]];
  var L = R.filter(function (r) {
    return f.seg === 'semua' ? true : f.seg === 'cek' ? r.status === 'Bukti dikirim' : f.seg === 'bayar' ? r.status === 'Menunggu bayar' : f.seg === 'cetak' ? (r.status === 'Lunas' || r.status === 'Diproses') : /^Selesai/.test(r.status);
  });
  var tot = 0, lunas = 0; R.forEach(function (r) { if (r.status === 'Selesai (form lama)') return; tot += r.total; if (['Lunas', 'Diproses', 'Selesai'].indexOf(r.status) >= 0) lunas += r.total; });
  var st = d.setelan, belum = !(st.hargaHal || st.hargaCover) || !st.email;
  var cekChip = function (c, r) { if (!c) return ''; var x = (r.baca || 0) - (r.total || 0), t = c.k === 'cek' ? c.t : x === 0 ? 'Cocok' : x > 0 ? 'Lebih ' + rpKw169(x) : 'Kurang ' + rpKw169(-x);   // v1.69.4
    return '<span class="st ' + (c.k === 'ok' ? 'ok' : c.k === 'kurang' ? 'err' : 'warn') + '" style="white-space:nowrap">' + (c.k === 'ok' ? '🟢 ' : c.k === 'kurang' ? '🔴 ' : '🟡 ') + h(t) + '</span>'; };
  setMain('<div class="card"><div class="bar" style="align-items:flex-end;flex-wrap:wrap"><label class="f">Tahun<select class="i" onchange="S.f.ct.tahun=this.value;VIEWS.cetak()">' + opsi(d.tahunList, d.tahun) + '</select></label>' +
    '<button class="btn" onclick="unduh169(\'unduhRekapCetak\',this)">⬇ Rekap Pembayaran untuk Percetakan (Excel)</button><button class="btn" onclick="unduh169(\'unduhSemuaBukti\',this)">⬇ Semua bukti (ZIP)</button><button class="btn" onclick="unduh169(\'unduhSemuaKwitansiCetak\',this)">⬇ Semua kwitansi (ZIP)</button></div>' +
    '<p class="muted" style="font-size:12.5px;margin:6px 0">Laporan Lengkap yang lolos verifikasi Output (penelitian ' + h(d.mulai) + ' dst.) otomatis masuk di sini. Percetakan: <b>' + h(st.nama || '— belum diatur —') + '</b>' + (st.email ? ' (' + h(st.email) + ')' : '') + ' · harga ' + rp169(st.hargaHal) + '/halaman + cover ' + rp169(st.hargaCover) + '.</p>' +
    (belum ? '<div class="note err">Setelan cetak tahun ' + h(d.tahun) + ' belum lengkap. Admin mengisinya di <b>Pengaturan → Cetak Laporan</b>.</div>' : '') +
    '<div style="margin:6px 0 10px">Total tagihan: <b>' + rp169(tot) + '</b> · Sudah lunas: <b>' + rp169(lunas) + '</b></div>' +
    '<div class="lr-seg">' + seg.map(function (x) { return '<button class="' + (f.seg === x[0] ? 'on' : '') + '" onclick="S.f.ct.seg=\'' + x[0] + '\';gambarCetak169()">' + x[1] + ' (' + x[2] + ')</button>'; }).join('') + '</div>' +
    (L.length ? '<div class="tbl-wrap"><table class="t ct169" style="min-width:1350px;table-layout:fixed"><colgroup><col style="width:330px"><col style="width:180px"><col style="width:95px"><col style="width:140px"><col style="width:170px"><col style="width:105px"><col style="width:105px"><col style="width:175px"><col style="width:240px"></colgroup>' +   // v1.69.4
      '<thead><tr><th>Penelitian</th><th>Hitungan</th><th>Tagihan</th><th>Isian peneliti / dibayar</th><th>Terbaca dari bukti</th><th>Tgl transfer</th><th>Tgl lunas</th><th>Status</th><th></th></tr></thead><tbody>' +
      L.map(function (r) {
        var aksi = r.status === 'Bukti dikirim' ? '<button class="btn kecil primer" onclick="cekBukti169(\'' + h(r.ID) + '\')">👁 Cek bukti</button>' :
          (r.kwitansi || ['Lunas', 'Diproses', 'Selesai'].indexOf(r.status) >= 0 ? '<button class="btn kecil" onclick="unduhKw169(\'' + h(r.ID) + '\',this)">⬇ Kwitansi</button>' : '') + (r.adaBukti ? ' <button class="btn kecil" onclick="cekBukti169(\'' + h(r.ID) + '\',1)">👁 Bukti</button>' : '') +
          (r.status === 'Lunas' || r.status === 'Diproses' ? ' <button class="btn kecil primer" onclick="selesaiAdmin169(\'' + h(r.ID) + '\',this)">✓ Tandai selesai dicetak</button>' : '');   // v1.69.4
        return '<tr' + (r.status === 'Bukti dikirim' ? ' style="background:#FFFBEB"' : '') + '><td><b>' + h(r.ketua) + '</b><div class="muted" style="font-size:12px">' + h(r.reg) + '</div><span class="kc-judul">' + h(r.judul) + '</span></td>' +
          '<td style="font-size:12.5px;white-space:nowrap">' + (r.status === 'Selesai (form lama)' ? '<span class="muted">form lama</span>' : '(' + r.halaman + ' × ' + rp(r.hargaHal) + ' + ' + rp(r.hargaCover) + ') × ' + r.jumlah) + '</td>' +
          '<td>' + (r.status === 'Selesai (form lama)' ? '–' : '<b>' + rp(r.total) + '</b>') + '</td><td>' + (r.isian ? rp(r.isian) + (['Lunas', 'Diproses', 'Selesai'].indexOf(r.status) >= 0 ? '<div class="muted" style="font-size:12px">dibayar' + (r.isian !== r.total ? ' · selisih ' + (r.isian > r.total ? '+' + rp(r.isian - r.total) : '−' + rp(r.total - r.isian)) : '') + '</div>' : '') : '–') + '</td><td>' + (r.adaBukti ? (r.baca ? rp(r.baca) : '<span class="muted">tidak terbaca</span>') + '<br>' + cekChip(r.cekBaca, r) : '–') + '</td>' +
          '<td style="white-space:nowrap">' + (r.buktiTgl ? tgl169(r.buktiTgl) : '–') + '</td><td style="white-space:nowrap">' + (r.lunas ? tgl169(r.lunas) : '–') + '</td>' +   // v1.69.4
          '<td>' + stCetak169(r.status) + (r.olehAdmin ? '<div class="muted" style="font-size:12px">ditandai Tim Puslitpen</div>' : '') + (r.lewat ? '<div style="color:#B91C1C;font-size:12px">lewat batas bayar (' + tgl169(r.batas) + ')</div>' : '') + (r.alasan && r.status === 'Menunggu bayar' ? '<div class="muted" style="font-size:12px">ditolak: ' + h(r.alasan) + '</div>' : '') + '</td>' +
          '<td><div class="dk-aksi">' + aksi + ' <button class="btn kecil" onclick="riwayatCetak169(\'' + h(r.ID) + '\')">Riwayat</button>' + (r.status !== 'Selesai (form lama)' ? ' <button class="btn kecil" onclick="koreksi169(\'' + h(r.ID) + '\')">Koreksi</button>' : '') + '</div></td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="kosong">Tidak ada data.</div>') + '</div>');
}
function selesaiAdmin169(pid, btn) {   // v1.69.4: cadangan bila percetakan lupa menandai
  var r = rowCetak169(pid);
  if (!confirm('Tandai selesai dicetak?\n' + (r.ketua || '') + ' · ' + (r.reg || '') + ' · ' + (r.jumlah || '') + ' eksemplar\n\nGunakan bila hard copy sudah diterima di kantor Puslitpen tetapi percetakan belum menandai. Hard copy otomatis tercentang diterima, peneliti mendapat email, dan riwayat mencatat "ditandai Tim Puslitpen".')) return;
  btn.disabled = true; run('tandaiCetak', pid, 'selesai').then(function () { toast('Ditandai selesai dicetak.'); VIEWS.cetak(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function rowCetak169(pid) { return (S.ct.rows || []).filter(function (r) { return r.ID === pid; })[0] || {}; }
function unduh169(fn, btn) { var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…'; run(fn, S.ct.tahun).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); }); }
function cekBukti169(pid, lihatSaja) {
  var r = rowCetak169(pid);
  bukaModal('Bukti bayar · ' + (r.ketua || ''), '<div class="loading">Memuat bukti…</div>');
  run('lihatBuktiBayar', pid).then(function (f) {
    S.bukti169 = f;
    var pra = /^image\//.test(f.mime) ? '<img src="data:' + f.mime + ';base64,' + f.b64 + '" style="max-width:100%;max-height:420px;border:1px solid #E5E7EB;border-radius:8px">' : '<iframe src="data:application/pdf;base64,' + f.b64 + '" style="width:100%;height:420px;border:1px solid #E5E7EB;border-radius:8px"></iframe>';
    var kotak = function (l, v) { return '<div style="flex:1;min-width:110px;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:9px;padding:8px;text-align:center"><span class="muted" style="font-size:12px">' + l + '</span><b style="display:block;font-size:16px">' + v + '</b></div>'; };
    var c = r.cekBaca || {}, ci = r.cekIsian || {};
    var dB = (r.baca || 0) - (r.total || 0);   // v1.69.4: format kalimat "Rp. 282.000,-"
    var hasil = c.k === 'ok' ? '<div class="note ok">🟢 ' + (dB === 0 ? 'Nominal terbaca sama dengan tagihan.' : 'Nominal terbaca lebih ' + rpKw169(dB) + ' dengan tagihan.') + ' Lebih boleh, kurang jangan.</div>' : c.k === 'kurang' ? '<div class="note err">🔴 Nominal terbaca kurang ' + rpKw169(-dB) + ' dari tagihan. Lebih boleh, kurang jangan.</div>' : '<div class="note" style="background:#FEF3C7;border:1px solid #F59E0B">🟡 Nominal tidak terbaca otomatis. Cek manual pada gambar.' + (ci.k === 'kurang' ? ' Isian peneliti: ' + h(ci.t) + '.' : '') + '</div>';
    $('modal-body').innerHTML = '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' + kotak('Tagihan', rp(r.total)) + kotak('Isian peneliti', r.isian ? rp(r.isian) : '–') + kotak('Terbaca dari bukti', r.baca ? rp(r.baca) : '–') + '</div>' + hasil +
      '<div class="muted" style="font-size:12.5px;margin:4px 0 8px">Tanggal transfer ' + tgl169(r.buktiTgl) + (r.catatan ? ' · Catatan: ' + h(r.catatan) : '') + ' · (' + r.halaman + ' hlm × ' + rp169(r.hargaHal) + ' + ' + rp169(r.hargaCover) + ') × ' + r.jumlah + '</div>' + pra +
      '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn kecil" onclick="simpanKePerangkat(S.bukti169)">⬇ Unduh bukti</button>' +
      (lihatSaja || r.status !== 'Bukti dikirim' ? '' : '<button class="btn kecil primer" onclick="$(\'tr169\').style.display=\'\';$(\'tl169\').style.display=\'none\';$(\'nd169\').focus()">✓ Terima · lunas</button><button class="btn kecil" onclick="$(\'tl169\').style.display=\'\';$(\'tr169\').style.display=\'none\'">✕ Tolak</button>') + '</div>' +
      '<div id="tr169" style="display:none;margin-top:8px;background:#F0FDF4;border:1px solid #86EFAC;border-radius:9px;padding:10px"><label class="f">Nominal yang diterima di rekening percetakan (Rp)<input class="i" id="nd169" inputmode="numeric" value="' + h(String(r.baca || r.isian || '')) + '" oninput="selisih169(' + r.total + ')"></label>' +   // v1.69.3
      '<div id="sl169" style="font-size:12.5px;margin:4px 0 6px"></div><div class="muted" style="font-size:12px;margin-bottom:6px">Terisi otomatis dari nominal yang terbaca di bukti (atau isian peneliti). Koreksi bila berbeda. Angka ini yang dilihat percetakan di Rekap Pembayaran. Kwitansi tetap sebesar tagihan.</div>' +
      '<button class="btn kecil primer" onclick="putus169(\'' + h(pid) + '\',true,this)">Simpan · lunas</button></div>' +
      '<div id="tl169" style="display:none;margin-top:8px"><input class="i" id="tla169" style="width:100%" placeholder="Alasan, mis. nominal kurang Rp … / bukti tidak terbaca"><button class="btn kecil" style="margin-top:6px" onclick="putus169(\'' + h(pid) + '\',false,this)">Kirim penolakan</button></div>' +
      '<p class="muted" style="font-size:12px;margin-bottom:0">Terima → kwitansi elektronik atas nama percetakan terbit, laporan masuk Antrean Cetak, email ke peneliti dan percetakan.</p>';
    if ($('nd169')) selisih169(r.total);
  }).catch(function (e) { tutupModal(); gagal(e); });
}
/* v1.69.3: selisih nominal diterima vs tagihan */
function angka169(v) { return Number(String(v || '').replace(/\D/g, '')) || 0; }
function selisih169(tagihan) {
  var n = angka169($('nd169').value), d = n - tagihan, el = $('sl169');
  if (!el) return;
  el.innerHTML = !n ? '<span style="color:#B91C1C">Isi nominal yang diterima.</span>' : 'Tagihan ' + rp169(tagihan) + ' · diterima <b>' + rp169(n) + '</b> · selisih ' + (d === 0 ? '<b>0 (pas)</b>' : d > 0 ? '<b style="color:#B45309">+' + rp169(d) + ' (lebih)</b>' : '<b style="color:#B91C1C">−' + rp169(-d) + ' (kurang)</b>');
}
function putus169(pid, ok, btn) {
  var r = rowCetak169(pid), al = ok ? '' : ($('tla169').value || '').trim(), nd = ok ? angka169($('nd169') && $('nd169').value) : 0;
  if (!ok && !al) { toast('Isi alasan penolakan.', true); return; }
  if (ok && !nd) { toast('Isi nominal yang diterima.', true); return; }
  if (ok && nd < r.total && !confirm('Nominal diterima ' + rp169(nd) + ' KURANG ' + rp169(r.total - nd) + ' dari tagihan. Tetap terima sebagai lunas?')) return;
  btn.disabled = true;
  run('putuskanBayar', pid, ok, al, nd).then(function (x) { tutupModal(); toast(ok ? 'Lunas. Kwitansi ' + (x.no || '') + ' terbit.' : 'Penolakan dikirim ke peneliti.'); VIEWS.cetak(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function riwayatCetak169(pid) {
  var r = rowCetak169(pid);
  bukaModal('Riwayat cetak · ' + (r.ketua || ''), (r.riwayat || []).length ? '<table class="t"><tbody>' + r.riwayat.slice().reverse().map(function (x) { return '<tr><td style="white-space:nowrap">' + h(String(x.w).substring(0, 16)) + '</td><td>' + h(x.t) + (x.o ? '<div class="muted" style="font-size:12px">' + h(x.o) + '</div>' : '') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">Belum ada riwayat.</p>');
}
function koreksi169(pid) {
  var r = rowCetak169(pid);
  bukaModal('Koreksi data cetak · ' + (r.ketua || ''), '<div class="stack"><label class="f">Jumlah halaman<input class="i" id="kh169" value="' + r.halaman + '"></label><label class="f">Jumlah cetak (genap)<input class="i" id="kj169" value="' + r.jumlah + '"></label>' +
    '<label class="f">Status<select class="i" id="ks169">' + opsi(['', 'Menunggu bayar', 'Bukti dikirim', 'Lunas', 'Diproses', 'Selesai'], '', '— tidak diubah —') + '</select></label>' +
    '<p class="muted" style="font-size:12.5px;margin:0">Biaya dihitung ulang otomatis selama belum lunas. Setiap koreksi tercatat di riwayat.</p><button class="btn primer" onclick="run(\'koreksiCetak\',\'' + h(pid) + '\',{halaman:$(\'kh169\').value,jumlah:$(\'kj169\').value,status:$(\'ks169\').value}).then(function(){tutupModal();toast(\'Tersimpan.\');VIEWS.cetak()}).catch(gagal)">Simpan koreksi</button></div>');
}

/* ---------- No. 24 · Pengaturan → Cetak Laporan ---------- */
function tabCetak169() {
  $('setv').innerHTML = '<div class="loading">Memuat…</div>';
  run('setelanCetak', S.f.ct169t || '').then(function (d) {
    var s = d.setelan; S.f.ct169t = s.tahun;
    var th = []; for (var t = Number(d.mulai) - 1; t <= new Date().getFullYear() + 1; t++) th.push(String(t));
    var inp = function (id, l, v, x) { return '<label class="f">' + l + '<input class="i" id="' + id + '" value="' + h(v == null ? '' : v) + '"' + (x || '') + '></label>'; };
    $('setv').innerHTML = '<h3 style="margin:0 0 4px">Cetak Laporan Lengkap</h3><p class="muted" style="margin:0 0 10px;font-size:13px">Satu percetakan per tahun anggaran. Email percetakan otomatis mendapat akun SIPENA berperan <b>Percetakan</b> (masuk lewat <b>masuk.html?percetakan</b>). Berlaku untuk penelitian ' + h(d.mulai) + ' dst.</p>' +
      '<div class="bar"><label class="f">Tahun<select class="i" onchange="S.f.ct169t=this.value;tabCetak169()">' + opsi(th, s.tahun) + '</select></label></div>' +
      '<h4 style="margin:12px 0 6px">Percetakan</h4><div class="bar" style="flex-wrap:wrap">' + inp('cs-nama', 'Nama percetakan', s.nama) + inp('cs-email', 'Email Google (untuk masuk)', s.email) + inp('cs-alamat', 'Alamat (kop kwitansi)', s.alamat) + inp('cs-kontak', 'Telepon/WhatsApp (opsional)', s.kontak) +
      '<label class="f">Logo (opsional, maks. 1 MB)<input type="file" class="i" id="cs-logo" accept="image/png,image/jpeg"></label>' + (s.logoId ? '<span class="muted" style="align-self:center;font-size:12.5px">✓ logo tersimpan</span>' : '') + '</div>' +
      '<h4 style="margin:12px 0 6px">Rekening percetakan (tujuan transfer peneliti)</h4><div class="bar" style="flex-wrap:wrap">' + inp('cs-bank', 'Nama bank', s.bank) + inp('cs-rek', 'No. rekening', s.rek) + inp('cs-an', 'Atas nama', s.an) + '</div>' +
      '<h4 style="margin:12px 0 6px">Harga & aturan</h4><div class="bar" style="flex-wrap:wrap">' + inp('cs-hh', 'Harga per halaman (Rp)', s.hargaHal || '', ' inputmode="numeric"') + inp('cs-hc', 'Harga cover per eksemplar (Rp)', s.hargaCover || '', ' inputmode="numeric"') +
      inp('cs-bw', 'Jumlah cetak bawaan (genap)', s.bawaan, ' inputmode="numeric"') + inp('cs-bh', 'Batas bayar (hari setelah lolos)', s.batasHari, ' inputmode="numeric"') + '</div>' +
      '<p class="muted" style="font-size:12.5px">Biaya = (jumlah halaman × harga per halaman + harga cover) × jumlah cetak. Perubahan harga hanya berlaku untuk yang belum lunas.</p>' +
      '<button class="btn primer" onclick="simpanCetak169(this)">Simpan</button>';
  }).catch(gagal);
}
function simpanCetak169(btn) {
  var v = function (id) { return $(id).value; };
  var o = { nama: v('cs-nama'), email: v('cs-email'), alamat: v('cs-alamat'), kontak: v('cs-kontak'), bank: v('cs-bank'), rek: v('cs-rek'), an: v('cs-an'), hargaHal: v('cs-hh'), hargaCover: v('cs-hc'), bawaan: v('cs-bw'), batasHari: v('cs-bh') };
  var lf = $('cs-logo').files[0];
  var kirim = function (logo) { btn.disabled = true; run('simpanSetelanCetak', S.f.ct169t, o, logo).then(function (r) { toast('Setelan cetak tersimpan.' + (r && r.dinonaktifkan ? ' Akun percetakan lama (' + r.dinonaktifkan + ') dinonaktifkan.' : '')); tabCetak169(); }).catch(function (e) { btn.disabled = false; gagal(e); }); };
  if (lf) { if (lf.size > 1024 * 1024) { toast('Logo maks. 1 MB.', true); return; } bacaFile169(lf, function (b64) { kirim({ mime: lf.type, b64: b64 }); }); } else kirim(null);
}

/* ---------- No. 24 · Percetakan ---------- */
VIEWS.cantrean = function () {
  loading();
  run('antreanCetak', S.f.pct || '').then(function (d) { S.pct = d; S.f.pct = d.tahun; gambarAntrean169(); }).catch(gagal);
};
function gambarAntrean169() {
  var d = S.pct;
  if (!d.tahunList.length) { setMain('<div class="card"><h2 class="sec">Antrean Cetak</h2><p class="muted">Akun ini belum ditugaskan untuk tahun mana pun. Hubungi Tim Puslitpen.</p></div>'); return; }
  var n = function (s) { return d.rows.filter(function (r) { return r.status === s; }).length; };
  setMain('<div class="card"><div class="muted" style="font-size:12.5px">' + h(d.nama || '') + ' · Tahun ' + h(d.tahun) + '</div><h2 class="sec" style="margin-top:4px">Antrean Cetak</h2>' +
    '<p class="muted" style="margin:0 0 8px;font-size:13px">Hanya laporan yang <b>sudah lunas</b> yang muncul di sini.</p>' +
    '<div class="bar" style="flex-wrap:wrap;align-items:center">' + (d.tahunList.length > 1 ? '<select class="i" onchange="S.f.pct=this.value;VIEWS.cantrean()">' + opsi(d.tahunList, d.tahun) + '</select>' : '') +
    '<span class="st info">Belum diproses: ' + n('Lunas') + '</span><span class="st info">Sedang diproses: ' + n('Diproses') + '</span><span class="st ok">Selesai: ' + n('Selesai') + '</span>' +
    '<button class="btn kecil" onclick="unduhPct169(\'unduhZipAntrean\',this)">⬇ Unduh yang belum diproses (ZIP)</button></div>' +
    (d.rows.length ? '<div class="tbl-wrap"><table class="t" style="min-width:720px"><thead><tr><th>Penelitian</th><th>File</th><th>Cetak</th><th>Status</th><th></th></tr></thead><tbody>' + d.rows.map(function (r) {
      return '<tr><td><b>' + h(r.ketua) + '</b><div class="muted" style="font-size:12px">' + h(r.reg) + '</div><span class="kc-judul">' + h(r.judul) + '</span></td>' +
        '<td><button class="btn kecil" onclick="unduhFilePct169(\'' + h(r.ID) + '\',this)">⬇ Laporan Lengkap.pdf</button></td><td>' + r.halaman + ' hlm · <b>' + r.jumlah + ' eks.</b></td>' +
        '<td>' + (r.status === 'Lunas' ? '<span class="st warn">Belum diproses</span>' : r.status === 'Diproses' ? '<span class="st info">Sedang diproses</span>' : '<span class="st ok">Selesai dicetak</span><div class="muted" style="font-size:12px">' + tgl169(r.selesai) + ' · hard copy diterima' + (r.olehAdmin ? ' · ditandai Tim Puslitpen' : '') + '</div>') + '</td>' +
        '<td>' + (r.status === 'Lunas' ? '<button class="btn kecil primer" onclick="tandaiPct169(\'' + h(r.ID) + '\',\'proses\',this)">▶ Sedang diproses</button>' : r.status === 'Diproses' ? '<button class="btn kecil primer" onclick="tandaiPct169(\'' + h(r.ID) + '\',\'selesai\',this)">✓ Selesai dicetak</button>' : '–') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="kosong">Belum ada laporan lunas di antrean.</div>') + '</div>');
}
function tandaiPct169(pid, l, btn) {
  if (l === 'selesai' && !confirm('Tandai selesai dicetak? Hard copy dianggap diterima Puslitpen (diserahkan kolektif).')) return;
  btn.disabled = true; run('tandaiCetak', pid, l).then(function () { toast('Tersimpan.'); VIEWS.cantrean(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}
function unduhFilePct169(pid, btn) { var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…'; run('unduhFileCetak', pid).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); }); }
function unduhPct169(fn, btn) { var l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan…'; run(fn, S.f.pct).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); }); }
VIEWS.crekap = function () {
  loading();
  run('antreanCetak', S.f.pct || '').then(function (d) {
    S.pct = d; S.f.pct = d.tahun;
    var tot = 0, totB = 0; d.bayar.forEach(function (b) { tot += b.total; totB += b.dibayar; });   // v1.69.3: + dibayar & selisih
    var sel = function (x) { return x === 0 ? '<span class="muted">0</span>' : x > 0 ? '<b style="color:#B45309">+' + rp(x) + '</b> <span class="muted" style="font-size:11.5px">lebih</span>' : '<b style="color:#B91C1C">−' + rp(-x) + '</b> <span class="muted" style="font-size:11.5px">kurang</span>'; };
    setMain('<div class="card"><h2 class="sec">Rekap Pembayaran ' + h(d.tahun || '') + '</h2><p class="muted" style="margin:0 0 8px;font-size:13px">Hanya baca. Pembayaran yang sudah diverifikasi lunas oleh Tim Puslitpen, untuk dicocokkan dengan mutasi rekening. <b>Dibayar</b> = uang yang masuk ke rekening percetakan; baris berwarna berarti ada selisih dengan tagihan.</p>' +
      (d.bayar.length ? '<div class="tbl-wrap"><table class="t" style="min-width:1150px"><thead><tr><th>Tgl lunas</th><th>Penelitian</th><th>Hitungan</th><th>Tagihan</th><th>Dibayar</th><th>Selisih</th><th>Tgl transfer</th><th>Bukti</th><th>Kwitansi</th></tr></thead><tbody>' + d.bayar.map(function (b, i) {
        var x = b.dibayar - b.total;
        var nw = ' style="white-space:nowrap"';   // v1.69.4: tanggal & nominal satu baris
        return '<tr' + (x !== 0 ? ' style="background:#FFFBEB"' : '') + '><td' + nw + '>' + tgl169(b.lunas) + '</td><td style="min-width:260px"><div' + nw + '>' + h(b.ketua) + '</div><div class="muted" style="font-size:12px;white-space:nowrap">' + h(b.reg) + '</div></td><td style="font-size:12.5px;white-space:nowrap">(' + b.halaman + ' × ' + rp(b.hargaHal) + ' + ' + rp(b.hargaCover) + ') × ' + b.jumlah + '</td><td' + nw + '>' + rp(b.total) + '</td><td' + nw + '><b>' + rp(b.dibayar) + '</b></td><td' + nw + '>' + sel(x) + '</td><td' + nw + '>' + tgl169(b.tglTransfer) + '</td>' +
          '<td><button class="btn kecil" onclick="buktiPct169(' + i + ',this)">👁 Lihat</button></td><td><button class="btn kecil" onclick="kwPct169(' + i + ',this)">⬇ ' + h(b.noKw.split('/').pop() || 'Kwitansi') + '</button></td></tr>';
      }).join('') + '<tr><td colspan="3"><b>Total</b> · ' + d.bayar.length + ' laporan</td><td style="white-space:nowrap"><b>' + rp169(tot) + '</b></td><td style="white-space:nowrap"><b>' + rp169(totB) + '</b></td><td style="white-space:nowrap">' + sel(totB - tot) + '</td><td colspan="3"></td></tr></tbody></table></div>' : '<div class="kosong">Belum ada pembayaran lunas.</div>') +
      '<div style="margin-top:10px"><button class="btn" onclick="unduhPct169(\'unduhRekapPercetakan\',this)">⬇ Rekap Pembayaran (Excel)</button></div></div>');
  }).catch(gagal);
};
function pidBayar169(i) { var b = S.pct.bayar[i]; var r = S.pct.rows.filter(function (x) { return x.reg === b.reg; })[0]; return r ? r.ID : ''; }
function buktiPct169(i, btn) { var l = btn.textContent; btn.disabled = true; run('lihatBuktiBayar', pidBayar169(i)).then(function (f) { btn.disabled = false; btn.textContent = l;
  bukaModal('Bukti bayar', (/^image\//.test(f.mime) ? '<img src="data:' + f.mime + ';base64,' + f.b64 + '" style="max-width:100%">' : '<iframe src="data:application/pdf;base64,' + f.b64 + '" style="width:100%;height:440px"></iframe>') + '<div style="margin-top:8px"><button class="btn kecil" onclick="simpanKePerangkat(S.bk169)">⬇ Unduh</button></div>'); S.bk169 = f; }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); }); }
function kwPct169(i, btn) { unduhKw169(pidBayar169(i), btn); }

/* ---------- No. 23 · Draf kwitansi di menu Kontrak ---------- */
function kotakKw169(r) {
  if (!S.kw169) return '';
  var k = S.kw169[r.ID];
  return '<div class="dk-kotak" style="background:#FFFBEB"><div class="dk-kepala"><b>Draf kwitansi</b>' + (k ? '<span class="st ok">✔ ' + h(tglPendek(k.waktu)) + '</span>' : '<span class="st abu">Belum</span>') + '</div><div class="dk-aksi">' +
    (k ? '<button class="btn kecil" onclick="unduhKwKontrak169(\'' + r.ID + '\',this)">⬇ Unduh</button><button class="btn kecil" onclick="unggahKw169(\'' + r.ID + '\')">⬆ Ganti file</button><button class="btn kecil" onclick="hapusKw169(\'' + r.ID + '\')">Hapus</button>'
      : '<button class="btn kecil" onclick="unggahKw169(\'' + r.ID + '\')">⬆ Unggah Draf Kwitansi</button>') + '</div></div>';
}
function unduhKwKontrak169(pid, btn) { var l = btn.textContent; btn.disabled = true; run('unduhDrafKwitansi', pid).then(function (r) { btn.disabled = false; btn.textContent = l; simpanKePerangkat(r); }).catch(function (e) { btn.disabled = false; btn.textContent = l; gagal(e); }); }
function unggahKw169(pid) {
  var r = (S.kontrak || []).filter(function (x) { return x.ID === pid; })[0] || {};
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf,.pdf';
  inp.onchange = function () {
    var f = inp.files[0]; if (!f) return;
    if (f.size > 10 * 1024 * 1024) { toast('Ukuran PDF melebihi 10 MB.', true); return; }
    if (!confirm('Unggah "' + f.name + '" sebagai draf kwitansi ' + (r.Nama_Ketua || '') + '?')) return;
    toast('Mengunggah…');
    bacaFile169(f, function (b64) { run('unggahDrafKwitansi', pid, { nama: f.name, mime: 'application/pdf', b64: b64 }).then(function () { toast('Draf kwitansi tersimpan.'); muatKontrak(); }).catch(gagal); });
  };
  inp.click();
}
function hapusKw169(pid) { if (!confirm('Hapus draf kwitansi ini? File dipindah ke Sampah Google Drive.')) return; run('hapusDrafKwitansi', pid).then(function () { toast('Dihapus.'); muatKontrak(); }).catch(gagal); }
function kwMassal169() {
  var t = ada('kt') ? $('kt').value : S.f.srt.tahun;
  bukaModal('Unggah Draf Kwitansi sekaligus · ' + t, '<p class="muted" style="margin-top:0;font-size:13px">Nama file: <b>Nomor Registrasi_Nama Ketua</b> (nama tanpa gelar), mis. <code>261040000127977_Khusnul Safrina.pdf</code>. Dicocokkan lewat nomor registrasi, nama ketua ikut diperiksa.</p>' +
    '<label class="btn primer" style="cursor:pointer">📄 Pilih file PDF (bisa banyak)<input type="file" accept="application/pdf" multiple style="display:none" onchange="kwPilih169(this)"></label><div id="kwm169" style="margin-top:10px"></div>');
}
function kwPilih169(inp) {
  var files = [].slice.call(inp.files || []), t = ada('kt') ? $('kt').value : S.f.srt.tahun;
  if (!files.length) return;
  S.kwFiles = files;
  $('kwm169').innerHTML = '<div class="loading">Mencocokkan…</div>';
  run('cekNamaDrafKwitansi', t, files.map(function (f) { return f.name; })).then(function (hs) {
    S.kwHasil = hs;
    var n = { ok: 0, ganti: 0, nama: 0, tidak: 0 }; hs.forEach(function (x) { n[x.st]++; });
    $('kwm169').innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><span class="st ok">Cocok: ' + n.ok + '</span><span class="st warn">Akan diganti: ' + n.ganti + '</span><span class="st warn">Nama berbeda: ' + n.nama + '</span><span class="st err">Tidak cocok: ' + n.tidak + '</span></div>' +
      '<div class="tbl-wrap"><table class="t"><thead><tr><th>File</th><th>Penelitian</th><th>Status</th></tr></thead><tbody>' + hs.map(function (x, i) {
        return '<tr><td style="font-size:12.5px">' + h(x.nama) + '</td><td>' + h(x.ketua || '–') + '<div class="muted" style="font-size:12px">' + h(x.reg || '') + '</div></td><td><span class="st ' + (x.st === 'ok' ? 'ok' : x.st === 'tidak' ? 'err' : 'warn') + '">' + h(x.ket) + '</span>' +
          (x.st === 'nama' ? '<div style="font-size:12px"><label><input type="checkbox" id="kwc169-' + i + '"> tetap simpan</label></div>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div><button class="btn primer" style="margin-top:10px" onclick="kwSimpan169(this)">Simpan</button><div id="kwp169" class="muted" style="font-size:12.5px;margin-top:6px"></div>';
  }).catch(gagal);
}
function kwSimpan169(btn) {
  var antre = [];
  S.kwHasil.forEach(function (x, i) { if (x.st === 'ok' || x.st === 'ganti' || (x.st === 'nama' && ada('kwc169-' + i) && $('kwc169-' + i).checked)) antre.push({ x: x, f: S.kwFiles[i] }); });
  if (!antre.length) { toast('Tidak ada file yang bisa disimpan.', true); return; }
  btn.disabled = true; var ok = 0, gg = [];
  (function lanjut(k) {
    if (k >= antre.length) { $('kwp169').innerHTML = '✓ ' + ok + ' draf kwitansi tersimpan.' + (gg.length ? ' Gagal: ' + h(gg.join(', ')) : '') + ' File yang tidak cocok dilewati.'; muatKontrak(); return; }
    var a = antre[k]; $('kwp169').textContent = 'Mengunggah ' + (k + 1) + ' dari ' + antre.length + '…';
    if (a.f.size > 10 * 1024 * 1024) { gg.push(a.x.nama + ' (>10 MB)'); return lanjut(k + 1); }
    bacaFile169(a.f, function (b64) { run('unggahDrafKwitansi', a.x.pid, { nama: a.f.name, mime: 'application/pdf', b64: b64 }).then(function () { ok++; lanjut(k + 1); }, function (e) { gg.push(a.x.nama); lanjut(k + 1); }); });
  })(0);
}

/* ---------- No. 25 · Output & Outcome → Laporan 2024–2025 ---------- */
function laporan2425View() {
  setMain(tabLuaranHtml('Lap2425') + '<div class="card"><p class="muted" style="margin:0 0 8px;font-size:13px">Laporan Lengkap, Laporan Keuangan, dan Executive Summary penelitian 2024–2025 yang diunggah peneliti sejak v1.69. Urut paling dulu masuk. Hanya <b>Executive Summary</b> yang tampil di portal setelah diterima.</p><div id="l2425"><div class="loading">Memuat…</div></div></div>');
  run('antreLaporan2425').then(function (L) {
    S.l2425 = L;
    $('l2425').innerHTML = L.length ? '<div class="tbl-wrap"><table class="t" style="min-width:760px"><thead><tr><th>Penelitian</th><th>Berkas</th><th>Diunggah</th><th></th></tr></thead><tbody>' + L.map(function (x, i) {
      return '<tr><td><b>' + h(x.ketua) + '</b><div class="muted" style="font-size:12px">' + h(x.reg) + ' · ' + h(x.tahun) + '</div><span class="kc-judul">' + h(x.judul) + '</span></td><td>' + h(x.jenis) + '</td><td style="font-size:12.5px">' + h(x.waktu) + '<div class="muted">' + h(x.oleh) + '</div></td>' +
        '<td><div class="dk-aksi">' + (x.file ? '<button class="btn kecil" onclick="aksiBerkas(this,\'' + h(x.file) + '\',\'' + h(x.pid) + '\',1)">👁 Lihat</button>' : '') +
        '<button class="btn kecil primer" onclick="putus2425(' + i + ',true,this)">✓ Terima' + (x.jenis === 'Executive Summary' ? ' → tampil di portal' : '') + '</button><button class="btn kecil" onclick="putus2425(' + i + ',false,this)">✕ Tolak</button></div></td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="kosong">Tidak ada yang menunggu verifikasi.</div>';
  }).catch(gagal);
}
function putus2425(i, ok, btn) {
  var x = S.l2425[i], al = '';
  if (!ok) { al = prompt('Alasan penolakan ' + x.jenis + ' (' + x.ketua + '):', ''); if (al === null) return; al = al.trim(); if (!al) { toast('Alasan wajib diisi.', true); return; } }
  btn.disabled = true;
  run('putuskanLaporan2425', x.ID, ok, al).then(function () { toast(ok ? 'Diterima.' : 'Ditolak. Email dikirim ke peneliti.'); laporan2425View(); }).catch(function (e) { btn.disabled = false; gagal(e); });
}

/* v1.72: Data Peneliti — kolom NIP·NIDN·NUPTK·NIPN */
(function () { try { var st = document.createElement('style'); st.textContent = '#ntabel{overflow-x:auto}table.tpnl172{font-size:12.5px;min-width:1380px}table.tpnl172 td.nw172{white-space:nowrap;font-variant-numeric:tabular-nums;font-size:12px}table.tpnl172 td:nth-child(6){overflow-wrap:anywhere}table.tpnl172 .st{white-space:normal!important;line-height:1.3}'; document.head.appendChild(st); } catch (e) { } })();

/* v1.73: batang geser kiri–kanan di atas tabel lebar (bergerak bersama tabel), kolom pertama tetap di kiri */
function gulirAtas173(wadahId) {
  var w = document.getElementById(wadahId); if (!w) return;
  var t = w.querySelector('table.t173'), a = document.getElementById(wadahId + '-ga');   // $() membuat div kosong bila tidak ada
  if (!t) { if (a) a.parentNode.removeChild(a); return; }
  if (!a) { a = document.createElement('div'); a.id = wadahId + '-ga'; a.className = 'ga173'; a.innerHTML = '<div></div>'; w.parentNode.insertBefore(a, w); }
  var ukur = function () { a.firstChild.style.width = w.scrollWidth + 'px'; a.style.display = w.scrollWidth > w.clientWidth + 2 ? '' : 'none'; a.scrollLeft = w.scrollLeft; };
  ukur();
  if (!w._ga173) {
    w._ga173 = 1; var kunci = 0;
    a.addEventListener('scroll', function () { if (kunci) return; kunci = 1; w.scrollLeft = a.scrollLeft; kunci = 0; });
    w.addEventListener('scroll', function () { if (kunci) return; kunci = 1; a.scrollLeft = w.scrollLeft; kunci = 0; });
    window.addEventListener('resize', function () { if (document.body.contains(a)) ukur(); });
  }
}
(function () { try { var st = document.createElement('style'); st.textContent =
  '.ga173{overflow-x:auto;overflow-y:hidden;height:16px;margin-bottom:-1px;border:1px solid var(--garis);border-bottom:0;border-radius:10px 10px 0 0;background:#FAFBF8}.ga173>div{height:1px}' +
  '.ga173+.tbl-wrap{border-top-left-radius:0;border-top-right-radius:0}' +
  'table.t173{border-collapse:separate;border-spacing:0}table.t173 td{background:#fff}' +
  'table.t173 thead th{background:#F1F4EF;z-index:3;box-shadow:0 1px 0 var(--garis)}' +
  'table.t173 .beku173{position:sticky;left:0;z-index:1;box-shadow:1px 0 0 var(--garis)}table.t173 thead th.beku173{z-index:4;box-shadow:1px 1px 0 var(--garis)}' +
  'table.tpnl172.t173{min-width:1960px}table.tpnl172.t173 td:nth-child(6){overflow-wrap:normal}';
  document.head.appendChild(st); } catch (e) { } })();

/* v1.74: dokumen tahun anggaran ≥ NUPTK_MULAI memakai NUPTK */
function gambarNuptk174() {
  var x = S.nu174, w = document.getElementById('kprogres'); if (!w) return;
  var lama = document.getElementById('nu174'); if (lama) lama.parentNode.removeChild(lama);
  if (!x || !x.pakai || !x.rows || !x.rows.length) return;
  var d = document.createElement('div'); d.id = 'nu174'; d.className = 'note err'; d.style.margin = '0 0 10px';
  d.innerHTML = '⚠ <b>' + x.rows.length + ' ketua penelitian ' + h((S.f.srt || {}).tahun || '') + ' belum punya NUPTK.</b> Dokumen mulai tahun ' + h(x.mulai) + ' memakai NUPTK, jadi kontraknya belum bisa dibuat. ' +
    'Isi NUPTK di <a href="javascript:void 0" onclick="buka(\'peneliti\')">Data Peneliti</a>, lalu buat ulang kontraknya.' +
    '<div style="margin-top:6px;font-size:13px">' + x.rows.map(function (r) { return h(r.Nama_Ketua || '-') + ' <span class="muted">(' + h(r.No_Registrasi || '-') + ')</span>'; }).join(' · ') + '</div>';
  w.parentNode.insertBefore(d, w);
}
function bannerNuptk174(d) {
  if (!d || !d.nuptk174 || !d.nuptk174.perlu) return '';
  return '<div class="note warn" style="background:#FFF6D6;border:1px solid #F1D98A;border-radius:12px;padding:12px 14px">NUPTK Bapak/Ibu belum tercatat di SIPENA. NUPTK diperlukan untuk kontrak penelitian ' + h(d.nuptk174.tahun) + '. Hubungi Tim Puslitpen untuk melengkapinya.</div>';
}
/* =====================================================================================
   v1.76.4 · Semua penyerahan di halaman SIPENA (tanpa Google Form)
   Konfirmasi Kelulusan · Laporan Antara · Serahkan Output · Serahkan Outcome · Perbaikan · Surat Izin & Tugas
   Draf tersimpan otomatis · unggah bertahap tahan sinyal lemah · tombol terasa ditekan
   ===================================================================================== */
(function gaya176() {
  var css = '' +
    'button,.btn,.btn-serah,.menu-btn,.tab,.pill{transition:transform .08s ease,box-shadow .08s ease,filter .12s ease}' +
    'button:not(:disabled):hover,.btn:hover,.btn-serah:hover{filter:brightness(.95)}' +
    'button:not(:disabled):active,.btn:active,.btn-serah:active,a.btn:active{transform:translateY(1px) scale(.97);box-shadow:inset 0 2px 5px rgba(0,0,0,.2)!important}' +
    '.sibuk176{opacity:.85;cursor:wait!important}.ok176{background:#1E7B45!important;color:#fff!important;border-color:#1E7B45!important}' +
    '.spin176{display:inline-block;width:12px;height:12px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:putar176 .7s linear infinite;vertical-align:-2px}' +
    '@keyframes putar176{to{transform:rotate(360deg)}}' +
    '.h176-langkah{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px}.h176-langkah button{border:1px solid var(--garis,#DDE3DA);background:#fff;border-radius:999px;padding:6px 12px;font-size:12.5px;cursor:pointer}' +
    '.h176-langkah button.aktif{background:var(--hijau,#14532D);color:#fff;border-color:var(--hijau,#14532D)}.h176-langkah button.ok:not(.aktif){border-color:#1E7B45;color:#1E7B45}.h176-langkah button.err:not(.aktif){border-color:#B3261E;color:#B3261E}' +
    '.h176-bag{display:none}.h176-bag.aktif{display:block}.h176-nav{display:flex;justify-content:space-between;gap:8px;margin-top:16px;flex-wrap:wrap}' +
    '.h176 .f{display:block;margin-bottom:10px}.h176 .grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0 14px}' +
    '.h176 .f .i{display:block;width:100%;box-sizing:border-box;margin-top:4px}.h176 .f div[style*="flex"]>.i{flex:1;width:auto;margin-top:0}.h176 .f div[style*="flex"]{margin-top:4px}' +
    '.h176 .wj{color:#B3261E}.h176 .kunci{background:#EEF0EC!important;color:#374151}.h176 .salah{border-color:#B3261E!important;background:#FFF6F5}' +
    '.up176{border:1.5px dashed #B9C7B4;border-radius:10px;padding:10px 12px;margin:0 0 10px;background:#FAFCF9}.up176.ok{border-style:solid;border-color:#1E7B45;background:#F2FAF4}.up176.err{border-color:#B3261E;background:#FFF6F5}' +
    '.up176 .bar176{height:6px;background:#E5EAE3;border-radius:6px;overflow:hidden;margin-top:6px}.up176 .bar176 i{display:block;height:100%;background:#1E7B45;width:0}' +
    '.up176 .baris{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px}' +
    '.ang176{border:1px solid var(--garis,#DDE3DA);border-radius:10px;padding:12px;margin-bottom:12px;background:#fff}' +
    '.cd176{display:inline-flex;gap:6px;margin-top:6px}.cd176 div{background:#14532D;color:#fff;border-radius:8px;padding:4px 8px;text-align:center;min-width:44px}.cd176 b{display:block;font-size:16px}.cd176 span{font-size:9.5px;letter-spacing:.5px}.cd176.merah div{background:#B3261E}' +
    '.sesi176{position:sticky;top:0;z-index:30;background:#FFF4E5;border:1px solid #F0B35B;color:#7A4A00;border-radius:10px;padding:10px 12px;margin-bottom:12px}' +
    '.ringkas176 div{display:flex;gap:10px;padding:5px 0;border-bottom:1px solid #EEF1EC;font-size:13px}.ringkas176 div span:first-child{min-width:190px;color:#5B6B5E}' +
    '@media(max-width:640px){.h176 .grid2{grid-template-columns:1fr}.ringkas176 div{flex-direction:column;gap:2px}.ringkas176 div span:first-child{min-width:0}.h176-nav .btn{flex:1}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

/* ---------- tombol: terasa ditekan + "Menyimpan…" + "✓ Tersimpan" ---------- */
(function sibuk176() {
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest ? e.target.closest('button') : null; if (b) { S.btn176 = b; S.btn176t = Date.now(); } }, true);
  function pasang() {
  if (window.run && window.run.__s176) return;
  var asli = window.run || run;
  var w = function (fn) {
    var b = S.btn176 && Date.now() - (S.btn176t || 0) < 500 && !S.btn176.disabled && !S.btn176.getAttribute('data-tanpa-sibuk') ? S.btn176 : null;
    S.btn176 = null;
    var p = asli.apply(this, arguments);
    if (!b || !/^(simpan|kirim|ubah|tambah|hapus|impor|setuju|tolak|verifikasi|buat|pasang|terbit|ingatkan|izinkan|atur|perbarui|tandai|salin|catat|terima|proses|batal|pulihkan|unggahK|unggahA)/i.test(String(fn))) return p;
    var html = b.innerHTML, dis = b.disabled;
    b.disabled = true; b.classList.add('sibuk176'); b.innerHTML = '<span class="spin176"></span> Menyimpan…';
    p.then(function () {
      if (!document.body.contains(b)) return;
      b.classList.remove('sibuk176'); b.classList.add('ok176'); b.innerHTML = '✓ Tersimpan';
      setTimeout(function () { if (document.body.contains(b) && b.innerHTML === '✓ Tersimpan') { b.innerHTML = html; b.disabled = dis; b.classList.remove('ok176'); } }, 1300);
    }, function () { if (document.body.contains(b)) { b.classList.remove('sibuk176'); b.innerHTML = html; b.disabled = dis; } });
    return p;
  };
  w.__s176 = 1; window.run = w; try { run = w; } catch (e) { }
  }
  setTimeout(pasang, 0);   // GitHub: github.js mengganti run sesudah sipena.js dimuat
})();

/* ---------- utilitas ---------- */
function wj176() { return ' <span class="wj">*</span>'; }
function v176(sel, root) { var el = (root || document).querySelector(sel); return el ? String(el.value || '').trim() : ''; }
function tglPanjang176(ms) { if (!ms) return ''; var d = new Date(Number(ms)), b = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']; return d.getDate() + ' ' + b[d.getMonth()] + ' ' + d.getFullYear() + ' pukul ' + ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2) + ' WIB'; }
function rupiah176(v) { var n = Number(String(v || '').replace(/[^0-9]/g, '')); return n ? 'Rp ' + n.toLocaleString('id-ID') : ''; }
function hitungKata176(s) { return String(s || '').trim().split(/\s+/).filter(String).length; }
/* jam mundur umum (mengikuti jam server) */
function cd176(ms, label) {
  if (!ms) return '';
  setTimeout(detak176, 0);
  return '<div class="cd176" data-ms="' + Number(ms) + '" aria-label="' + h(label || 'Sisa waktu') + '"></div>';
}
function detak176() {
  var el = document.querySelectorAll('.cd176');
  if (!el.length) { clearInterval(S.tik176); S.tik176 = null; return; }
  if (!S.tik176) S.tik176 = setInterval(detak176, 1000);
  var kini = Date.now() + (S.selisih176 || 0);
  el.forEach(function (x) {
    var ms = Number(x.getAttribute('data-ms')) - kini;
    if (ms <= 0) { x.outerHTML = '<div class="note warn" style="margin-top:6px">Batas waktu telah berakhir.</div>'; return; }
    var s = Math.floor(ms / 1000), v = [[Math.floor(s / 86400), 'HARI'], [Math.floor(s % 86400 / 3600), 'JAM'], [Math.floor(s % 3600 / 60), 'MENIT'], [s % 60, 'DETIK']];
    x.classList.toggle('merah', ms <= 3 * 86400000);
    x.innerHTML = v.map(function (a) { return '<div><b>' + (a[0] < 10 ? '0' : '') + a[0] + '</b><span>' + a[1] + '</span></div>'; }).join('');
  });
}

/* ---------- unggah bertahap ---------- */
var JENIS_FILE176 = { pdf: ['pdf', 'application/pdf,.pdf', 'PDF'], excel: ['pdf/xls/xlsx', '.pdf,.xls,.xlsx', 'PDF atau Excel'], ppt: ['ppt/pptx/pdf', '.ppt,.pptx,.pdf', 'PPT, PPTX, atau PDF'], semua: ['', '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png', 'PDF, Word, Excel, PPT, atau gambar'] };
var EKST176 = { pdf: ['pdf'], excel: ['pdf', 'xls', 'xlsx'], ppt: ['ppt', 'pptx', 'pdf'], semua: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png'] };
/** Kotak unggah: judul = judul kolom unggah (sama seperti Google Form dulu) */
function up176(judul, label, jenis, wajib, ket, onBaca) {
  jenis = jenis || 'pdf';
  var key = 'u' + Math.abs(hash176(judul)), f = (H176().lamp[judul] || [])[0];
  if (onBaca) (S.baca176 = S.baca176 || {})[judul] = onBaca;
  return '<div class="up176' + (f ? ' ok' : '') + '" id="' + key + '" data-up="' + h(judul) + '" data-wajib="' + (wajib ? 1 : 0) + '" data-jenis="' + jenis + '" data-ket="' + h(ket || '') + '">' +
    '<div class="baris"><b>' + h(label) + (wajib ? wj176() : ' <span class="muted" style="font-weight:400">(opsional)</span>') + '</b>' +
    '<label class="btn kecil" style="cursor:pointer;margin:0">' + (f ? 'Ganti file' : 'Pilih file') + '<input type="file" accept="' + JENIS_FILE176[jenis][1] + '" style="display:none" onchange="pilihUp176(this)"></label></div>' +
    '<div class="muted" style="font-size:12px;margin-top:2px">' + (ket ? h(ket) + ' · ' : '') + JENIS_FILE176[jenis][2] + ', maks. 10 MB.</div>' +
    '<div class="isi176">' + (f ? '<div class="baris" style="margin-top:6px"><span>📄 ' + h(f.nama) + ' · ' + Math.round((f.ukuran || 0) / 1024) + ' KB · <b style="color:#1E7B45">✓ Terunggah</b></span><button class="btn kecil" data-tanpa-sibuk="1" onclick="hapusUp176(\'' + key + '\')">Hapus</button></div>' : '') + '</div></div>';
}
function hash176(s) { var x = 5381; s = String(s); for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return x; }
function pilihUp176(inp) {
  var box = inp.closest('.up176'), judul = box.getAttribute('data-up'), jenis = box.getAttribute('data-jenis'), file = inp.files[0];
  if (!file) return;
  var ek = (file.name.toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || '';
  var isi = box.querySelector('.isi176');
  box.classList.remove('err', 'ok');
  if (EKST176[jenis].indexOf(ek) < 0) { box.classList.add('err'); isi.innerHTML = '<div class="note err" style="margin:6px 0 0">File .' + h(ek || '?') + ' tidak diterima. Gunakan ' + JENIS_FILE176[jenis][2] + '.</div>'; inp.value = ''; return; }
  if (file.size > 10 * 1024 * 1024) { box.classList.add('err'); isi.innerHTML = '<div class="note err" style="margin:6px 0 0">Ukuran file ' + (file.size / 1048576).toFixed(1) + ' MB melebihi 10 MB.</div>'; inp.value = ''; return; }
  if (!file.size) { box.classList.add('err'); isi.innerHTML = '<div class="note err" style="margin:6px 0 0">File kosong.</div>'; inp.value = ''; return; }
  kirimUp176(box, file);
}
function kirimUp176(box, file) {
  var judul = box.getAttribute('data-up'), jenis = box.getAttribute('data-jenis'), isi = box.querySelector('.isi176'), st = H176();
  var lamaF = (st.lamp[judul] || [])[0];
  st.naik = st.naik || {}; st.naik[judul] = 1;
  isi.innerHTML = '<div class="baris" style="margin-top:6px"><span>📄 ' + h(file.name) + ' · <span class="pr176">menyiapkan…</span></span></div><div class="bar176"><i></i></div>';
  var rd = new FileReader();
  rd.onerror = function () { gagalUp176(box, file, 'File tidak dapat dibaca.'); };
  rd.onload = function () {
    var buf = rd.result, bytes = new Uint8Array(buf), POT = 1536 * 1024, n = Math.max(1, Math.ceil(bytes.length / POT));
    var tok = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    var baca = S.baca176 && S.baca176[judul];
    if (baca) { try { baca(buf.slice(0)); } catch (e) { } }
    var kirim = function (i, coba) {
      var pot = bytes.subarray(i * POT, Math.min(bytes.length, (i + 1) * POT)), s = '', k = 0x8000;
      for (var j = 0; j < pot.length; j += k) s += String.fromCharCode.apply(null, pot.subarray(j, j + k));
      var pr = box.querySelector('.pr176'), bar = box.querySelector('.bar176 i');
      if (pr) pr.textContent = 'mengunggah ' + Math.round(i / n * 100) + '%' + (coba ? ' (mencoba lagi ' + coba + ')' : '');
      return run('unggah176', { tok: tok, i: i, n: n, nama: file.name, mime: file.type, ukuran: file.size, jenis: jenis, b64: btoa(s) }).then(function (r) {
        if (bar) bar.style.width = Math.round((i + 1) / n * 100) + '%';
        if (i + 1 < n) return kirim(i + 1, 0);
        return r;
      }, function (e) {
        if (coba < 2 && !/tidak diterima|melebihi|tidak sah/i.test(String(e && e.message || e))) return new Promise(function (ok) { setTimeout(ok, 1500 * (coba + 1)); }).then(function () { return kirim(i, coba + 1); });
        throw e;
      });
    };
    kirim(0, 0).then(function (r) {
      delete st.naik[judul];
      st.lamp[judul] = [{ id: r.id, nama: r.nama, ukuran: r.ukuran }];
      if (lamaF && lamaF.id !== r.id) run('buangUnggah176', lamaF.id).catch(function () { });
      box.outerHTML = up176(judul, box.querySelector('b').textContent.replace(/\s*\*$/, '').replace(/\s*\(opsional\)$/, ''), jenis, box.getAttribute('data-wajib') === '1', box.getAttribute('data-ket') || '');
      simpanDrafNanti176();
    }).catch(function (e) { delete st.naik[judul]; gagalUp176(box, file, (e && e.message) || String(e)); });
  };
  rd.readAsArrayBuffer(file);
}
function gagalUp176(box, file, pesan) {
  box.classList.add('err');
  S.ulang176 = S.ulang176 || {}; var k = 'r' + Date.now(); S.ulang176[k] = { box: box.id, file: file };
  box.querySelector('.isi176').innerHTML = '<div class="note err" style="margin:6px 0 0">Unggahan gagal: ' + h(pesan) + ' <button class="btn kecil" data-tanpa-sibuk="1" onclick="ulangUp176(\'' + k + '\')">↻ Coba lagi</button></div>';
}
function ulangUp176(k) { var x = (S.ulang176 || {})[k]; if (!x || !ada(x.box)) return; ada(x.box).classList.remove('err'); kirimUp176(ada(x.box), x.file); }
function hapusUp176(key) {
  var box = ada(key); if (!box) return;
  var judul = box.getAttribute('data-up'), f = (H176().lamp[judul] || [])[0];
  delete H176().lamp[judul];
  if (f) run('buangUnggah176', f.id).catch(function () { });
  var lbl = box.querySelector('b').textContent.replace(/\s*\*$/, '').replace(/\s*\(opsional\)$/, '');
  box.outerHTML = up176(judul, lbl, box.getAttribute('data-jenis'), box.getAttribute('data-wajib') === '1', box.getAttribute('data-ket') || '');
  simpanDrafNanti176();
}

/* ---------- keadaan halaman & draf ---------- */
function H176() { return S.h176 || (S.h176 = { lamp: {}, data: {} }); }
function kumpul176() {
  var st = H176(), root = ada('h176'); if (!root) return st.data;
  root.querySelectorAll('[data-t]').forEach(function (el) {
    var t = el.getAttribute('data-t');
    if (el.type === 'radio') { if (el.checked) st.data[t] = el.value; else if (!(t in st.data)) st.data[t] = ''; return; }
    if (el.type === 'checkbox') { st.data[t] = el.checked ? (el.value && el.value !== 'on' ? el.value : 'Ya') : ''; return; }
    st.data[t] = String(el.value || '');
  });
  return st.data;
}
function isiUlang176(root) {
  var d = H176().data;
  (root || ada('h176')).querySelectorAll('[data-t]').forEach(function (el) {
    var t = el.getAttribute('data-t'); if (!(t in d)) return;
    if (el.type === 'radio') el.checked = el.value === d[t];
    else if (el.type === 'checkbox') el.checked = !!d[t];
    else if (!el.readOnly || !el.value) el.value = d[t];
  });
}
function simpanDrafNanti176() {
  var st = H176(); if (!st.kunci) return;
  kumpul176();
  clearTimeout(S.drafT176);
  try { localStorage.setItem('sipena176:' + st.kunci, JSON.stringify({ data: st.data, lamp: st.lamp, ang: st.ang, w: Date.now() })); } catch (e) { }
  S.drafT176 = setTimeout(function () {
    run('simpanDraf176', st.kunci, { data: st.data, lamp: st.lamp, ang: st.ang }).then(function () {
      var el = ada('draf176'); if (el) el.textContent = '✓ Draf tersimpan ' + new Date().toTimeString().substring(0, 5);
      var b = ada('sesi176'); if (b) b.remove();
    }).catch(function (e) {
      var el = ada('draf176'); if (el) el.textContent = 'Draf tersimpan di perangkat ini';
      if (/masuk|sesi|login|akses ditolak|tidak dikenal|Unauthorized|401/i.test(String(e && e.message || e)) && !ada('sesi176') && ada('h176'))
        ada('h176').insertAdjacentHTML('afterbegin', '<div class="sesi176" id="sesi176">⚠ <b>Sesi masuk Anda mungkin sudah berakhir.</b> Isian Anda tetap tersimpan di perangkat ini. Silakan keluar lalu masuk SIPENA lagi; isian akan dipulihkan otomatis saat halaman ini dibuka.</div>');
    });
  }, 4000);
}
function pulihDraf176(kunci, server) {
  var st = H176(), lok = null;
  try { lok = JSON.parse(localStorage.getItem('sipena176:' + kunci) || 'null'); } catch (e) { }
  var srv = server && server.isi ? server.isi : null;
  var pilih = lok && (!srv || (lok.w || 0) > 0) ? lok : srv;
  if (lok && srv && srv.data && Object.keys(srv.data).length > Object.keys(lok.data || {}).length + 3) pilih = srv;
  if (!pilih) return false;
  st.data = pilih.data || {}; st.lamp = pilih.lamp || {}; if (pilih.ang) st.ang = pilih.ang;
  return true;
}
function hapusDrafLokal176(kunci) { try { localStorage.removeItem('sipena176:' + kunci); } catch (e) { } }

/* ---------- kerangka langkah (stepper) ---------- */
/** bag = [{id, judul, html, cek: fn → [galat]}] */
function stepper176(o) {
  var st = H176();
  st.bag = o.bag; st.i = st.i || 0; st.kirim = o.kirim; st.judulHal = o.judul;
  $('judul').textContent = o.judul;
  setMain('<div class="h176" id="h176"><div class="card" style="margin-bottom:12px"><div class="bar" style="justify-content:space-between;margin:0;gap:10px;flex-wrap:wrap"><div><b>' + h(o.judul) + '</b><div class="muted" style="font-size:13px">' + (o.sub || '') + '</div></div>' +
    '<div style="text-align:right"><button class="btn kecil" data-tanpa-sibuk="1" onclick="kembali176()">← Kembali</button><div class="muted" id="draf176" style="font-size:11.5px;margin-top:4px">' + (st.kunci ? 'Draf tersimpan otomatis' : '') + '</div></div></div>' + (o.atas || '') + '</div>' +
    '<div class="h176-langkah" id="lk176">' + o.bag.map(function (b, i) { return '<button data-tanpa-sibuk="1" onclick="keBag176(' + i + ')">' + (i + 1) + '. ' + h(b.judul) + '</button>'; }).join('') + '</div>' +
    o.bag.map(function (b, i) { return '<div class="card h176-bag" id="bag176-' + i + '"><h2 class="sec" style="margin-top:0">' + (i + 1) + '. ' + h(b.judul) + '</h2><div class="isi">' + (typeof b.html === 'function' ? b.html() : b.html) + '</div>' +
      '<div class="galat176"></div><div class="h176-nav">' + (i ? '<button class="btn" data-tanpa-sibuk="1" onclick="keBag176(' + (i - 1) + ')">← Sebelumnya</button>' : '<span></span>') +
      (i < o.bag.length - 1 ? '<button class="btn primer" data-tanpa-sibuk="1" onclick="lanjut176(' + i + ')">Berikutnya →</button>' : '<button class="btn primer" id="kirim176" onclick="kirimHal176(this)">' + (o.tombolKirim || 'Kirim') + '</button>') + '</div></div>'; }).join('') + '</div>');
  isiUlang176();
  var root = ada('h176');
  root.addEventListener('input', simpanDrafNanti176); root.addEventListener('change', simpanDrafNanti176);
  keBag176(Math.min(st.i, o.bag.length - 1));
}
function keBag176(i) {
  var st = H176(); kumpul176();
  st.i = i;
  document.querySelectorAll('.h176-bag').forEach(function (el, j) { el.classList.toggle('aktif', j === i); });
  document.querySelectorAll('#lk176 button').forEach(function (b, j) {
    b.classList.toggle('aktif', j === i);
    if (j < i || b.classList.contains('ok') || b.classList.contains('err')) { var g = galatBag176(j); b.classList.toggle('ok', !g.length); b.classList.toggle('err', !!g.length); }
  });
  var bg = st.bag[i]; if (bg && bg.saatBuka) bg.saatBuka();
  var m = document.querySelector('.main'); if (m) m.scrollTop = 0;
}
function galatBag176(i) {
  var st = H176(), b = st.bag[i], g = [];
  kumpul176();
  var el = ada('bag176-' + i);
  if (el) {
    el.querySelectorAll('.salah').forEach(function (x) { x.classList.remove('salah'); });
    el.querySelectorAll('[data-wajib-isi]').forEach(function (x) {
      if (x.offsetParent === null && !x.closest('.h176-bag')) return;
      if (x.closest('[data-sembunyi="1"]')) return;
      var kosong = x.type === 'checkbox' ? !x.checked : x.type === 'radio' ? !el.querySelector('[name="' + x.name + '"]:checked') : !String(x.value || '').trim();
      if (kosong) { x.classList.add('salah'); var lb = x.getAttribute('data-label') || (x.closest('label') ? x.closest('label').childNodes[0].textContent : x.getAttribute('data-t')); if (g.indexOf(lb + ' wajib diisi.') < 0) g.push(String(lb).trim() + ' wajib diisi.'); }
    });
    el.querySelectorAll('.up176[data-wajib="1"]').forEach(function (x) {
      if (x.closest('[data-sembunyi="1"]')) return;
      var j = x.getAttribute('data-up');
      if ((st.naik || {})[j]) g.push(x.querySelector('b').textContent.replace(/\s*\*$/, '') + ' masih diunggah. Tunggu sampai selesai.');
      else if (!(st.lamp[j] || []).length) { x.classList.add('err'); g.push(x.querySelector('b').textContent.replace(/\s*\*$/, '') + ' belum diunggah.'); }
    });
  }
  if (b && b.cek) g = g.concat(b.cek() || []);
  return g;
}
function lanjut176(i) {
  var g = galatBag176(i), box = ada('bag176-' + i).querySelector('.galat176');
  if (g.length) { box.innerHTML = '<div class="note err" style="margin-top:10px"><b>Lengkapi dulu:</b><ul style="margin:6px 0 0 18px;padding:0">' + g.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul></div>'; document.querySelector('#lk176 button:nth-child(' + (i + 1) + ')').classList.add('err'); return; }
  box.innerHTML = ''; document.querySelector('#lk176 button:nth-child(' + (i + 1) + ')').classList.add('ok');
  keBag176(i + 1);
}
function ringkasSemua176() {
  var st = H176(), semua = [];
  st.bag.forEach(function (b, i) { if (i < st.bag.length - 1) galatBag176(i).forEach(function (x) { semua.push((i + 1) + '. ' + b.judul + ': ' + x); }); });
  return semua;
}
function kirimHal176(btn) {
  var st = H176(); kumpul176();
  var g = ringkasSemua176(), box = ada('bag176-' + (st.bag.length - 1)).querySelector('.galat176');
  if (g.length) { box.innerHTML = '<div class="note err" style="margin-top:10px"><b>Belum bisa dikirim. Lengkapi dulu:</b><ul style="margin:6px 0 0 18px;padding:0">' + g.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul></div>'; return; }
  if (Object.keys(st.naik || {}).length) { box.innerHTML = '<div class="note err" style="margin-top:10px">Masih ada file yang sedang diunggah. Tunggu sampai selesai.</div>'; return; }
  box.innerHTML = '';
  btn.disabled = true; var t = btn.innerHTML; btn.innerHTML = '<span class="spin176"></span> Mengirim…';
  st.kirim().then(function (r) {
    hapusDrafLokal176(st.kunci);
    hasil176(r);
  }).catch(function (e) { btn.disabled = false; btn.innerHTML = t; box.innerHTML = '<div class="note err" style="margin-top:10px">' + h((e && e.message) || String(e)) + '</div>'; });
}
function hasil176(r) {
  var st = H176(), tolak = r && r.status === 'Ditolak';
  S.cache = {}; S.f.pengDirty = 1; try { if (typeof dataPeneliti === 'function') dataPeneliti(true).catch(function () { }); } catch (e) { }
  setMain('<div class="h176"><div class="card" style="border-left:5px solid ' + (tolak ? '#B3261E' : '#1E7B45') + '">' +
    (tolak ? '<h2 class="sec" style="color:#B3261E;margin-top:0">⛔ Kiriman ditolak otomatis</h2><div class="note err">' + h(r.alasan || 'Tidak memenuhi ketentuan.') + '</div><p class="muted" style="font-size:13px">Perbaiki sesuai alasan di atas lalu kirim lagi. Bila menurut Anda ada kekeliruan, hubungi Tim Puslitpen.</p>'
      : '<h2 class="sec" style="color:#1E7B45;margin-top:0">✓ Terkirim</h2><p style="margin:0 0 8px">' + h(st.judulHal) + ' sudah diterima SIPENA' + (r && r.diterima && r.diterima.length ? ' (' + h(r.diterima.join(', ')) + ')' : '') + ' dan menunggu verifikasi Tim Verifikator Puslitpen.</p>' + (r && r.alasan ? '<div class="note">' + h(r.alasan) + '</div>' : '') + '<p class="muted" style="font-size:13px;margin:0">Tanda terima dan hasil verifikasi dikirim lewat email.</p>') +
    '<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn primer" data-tanpa-sibuk="1" onclick="buka(\'pberanda\')">Ke Beranda</button>' + (tolak ? '<button class="btn" data-tanpa-sibuk="1" onclick="S.h176.i=0;S.h176.ulang()">Perbaiki isian</button>' : '') + '</div></div></div>');
}
function kembali176() { var v = (H176().dari) || 'pberanda'; S.h176 = null; buka(v); }
function ringkasan176(urut) {
  var st = H176(), d = kumpul176(), baris = [];
  var lbl = {}, sem = {}, root = ada('h176');
  if (root) root.querySelectorAll('[data-t]').forEach(function (el) { var t = el.getAttribute('data-t'); if (el.getAttribute('data-label') && !lbl[t]) lbl[t] = el.getAttribute('data-label'); var hid = !!el.closest('[data-sembunyi="1"]'); sem[t] = (t in sem ? sem[t] : true) && hid; });
  var nama = function (t) { return String(lbl[t] || t).replace(/^[LT]_/, '').replace(/\s*\((satu nama per baris|opsional)[^)]*\)\s*$/i, ''); };
  (urut || Object.keys(d)).forEach(function (t) { if (d[t] && t.charAt(0) !== '_' && !sem[t]) baris.push('<div><span>' + h(nama(t)) + '</span><span>' + h(String(d[t]).length > 220 ? String(d[t]).substring(0, 220) + '…' : d[t]) + '</span></div>'); });
  Object.keys(st.lamp).forEach(function (t) { var f = st.lamp[t][0]; if (f) baris.push('<div><span>' + h(t.replace(/^(Unggah|Upload)\s+/, '')) + '</span><span>📄 ' + h(f.nama) + '</span></div>'); });
  return '<div class="ringkas176">' + (baris.join('') || '<div class="muted">Belum ada isian.</div>') + '</div>';
}

/* ---------- pembuka halaman ---------- */
function hal176(jenis, reg, kode) {
  try { if (typeof tutupModal === 'function') tutupModal(); } catch (x) { }
  var dari = S.view && S.view !== 'hal176' ? S.view : 'pberanda';
  S.h176 = { lamp: {}, data: {}, jenis: jenis, reg: reg, kode: kode, dari: dari };
  S.view = 'hal176'; if (typeof gambarMenu === 'function') gambarMenu();
  var m = document.querySelector('.main'); if (m) m.scrollTop = 0;
  var s = $('side'); if (s) s.classList.remove('open');
  loading();
  var f = { kelulusan: halKel176, antara: halLA176, output: halOut176, outcome: halOc176, perbaikan: halPb176, izin: halSurat176, tugas: halSurat176 }[jenis];
  if (!f) { setMain('<div class="kosong">Halaman tidak dikenal.</div>'); return; }
  S.h176.ulang = function () { f(jenis, reg, kode, true); };
  f(jenis, reg, kode);
}
VIEWS.hal176 = function () { if (S.h176 && S.h176.ulang) S.h176.ulang(); else buka('pberanda'); };
/* tautan dari server: #hal176:jenis:reg[:kode] */
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest ? e.target.closest('a[href^="#hal176:"]') : null;
  if (!a) return;
  e.preventDefault(); e.stopPropagation();
  try { if (typeof tutupModal === 'function') tutupModal(); } catch (x) { }
  var p = a.getAttribute('href').split(':'); hal176(p[1], p[2], p[3]);
}, true);
bukaCepat_ = function (label, janji) {
  toast('Membuka halaman…');
  janji.then(function (u) {
    u = String(u || '');
    if (u.indexOf('#hal176:') === 0) { var p = u.split(':'); hal176(p[1], p[2], p[3]); return; }
    if (!u) { toast('Halaman belum tersedia. Hubungi Tim Puslitpen.', true); return; }
    window.open(u, '_blank');
  }).catch(gagal);
};
bukaFormReg = function (jenis, reg) { hal176(jenis, reg); };
bukaPerbaikan = function (kode) {
  var r = (S.pbList || []).filter(function (x) { return x.Kode === kode; })[0];
  hal176('perbaikan', r ? r.No_Registrasi : '', kode);
};
bukaForm = function (jenis) {
  if (jenis === 'kelulusan') { hal176('kelulusan', ''); return; }
  var reg = ada('preg') ? $('preg').value : '';
  if (!reg) { toast('Pilih penelitian terlebih dahulu.', true); return; }
  hal176(jenis, reg);
};
bukaFormUlang = function (jenis, reg) { hal176(jenis, reg); };
/* tombol besar & kecil: selalu membuka halaman SIPENA; bila sudah lengkap tombol hilang */
tombolBesar = function (jenis, link, reg) {
  var o = jenis === 'output';
  return '<button class="btn-serah' + (o ? '' : ' oc') + '" onclick="hal176(\'' + jenis + '\',\'' + h(reg) + '\')"><i class="ti-ikon">' + (o ? '⬆' : '★') + '</i><span>' + (o ? 'Serahkan Output' : 'Serahkan Outcome') + '<small>' + (o ? 'Laporan, artikel, HKI, dll.' : 'Artikel jurnal, sertifikat HKI, buku') + '</small></span><i class="ti-panah">→</i></button>';
};
(function () {
  var asliK = tombolKeadaan;
  tombolKeadaan = function (r, jenis) { var o = jenis === 'output'; if (keadaan_(r, o) === 'lengkap') return ''; return asliK(r, jenis); };
  var asliKc = tombolKecilKeadaan;
  tombolKecilKeadaan = function (r, jenis) {
    var o = jenis === 'output', k = keadaan_(r, o);
    if (k === 'serah' && !(o && !r.bisaOutput) && !(o && r.siapOutput && r.siapOutput.length) && !(!o && ocTerkunci(r))) return '<button class="btn kecil" onclick="hal176(\'' + jenis + '\',\'' + h(r.No_Registrasi) + '\')">Serahkan ' + (o ? 'Output' : 'Outcome') + '</button>';
    return asliKc(r, jenis);
  };
  var asliPb = bukaPbSerah;
  bukaPbSerah = function (id, kat) {
    var list = (S.pbList || []).filter(function (x) { return x.ID === id && x.Kategori === kat; });
    if (list.length === 1) { hal176('perbaikan', list[0].No_Registrasi, list[0].Kode); return; }
    asliPb(id, kat);
  };
})();
/* tautan email: dasbor.html#ke=jenis-reg → langsung ke halaman */
(function () {
  try {
    var m = String(location.hash || '').match(/ke=(kelulusan|izin|tugas)-(\d{0,20})/);
    if (m) { sessionStorage.setItem('sipenaKe', m[1] + '-' + m[2]); S.ke = m[1] + '-' + m[2]; }
  } catch (e) { }
  var asli = keTujuanEmail;
  keTujuanEmail = function () {
    var k = S.ke; if (!k) return false;
    var m = k.match(/^(\w+)-(\d*)$/); if (!m) return asli();
    S.ke = ''; try { sessionStorage.removeItem('sipenaKe'); } catch (e) { }
    S.sudahSambut = 1;
    if (m[1] === 'perbaikan') { buka('pberanda'); setTimeout(function () { var r = (S.pbList || []).filter(function (x) { return String(x.No_Registrasi) === m[2]; })[0]; if (r) hal176('perbaikan', m[2], r.Kode); }, 2500); return true; }
    buka('pberanda'); setTimeout(function () { hal176(m[1], m[2]); }, 300);
    return true;
  };
})();

/* ---------- pilihan baku ---------- */
var JAB176 = ['Asisten Ahli', 'Lektor', 'Lektor Kepala', 'Guru Besar'];
var GOL176 = ['III/b', 'III/c', 'III/d', 'IV/a', 'IV/b', 'IV/c', 'IV/d', 'IV/e'];
var STATUS_ANG176 = ['Dosen UIN Ar-Raniry', 'Mahasiswa UIN Ar-Raniry', 'Dosen perguruan tinggi lain', 'Praktisi'];
function sel176(t, list, val, wajib, label, extra) {
  return '<select class="i" data-t="' + h(t) + '"' + (wajib ? ' data-wajib-isi="1"' : '') + (label ? ' data-label="' + h(label) + '"' : '') + (extra || '') + '>' + opsi(list, val, 'Pilih…') + '</select>';
}
function inp176(t, label, wajib, extra, val) {
  return '<label class="f">' + h(label) + (wajib ? wj176() : '') + '<input class="i" data-t="' + h(t) + '" data-label="' + h(label) + '"' + (wajib ? ' data-wajib-isi="1"' : '') + (val != null ? ' value="' + h(val) + '"' : '') + (extra || '') + '></label>';
}
function ta176(t, label, wajib, rows, extra) {
  return '<label class="f">' + h(label) + (wajib ? wj176() : '') + '<textarea class="i" rows="' + (rows || 3) + '" data-t="' + h(t) + '" data-label="' + h(label) + '"' + (wajib ? ' data-wajib-isi="1"' : '') + (extra || '') + '></textarea></label>';
}
function radio176(t, label, pil, wajib, onch) {
  var nm = 'r' + Math.abs(hash176(t + Math.random()));
  return '<div class="f"><div style="margin-bottom:4px">' + h(label) + (wajib ? wj176() : '') + '</div>' + pil.map(function (p) { var v = Array.isArray(p) ? p[0] : p, l = Array.isArray(p) ? p[1] : p; return '<label style="display:inline-flex;gap:6px;align-items:center;margin:0 14px 6px 0;font-weight:400"><input type="radio" name="' + nm + '" value="' + h(v) + '" data-t="' + h(t) + '" data-label="' + h(label) + '"' + (wajib ? ' data-wajib-isi="1"' : '') + (onch ? ' onchange="' + onch + '"' : '') + '> ' + h(l) + '</label>'; }).join('') + '</div>';
}
function tampil176(id, ya) { var el = ada(id); if (!el) return; el.style.display = ya ? '' : 'none'; el.setAttribute('data-sembunyi', ya ? '0' : '1'); }

/* =================== 1. KONFIRMASI KELULUSAN =================== */
function halKel176(jenis, reg, kode, ulang) {
  run('bukaKel176').then(function (d) {
    var st = H176(); st.kel = d; st.kunci = 'kel-' + d.info.periode.tahun; S.selisih176 = (d.info.periode.serverMs || Date.now()) - Date.now();
    if (!d.info.bolehIsi) {
      var i = d.info, pesan = i.status === 'menunggu' ? 'Konfirmasi Kelulusan Anda (No. Reg ' + h(i.reg) + ') sudah terkirim dan sedang diverifikasi Tim Puslitpen.' : i.status === 'diterima' ? 'Konfirmasi Kelulusan Anda sudah diterima. Penelitian tampil di menu Penelitian Litapdimas.' : i.periode.belumBuka ? 'Konfirmasi Kelulusan ' + h(i.periode.tahun) + ' dibuka mulai ' + h(tglPanjang176(i.periode.bukaMs)) + '.' : 'Konfirmasi Kelulusan sedang ditutup.';
      setMain('<div class="card"><h2 class="sec" style="margin-top:0">Konfirmasi Kelulusan ' + h(i.periode.tahun) + '</h2><div class="note' + (i.status === 'diterima' ? ' ok' : '') + '">' + pesan + '</div><button class="btn" style="margin-top:12px" data-tanpa-sibuk="1" onclick="kembali176()">← Kembali</button></div>');
      return;
    }
    if (!ulang) {
      var pul = pulihDraf176(st.kunci, d.draf);
      if (!pul && d.prefill) st.data = d.prefill;
      if (!pul) st.ang = st.ang || [];
    }
    st.ang = st.ang || [];
    var k = d.ketua || {};
    ['nama', 'jk', 'hp', 'nip', 'nipn', 'jab', 'gol', 'fak', 'prodi', 'an'].forEach(function (x) { var t = 'k_' + x; if (!st.data[t] && k[x]) st.data[t] = k[x]; });
    if (!st.data.k_cari) st.data.k_cari = k.nip || k.nuptk || '';
    if (!st.data.k_rek && k.rekAda) st.data.k_rek = k.rek;
    if (!st.data.k_npwp && k.npwpAda) st.data.k_npwp = k.npwp;
    var i = d.info, ditolak = i.status === 'ditolak';
    stepper176({
      judul: 'Konfirmasi Kelulusan ' + i.periode.tahun,
      sub: 'Diisi oleh ketua peneliti yang dinyatakan lulus sebagai penerima bantuan.',
      atas: (ditolak ? '<div class="note err" style="margin-top:10px"><b>Konfirmasi sebelumnya ditolak:</b> ' + h(i.alasan) + (i.batasPerbaikan ? '<br>Batas perbaikan: <b>' + h(tglID(i.batasPerbaikan)) + '</b>' : '') + '<br><span style="font-size:12.5px">Isian sebelumnya sudah terisi. Unggah ulang berkas.</span></div>' : '') +
        (i.periode.tutupMs ? '<div style="margin-top:10px"><b>Batas Konfirmasi Kelulusan: ' + h(tglPanjang176(i.periode.tutupMs)) + '</b>' + cd176(i.periode.tutupMs, 'Sisa waktu Konfirmasi Kelulusan') + '</div>' : ''),
      bag: [
        { judul: 'Identitas Penelitian', html: kelBag1_176, saatBuka: function () { if (st.data.reg && !st.regOk) cekReg176(true); }, cek: function () { var g = []; if (H176().regBlok) g.push(H176().regBlok); return g; } },
        { judul: 'Identitas Ketua', html: kelBag2_176 },
        { judul: 'Anggota Tim', html: kelBag3_176, cek: cekAng176, saatBuka: gambarAng176 },
        { judul: 'Berkas & Pernyataan', html: kelBag4_176 },
        { judul: 'Periksa & Kirim', html: '<div id="ring176"></div><p class="muted" style="font-size:12.5px">Periksa kembali. Setelah dikirim, Konfirmasi Kelulusan diverifikasi Tim Puslitpen dan hasilnya dikirim lewat email.</p>', saatBuka: function () { kumpul176(); ada('ring176').innerHTML = ringkasKel176(); } }
      ],
      tombolKirim: 'Kirim Konfirmasi Kelulusan',
      kirim: kirimKel176UI
    });
  }).catch(gagal);
}
function kelBag1_176() {
  var d = H176().kel;
  return '<div class="grid2"><label class="f">Nomor Registrasi' + wj176() + '<div style="display:flex;gap:6px"><input class="i" data-t="reg" data-label="Nomor Registrasi" data-wajib-isi="1" inputmode="numeric" placeholder="Nomor Registrasi Litapdimas"><button class="btn" data-tanpa-sibuk="1" onclick="cekReg176()">Cek</button></div></label></div>' +
    '<div id="reginfo176"></div>' +
    '<div id="regman176"' + (d.adaDaftar ? ' style="display:none" data-sembunyi="1"' : '') + '>' + (d.adaDaftar ? '' : '<div class="note" style="margin-bottom:10px">Daftar penerima belum diimpor Tim Puslitpen. Silakan isi judul dan klaster sendiri.</div>') +
    ta176('judul', 'Judul Proposal', true, 2) + '<label class="f">Klaster' + wj176() + sel176('klaster', d.klaster.map(function (k) { return k.nama; }), '', true, 'Klaster') + '</label></div>' +
    ta176('revisi', 'Revisi Judul Proposal (jika ada)', false, 2);
}
function cekReg176(diam) {
  var st = H176(), reg = v176('[data-t="reg"]').replace(/\D/g, ''), box = ada('reginfo176');
  if (!reg) { if (!diam) box.innerHTML = '<div class="note err">Isi Nomor Registrasi.</div>'; return; }
  box.innerHTML = '<div class="muted" style="font-size:13px">Memeriksa…</div>';
  run('cariReg176', reg).then(function (r) {
    st.regBlok = ''; st.regOk = 0;
    if (!r.adaDaftar) { tampil176('regman176', true); box.innerHTML = ''; st.regOk = 1; return; }
    if (!r.ketemu || r.milikLain) { st.regBlok = r.pesan; tampil176('regman176', false); box.innerHTML = '<div class="note err">' + h(r.pesan) + '</div>'; return; }
    st.regOk = 1; st.data.judul = r.judul; st.data.klaster = r.klaster;
    tampil176('regman176', false);
    box.innerHTML = '<div class="grid2"><label class="f">Judul Proposal 🔒<textarea class="i kunci" rows="2" readonly>' + h(r.judul) + '</textarea></label><div><label class="f">Klaster 🔒<input class="i kunci" readonly value="' + h(r.klaster) + '"></label><label class="f">Dana 🔒<input class="i kunci" readonly value="' + h(rupiah176(r.dana)) + '"></label></div></div><div class="muted" style="font-size:12px;margin:-4px 0 8px">✓ Dari daftar penerima Litapdimas yang diimpor Tim Puslitpen.</div>';
    simpanDrafNanti176();
  }).catch(function (e) { box.innerHTML = '<div class="note err">' + h(e.message || e) + '</div>'; });
}
function kelBag2_176() {
  var k = H176().kel.ketua || {};
  return '<div class="grid2"><label class="f">NIP atau NUPTK Ketua' + wj176() + '<div style="display:flex;gap:6px"><input class="i" data-t="k_cari" inputmode="numeric"><button class="btn" data-tanpa-sibuk="1" onclick="ambilKetua176()">Ambil data</button></div><span class="muted" style="font-size:12px">Data diambil dari Data Peneliti SIPENA (akun Anda).</span></label></div><div id="ketinfo176"></div>' +
    '<div class="grid2">' + inp176('k_nama', 'Nama Lengkap Ketua Peneliti (dengan gelar)', true) + '<label class="f">Jenis Kelamin' + wj176() + sel176('k_jk', ['Laki-Laki', 'Perempuan'], '', true, 'Jenis Kelamin') + '</label>' +
    inp176('k_hp', 'Nomor HP Ketua Peneliti', true, ' inputmode="tel"') + inp176('k_nip', 'NIP', false, ' inputmode="numeric"') +
    '<label class="f">NUPTK 🔒<input class="i kunci" readonly value="' + h(k.nuptk || '-') + '"></label><label class="f">NIDN 🔒<input class="i kunci" readonly value="' + h(k.nidn || '-') + '"></label>' +
    inp176('k_nipn', 'NIPN (ID Peneliti)', true) + '<label class="f">Jabatan Fungsional' + wj176() + sel176('k_jab', JAB176, '', true, 'Jabatan Fungsional') + '</label>' +
    '<label class="f">Golongan' + wj176() + sel176('k_gol', GOL176, '', true, 'Golongan') + '</label>' +
    '<label class="f">Fakultas' + wj176() + '<select class="i" data-t="k_fak" data-label="Fakultas" data-wajib-isi="1" onchange="var p=this.closest(\'.grid2\').querySelector(\'[data-t=k_prodi]\');p.innerHTML=opsiProdi(this.value,\'\')">' + opsiFak(H176().data.k_fak || k.fak) + '</select></label>' +
    '<label class="f">Program Studi' + wj176() + '<select class="i" data-t="k_prodi" data-label="Program Studi" data-wajib-isi="1">' + opsiProdi(H176().data.k_fak || k.fak, H176().data.k_prodi || k.prodi) + '</select></label></div>';
}
function ambilKetua176() {
  var q = v176('[data-t="k_cari"]'), box = ada('ketinfo176');
  box.innerHTML = '<div class="muted" style="font-size:13px">Mengambil data…</div>';
  run('cariDosen176', q, 'ketua').then(function (k) {
    var st = H176();
    ['nama', 'jk', 'hp', 'nip', 'nipn', 'jab', 'gol', 'fak', 'prodi'].forEach(function (x) { if (k[x]) st.data['k_' + x] = k[x]; });
    var root = ada('bag176-1'); root.querySelector('[data-t=k_prodi]').innerHTML = opsiProdi(k.fak, k.prodi);
    isiUlang176(root);
    box.innerHTML = '<div class="note ok" style="margin-bottom:10px">✓ Data terisi dari Data Peneliti SIPENA. Periksa kembali; perubahan di sini hanya untuk Konfirmasi Kelulusan.</div>';
    simpanDrafNanti176();
  }).catch(function (e) { box.innerHTML = '<div class="note err" style="margin-bottom:10px">' + h(e.message || e) + '</div>'; });
}
function kelBag3_176() {
  return '<p class="muted" style="margin:0 0 10px;font-size:13px">Tambahkan anggota tim (maksimal 4). Pilih status anggota; isian menyesuaikan.</p><div id="ang176"></div><button class="btn" data-tanpa-sibuk="1" id="tbhAng176" onclick="tambahAng176()">+ Tambah anggota</button>';
}
function tambahAng176() { var st = H176(); simpanAng176(); if (st.ang.length >= 4) { toast('Maksimal 4 anggota.', true); return; } st.ang.push({ status: '' }); gambarAng176(); }
function hapusAng176(i) { var st = H176(); simpanAng176(); st.ang.splice(i, 1); gambarAng176(); simpanDrafNanti176(); }
function simpanAng176() {
  var st = H176(); (st.ang || []).forEach(function (a, i) { var box = ada('ang176-' + i); if (!box) return; box.querySelectorAll('[data-a]').forEach(function (el) { a[el.getAttribute('data-a')] = String(el.value || '').trim(); }); });
}
function gambarAng176() {
  var st = H176(), box = ada('ang176'); if (!box) return;
  box.innerHTML = st.ang.map(function (a, i) {
    var f = function (k, label, wajib, extra) { return '<label class="f">' + h(label) + (wajib ? wj176() : '') + '<input class="i" data-a="' + k + '" data-label="Anggota ' + (i + 1) + ': ' + h(label) + '"' + (wajib ? ' data-wajib-ang="1"' : '') + ' value="' + h(a[k] || '') + '"' + (extra || '') + '></label>'; };
    var s = function (k, label, list, wajib, extra) { return '<label class="f">' + h(label) + (wajib ? wj176() : '') + '<select class="i" data-a="' + k + '" data-label="Anggota ' + (i + 1) + ': ' + h(label) + '"' + (wajib ? ' data-wajib-ang="1"' : '') + (extra || '') + '>' + opsi(list, a[k] || '', 'Pilih…') + '</select></label>'; };
    var fakProdi = '<label class="f">Fakultas' + wj176() + '<select class="i" data-a="fak" data-label="Anggota ' + (i + 1) + ': Fakultas" data-wajib-ang="1" onchange="this.closest(\'.ang176\').querySelector(\'[data-a=prodi]\').innerHTML=opsiProdi(this.value,\'\')">' + opsiFak(a.fak) + '</select></label>' +
      '<label class="f">Program Studi' + wj176() + '<select class="i" data-a="prodi" data-label="Anggota ' + (i + 1) + ': Program Studi" data-wajib-ang="1">' + opsiProdi(a.fak, a.prodi) + '</select></label>';
    var umum = f('nama', 'Nama Lengkap', true) + s('jk', 'Jenis Kelamin', ['Laki-Laki', 'Perempuan'], true);
    var kontak = f('hp', 'Nomor HP', false, ' inputmode="tel"') + f('email', 'E-mail', false, ' type="email"');
    var isi = '';
    if (a.status === 'Dosen UIN Ar-Raniry') isi = '<div class="grid2"><label class="f">NIP atau NUPTK' + wj176() + '<div style="display:flex;gap:6px"><input class="i" data-a="cari" data-label="Anggota ' + (i + 1) + ': NIP/NUPTK" data-wajib-ang="1" inputmode="numeric" value="' + h(a.cari || a.nip || a.nuptk || '') + '"><button class="btn" data-tanpa-sibuk="1" onclick="ambilAng176(' + i + ')">Ambil data</button></div></label></div><div id="anginfo176-' + i + '"></div><div class="grid2">' + umum + fakProdi + kontak + '</div>';
    else if (a.status === 'Mahasiswa UIN Ar-Raniry') isi = '<div class="grid2">' + umum + f('nim', 'NIM', true, ' inputmode="numeric"') + fakProdi + kontak + '</div>';
    else if (a.status === 'Dosen perguruan tinggi lain') isi = '<div class="grid2">' + umum + s('asal', 'Asal Perguruan Tinggi', ['Dalam negeri (Indonesia)', 'Luar negeri'], true, ' onchange="simpanAng176();gambarAng176()"') +
      (a.asal === 'Luar negeri' ? s('jenisId', 'Jenis Identitas', ['Nomor Paspor', 'National Identity Card'], true) + f('noId', 'Nomor Identitas', true) + f('negara', 'Negara', true) : s('jenisId', 'Jenis Identitas', ['NIP', 'NIDN', 'NIK'], true) + f('noId', 'Nomor Identitas', true)) +
      f('univ', 'Universitas', true) + f('fak', 'Fakultas', false) + f('prodi', 'Program Studi', false) + kontak + '</div>';
    else if (a.status === 'Praktisi') isi = '<div class="grid2">' + umum + f('instansi', 'Instansi', true) + f('profesi', 'Profesi', true) + kontak + '</div>';
    return '<div class="ang176" id="ang176-' + i + '"><div class="bar" style="justify-content:space-between;margin:0 0 8px"><b>Anggota ' + (i + 1) + '</b><button class="btn kecil" data-tanpa-sibuk="1" onclick="hapusAng176(' + i + ')">Hapus</button></div>' +
      '<div class="grid2"><label class="f">Status Anggota' + wj176() + '<select class="i" data-a="status" data-label="Anggota ' + (i + 1) + ': Status" data-wajib-ang="1" onchange="simpanAng176();gambarAng176();simpanDrafNanti176()">' + opsi(STATUS_ANG176, a.status || '', 'Pilih status…') + '</select></label></div>' + isi + '</div>';
  }).join('') || '<div class="muted" style="margin-bottom:10px">Belum ada anggota. Bila penelitian tanpa anggota, langsung klik Berikutnya.</div>';
  box.querySelectorAll('[data-a]').forEach(function (el) { el.addEventListener('change', function () { simpanAng176(); simpanDrafNanti176(); }); el.addEventListener('input', function () { simpanAng176(); simpanDrafNanti176(); }); });
  var t = ada('tbhAng176'); if (t) t.style.display = st.ang.length >= 4 ? 'none' : '';
}
function ambilAng176(i) {
  simpanAng176();
  var st = H176(), a = st.ang[i], box = ada('anginfo176-' + i);
  box.innerHTML = '<div class="muted" style="font-size:13px">Mengambil data…</div>';
  run('cariDosen176', a.cari, 'anggota').then(function (r) {
    if (!r.ketemu) { box.innerHTML = '<div class="note warn" style="margin-bottom:8px">' + h(r.pesan) + '</div>'; return; }
    a.nama = r.nama; a.jk = r.jk; a.nip = r.nip; a.nuptk = r.nuptk; a.nidn = r.nidn; a.fak = r.fak; a.prodi = r.prodi; if (r.email) a.email = r.email;
    gambarAng176();
    ada('anginfo176-' + i).innerHTML = '<div class="note ok" style="margin-bottom:8px">✓ Data terisi dari Data Peneliti SIPENA.</div>';
    simpanDrafNanti176();
  }).catch(function (e) { box.innerHTML = '<div class="note err" style="margin-bottom:8px">' + h(e.message || e) + '</div>'; });
}
function cekAng176() {
  simpanAng176();
  var g = [], box = ada('ang176');
  if (box) box.querySelectorAll('[data-wajib-ang]').forEach(function (el) { el.classList.remove('salah'); if (!String(el.value || '').trim()) { el.classList.add('salah'); g.push(el.getAttribute('data-label') + ' wajib diisi.'); } });
  (H176().ang || []).forEach(function (a, i) { if (a.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email)) g.push('Anggota ' + (i + 1) + ': format e-mail salah.'); });
  return g;
}
function kelBag4_176() {
  var d = H176().kel, k = d.ketua || {};
  return '<div class="grid2">' + inp176('k_rek', 'Nomor Rekening Ketua Peneliti (Bank Aceh Syariah)', true, ' inputmode="numeric" onfocus="if(/•/.test(this.value))this.select()"') + inp176('k_an', 'Rekening Atas Nama', true) + inp176('k_npwp', 'Nomor NPWP Ketua Peneliti', true, ' onfocus="if(/•/.test(this.value))this.select()"') + '</div>' +
    ((k.rekAda || k.npwpAda) ? '<div class="muted" style="font-size:12px;margin:-4px 0 10px">Nomor yang sudah tercatat ditampilkan tersamar (••••). Biarkan bila tidak berubah.</div>' : '') +
    up176('Upload Scan Buku Rekening Bank Aceh Syariah (PDF)', 'Scan Buku Rekening Bank Aceh Syariah', 'pdf', true) + up176('Upload Scan NPWP (PDF)', 'Scan NPWP', 'pdf', true) +
    up176('Upload Proposal yang Telah Disetujui (PDF)', 'Proposal yang Telah Disetujui', 'pdf', true) + up176('Upload Rancangan Anggaran Biaya / RAB (PDF atau Excel)', 'Rancangan Anggaran Biaya (RAB)', 'excel', true) +
    ta176('catatan', 'Catatan Tambahan (jika ada)', false, 2) +
    '<label style="display:flex;gap:8px;align-items:flex-start;font-weight:400;margin-top:6px"><input type="checkbox" data-t="setuju" data-label="Pernyataan Kesediaan" data-wajib-isi="1" style="margin-top:3px"><span><b>Pernyataan Kesediaan' + wj176() + '</b><br><span style="font-size:13px">' + h(d.pernyataan) + '</span></span></label>';
}
function ringkasKel176() {
  var st = H176(), d = st.data, g = ringkasSemua176();
  var b = function (l, v) { return v ? '<div><span>' + h(l) + '</span><span>' + h(v) + '</span></div>' : ''; };
  var ang = (st.ang || []).map(function (a, i) { return b('Anggota ' + (i + 1), (a.nama || '-') + ' · ' + (a.status || '-') + (a.prodi ? ' · ' + a.prodi : '') + (a.univ ? ' · ' + a.univ : '') + (a.instansi ? ' · ' + a.instansi : '')); }).join('');
  return (g.length ? '<div class="note err" style="margin-bottom:10px"><b>Masih ada yang perlu dilengkapi:</b><ul style="margin:6px 0 0 18px;padding:0">' + g.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul></div>' : '<div class="note ok" style="margin-bottom:10px">✓ Semua isian wajib sudah lengkap.</div>') +
    '<div class="ringkas176">' + b('Nomor Registrasi', d.reg) + b('Judul', d.judul) + b('Revisi judul', d.revisi) + b('Klaster', d.klaster) + b('Ketua', d.k_nama) + b('NIP', d.k_nip) + b('Program Studi', d.k_prodi) + b('Nomor HP', d.k_hp) + b('Rekening', d.k_rek) + b('NPWP', d.k_npwp) + ang +
    Object.keys(st.lamp).map(function (t) { var f = st.lamp[t][0]; return f ? b(t.replace(/^Upload\s+/, ''), '📄 ' + f.nama) : ''; }).join('') + b('Pernyataan Kesediaan', d.setuju ? '✓ Disetujui' : '') + '</div>';
}
function kirimKel176UI() {
  var st = H176(), d = kumpul176(); simpanAng176();
  var lamp = {}; Object.keys(st.lamp).forEach(function (t) { lamp[t] = st.lamp[t].map(function (f) { return f.id; }); });
  return run('kirimKel176', { reg: d.reg, judul: d.judul, revisi: d.revisi, klaster: d.klaster, catatan: d.catatan, setuju: d.setuju ? 'Ya' : '',
    ketua: { nama: d.k_nama, jk: d.k_jk, hp: d.k_hp, nip: d.k_nip, nipn: d.k_nipn, jab: d.k_jab, gol: d.k_gol, fak: d.k_fak, prodi: d.k_prodi, rek: d.k_rek, an: d.k_an, npwp: d.k_npwp },
    anggota: st.ang, lamp: lamp }).then(function (r) { S.kel176 = null; return r; });
}

/* =================== 2. LAPORAN ANTARA =================== */
function halLA176(jenis, reg) {
  run('bukaSerah176', 'antara', reg).then(function (d) {
    var st = H176(); st.info = d; st.kunci = 'antara-' + d.reg;
    if (!pulihDraf176(st.kunci, d.draf)) st.lamp = {};
    var tanda = { 'Diterima': '<span class="st ok">✓ Diterima</span>', 'Perbaiki': '<span class="st err">Perlu diperbaiki</span>', 'Menunggu': '<span class="st warn">Menunggu diperiksa</span>' };
    var bisa = d.butir.filter(function (b) { return b.st !== 'Diterima'; });
    stepper176({
      judul: 'Laporan Antara', sub: h(d.judul) + ' · No. Reg ' + h(d.reg),
      atas: (d.batasMs ? '<div style="margin-top:10px"><b>Batas Laporan Antara: ' + h(tglPanjang176(d.batasMs)) + '</b>' + cd176(d.batasMs) + '</div>' : '') + (!d.bolehKirim ? '<div class="note err" style="margin-top:10px">' + h(d.alasan || 'Pengiriman Laporan Antara sedang ditutup.') + '</div>' : ''),
      bag: [
        { judul: 'Bahan Laporan Antara', html: '<p class="muted" style="margin:0 0 10px;font-size:13px">Boleh dikirim satu per satu. Bahan yang sudah diterima terkunci; kirim ulang hanya bahan yang perlu diperbaiki.</p>' +
          d.butir.map(function (b) {
            return '<div style="margin-bottom:6px"><div class="bar" style="justify-content:space-between;margin:0 0 4px"><b>' + h(b.n) + '</b>' + (tanda[b.st] || '<span class="st abu">Belum dikirim</span>') + '</div>' + (b.st === 'Perbaiki' && b.catatan ? '<div class="note err" style="margin:0 0 6px;font-size:12.5px"><b>Catatan:</b> ' + h(b.catatan) + '</div>' : '') +
              (b.st === 'Diterima' ? '<div class="muted" style="font-size:12.5px;margin-bottom:8px">🔒 Sudah diterima.</div>' : up176(b.q, b.n, b.k === 'KEU' ? 'excel' : b.k === 'PPT' ? 'ppt' : 'pdf', false, b.ket.replace(/\s*(PDF|PDF atau Excel|PPT, PPTX, atau PDF)[^.]*,?\s*maks\. 10 MB\.?/i, '').replace(/\.$/, ''))) + '</div>';
          }).join(''), cek: function () { return Object.keys(H176().lamp).some(function (k) { return (H176().lamp[k] || []).length; }) ? [] : ['Unggah minimal satu bahan.']; } },
        { judul: 'Periksa & Kirim', html: '<div id="ring176"></div>', saatBuka: function () { ada('ring176').innerHTML = ringkasan176([]); } }
      ],
      tombolKirim: 'Kirim Laporan Antara',
      kirim: function () { var lamp = {}; Object.keys(st.lamp).forEach(function (t) { lamp[t] = st.lamp[t].map(function (f) { return f.id; }); }); return run('kirimLA176', d.reg, lamp); }
    });
    if (!d.bolehKirim) document.querySelectorAll('#h176 .up176 input').forEach(function (x) { x.disabled = true; });
  }).catch(gagal);
}

/* =================== 3. SERAHKAN OUTPUT =================== */
function sjKunci176(d) {
  if (!d.sjDiminta) return '';
  return '<label class="f">Status jurnal yang diminta 🔒<input class="i kunci" readonly value="' + h(d.sjDiminta.split(/\s*;\s*/).join(' / ')) + '"><span class="muted" style="font-size:12px">Dari klaster · terkunci, hanya informasi</span></label>';
}
function cekSj176(t) {
  var d = H176().info || {}; if (!d.sjDiminta) return [];
  var isi = H176().data[t]; if (!isi) return [];
  var a = d.sjDiminta.split(/\s*;\s*/), ok = a.some(function (y) { return y === isi || ((y === 'Scopus' || y === 'Scopus Non Q') && /^Scopus/.test(isi)); });
  var w = document.querySelectorAll('.sjw176'); w.forEach(function (x) { x.innerHTML = ok ? '' : '<div class="note warn" style="margin:-4px 0 10px;font-size:12.5px">⚠ Berbeda dari status jurnal yang diminta (' + h(a.join(' / ')) + '). Tetap bisa dikirim; Tim Verifikator yang memutuskan.</div>'; });
  return [];
}
function halOut176(jenis, reg) {
  run('bukaSerah176', 'output', reg).then(function (d) {
    var st = H176(); st.info = d; st.kunci = 'output-' + d.reg; S.selisih176 = (d.serverMs || Date.now()) - Date.now();
    pulihDraf176(st.kunci, d.draf);
    var rj = d.rj;
    if (!st.data['Kategori Klaster']) st.data['Kategori Klaster'] = rj ? 'Pendampingan Rumah Jurnal' : 'Penelitian / Pengabdian';
    if (!st.data['Kelompok Klaster']) st.data['Kelompok Klaster'] = d.video ? 'Pengabdian / Pendampingan / Rumah Jurnal' : 'Penelitian';
    var FLT = { abs: 'Abstrak', kw: 'Keyword' };
    var bagAbs = { judul: 'Abstrak & Keyword', html: ta176('Abstrak', 'Abstrak', true, 8, ' oninput="hitAbs176(this)"') + '<div class="muted" id="hitabs176" style="font-size:12px;margin:-6px 0 10px">150–250 kata, satu paragraf, tanpa kata "keyword".</div>' +
      inp176('Keyword', 'Keyword (3–5 kata kunci, pisahkan koma)', true, ' placeholder="modul pembelajaran, kearifan lokal, moderasi berpikir"'),
      cek: function () { var g = [], a = H176().data.Abstrak || '', k = H176().data.Keyword || '', n = hitungKata176(a); if (a && (n < 150 || n > 250)) g.push('Abstrak ' + n + ' kata (harus 150–250 kata).'); if (/\b(key ?words?|kata kunci)\b/i.test(a)) g.push('Abstrak tidak boleh memuat keyword/kata kunci.'); var kk = k.split(',').map(function (x) { return x.trim(); }).filter(String); if (k && (kk.length < 3 || kk.length > 5 || /;/.test(k))) g.push('Keyword harus 3–5 kata kunci dipisahkan koma.'); return g; } };
    var bagWajib = rj ? { judul: 'Output Rumah Jurnal', html:
      up176('Unggah Logbook Litapdimas', 'Logbook Litapdimas', 'pdf', true) + up176('Unggah Laporan Lengkap', 'Laporan Lengkap', 'pdf', true, 'Sesuai file yang dicetak') + up176('Unggah Laporan Keuangan', 'Laporan Keuangan', 'excel', true) +
      up176('Unggah Bukti Submit Akreditasi/Reakreditasi Jurnal', 'Bukti Submit Akreditasi/Reakreditasi Jurnal', 'pdf', true) + inp176('Link Berita atau Video Pendampingan', 'Link Berita atau Video Pendampingan', true, ' type="url" placeholder="https://"') }
      : { judul: 'Output Wajib', html:
      up176('Unggah Logbook Litapdimas', 'Logbook Litapdimas', 'pdf', true) + up176('Unggah Laporan Lengkap', 'Laporan Lengkap', 'pdf', true, 'Sesuai file yang dicetak') +
      inp176('Judul Draf Artikel', 'Judul Draf Artikel', true) + up176('Unggah Draf Artikel', 'Draf Artikel', 'semua', true) +
      radio176('Apakah artikel sudah terbit?', 'Apakah artikel sudah terbit?', ['Belum terbit', 'Sudah terbit'], true, 'artTerbit176()') +
      '<div id="sjB176"><b style="display:block;margin:6px 0 8px">Bukti Submit ke Jurnal</b><div class="grid2">' + inp176('Nama Jurnal Tujuan', 'Nama Jurnal Tujuan', true) + inp176('Link Jurnal Tujuan', 'Link Jurnal Tujuan', true, ' type="url" placeholder="https://"') +
      '<label class="f">Status Jurnal Tujuan' + wj176() + sel176('Status Jurnal Tujuan', d.pilSJ, '', true, 'Status Jurnal Tujuan', ' onchange="kumpul176();cekSj176(\'Status Jurnal Tujuan\')"') + '</label>' + sjKunci176(d) + '</div><div class="sjw176"></div>' +
      up176('Unggah Bukti Submit ke Jurnal', 'Bukti Submit ke Jurnal', 'semua', true) + '</div>' +
      '<div id="sjT176"><b style="display:block;margin:6px 0 8px">Artikel Sudah Terbit</b><div class="grid2">' + inp176('DOI Artikel', 'DOI Artikel', true, ' placeholder="10.xxxx/xxxx"') + '<div class="f" style="padding-top:20px"><button class="btn" data-tanpa-sibuk="1" onclick="doiOut176()">Baca DOI</button></div></div><div id="doiinfo176"></div><div class="grid2">' +
      inp176('Nama Jurnal', 'Nama Jurnal', true) + '<label class="f">Status Jurnal' + wj176() + sel176('Status Jurnal', d.pilSJ, '', true, 'Status Jurnal', ' onchange="kumpul176();cekSj176(\'Status Jurnal\')"') + '</label>' + sjKunci176(d) +
      inp176('Link Artikel', 'Link Artikel', true, ' type="url" placeholder="https://"') + inp176('Volume, Nomor, dan Tahun', 'Volume, Nomor, dan Tahun', true, ' placeholder="Vol. 12, No. 1, 2027"') + '</div><div class="sjw176"></div></div>' +
      up176('Unggah Executive Summary', 'Executive Summary', 'semua', true) + up176('Unggah Dokumen Kemanfaatan', 'Dokumen Kemanfaatan', 'semua', true) + up176('Unggah Laporan Keuangan', 'Laporan Keuangan', 'excel', true),
      saatBuka: artTerbit176 };
    var bagApPb = rj ? { judul: 'Policy Brief', html: pbHtml176() , saatBuka: ppPilih176 } : { judul: 'Artikel Populer / Policy Brief', html: radio176('Artikel Populer atau Policy Brief', 'Pilih salah satu', ['Artikel Populer', 'Policy Brief'], true, 'ppPilih176()') + '<div id="ap176">' + apHtml176() + '</div><div id="pb176">' + pbHtml176() + '</div>', saatBuka: ppPilih176,
      cek: function () { var dd = H176().data; return dd['Artikel Populer atau Policy Brief'] === 'Artikel Populer' && dd['Apakah Artikel Populer ini sudah diterbitkan?'] === 'Belum' && !dd[JUDUL_AP176] ? ['Jawab pertanyaan persetujuan terbit Artikel Populer di SIPENA.'] : []; } };
    var bagVH = { judul: (d.video ? 'Video & HKI' : 'HKI'), html: (d.video && !rj ? inp176('URL Video Kegiatan', 'URL Video Kegiatan', true, ' type="url" placeholder="https://youtube.com/…"') : '') + (rj ? '<div class="muted">Klaster Rumah Jurnal tidak memerlukan isian HKI.</div>' : hkiOutHtml176()), saatBuka: hkiPilih176 };
    var bagPer = { judul: 'Periksa & Kirim', html: (d.v119 ? (d.wajibSurat ? up176('Unggah Surat Pernyataan Penyelesaian Outcome', 'Surat Pernyataan Penyelesaian Outcome', 'pdf', true) : '') +
      '<label style="display:flex;gap:8px;align-items:flex-start;font-weight:400;margin:6px 0 12px"><input type="checkbox" value="Saya setuju" data-t="Persetujuan Lembar Penyerahan Capaian Luaran (Output)" data-label="Persetujuan Lembar Penyerahan" data-wajib-isi="1" style="margin-top:3px"><span><b>Persetujuan Lembar Penyerahan Capaian Luaran (Output)' + wj176() + '</b><br><span style="font-size:13px">Saya setuju Lembar Penyerahan Capaian Luaran (Output) dibuat otomatis oleh SIPENA atas nama tim berdasarkan isian ini.</span></span></label>' : '') +
      ta176('Catatan untuk Tim Verifikator', 'Catatan untuk Tim Verifikator (opsional)', false, 2) + '<div id="ring176"></div>', saatBuka: function () { var g = ringkasSemua176(); ada('ring176').innerHTML = (g.length ? '<div class="note err"><b>Masih ada yang perlu dilengkapi:</b><ul style="margin:6px 0 0 18px;padding:0">' + g.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul></div>' : '<div class="note ok">✓ Semua isian wajib sudah lengkap.</div>') + ringkasan176(); } };
    stepper176({
      judul: 'Serahkan Output', sub: h(d.judul) + ' · No. Reg ' + h(d.reg) + ' · ' + h(d.klaster),
      atas: (d.batasMs ? '<div style="margin-top:10px"><b>📅 Batas penyerahan Output: ' + h(d.batas || tglPanjang176(d.batasMs)) + '</b>' + cd176(d.batasMs, 'Sisa waktu penyerahan Output') + '</div>' : '') + '<div class="muted" style="font-size:12.5px;margin-top:8px">Semua Output wajib diserahkan sekaligus. File maks. 10 MB per file.</div>',
      bag: (rj ? [bagWajib, bagApPb, bagPer] : [bagAbs, bagWajib, bagApPb, bagVH, bagPer]),
      tombolKirim: 'Kirim Output',
      kirim: function () { return kirimLuaranUI176('output'); }
    });
  }).catch(gagal);
}
var JUDUL_AP176 = 'Persetujuan Terbit Artikel Populer di SIPENA';
function hitAbs176(el) { var n = hitungKata176(el.value), x = ada('hitabs176'); if (x) { x.textContent = n + ' kata · 150–250 kata, satu paragraf, tanpa kata "keyword".'; x.style.color = n && (n < 150 || n > 250) ? '#B3261E' : ''; } }
function apHtml176() {
  return '<div class="grid2">' + inp176('Judul Artikel Populer', 'Judul Artikel Populer', true) + '</div>' + ta176('Ringkasan/Intisari Artikel Populer', 'Ringkasan/Intisari Artikel Populer', true, 4) + up176('Unggah Artikel Populer', 'Artikel Populer', 'semua', true) +
    radio176('Apakah Artikel Populer ini sudah diterbitkan?', 'Apakah Artikel Populer ini sudah diterbitkan?', ['Sudah', 'Belum'], true, 'ppPilih176()') +
    '<div id="apS176">' + inp176('Link Terbitan Artikel Populer', 'Media dan link terbitan Artikel Populer', true, ' type="url" placeholder="https://"') + '</div>' +
    '<div id="apB176">' + radio176(JUDUL_AP176, 'Apakah Anda setuju Artikel Populer ini diterbitkan di SIPENA?', [['Ya', 'Ya, terbitkan di Portal SIPENA setelah diverifikasi'], ['Tidak', 'Tidak, cukup disimpan (tidak tampil di portal)']], true) + '</div>';
}
function pbHtml176() {
  return '<div class="grid2">' + inp176('Judul Policy Brief', 'Judul Policy Brief', true) + inp176('Instansi Sasaran Policy Brief', 'Instansi Sasaran Policy Brief', false) + '</div>' + ta176('Ringkasan/Intisari Policy Brief', 'Ringkasan/Intisari Policy Brief', true, 4) + up176('Unggah Policy Brief', 'Policy Brief', 'semua', true) +
    radio176('Apakah Policy Brief ini sudah diterbitkan?', 'Apakah Policy Brief ini sudah diterbitkan?', ['Sudah', 'Belum'], true, 'ppPilih176()') +
    '<div id="pbS176">' + inp176('Link Terbitan Policy Brief', 'Link Terbitan Policy Brief', true, ' type="url" placeholder="https://"') + '</div><div class="muted" style="font-size:12px;margin-bottom:8px">Policy Brief terbit di Portal SIPENA setelah diverifikasi Tim Puslitpen.</div>';
}
function ppPilih176() {
  kumpul176(); var d = H176().data, rj = (H176().info || {}).rj, p = rj ? 'Policy Brief' : d['Artikel Populer atau Policy Brief'];
  tampil176('ap176', p === 'Artikel Populer'); tampil176('pb176', p === 'Policy Brief');
  tampil176('apS176', d['Apakah Artikel Populer ini sudah diterbitkan?'] === 'Sudah'); tampil176('apB176', d['Apakah Artikel Populer ini sudah diterbitkan?'] === 'Belum');
  tampil176('pbS176', d['Apakah Policy Brief ini sudah diterbitkan?'] === 'Sudah');
}
function artTerbit176() { kumpul176(); var t = H176().data['Apakah artikel sudah terbit?']; tampil176('sjB176', t === 'Belum terbit'); tampil176('sjT176', t === 'Sudah terbit'); }
function hkiOutHtml176() {
  var d = H176().info;
  return radio176('Apakah HKI sudah tersedia?', 'Apakah HKI sudah tersedia?', ['Sudah', 'Belum'], true, 'hkiPilih176()') +
    '<div id="hkiS176"><p class="muted" style="font-size:12.5px;margin:0 0 8px">Unggah sertifikat terlebih dahulu; jenis, nomor, dan tanggal terbaca otomatis dari sertifikat DJKI. Bila tidak terbaca, isi manual.</p>' +
    up176('Unggah Sertifikat HKI', 'Sertifikat HKI', 'pdf', true, '', bacaHki176) + '<div id="hkibaca176"></div><div class="grid2">' +
    '<label class="f">Jenis HKI' + wj176() + sel176('Jenis HKI', d.jenisHki, '', true, 'Jenis HKI') + '</label>' + inp176('Nomor Permohonan HKI', 'Nomor Permohonan HKI', true) + inp176('Nomor Pencatatan HKI', 'Nomor Pencatatan HKI', true) +
    inp176('Tanggal Pencatatan HKI', 'Tanggal Pencatatan HKI', true, ' type="date"') + '</div></div>' +
    '<div id="hkiB176"><div class="grid2"><label class="f">Jenis HKI yang Diajukan' + wj176() + sel176('Jenis HKI yang Diajukan', d.jenisHki, '', true, 'Jenis HKI yang Diajukan') + '</label>' + inp176('Nomor Permohonan HKI ', 'Nomor Permohonan (bila sudah ada)', false) + '</div>' +
    up176('Unggah Bukti Pembayaran HKI ke Sentra HKI UIN Ar-Raniry', 'Bukti Pembayaran HKI ke Sentra HKI UIN Ar-Raniry', 'semua', true) + '<div class="muted" style="font-size:12px">HKI dicatat "dalam pengurusan". Sertifikatnya diserahkan nanti lewat Serahkan Outcome.</div></div>';
}
function hkiPilih176() { kumpul176(); var v = H176().data['Apakah HKI sudah tersedia?']; tampil176('hkiS176', v === 'Sudah'); tampil176('hkiB176', v === 'Belum'); }
function bacaHki176(buf) {
  var box = ada('hkibaca176'); if (box) box.innerHTML = '<div class="note">Membaca sertifikat…</div>';
  halamanPdf(buf).then(function (pages) {
    var r = bacaHkiDariHalaman(pages), st = H176();
    if (!r.ok) { if (ada('hkibaca176')) ada('hkibaca176').innerHTML = '<div class="note warn">⚠ Data sertifikat tidak terbaca, silakan isi manual. File tetap diunggah.</div>'; return; }
    if (r.jenisHki) st.data['Jenis HKI'] = r.jenisHki; if (r.nomorMohon) st.data['Nomor Permohonan HKI'] = r.nomorMohon; if (r.nomor) st.data['Nomor Pencatatan HKI'] = r.nomor; if (r.tglMohon) st.data['Tanggal Pencatatan HKI'] = r.tglMohon;
    isiUlang176();
    if (ada('hkibaca176')) ada('hkibaca176').innerHTML = '<div class="note ok">✓ Data dibaca dari sertifikat DJKI. Periksa kembali.</div>';
    simpanDrafNanti176();
  }).catch(function () { if (ada('hkibaca176')) ada('hkibaca176').innerHTML = '<div class="note warn">⚠ Data sertifikat tidak terbaca, silakan isi manual. File tetap diunggah.</div>'; });
}
function doiOut176() { bacaDoiUI176('DOI Artikel', { jurnal: 'Nama Jurnal', status: 'Status Jurnal', link: 'Link Artikel', vnt: 'Volume, Nomor, dan Tahun' }); }
function bacaDoiUI176(tDoi, peta) {
  kumpul176(); var st = H176(), doi = st.data[tDoi], box = ada('doiinfo176');
  if (!doi) { box.innerHTML = '<div class="note err">Isi DOI terlebih dahulu.</div>'; return; }
  box.innerHTML = '<div class="muted" style="font-size:13px">Membaca DOI…</div>';
  run('bacaDoi176', doi).then(function (r) {
    if (!r.ketemu && !r.judul) { box.innerHTML = '<div class="note warn">⚠ DOI belum terbaca (mungkin belum aktif). Silakan isi manual.</div>'; return; }
    var set = function (t, v) { if (t && v) st.data[t] = String(v); };
    set(peta.judul, r.judul); set(peta.penulis, r.penulis); set(peta.jurnal, r.jurnal); set(peta.link, r.link || ('https://doi.org/' + r.doi)); set(peta.vol, r.volume); set(peta.edisi, r.edisi); set(peta.tahun, r.tahun);
    if (peta.vnt) set(peta.vnt, [r.volume ? 'Vol. ' + r.volume : '', r.edisi ? 'No. ' + r.edisi : '', r.tahun || ''].filter(String).join(', '));
    if (peta.status && r.status && (st.info.pilSJ || []).indexOf(r.status) >= 0) set(peta.status, r.status);
    isiUlang176();
    box.innerHTML = (r.ganda ? '<div class="note err">⚠ DOI ini sudah pernah tercatat di SIPENA. Pastikan bukan kiriman ganda.</div>' : '') + '<div class="note ok">✓ Data dibaca dari ' + (r.sumber || 'Crossref/OpenAlex') + '. Periksa kembali.' + (r.status ? ' Status jurnal menurut SIPENA: <b>' + h(r.status) + '</b>.' : '') + '</div>';
    simpanDrafNanti176();
  }).catch(function (e) { box.innerHTML = '<div class="note warn">⚠ ' + h(e.message || e) + ' Silakan isi manual.</div>'; });
}
function kirimLuaranUI176(jenis) {
  var st = H176(), d = kumpul176(), out = {};
  Object.keys(d).forEach(function (t) {
    var el = document.querySelector('#h176 [data-t="' + t.replace(/"/g, '\\"') + '"]');
    if (el && el.closest('[data-sembunyi="1"]')) return;   // isian bagian tersembunyi tidak dikirim
    out[t.trim()] = d[t];
  });
  var lamp = {};
  Object.keys(st.lamp).forEach(function (t) { var box = document.querySelector('#h176 .up176[data-up="' + t.replace(/"/g, '\\"') + '"]'); if (box && box.closest('[data-sembunyi="1"]')) return; lamp[t] = st.lamp[t].map(function (f) { return f.id; }); });
  return run('kirimLuaran176', jenis, st.info.reg, out, lamp);
}

/* =================== 4. SERAHKAN OUTCOME =================== */
function halOc176(jenis, reg) {
  run('bukaSerah176', 'outcome', reg).then(function (d) {
    var st = H176(); st.info = d; st.kunci = 'outcome-' + d.reg;
    if (d.dibuka === false) { setMain('<div class="card"><h2 class="sec" style="margin-top:0">Serahkan Outcome</h2><div class="note">' + h(d.pesanTutup || 'Penyerahan Outcome belum dibuka.') + '</div><button class="btn" style="margin-top:12px" data-tanpa-sibuk="1" onclick="kembali176()">← Kembali</button></div>'); return; }
    pulihDraf176(st.kunci, d.draf);
    st.data['Kategori Klaster'] = d.rj ? 'Pendampingan Rumah Jurnal' : 'Penelitian / Pengabdian';
    var sudah = d.sudah || [];
    var pilih = '<p class="muted" style="margin:0 0 10px;font-size:13px">Boleh diserahkan bertahap. Centang yang diserahkan sekarang.</p>' +
      (d.rj ? [['oc_rj', 'Laporan Progress Jurnal', false]] : [['oc_art', 'Artikel Jurnal', sudah.indexOf('Artikel Jurnal') >= 0], ['oc_hki', 'Sertifikat HKI', false], ['oc_buku', 'Buku (opsional)', false]]).map(function (x) {
        return '<label style="display:flex;gap:8px;align-items:center;font-weight:400;margin-bottom:8px"><input type="checkbox" data-t="' + x[0] + '" data-label="Serahkan ' + h(x[1].replace(/\s*\(opsional\)/, '')) + '" onchange="ocPilih176()"' + (x[2] ? ' disabled' : '') + '> ' + h(x[1]) + (x[2] ? ' <span class="st ok">✓ sudah diterima</span>' : '') + '</label>';
      }).join('');
    var art = '<div id="ocA176"><h3 style="margin:10px 0 6px;font-size:15px">Artikel Jurnal</h3>' + radio176('oc_st', 'Status artikel', [['Accepted (LoA)', 'Accepted (LoA)'], ['Sudah terbit', 'Sudah terbit']], true, 'ocPilih176()') +
      '<div id="ocL176"><div class="grid2">' + inp176('L_Judul Artikel', 'Judul Artikel', true) + inp176('L_Semua Penulis', 'Semua Penulis', true, ' placeholder="Penulis Satu; Penulis Dua"') + inp176('L_Nama Jurnal', 'Nama Jurnal', true) +
      '<label class="f">Status Jurnal' + wj176() + sel176('L_Status Jurnal', d.pilSJ, '', true, 'Status Jurnal', ' onchange="kumpul176();cekSj176(\'L_Status Jurnal\')"') + '</label>' + sjKunci176(d) +
      inp176('L_Link Jurnal', 'Link Jurnal', true, ' type="url" placeholder="https://"') + inp176('L_Nomor LoA', 'Nomor LoA', true) + inp176('L_Tanggal LoA', 'Tanggal LoA', true, ' type="date"') + inp176('L_Tanggal Submit ke Jurnal', 'Tanggal Submit ke Jurnal', true, ' type="date"') +
      inp176('L_Tanggal Revisi Terakhir', 'Tanggal Revisi Terakhir', false, ' type="date"') + inp176('L_Tanggal Accepted', 'Tanggal Accepted', true, ' type="date"') + inp176('L_Edisi Penerbitan (sesuai LoA)', 'Edisi Penerbitan (sesuai LoA)', true, ' placeholder="Vol. 15, No. 1, Januari 2027"') + '</div><div class="sjw176"></div>' +
      up176('Unggah LoA', 'LoA', 'pdf', true) + '</div>' +
      '<div id="ocT176"><div class="grid2">' + inp176('T_DOI Artikel', 'DOI Artikel', true, ' placeholder="10.xxxx/xxxx"') + '<div class="f" style="padding-top:20px"><button class="btn" data-tanpa-sibuk="1" onclick="bacaDoiUI176(\'T_DOI Artikel\',{judul:\'T_Judul Artikel\',penulis:\'T_Semua Penulis\',jurnal:\'T_Nama Jurnal\',status:\'T_Status Jurnal\',link:\'T_Link Artikel\',vol:\'T_Volume\',edisi:\'T_Edisi (Nomor)\',tahun:\'T_Tahun Terbit\'})">Baca DOI</button></div></div><div id="doiinfo176"></div><div class="grid2">' +
      inp176('T_Judul Artikel', 'Judul Artikel', true) + inp176('T_Semua Penulis', 'Semua Penulis', true) + inp176('T_Nama Jurnal', 'Nama Jurnal', true) +
      '<label class="f">Status Jurnal' + wj176() + sel176('T_Status Jurnal', d.pilSJ, '', true, 'Status Jurnal', ' onchange="kumpul176();cekSj176(\'T_Status Jurnal\')"') + '</label>' + sjKunci176(d) +
      inp176('T_Volume', 'Volume', true) + inp176('T_Edisi (Nomor)', 'Edisi (Nomor)', true) + inp176('T_Tahun Terbit', 'Tahun Terbit', true, ' inputmode="numeric" maxlength="4"') + inp176('T_Link Artikel', 'Link Artikel', true, ' type="url" placeholder="https://"') + '</div><div class="sjw176"></div></div></div>';
    var hki = '<div id="ocH176"><h3 style="margin:10px 0 6px;font-size:15px">Sertifikat HKI</h3><p class="muted" style="font-size:12.5px;margin:0 0 8px">Unggah sertifikat terlebih dahulu; jenis, nomor, dan tanggal terbaca otomatis. Bila tidak terbaca, isi manual.</p>' +
      up176('Unggah Sertifikat HKI', 'Sertifikat HKI', 'pdf', true, '', bacaHki176) + '<div id="hkibaca176"></div><div class="grid2"><label class="f">Jenis HKI' + wj176() + sel176('Jenis HKI', d.jenisHki, '', true, 'Jenis HKI') + '</label>' +
      inp176('Nomor Permohonan HKI', 'Nomor Permohonan HKI', true) + inp176('Nomor Pencatatan HKI', 'Nomor Pencatatan HKI', true) + inp176('Tanggal Pencatatan HKI', 'Tanggal Pencatatan HKI', true, ' type="date"') + '</div></div>';
    var buku = '<div id="ocB176"><h3 style="margin:10px 0 6px;font-size:15px">Buku</h3><div class="grid2">' + inp176('Judul Buku', 'Judul Buku', true) + inp176('ISBN', 'ISBN', true) + inp176('Penerbit', 'Penerbit', true) + '</div>' + up176('Unggah File Buku atau Cover', 'File Buku atau Cover', 'semua', true) + '</div>';
    var rjB = d.rj ? '<div id="ocR176">' + up176('Unggah Laporan Progress Jurnal', 'Laporan Progress Jurnal', 'pdf', true) + '</div>' : '';
    stepper176({
      judul: 'Serahkan Outcome', sub: h(d.judul) + ' · No. Reg ' + h(d.reg) + ' · ' + h(d.klaster),
      bag: [
        { judul: 'Pilih Outcome', html: pilih, cek: function () { var dd = H176().data; return dd.oc_art || dd.oc_hki || dd.oc_buku || dd.oc_rj ? [] : ['Pilih minimal satu Outcome yang diserahkan.']; } },
        { judul: 'Isi Outcome', html: art + hki + buku + rjB, saatBuka: ocPilih176 },
        { judul: 'Periksa & Kirim', html: ta176('Catatan untuk Tim Verifikator', 'Catatan untuk Tim Verifikator (opsional)', false, 2) + '<div id="ring176"></div>', saatBuka: function () { ada('ring176').innerHTML = ringkasan176(); } }
      ],
      tombolKirim: 'Kirim Outcome',
      kirim: function () {
        kumpul176(); var dd = H176().data, out = {};
        var Y = 'Ya', T = 'Tidak';
        out['Kategori Klaster'] = dd['Kategori Klaster'];
        out['Serahkan Artikel Jurnal sekarang?'] = dd.oc_art ? (dd.oc_st === 'Sudah terbit' ? 'Ya, sudah terbit' : 'Ya, Accepted (LoA)') : 'Tidak';
        if (dd.oc_art) { var px = dd.oc_st === 'Sudah terbit' ? 'T_' : 'L_'; Object.keys(dd).forEach(function (k) { if (k.indexOf(px) === 0 && dd[k]) out[k.substring(2)] = dd[k]; }); }
        out['Serahkan Sertifikat HKI sekarang?'] = dd.oc_hki ? Y : T;
        if (dd.oc_hki) ['Jenis HKI', 'Nomor Permohonan HKI', 'Nomor Pencatatan HKI', 'Tanggal Pencatatan HKI'].forEach(function (k) { if (dd[k]) out[k] = dd[k]; });
        out['Serahkan Buku sekarang? (opsional)'] = dd.oc_buku ? Y : T;
        if (dd.oc_buku) ['Judul Buku', 'ISBN', 'Penerbit'].forEach(function (k) { if (dd[k]) out[k] = dd[k]; });
        if (dd['Catatan untuk Tim Verifikator']) out['Catatan untuk Tim Verifikator'] = dd['Catatan untuk Tim Verifikator'];
        var lamp = {}, ambil = function (t, ok) { if (ok && (st.lamp[t] || []).length) lamp[t] = st.lamp[t].map(function (f) { return f.id; }); };
        ambil('Unggah LoA', dd.oc_art && dd.oc_st !== 'Sudah terbit'); ambil('Unggah Sertifikat HKI', dd.oc_hki); ambil('Unggah File Buku atau Cover', dd.oc_buku); ambil('Unggah Laporan Progress Jurnal', dd.oc_rj);
        return run('kirimLuaran176', 'outcome', d.reg, out, lamp);
      }
    });
  }).catch(gagal);
}
function ocPilih176() {
  kumpul176(); var d = H176().data;
  tampil176('ocA176', !!d.oc_art); tampil176('ocH176', !!d.oc_hki); tampil176('ocB176', !!d.oc_buku); tampil176('ocR176', !!d.oc_rj);
  tampil176('ocL176', !!d.oc_art && d.oc_st === 'Accepted (LoA)'); tampil176('ocT176', !!d.oc_art && d.oc_st === 'Sudah terbit');
}

/* =================== 5. PERBAIKAN PER BUTIR =================== */
function halPb176(jenis, reg, kode) {
  if (!kode) { setMain('<div class="kosong">Kode perbaikan tidak ditemukan. Buka dari Beranda.</div>'); return; }
  run('bukaPb176', kode).then(function (d) {
    var st = H176(); st.info = d; st.kunci = '';
    if (d.nilai && !st.isiLama) { st.isiLama = 1; Object.keys(d.nilai).forEach(function (t) { if (!(t in st.data)) st.data[t] = d.nilai[t]; }); }
    var tipe = function (x) {
      var t = x.t, lbl = t;
      if (x.tipe === 'para' || x.tipe === 'ring') return ta176(t, lbl, true, x.tipe === 'para' ? 8 : 4);
      if (x.tipe === 'sj') return '<label class="f">' + h(lbl) + wj176() + sel176(t, d.pilSJ, '', true, lbl, ' onchange="kumpul176();cekSj176(\'' + h(t) + '\')"') + '</label>' + sjKunci176(d) + '<div class="sjw176"></div>';
      if (x.tipe === 'hki') return '<label class="f">' + h(lbl) + wj176() + sel176(t, d.jenisHki, '', true, lbl) + '</label>';
      if (x.tipe === 'yt') return radio176(t, lbl, ['Sudah', 'Belum'], true, 'pbAp176()');
      if (x.tipe === 'tgl' || x.tipe === 'tglopsi') return inp176(t, lbl, x.tipe === 'tgl', ' type="date"');
      if (x.tipe === 'url') return inp176(t, lbl, true, ' type="url" placeholder="https://"');
      if (x.tipe === 'urlopsi' || x.tipe === 'opsi') return inp176(t, lbl, false, x.tipe === 'urlopsi' ? ' type="url" placeholder="https://"' : '');
      return inp176(t, lbl, true);
    };
    var semua = '<div class="ringkas176" style="margin-bottom:12px">' + d.semua.map(function (x) { return '<div><span>' + h(x.butir) + '</span><span>' + (x.kode === d.kode ? '<b style="color:#B3261E">✎ diperbaiki di halaman ini</b>' : x.status === 'Menunggu perbaikan' ? '<span class="st err">perlu diperbaiki</span>' : '🔒 ' + h(x.status)) + '</span></div>'; }).join('') + '</div>';
    var isi = d.isian.map(tipe).join('') + (d.butir === 'Artikel Populer' ? '<div id="pbApB176">' + radio176(JUDUL_AP176, 'Apakah Anda setuju Artikel Populer ini diterbitkan di SIPENA?', [['Ya', 'Ya, terbitkan di Portal SIPENA setelah diverifikasi'], ['Tidak', 'Tidak, cukup disimpan (tidak tampil di portal)']], true) + '</div>' : '') +
      (d.up ? up176(d.up, 'File perbaikan: ' + d.butir, /keuangan/i.test(d.butir) ? 'excel' : /HKI|LoA|Logbook|Laporan Lengkap|Pernyataan|Progress/i.test(d.up) ? 'pdf' : 'semua', true, '', /Sertifikat HKI/.test(d.up) ? bacaHki176 : null) + (/Sertifikat HKI/.test(d.up) ? '<div id="hkibaca176"></div>' : '') : '');
    stepper176({
      judul: 'Perbaikan: ' + d.butir, sub: h(d.judul) + ' · No. Reg ' + h(d.reg),
      atas: '<div class="note err" style="margin-top:10px"><b>Alasan penolakan:</b> ' + h(d.alasan) + '</div><div class="muted" style="font-size:12.5px;margin-top:6px">Hanya butir yang ditolak yang diperbaiki; butir lain terkunci. File lama butir ini diganti dan dihapus permanen setelah perbaikan diterima SIPENA.</div>',
      bag: [{ judul: 'Perbaiki butir', html: semua + isi, saatBuka: pbAp176 }, { judul: 'Periksa & Kirim', html: '<div id="ring176"></div>', saatBuka: function () { ada('ring176').innerHTML = ringkasan176(); } }],
      tombolKirim: 'Kirim Perbaikan',
      kirim: function () {
        var dd = kumpul176(), out = {}; Object.keys(dd).forEach(function (t) { var el = document.querySelector('#h176 [data-t="' + t.replace(/"/g, '\\"') + '"]'); if (el && el.closest('[data-sembunyi="1"]')) return; out[t] = dd[t]; });
        var lamp = {}; if (d.up && (st.lamp[d.up] || []).length) lamp[d.up] = st.lamp[d.up].map(function (f) { return f.id; });
        return run('kirimPb176', d.kode, out, lamp);
      }
    });
  }).catch(gagal);
}
function pbAp176() { kumpul176(); var v = H176().data['Apakah Artikel Populer ini sudah diterbitkan?']; if (ada('pbApB176')) tampil176('pbApB176', v === 'Belum'); }

/* =================== 6. SURAT IZIN & SURAT TUGAS =================== */
function halSurat176(jenis, reg) {
  if (!reg) { toast('Pilih penelitian terlebih dahulu.', true); buka('pajukan'); return; }
  run('bukaSurat176', reg).then(function (d) {
    var st = H176(); st.info = d; st.kunci = jenis + '-' + d.reg; pulihDraf176(st.kunci, null);
    var tim = '<div class="f"><div style="margin-bottom:4px">' + (jenis === 'izin' ? 'Anggota yang ikut (pilih dari tim)' : 'Nama yang ditugaskan (pilih dari tim)') + (jenis === 'tugas' ? wj176() : '') + '</div>' +
      d.tim.map(function (n, i) { return '<label style="display:flex;gap:8px;align-items:center;font-weight:400;margin-bottom:6px"><input type="checkbox" class="tim176" value="' + h(n) + '" onchange="timSurat176(\'' + jenis + '\')"' + ((st.data._tim || []).indexOf(n) >= 0 ? ' checked' : '') + '> ' + h(n) + (i === 0 ? ' <span class="muted">(ketua)</span>' : '') + '</label>'; }).join('') + '</div>';
    var isi = jenis === 'izin' ? '<div class="grid2">' + inp176('Instansi Tujuan', 'Instansi Tujuan', true) + inp176('Lokasi Penelitian', 'Lokasi Penelitian', true) + '</div>' + ta176('Alamat Instansi Tujuan', 'Alamat Instansi Tujuan', true, 2) +
      inp176('Waktu Penelitian (contoh: Juni s.d. Agustus 2027)', 'Waktu Penelitian (contoh: Juni s.d. Agustus 2027)', true) + tim + ta176('Keperluan / Data yang Dibutuhkan', 'Keperluan / Data yang Dibutuhkan', false, 3) + up176('Upload Proposal Penelitian (PDF)', 'Proposal Penelitian', 'pdf', false)
      : tim + ta176('Tujuan / Keperluan Tugas', 'Tujuan / Keperluan Tugas', true, 3) + '<div class="grid2">' + inp176('Lokasi Tugas', 'Lokasi Tugas', true) + inp176('Tanggal Mulai', 'Tanggal Mulai', true, ' type="date"') + inp176('Tanggal Selesai', 'Tanggal Selesai', true, ' type="date"') + '</div>';
    stepper176({
      judul: jenis === 'izin' ? 'Permohonan Surat Izin Penelitian' : 'Permohonan Surat Tugas Penelitian', sub: h(d.judul) + ' · No. Reg ' + h(d.reg),
      bag: [{ judul: 'Isian', html: isi, cek: function () { return jenis === 'tugas' && !(H176().data._tim || []).length ? ['Pilih minimal satu nama yang ditugaskan.'] : []; } }, { judul: 'Periksa & Kirim', html: '<div id="ring176"></div>', saatBuka: function () { kumpul176(); var dd = H176().data; dd[jenis === 'izin' ? 'Nama Anggota yang Ikut (satu nama per baris)' : 'Nama yang Ditugaskan (satu nama per baris, dengan gelar)'] = (dd._tim || []).join('\n'); ada('ring176').innerHTML = ringkasan176(Object.keys(dd).filter(function (k) { return k.charAt(0) !== '_'; })); } }],
      tombolKirim: 'Kirim Permohonan',
      kirim: function () {
        var dd = kumpul176(), out = {}; Object.keys(dd).forEach(function (k) { if (k.charAt(0) !== '_') out[k] = dd[k]; });
        out[jenis === 'izin' ? 'Nama Anggota yang Ikut (satu nama per baris)' : 'Nama yang Ditugaskan (satu nama per baris, dengan gelar)'] = (dd._tim || []).join('\n');
        var lamp = {}; Object.keys(st.lamp).forEach(function (t) { lamp[t] = st.lamp[t].map(function (f) { return f.id; }); });
        return run('kirimSurat176', jenis, d.reg, out, lamp);
      }
    });
  }).catch(gagal);
}
function timSurat176() { H176().data._tim = [].map.call(document.querySelectorAll('.tim176:checked'), function (x) { return x.value; }); simpanDrafNanti176(); }
/* Ajukan Surat: hanya Surat Izin & Surat Tugas, penelitian dipilih dari daftar sendiri */
VIEWS.pajukan = function () {
  loading();
  dataPeneliti().then(function (d) {
    var rw = (d.penelitian || []).filter(function (r) { return r.No_Registrasi; });
    setMain('<div class="stack"><div class="card"><h2 class="sec" style="margin-top:0">Ajukan Surat</h2><p class="muted" style="margin:0 0 10px;font-size:13px">Pilih penelitian Anda, lalu pilih jenis surat. Permohonan langsung masuk ke Tim Puslitpen.</p>' +
      '<label class="f" style="max-width:640px">Penelitian<select class="i" id="reg176">' + opsi([], '', 'Pilih penelitian…') + rw.map(function (r) { return '<option value="' + h(r.No_Registrasi) + '">' + h((r.Tahun || '') + ' · ' + String(r.Revisi_Judul || r.Judul || '').substring(0, 90) + ' · ' + r.No_Registrasi) + '</option>'; }).join('') + '</select></label>' +
      '<div class="grid" style="margin-top:12px"><button class="card lift link-card" style="text-align:left;cursor:pointer" data-tanpa-sibuk="1" onclick="var r=$(\'reg176\').value;if(!r){toast(\'Pilih penelitian terlebih dahulu.\',true);return}hal176(\'izin\',r)"><strong>Surat Izin Penelitian</strong><span class="muted">Untuk izin ke instansi atau lokasi penelitian</span><span style="color:var(--aksen);font-weight:600;font-size:13px">Isi permohonan →</span></button>' +
      '<button class="card lift link-card" style="text-align:left;cursor:pointer" data-tanpa-sibuk="1" onclick="var r=$(\'reg176\').value;if(!r){toast(\'Pilih penelitian terlebih dahulu.\',true);return}hal176(\'tugas\',r)"><strong>Surat Tugas Penelitian</strong><span class="muted">Untuk ketua dan anggota tim</span><span style="color:var(--aksen);font-weight:600;font-size:13px">Isi permohonan →</span></button></div></div></div>');
  }).catch(gagal);
};

/* =================== 7. MENU & BERANDA =================== */
(function () {
  var i = MENU_PENELITI.map(function (m) { return m[0]; }).indexOf('ppenelitian');
  if (MENU_PENELITI.map(function (m) { return m[0]; }).indexOf('pkonfirmasi') < 0) MENU_PENELITI.splice(i + 1, 0, ['pkonfirmasi', 'Konfirmasi Kelulusan']);
  var j = MENU_ADMIN.map(function (m) { return m[0]; }).indexOf('pengajuan');
  if (MENU_ADMIN.map(function (m) { return m[0]; }).indexOf('penerima') < 0) MENU_ADMIN.splice(j + 1, 0, ['penerima', 'Penerima & Konfirmasi']);
  var asliMenu = gambarMenu;
  gambarMenu = function () {
    if (S.menu === MENU_PENELITI) {
      var simpan = S.menu; S.menu = MENU_PENELITI.filter(function (m) { return m[0] !== 'pkonfirmasi' || (S.kel176 && S.kel176.tampilMenu); });
      try { asliMenu(); } finally { S.menu = simpan; }
      if (!S.kel176 && !S.kel176Muat && !S.lihat) { S.kel176Muat = 1; run('infoKel176').then(function (r) { S.kel176 = r; S.kel176Muat = 0; if (r.tampilMenu) gambarMenu(); }).catch(function () { S.kel176Muat = 0; }); }
      return;
    }
    asliMenu();
  };
  VIEWS.pkonfirmasi = function () { hal176('kelulusan', ''); };
  var asliBer = VIEWS.pberanda;
  VIEWS.pberanda = function () {
    asliBer();
    if (S.lihat) return;
    run('infoKel176').then(function (r) {
      S.kel176 = r; gambarMenu();
      if (!r.tampilMenu) return;
      var n = 0;
      (function pasang() {
        var v = ada('view'), stk = v && v.querySelector('.stack');
        if (!stk || S.view !== 'pberanda') { if (++n < 40 && S.view === 'pberanda') setTimeout(pasang, 250); return; }
        if (ada('kel176')) return;
        S.selisih176 = (r.periode.serverMs || Date.now()) - Date.now();
        var isi = r.status === 'menunggu' ? '<div class="note" style="margin:6px 0 0">Sudah terkirim (No. Reg ' + h(r.reg) + ') · menunggu verifikasi Tim Puslitpen.</div>'
          : r.status === 'ditolak' ? '<div class="note err" style="margin:6px 0 8px"><b>Ditolak:</b> ' + h(r.alasan) + (r.batasPerbaikan ? '<br>Batas perbaikan: <b>' + h(tglID(r.batasPerbaikan)) + '</b>' : '') + '</div><button class="btn primer" data-tanpa-sibuk="1" onclick="hal176(\'kelulusan\',\'\')">Perbaiki Konfirmasi Kelulusan →</button>'
          : '<div class="muted" style="font-size:13px;margin:4px 0 8px">Bila penelitian Anda dinyatakan lulus di Litapdimas, isi Konfirmasi Kelulusan' + (r.periode.tutupMs ? ' sebelum <b>' + h(tglPanjang176(r.periode.tutupMs)) + '</b>' : '') + '.</div>' + (r.periode.tutupMs ? cd176(r.periode.tutupMs, 'Sisa waktu Konfirmasi Kelulusan') : '') + '<div style="margin-top:8px"><button class="btn primer" data-tanpa-sibuk="1" onclick="hal176(\'kelulusan\',\'\')">Isi Konfirmasi Kelulusan →</button></div>';
        stk.insertAdjacentHTML('afterbegin', '<div class="card" id="kel176" style="border-left:5px solid var(--hijau,#14532D)"><b>🎓 Konfirmasi Kelulusan ' + h(r.periode.tahun) + '</b>' + isi + '</div>');
      })();
    }).catch(function () { });
  };
})();
/* Laporan Antara di Beranda: tombol membuka halaman SIPENA (tautan dari server: #hal176:antara:reg) */

/* =================== 8. ADMIN: PENERIMA & KONFIRMASI =================== */
VIEWS.penerima = function () {
  S.f.pen176 = S.f.pen176 || 'daftar';
  loading();
  run('daftarPenerima176', S.f.pen176Th || '').then(function (d) {
    S.pen176 = d;
    var tab = function (k, l) { return '<button class="tab' + (S.f.pen176 === k ? ' aktif' : '') + '" onclick="S.f.pen176=\'' + k + '\';VIEWS.penerima()">' + l + '</button>'; };
    var hit = { 'Belum konfirmasi': 0, 'Menunggu verifikasi': 0, 'Diterima': 0, 'Ditolak': 0 }; d.rows.forEach(function (r) { hit[r.status] = (hit[r.status] || 0) + 1; });
    var atas = '<div class="bar" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><div class="tabs" style="margin:0">' + tab('daftar', 'Daftar Penerima') + tab('status', 'Status Konfirmasi') + '</div>' +
      '<label class="f" style="margin:0">Tahun <select class="i" style="width:auto" onchange="S.f.pen176Th=this.value;VIEWS.penerima()">' + opsi(d.tahunList, d.tahun) + '</select></label></div>';
    var isi;
    if (S.f.pen176 === 'daftar') {
      isi = '<div class="card" style="margin-bottom:12px;background:#F6FAF6"><b>Impor daftar penerima Litapdimas ' + h(d.tahun) + '</b><div class="muted" style="font-size:13px;margin:4px 0 10px">File Excel atau PDF dari Litapdimas. Kolom yang dibaca: No, No. Registrasi, Pengusul, Judul, Klaster (kolom lain diabaikan). Unggah ulang: baris baru ditambahkan, yang belum konfirmasi diperbarui, yang sudah konfirmasi tidak diubah (perbedaan ditandai).</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input type="file" id="imp176" accept=".xlsx,.xls,.pdf"><button class="btn primer" onclick="impor176(this)">Impor</button></div><div id="imphasil176" style="margin-top:10px"></div></div>' +
        '<div class="muted" style="font-size:12.5px;margin-bottom:8px">Cocok (nama pengusul ↔ Data Peneliti): ✓ satu orang · ? lebih dari satu · ✗ tidak ditemukan. Kepastian didapat saat ketua mengisi No. Registrasi dengan akunnya.</div>' +
        '<div class="tbl-wrap"><table class="t"><thead><tr><th>No</th><th>No. Registrasi</th><th>Pengusul</th><th>Judul</th><th>Klaster</th><th>Cocok</th><th></th></tr></thead><tbody>' +
        (d.rows.map(function (r) { return '<tr><td>' + h(r.no) + '</td><td>' + h(r.reg) + '</td><td>' + h(r.pengusul) + (r.akun ? '<br><span class="muted" style="font-size:12px">akun: ' + h(r.akun) + '</span>' : '') + '</td><td style="min-width:260px">' + h(r.judul) + (r.catatan ? '<br><span class="st warn">' + h(r.catatan) + '</span>' : '') + '</td><td>' + h(r.klaster) + (r.klasterSipena ? '' : '<br><span class="st err">tidak cocok dengan Klaster & Dana</span>') + (r.dana ? '<br><span class="muted">' + h(rupiah176(r.dana)) + '</span>' : '') + '</td><td style="text-align:center;font-weight:700">' + h(r.cocok) + '</td><td>' + (r.status === 'Belum konfirmasi' ? '<button class="btn kecil bahaya" onclick="hapusPen176(\'' + h(r.id) + '\')">Hapus</button>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="7" class="muted">Belum ada daftar penerima tahun ini.</td></tr>') + '</tbody></table></div>';
    } else {
      isi = '<div class="bar" style="flex-wrap:wrap;gap:8px">' + Object.keys(hit).map(function (k) { return '<span class="st ' + ({ 'Belum konfirmasi': 'err', 'Menunggu verifikasi': 'warn', 'Diterima': 'ok', 'Ditolak': 'err' }[k]) + '">' + h(k) + ': ' + hit[k] + '</span>'; }).join('') +
        '<button class="btn primer" onclick="ingat176(this)">✉ Kirim pengingat ke yang belum konfirmasi</button></div>' +
        '<div class="muted" style="font-size:12.5px;margin:6px 0 10px">Periode: ' + (d.periode.dibuka ? '<b style="color:#1E7B45">DIBUKA</b>' : '<b style="color:#B3261E">DITUTUP</b>') + (d.periode.tutup ? ' · batas ' + h(d.periode.tutup) : '') + ' · ubah di Pengaturan → Periode Penyerahan.</div>' +
        '<div class="tbl-wrap"><table class="t"><thead><tr><th>No. Registrasi</th><th>Pengusul</th><th>Status</th><th>Waktu</th></tr></thead><tbody>' +
        d.rows.map(function (r) { return '<tr><td>' + h(r.reg) + '</td><td>' + h(r.pengusul) + (r.email ? '' : '<br><span class="muted" style="font-size:12px">belum ada akun</span>') + '</td><td>' + st(r.status === 'Menunggu verifikasi' ? 'Menunggu' : r.status === 'Diterima' ? 'Disetujui' : r.status) + '</td><td>' + h(r.waktu || '-') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    setMain('<div class="stack">' + atas + '<div class="card">' + isi + '</div></div>');
  }).catch(gagal);
};
function impor176(btn) {
  var inp = ada('imp176'), f = inp && inp.files[0];
  if (!f) { toast('Pilih file Excel atau PDF.', true); return; }
  if (f.size > 10 * 1024 * 1024) { toast('Ukuran file melebihi 10 MB.', true); return; }
  var rd = new FileReader();
  rd.onload = function () {
    run('imporPenerima176', S.pen176.tahun, { nama: f.name, mime: f.type, b64: b64DariBuffer(rd.result) }).then(function (r) {
      ada('imphasil176').innerHTML = '<div class="note ok">Selesai: ' + r.baru + ' baru · ' + r.diperbarui + ' diperbarui · ' + r.tetap + ' sudah konfirmasi (tidak diubah)' + (r.beda.length ? ' · ' + r.beda.length + ' berbeda (ditandai)' : '') + (r.tidakLengkap ? ' · ' + r.tidakLengkap + ' baris tidak lengkap tidak disimpan' : '') + '.</div>' + (r.galat.length ? '<div class="note warn" style="margin-top:6px">' + r.galat.map(h).join('<br>') + '</div>' : '');
      setTimeout(VIEWS.penerima, 1800);
    }).catch(gagal);
  };
  rd.readAsArrayBuffer(f);
}
function hapusPen176(id) { if (!confirm('Hapus baris penerima ini?')) return; run('hapusPenerima176', id).then(function () { toast('Dihapus.'); VIEWS.penerima(); }).catch(gagal); }
function ingat176(btn) {
  var n = (S.pen176.rows || []).filter(function (r) { return r.status === 'Belum konfirmasi'; }).length;
  if (!n) { toast('Semua penerima sudah konfirmasi.'); return; }
  if (!confirm('Kirim email pengingat ke ' + n + ' penerima yang belum konfirmasi?')) return;
  run('ingatkanKonfirmasi176', S.pen176.tahun, []).then(function (r) { toast(r.terkirim + ' email pengingat terkirim' + (r.gagal.length ? ' · ' + r.gagal.length + ' tidak terkirim' : '') + '.'); }).catch(gagal);
}

/* =================== 9. PENGATURAN: Aplikasi · Periode Penyerahan · Status jurnal klaster =================== */
(function () {
  var asli = VIEWS.pengaturan;
  VIEWS.pengaturan = function () {
    if (S.f.set === 'periode') { tabPeriode176(); return; }
    asli();
    var n = 0;
    (function rapikan() {
      var tabs = document.querySelector('#view .tabs');
      if (!tabs) { if (++n < 40) setTimeout(rapikan, 200); return; }
      tabsPengaturan176(tabs);
      if (S.f.set === 'app') {
        var m = 0;
        (function sembunyi() {
          var c = ada('setv'); if (!c || !c.querySelector('#fla')) { if (++m < 50) setTimeout(sembunyi, 200); return; }
          ['fla', 'flu', 'fv154'].forEach(function (id) { var x = ada(id); if (x) x.style.display = 'none'; });
          ['buatFormKel', 'perbaruiFrj', 'perbaruiF119', 'pasangKaUI'].forEach(function (fn) { var b = c.querySelector('button[onclick^="' + fn + '"]'); if (b) { var k = b.closest('.card'); if (k) k.style.display = 'none'; } });
          var b132 = c.querySelector('#f132-btn'); if (b132) b132.style.display = 'none';
          if (!ada('app176')) c.insertAdjacentHTML('afterbegin', '<div class="note ok" id="app176" style="margin-bottom:14px">Sejak v1.76 semua penyerahan (Konfirmasi Kelulusan, Laporan Antara, Output, Outcome, Perbaikan, Surat Izin & Tugas) diisi langsung di halaman SIPENA. Google Form sudah ditutup; isian lama tetap tersimpan.</div>');
        })();
      }
    })();
  };
})();
function tabsPengaturan176(tabs) {
  tabs.querySelectorAll('.tab').forEach(function (b) { if (/Aplikasi/.test(b.textContent)) b.textContent = 'Aplikasi'; });
  if (!tabs.querySelector('[data-p176]')) tabs.insertAdjacentHTML('beforeend', '<button class="tab' + (S.f.set === 'periode' ? ' aktif' : '') + '" data-p176="1" onclick="S.f.set=\'periode\';VIEWS.pengaturan()">Periode Penyerahan</button>');
}
function tabPeriode176() {
  S.f.set = 'periode';
  setMain('<div class="tabs" id="tabs176"></div><div id="setv" class="card"><div class="muted">Memuat…</div></div>');
  var t = ['tahun', 'Tahun Anggaran', 'klaster', 'Klaster & Dana', 'ref', 'Daftar Referensi', 'ttd', 'Master Penandatangan', 'akses', 'Akses & Folder', 'unduhan', 'Portal Publik', 'app', 'Aplikasi', 'prodi', 'Fakultas & Program Studi', 'wajib', 'Wajib Lengkap', 'cetak', 'Cetak Laporan'];
  var html = ''; for (var i = 0; i < t.length; i += 2) html += '<button class="tab" onclick="S.f.set=\'' + t[i] + '\';VIEWS.pengaturan()">' + t[i + 1] + '</button>';
  ada('tabs176').innerHTML = html + '<button class="tab aktif" data-p176="1">Periode Penyerahan</button>';
  run('periodePenyerahan176').then(function (d) {
    var k = d.kelulusan;
    ada('setv').innerHTML = '<h2 class="sec" style="margin-top:0">Konfirmasi Kelulusan</h2>' +
      '<div class="form-grid" id="per176"><label class="f">Tahun 🔒<input class="i" readonly style="background:#EEF0EC" value="' + h(k.buka ? k.tahun : '(otomatis dari tanggal dibuka)') + '"></label>' +
      '<label class="f">Mode<select class="i" id="perMode">' + opsi([['OTOMATIS'], ['BUKA'], ['TUTUP']].map(function (x) { return x[0]; }), k.mode) + '</select></label>' +
      '<label class="f">Dibuka mulai<input class="i" type="date" id="perBuka" value="' + h(k.buka) + '"></label><label class="f">Batas (sampai pukul 23.59 WIB)<input class="i" type="date" id="perTutup" value="' + h(k.tutup) + '"></label></div>' +
      '<div class="muted" style="font-size:12.5px;margin:4px 0 10px">Tahun otomatis mengikuti tanggal "Dibuka mulai". Tanpa tanggal dibuka, Konfirmasi Kelulusan tertutup. OTOMATIS: dibuka dan ditutup sesuai tanggal. BUKA/TUTUP: langsung, tanpa melihat batas. Saat ini: ' + (k.dibuka ? '<b style="color:#1E7B45">DIBUKA</b>' : '<b style="color:#B3261E">DITUTUP</b>') + '. Menu dan kartu Konfirmasi Kelulusan di akun peneliti hanya tampil selama periode ini (dan untuk perbaikan sampai batasnya).</div>' +
      '<button class="btn primer" onclick="simpanPer176(this)">Simpan</button>' +
      '<hr style="margin:18px 0;border:0;border-top:1px solid var(--garis)"><h2 class="sec">Penyerahan lainnya</h2><div class="muted" style="font-size:13px">' +
      (d.output ? 'Output ' + h(d.output.tahun || '') + ': ' + (d.output.dibuka ? '<b style="color:#1E7B45">dibuka</b>' : '<b>ditutup/belum dibuka</b>') + (d.output.batas ? ' · batas ' + h(d.output.batas) : '') + '<br>' : '') + h(d.catatan) + '</div>';
  }).catch(gagal);
}
function simpanPer176(btn) {
  run('simpanPeriode176', { mode: v176('#perMode'), buka: v176('#perBuka'), tutup: v176('#perTutup') }).then(function () { toast('Periode Konfirmasi Kelulusan disimpan.'); setTimeout(tabPeriode176, 900); }).catch(gagal);
}
(function () {
  var asli = formKlaster;
  formKlaster = function (k) {
    asli(k);
    var f = ada('fkl'); if (!f) return;
    var pil = ['Scopus Q1', 'Scopus Q2', 'Scopus Q3', 'Scopus Q4', 'Scopus Non Q', 'WoS', 'Sinta 1', 'Sinta 2', 'Sinta 3', 'Sinta 4', 'Sinta 5', 'Sinta 6', 'Non Sinta', 'Lainnya'];
    var ada0 = String((k && k.Status_Jurnal_Diminta) || '').split(/\s*;\s*/).filter(String);
    f.insertAdjacentHTML('beforeend', '<div class="f" style="grid-column:1/-1"><div style="margin-bottom:4px">Status jurnal yang diminta (Outcome artikel) <span class="muted" style="font-weight:400">· boleh lebih dari satu</span></div>' +
      '<input type="hidden" data-k="Status_Jurnal_Diminta" id="sjd176" value="' + h(ada0.join('; ')) + '"><div style="display:flex;flex-wrap:wrap;gap:4px 14px">' +
      pil.map(function (p) { return '<label style="display:inline-flex;gap:6px;align-items:center;font-weight:400"><input type="checkbox" class="sjd176" value="' + h(p) + '"' + (ada0.indexOf(p) >= 0 ? ' checked' : '') + ' onchange="ada(\'sjd176\').value=[].map.call(document.querySelectorAll(\'.sjd176:checked\'),function(x){return x.value}).join(\'; \')"> ' + h(p) + '</label>'; }).join('') +
      '</div><div class="muted" style="font-size:12px;margin-top:4px">Ditampilkan terkunci di samping Status Jurnal pada Serahkan Output (Bukti Submit) dan Serahkan Outcome (Artikel). Bila berbeda, peneliti melihat peringatan tetapi tetap bisa mengirim.</div></div>');
  };
})();

/* =================== v1.94: Multi indeks artikel — Scopus · WoS · Sinta (satu artikel boleh beberapa indeks) =================== */
var IX194 = { sc: ['Q1', 'Q2', 'Q3', 'Q4', 'Non Q'], wos: ['SCIE', 'SSCI', 'AHCI', 'ESCI'], si: ['1', '2', '3', '4', '5', '6'] };
function ix194Pecah(v) {   // "Scopus Q2; WoS ESCI; Sinta 2; DOAJ" → {sc:'Q2', wosAda:true, wos:'ESCI', si:'2', lain:['DOAJ']}
  var o = { sc: '', wos: '', wosAda: false, si: '', lain: [] };
  String(v || '').split(/\s*;\s*/).forEach(function (p) {
    p = String(p).trim(); if (!p) return;
    var m;
    if (/^scopus/i.test(p)) { m = p.match(/\bq\s*([1-4])\b/i); o.sc = m ? 'Q' + m[1] : 'Non Q'; return; }
    if (/\bwos\b|web of science|^(scie|ssci|ahci|esci)$/i.test(p)) { o.wosAda = true; m = p.match(/\b(scie|ssci|ahci|esci)\b/i); if (m) o.wos = m[1].toUpperCase(); return; }
    if ((m = p.match(/^sinta\s*-?\s*([1-6])$/i)) || (m = p.match(/^s\s*([1-6])$/i))) { o.si = m[1]; return; }
    o.lain.push(p);
  });
  return o;
}
function ix194Gabung(o) {
  var b = [];
  if (o.sc) b.push('Scopus ' + o.sc);
  if (o.wosAda) b.push(o.wos ? 'WoS ' + o.wos : 'WoS');
  if (o.si) b.push('Sinta ' + o.si);
  return b.concat(o.lain || []).join('; ');
}
function css194() {
  if (ada('css194')) return;
  var st = document.createElement('style'); st.id = 'css194';
  st.textContent = '.ix194{display:grid;gap:8px;margin-top:6px}.ix194-g{border:1px solid var(--garis,#dfe5e1);border-radius:12px;padding:8px 12px}.ix194-g.on{border-color:#2f7d4f;background:#f4faf6}' +
    '.ix194-h{display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer;margin:0}.ix194-h input{width:17px;height:17px;accent-color:#144d2c;margin:0}' +
    '.ix194-l{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px 25px}.ix194-g:not(.on) .ix194-l{display:none}' +
    '.ix194-l label{border:1px solid #cfd8d2;border-radius:999px;padding:4px 12px;font-size:13px;cursor:pointer;background:#fff;margin:0;font-weight:500}.ix194-l input{display:none}' +
    '.ix194-l label:has(input:checked){background:#144d2c;color:#fff;border-color:#144d2c;font-weight:700}' +
    '.ix194-lain{display:flex;flex-direction:column;gap:4px;font-size:13px;margin:0}.ix194-lain .i{width:100%;max-width:560px;box-sizing:border-box}' +
    '.ix194-b{display:inline-block;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:700;margin:2px 4px 2px 0}' +
    '.ix194-b.sc{background:#fde7d6;color:#9a3f05}.ix194-b.wos{background:#e6ddff;color:#5020b0}.ix194-b.si{background:#d9f1e6;color:#075a44}.ix194-b.ln{background:#eceff1;color:#455a64}';
  document.head.appendChild(st);
}
function ix194Html(pre, v) {
  css194();
  var o = ix194Pecah(v);
  var grup = function (k, judul, on, pil, nilai, fmt) {
    return '<div class="ix194-g' + (on ? ' on' : '') + '" id="' + pre + '-g' + k + '"><label class="ix194-h"><input type="checkbox" id="' + pre + '-c' + k + '"' + (on ? ' checked' : '') + ' onchange="ix194Tg(this)"> ' + judul + '</label><div class="ix194-l">' +
      pil.map(function (x) { return '<label><input type="radio" name="' + pre + '-r' + k + '" value="' + h(x) + '"' + (nilai === x ? ' checked' : '') + '><span>' + h(fmt(x)) + '</span></label>'; }).join('') + '</div></div>';
  };
  return '<div class="ix194" id="' + pre + '-ix">' +
    grup('sc', 'Scopus', !!o.sc, IX194.sc, o.sc, function (x) { return x === 'Non Q' ? 'Non-Q' : x; }) +
    grup('wos', 'Web of Science (WoS)', o.wosAda, IX194.wos, o.wos, function (x) { return x; }) +
    grup('si', 'Sinta', !!o.si, IX194.si, o.si, function (x) { return 'Sinta ' + x; }) +
    '<label class="ix194-lain">Indeks lain (opsional)<input class="i" id="' + pre + '-lain" value="' + h(o.lain.join('; ')) + '" placeholder="misalnya DOAJ, Copernicus, Non Sinta"></label></div>';
}
function ix194Tg(c) { c.closest('.ix194-g').classList.toggle('on', c.checked); }
function ix194Ada(pre) { return ada(pre + '-ix'); }
function ix194Baca(pre) {
  var r = function (k) { var e = document.querySelector('input[name="' + pre + '-r' + k + '"]:checked'); return e ? e.value : ''; };
  var c = function (k) { return ada(pre + '-c' + k) && $(pre + '-c' + k).checked; };
  var l = ada(pre + '-lain') ? $(pre + '-lain').value : '';
  return ix194Gabung({ sc: c('sc') ? (r('sc') || 'Non Q') : '', wosAda: c('wos'), wos: c('wos') ? r('wos') : '', si: c('si') ? r('si') : '',
    lain: String(l).split(/\s*;\s*/).map(function (x) { return x.trim(); }).filter(String) });
}
function ix194Kurang(pre) {
  var c = ada(pre + '-csi') && $(pre + '-csi').checked, r = document.querySelector('input[name="' + pre + '-rsi"]:checked');
  return c && !r ? 'tingkat Sinta (1–6)' : '';
}
function ix194Label(v) {
  css194();
  var o = ix194Pecah(v), b = [];
  if (o.sc) b.push(['Scopus ' + (o.sc === 'Non Q' ? 'Non-Q' : o.sc), 'sc']);
  if (o.wosAda) b.push([o.wos ? 'WoS ' + o.wos : 'WoS', 'wos']);
  if (o.si) b.push(['Sinta ' + o.si, 'si']);
  o.lain.forEach(function (x) { b.push([x, 'ln']); });
  return b.map(function (x) { return '<span class="ix194-b ' + x[1] + '">' + h(x[0]) + '</span>'; }).join('');
}
/* =================== akhir v1.94 =================== */
/* Nama tampilan: Publikasi Ilmiah dan Pendampingan Rumah Jurnal */
;(function () {
  var A = 'Pendampingan Rumah Jurnal',
      B = 'Publikasi Ilmiah dan Pendampingan Rumah Jurnal';
  function ubah(t) {
    var p = t.parentNode;
    if (!p || /^(OPTION|TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName)) return;
    var v = t.nodeValue;
    if (v.indexOf(A) > -1 && v.indexOf(B) < 0) t.nodeValue = v.split(A).join(B);
  }
  function sapu(n) {
    if (n.nodeType === 3) return ubah(n);
    if (n.nodeType !== 1) return;
    var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), t;
    while ((t = w.nextNode())) ubah(t);
  }
  function mulai() {
    sapu(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') ubah(m.target);
        else m.addedNodes.forEach(sapu);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) mulai(); else document.addEventListener('DOMContentLoaded', mulai);
})();
