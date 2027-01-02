/* SIPENA portal v1.90 — kode (dipisah dari index.html) */
var D = null, K = 'home', SJF = '', Y = '', Q = '', SD = '', JP = '', OPEN = {}, HAL = 1, PER = 15, JN193 = '';   // v1.93: JN193 = saring jenis kegiatan
var LBL = { penelitian: 'Penelitian', hki: 'HKI', artikel: 'Artikel Jurnal', pb: 'Policy Brief & Artikel Populer' };
/* v1.21: menu Download */
var SUB = [['kontrak', '📄', 'Unduh Kontrak', 'Kontrak (SPP) bertanda tangan'], ['sk', '📜', 'Unduh SK Rektor', 'SK penetapan penerima bantuan'], ['format', '📁', 'Unduh Format Laporan', 'Format & panduan laporan']];
var DDON = '', KY = '', KQ = '', BUKA = {}, PGI = '', PGQ = '';   // v1.57: PGI = pengumuman yang dibuka
/* v1.61: alamat rapi tanpa # — sipena.ar-raniry.ac.id/penelitian, /dosen/nama, /pengumuman/kode, /download/… */
var BASE = document.querySelector('base') ? new URL(document.baseURI).pathname : location.pathname.replace(/[^\/]*$/, '');
var JALUR = { home: '', penelitian: 'penelitian', hki: 'hki', artikel: 'artikel', pb: 'policy-brief', peneliti: 'dosen', rekap: 'rekap', pengumuman: 'pengumuman', download: 'download', kontrak: 'download/kontrak', sk: 'download/sk', format: 'download/format' };
function kunciDariJalur(j) { for (var k in JALUR) if (JALUR[k] === j) return k; return null; }
function hrefK(k) { return BASE + (JALUR[k] != null ? JALUR[k] : k); }
function kunciSah(k) { return !!(k && (LBL[k] || k === 'home' || k === 'rekap' || k === 'peneliti' || k === 'pengumuman' || k === 'download' || SUB.some(function (s) { return s[0] === k; }))); }
function segJalur() {
  var j = location.pathname.indexOf(BASE) === 0 ? location.pathname.substring(BASE.length) : location.pathname.replace(/^\/+/, '');
  j = j.replace(/\/(index\.html)?$/i, '').replace(/^index\.html$/i, '');
  return j ? j.split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }) : [];
}
(function () {
  var x = (location.hash || '').replace('#', '').split('?')[0], sg = segJalur();
  var k = x && x.indexOf('ke=') !== 0 ? x : (sg[0] === 'dosen' && sg[1] ? '' : (kunciDariJalur(sg.slice(0, 2).join('/')) || kunciDariJalur(sg[0] || '')));
  if (kunciSah(k)) K = k;
})();
var SDL = ['DIPA UIN Ar-Raniry', 'DIPA Kemenag Pusat', 'Mandiri', 'Lainnya'];
document.getElementById('thn').textContent = new Date().getFullYear();
function h(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function d(v) { v = String(v == null ? '' : v).trim(); return v ? h(v) : '-'; }
function muat() {
  var C = window.SIPENA_CFG || {};
  if (!C.API_URL || C.API_URL.indexOf('https://script.google.com/') !== 0) { document.getElementById('main').innerHTML = '<div class="kosong">Alamat server (API_URL) di config.js belum diisi.</div>'; return; }
  fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ fn: '_publik', args: [] }), credentials: 'omit', redirect: 'follow' })
    .then(function (r) { return r.json(); })
    .then(function (j) { if (!j.ok) throw new Error(j.error); D = j.data; D.pg = D.pg || []; Object.keys(LBL).forEach(function (k) { D[k] = D[k] || []; }); D.dl = D.dl || {}; ['kontrak', 'sk', 'fm'].forEach(function (k) { D.dl[k] = D.dl[k] || []; }); document.getElementById('upd').textContent = 'Diperbarui ' + (D.diperbarui || ''); bacaHash(); terapkan(); })
    .catch(function (e) { document.getElementById('main').innerHTML = '<div class="kosong">Data belum dapat dimuat. Coba muat ulang halaman.<br><small>' + h(e.message || e) + '</small></div>'; });
}
muat();
function pilih(k) { DET = null; PGI = ''; PGQ = ''; JN193 = ''; if (k === 'peneliti') { PQ = ''; PF = ''; PP = ''; PI = ''; } DS = ''; DT = ''; K = k; Y = ''; Q = ''; SD = ''; JP = ''; SJF = ''; HAL = 1; DDON = ''; if (k === 'rekap') RF = { f: '', p: '', jn: '', sg: '', d: '', s: '', hit: 'tim', tab: 'r' }; pergi(); }
function kelSD(r) { return SDL.slice(0, 3).indexOf(r.sd) >= 0 ? r.sd : 'Lainnya'; }
function teks(r) { return [r.j, r.k, r.bi, r.jh, r.n, (r.ag || []).join(' '), (r.pl || []).join(' '), (r.kp || []).join(' '), (r.kn || []).join(' '), r.pn, r.pc, r.kw, r.f, r.ps, r.nj, r.doi, r.sd, r.pj, r.ins, r.jp].join(' ').toLowerCase(); }
function saring() {
  var q = Q.toLowerCase();
  return D[K].filter(function (r) { return (q ? teks(r).indexOf(q) >= 0 : (!Y || String(r.t) === Y)) && (K !== 'penelitian' || !SD || kelSD(r) === SD) && (K !== 'penelitian' || !JN193 || (r.jn || 'Penelitian') === JN193) && (K !== 'pb' || !JP || r.jp === JP) && (K !== 'artikel' || !SJF || skL(r).indexOf(SJF) >= 0); })
    .sort(function (a, b) { return String(b.t).localeCompare(String(a.t)); });
}
function render() { renderInti(); ganti(); }   // v1.42: setiap tampilan tercatat di alamat (#…)
/* v1.51.1: pimpinan di beranda — Rektor di samping judul, Ketua LP2M & Koordinator Puslitpen di bawahnya; slot kosong tidak tampil */
var AV_PIM = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#DCE7DF"/><circle cx="32" cy="25" r="11" fill="#9FB3A7"/><path d="M11 64c1-13 10-20 21-20s20 7 21 20z" fill="#9FB3A7"/></svg>';
/* v1.51.3: posisi (y, % naik-/turun+) & ukuran (z, %) foto; bawaan sedikit turun agar ada ruang di atas kepala */
function gayaFotoPim(y, z) { y = isFinite(+y) && y !== '' && y != null ? +y : 4; z = isFinite(+z) && z !== '' && z != null ? +z : 108; return 'object-position:50% 0;transform:translateY(' + y + '%) scale(' + (z / 100) + ')'; }
/* v1.51.4: tinggi menu portal untuk judul kolom yang menempel */
(function () { var f = function () { var hd = document.querySelector('header'); if (hd) document.documentElement.style.setProperty('--hh', hd.offsetHeight + 'px'); }; window.addEventListener('resize', f); window.addEventListener('load', f); setTimeout(f, 0); })();
function heroPimpinan(on) {
  var r = document.getElementById('hrow'), a = document.getElementById('hrek'), b = document.getElementById('hdua');
  if (!r || !a || !b) return;
  var L = on && D && D.pim ? D.pim : [], cari = function (p) { return L.filter(function (x) { return x.p === p; })[0]; };
  var ft = function (x) { return '<div class="pft">' + (x.ft ? '<img src="' + h(x.ft) + '" alt="Foto ' + h(x.n) + '" style="' + gayaFotoPim(x.y, x.z) + '" onerror="this.parentNode.innerHTML=AV_PIM">' : AV_PIM) + '</div>'; };
  var isi = function (x) { return (x.q ? '<div class="pq">' + h(x.q) + '</div>' : '') + (x.s ? '<div class="ps">' + h(x.s) + '</div>' : '') + '<div class="pn">' + h(x.n) + '</div><div class="pj">' + h(x.j) + '</div>'; };
  var rek = cari('rektor'), dua = ['lp2m', 'koor'].map(cari).filter(Boolean);
  r.classList.toggle('ada', !!rek);
  a.innerHTML = rek ? '<div class="prek">' + ft(rek) + '<div>' + isi(rek) + '</div></div>' : '';
  b.className = dua.length ? 'pdua n' + dua.length : '';
  b.innerHTML = dua.map(function (x) { return '<div class="pkc">' + ft(x) + '<div>' + isi(x) + '</div></div>'; }).join('');
}
var HERO0 = null;
function heroPendek(on) {   // v1.45: halaman Profil Dosen memakai banner pendek
  var e = document.querySelector('.hero'); if (!e) return;
  if (HERO0 === null) HERO0 = e.innerHTML;
  if (on === e.classList.contains('pendek') && !DET && !e.getAttribute('data-det')) return;
  e.classList.toggle('pendek', on);
  if (on && DET) { e.classList.add('pendek'); e.innerHTML = '<div class="wrap"><h1>' + ({ pen: 'Penelitian · Pengabdian · Publikasi Ilmiah dan Pendampingan Rumah Jurnal', es: 'Executive Summary', hki: 'HKI', art: 'Artikel Jurnal', pb: 'Policy Brief & Artikel Populer' })[DET.k] + '</h1><p>Data terverifikasi SIPENA · Puslitpen LP2M UIN Ar-Raniry.</p></div>'; e.setAttribute('data-det', '1'); return; }
  if (e.getAttribute('data-det')) { e.removeAttribute('data-det'); e.classList.toggle('pendek', on); e.innerHTML = on ? '<div class="wrap"><h1>Profil Dosen</h1><p>Dosen UIN Ar-Raniry yang penelitian, pengabdian, atau publikasinya tercatat di SIPENA. Klik nama untuk melihat profilnya.</p></div>' : HERO0; return; }
  e.innerHTML = on ? '<div class="wrap"><h1>Profil Dosen</h1><p>Dosen UIN Ar-Raniry yang penelitian, pengabdian, atau publikasinya tercatat di SIPENA. Klik nama untuk melihat profilnya.</p></div>' : HERO0;
}
function renderInti() {
  gambarNav();
  heroPendek(K === 'peneliti' || K === 'dosen' || !!DET);
  heroPimpinan(K === 'home');   // v1.51.1
  var tp0 = document.querySelector('.tip'); if (tp0) tp0.style.display = 'none';
  if (K === 'home') { renderHome(); return; }   // v1.41
  if (K === 'rekap') { renderRekap(); return; }
  if (K === 'pengumuman') { renderPengumuman(); return; }   // v1.57
  if (K === 'peneliti') { renderPeneliti(); return; }   // v1.44
  if (K === 'dosen') { renderDosen(); return; }
  if (DET) { renderDetail(); return; }   // v1.70
  if (!LBL[K]) { renderDl(); return; }
  var list = D[K].filter(function (r) { return (K !== 'penelitian' || !SD || kelSD(r) === SD) && (K !== 'penelitian' || !JN193 || (r.jn || 'Penelitian') === JN193) && (K !== 'pb' || !JP || r.jp === JP) && (K !== 'artikel' || !SJF || skL(r).indexOf(SJF) >= 0); });   // v1.94: angka Tahun mengikuti filter lain
  var th = {}; list.forEach(function (r) { th[r.t] = (th[r.t] || 0) + 1; });
  var html = '<div class="grid">' + Object.keys(LBL).map(function (k) { return '<button class="stat' + (K === k ? ' aktif' : '') + '" onclick="pilih(\'' + k + '\')"><span>' + LBL[k] + '</span><b>' + D[k].length.toLocaleString('id-ID') + '</b><i>terverifikasi</i></button>'; }).join('') + '</div>' +
    '<div class="card"><label class="cari"><span style="white-space:nowrap">Cari ' + LBL[K] + '</span><input id="q" value="' + h(Q) + '" placeholder="judul, nama, atau keyword" oninput="Q=this.value;if(Q)Y=\'\';HAL=1;draw()"></label>' +
    '<div class="pills"><span class="mut" style="font-weight:600;font-size:13px">Tahun:</span><button class="pill' + (!Y ? ' aktif' : '') + '" onclick="Y=\'\';Q=\'\';HAL=1;render()">Semua (' + list.length + ')</button>' +
    Object.keys(th).filter(String).sort().reverse().map(function (t) { return '<button class="pill' + (Y === String(t) ? ' aktif' : '') + '" onclick="Y=\'' + t + '\';Q=\'\';HAL=1;render()">' + t + ' (' + th[t] + ')</button>'; }).join('') + '</div>' +
    (K === 'penelitian' ? '<div class="pills"><span class="mut" style="font-weight:600;font-size:13px">Jenis:</span>' + [''].concat(JNS).map(function (s) { return '<button class="pill' + (JN193 === s ? ' aktif' : '') + '" onclick="JN193=\'' + s + '\';HAL=1;render()">' + (s || 'Semua') + '</button>'; }).join('') + '</div>' : '') +
    (K === 'penelitian' ? '<div class="pills"><span class="mut" style="font-weight:600;font-size:13px">Sumber Dana:</span>' + [''].concat(SDL).map(function (s) {
      return '<button class="pill' + (SD === s ? ' aktif' : '') + '" onclick="SD=\'' + s + '\';HAL=1;render()">' + (s || 'Semua') + '</button>'; }).join('') + '</div>' : '') +
    (K === 'pb' ? '<div class="pills"><span class="mut" style="font-weight:600;font-size:13px">Jenis:</span>' + ['', 'Policy Brief', 'Artikel Populer'].map(function (s) {
      return '<button class="pill' + (JP === s ? ' aktif' : '') + '" onclick="JP=\'' + s + '\';HAL=1;render()">' + (s || 'Semua') + '</button>'; }).join('') + '</div>' : '') +
    (K === 'artikel' ? (function () { var ad = {}; D.artikel.forEach(function (r) { skL(r).forEach(function (k) { ad[k] = (ad[k] || 0) + 1; }); }); return '<div class="pills"><span class="mut" style="font-weight:600;font-size:13px">Status jurnal:</span>' + [''].concat(URUT_SJ.filter(function (k) { return ad[k]; })).map(function (s) {
      return '<button class="pill' + (SJF === s ? ' aktif' : '') + '" onclick="SJF=' + js(s) + ';HAL=1;render()">' + (s ? h(s) + ' (' + ad[s] + ')' : 'Semua') + '</button>'; }).join('') + '</div>'; })() : '') +
    '</div><div id="hasil"></div>';
  document.getElementById('main').innerHTML = html;
  draw();
}
function tombolEv(r) {   // v1.37: Executive Summary & video di samping Abstrak
  return (r && r.es ? '<a class="btnk es" href="' + h(hrefDet('es', kodePen(r))) + '" onclick="keDetail(\'es\',' + js(kodePen(r)) + ');return false">📄 Executive Summary</a>' : '') +   // v1.70: halaman sendiri
    (r && r.vd ? '<a class="btnk vid" target="_blank" rel="noopener" href="' + h(r.vd) + '">▶ Tonton Video</a>' : '') + tombolOc(r);
}
/* v1.53: tombol Outcome (HKI / Artikel Jurnal) yang sudah selesai & terverifikasi → langsung ke Outcome-nya */
var OCX = null;
function indeksOc() {
  if (OCX && OCX.d === D) return OCX.m;
  var m = {}, tambah = function (kat, r) { if (!r || !r.oc || !r.id) return; var x = m[r.oc] = m[r.oc] || { hki: [], artikel: [] }; if (x[kat].indexOf(r.id) < 0) x[kat].push(r.id); };
  ((D && D.hki) || []).forEach(function (r) { tambah('hki', r); });
  ((D && D.artikel) || []).forEach(function (r) { tambah('artikel', r); });
  OCX = { d: D, m: m };
  return m;
}
function tombolOc(r) {
  if (!r || !r.id || !D) return '';
  var x = indeksOc()[r.id];
  if (!x) return '';
  var b = function (kat, ikon, label, ids) { return ids.map(function (id, i) { return '<a class="btnk oc" href="#' + kat + '" title="Lihat ' + label + ' (Outcome) penelitian ini" onclick="keItem(\'' + kat + '\',' + js(id) + ');return false">' + ikon + ' ' + label + (ids.length > 1 ? ' ' + (i + 1) : '') + '</a>'; }).join(''); };
  return b('hki', '🏅', 'HKI', x.hki) + b('artikel', '📰', 'Artikel Jurnal', x.artikel);
}
/* v1.52.2 · v1.53.1: blok logo SIPENA–PUSLITPEN (logo & tulisan satu kesatuan) mengecil + riak saat diklik, lalu ke Home */
function riakBrand(e, el) {
  try {
    var r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * .5, d = document.createElement('span');
    d.className = 'ri'; d.style.width = d.style.height = s + 'px'; d.style.left = (e.clientX - r.left - s / 2) + 'px'; d.style.top = (e.clientY - r.top - s / 2) + 'px';
    el.appendChild(d); setTimeout(function () { d.remove(); }, 600);
    if (navigator.vibrate) navigator.vibrate(12);
  } catch (x) { }
}
function klikBrand(e, el) {
  if (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) return true;   // buka di tab baru tetap boleh
  if (e) e.preventDefault();
  el.classList.remove('klik'); void el.offsetWidth; el.classList.add('klik');
  setTimeout(function () { if (window.D) pilih('home'); else location.href = el.getAttribute('href') || './'; }, 300);
  return false;
}
function tombolAbs(id, ab, kw, r) {
  if (!ab && !kw) return '<div class="aksi"><button class="btnk" disabled style="opacity:.6;cursor:default">Abstrak belum tersedia</button>' + tombolEv(r) + '</div>';
  var o = OPEN[id];
  var kws = String(kw || '').split(/[,;]\s*/).filter(String).map(function (k) { return '<span class="kw">' + h(k) + '</span>'; }).join('');
  return '<div class="aksi"><button class="btnk" onclick="OPEN[\'' + id + '\']=!OPEN[\'' + id + '\'];draw()">' + (o ? 'Tutup abstrak ▴' : 'Abstrak ▾') + '</button>' + tombolEv(r) + '</div>' +
    (o ? '<div class="abs">' + d(ab) + (kws ? '<div class="tags" style="margin-top:10px"><b class="mut">Kata kunci:</b> ' + kws + '</div>' : '') + '</div>' : '');
}
function draw() { drawInti(); ganti(); }
function drawInti() {
  var rows = saring(), el = document.getElementById('hasil');
  if (!rows.length) { el.innerHTML = '<div class="kosong">Belum ada data untuk pilihan ini.</div>'; return; }
  var hal = Math.max(1, Math.ceil(rows.length / PER)); if (HAL > hal) HAL = hal;
  var a = (HAL - 1) * PER, b = Math.min(rows.length, a + PER);
  el.innerHTML = '<div class="pg-bar"><span class="mut">Menampilkan ' + (a + 1).toLocaleString('id-ID') + '–' + b.toLocaleString('id-ID') + ' dari ' + rows.length.toLocaleString('id-ID') + ' ' + LBL[K] + '</span>' +
    '<label class="mut">Tampilkan <select onchange="PER=+this.value;HAL=1;draw()">' + [15, 20, 50, 100, 200].map(function (x) { return '<option' + (x === PER ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select> per halaman</label></div>' +
    rows.slice(a, b).map(function (r, i) { i += a;
    var id = (K + '_' + (r.id || r.doi || i)).replace(/[^\w.\/-]/g, '_');
    if (K === 'penelitian') return '<div class="card" id="pn_' + h(r.id || '') + '" style="margin-bottom:14px"><div class="tags"><span class="tag">' + h(r.t) + '</span>' + (r.k ? '<span class="tag b">' + h(r.k) + '</span>' : '') +
      '<span class="tag y">Sumber Dana: ' + d(r.sd) + '</span><span class="tag g">Terverifikasi</span>' + (r.th ? '<span class="tag ' + (r.th === 'Selesai' ? 'g selesai' : 'y') + '">' + h(r.th) + '</span>' : '') + '</div><h2>' + jLink('pen', kodePen(r), r.j) + '</h2>' +
      '<div class="meta2">' + (r.reg ? '<span><b>Nomor Registrasi:</b> ' + h(r.reg) + '</span>' : '') + '<span><b>Ketua:</b> ' + (r.n ? namaLink(r.n, r.ks) : '-') + '</span><span><b>Anggota:</b> ' + ((r.ag || []).length ? r.ag.map(function (a, j) { var x = (r.ax || [])[j], o = (r.ao || [])[j]; if (!x && o && D.or && D.or[o] && D.or[o].s === 'p') x = 'Praktisi'; return ((r.as || [])[j] ? namaLink(a, r.as[j]) : namaOrang174(a, o)) + (x ? ' <span class="axl">' + h(x) + '</span>' : ''); }).join(', ') : '-') + '</span>' +
      '<span><b>Program Studi:</b> ' + d(r.ps) + ' · <b>Fakultas:</b> ' + d(r.f) + '</span></div>' + tombolAbs(id, r.a, r.kw, r) + '</div>';
    if (K === 'hki') return '<div class="card" id="it_' + h(r.id || '') + '" style="margin-bottom:14px"><div class="tags"><span class="tag o">' + h(r.jh) + '</span><span class="tag">' + h(r.t) + '</span>' + labelOc(r.oc, r.ot, r.oj) + (r.nl ? '<span class="tag">Bukan luaran Litapdimas</span>' : '') + '</div><h2>' + jLink('hki', kodeHki(r), r.j) + '</h2>' +
      '<div class="meta2"><span><b>Pencipta / Inventor:</b> ' + d(r.pc) + '</span><span><b>Pemegang hak:</b> ' + h(r.ph || 'UIN Ar-Raniry Banda Aceh') + '</span><span><b>Nomor:</b> ' + d(r.no) + (r.tg ? ' · <b>Tanggal:</b> ' + h(r.tg) : '') + '</span></div>' +
      (r.fl.length ? '<div class="aksi">' + r.fl.map(function (u, j) { return '<a class="btnk" href="' + h(hrefDet('hki', kodeHki(r))) + '" onclick="keDetail(\'hki\',' + js(kodeHki(r)) + ');return false">Lihat Sertifikat' + (r.fl.length > 1 ? ' ' + (j + 1) : '') + '</a>'; }).join('') + '</div>' : '') +
      (r.d ? tombolAbs(id, r.d, '') : '') + '</div>';
    if (K === 'pb') return '<div class="card" id="it_' + h(r.id || '') + '" style="margin-bottom:14px"><div class="tags"><span class="tag">' + h(r.t) + '</span><span class="tag ' + (r.jp === 'Policy Brief' ? 'b' : 'o') + '">' + h(r.jp) + '</span>' + (r.lk ? '<span class="tag g">Sudah diterbitkan</span>' : '') + labelOut(r.op, r.ot) + '</div><h2>' + jLink('pb', r.id, r.j) + '</h2>' +
      '<div class="meta2"><span><b>Penulis:</b> ' + penulisPb175(r, false) + '</span><span><b>Dari penelitian:</b> ' + (r.op && r.pj ? '<a class="np" href="' + h(hrefK('penelitian')) + '" onclick="keOutcome(\'' + h(r.op) + '\');return false">' + h(r.pj) + '</a>' : d(r.pj)) + '</span></div>' +
      (r.pf && (r.fl || []).length ? '<div class="aksi"><a class="btnk p" href="' + h(hrefDet('pb', r.kd || r.id)) + '" onclick="keDetail(\'pb\',' + js(r.kd || r.id) + ');return false">📄 Lihat PDF Policy Brief</a></div>' : '') + '</div>';   // v1.93   // v1.75: ringkas; judul → halaman sendiri
    var doi = String(r.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//, '');
    var link = doi ? 'https://doi.org/' + doi : (r.lj || '');
    return '<div class="card" id="it_' + h(r.id || '') + '" style="margin-bottom:14px"><div class="tags"><span class="tag">' + h(r.t) + '</span>' + (doi ? '<span class="tag v">DOI</span>' : '') + (sjSemua196(r).length ? sjSemua196(r).map(sjTag196).join('') : '') + labelOc(r.oc, r.ot, r.oj) + '</div><h2>' + jLink('art', r.id, r.j) + '</h2>' +
      '<div class="meta2"><span><b>Penulis:</b> ' + penulisArt189(r) + '</span><span><b>Jurnal:</b> ' + d(r.nj) + '</span><span><b>Status jurnal:</b> ' + d(sjTeks(r.sj)) + '</span>' + (doi ? '<span><b>DOI:</b> ' + h(doi) + '</span>' : '') + '</div>' +
      '<div class="aksi">' + (link ? '<a class="btnk p" target="_blank" rel="noopener" href="' + h(link) + '">Buka artikel ↗</a>' : '') +
      (r.ljr && r.ljr !== link ? '<a class="btnk" target="_blank" rel="noopener" href="' + h(r.ljr) + '">Link jurnal ↗</a>' : '') + (r.fl && r.fl.length ? '<a class="btnk" target="_blank" rel="noopener" href="' + h(r.fl[0]) + '">Full PDF</a>' : '') +
      '</div>' + (r.a || r.kw ? tombolAbs(id, r.a, r.kw) : '') + '</div>';
  }).join('') + navHal(hal);
}
/* v1.11: nomor halaman ‹ 1 2 3 … 36 › */
function navHal(hal) {
  if (hal <= 1) return '';
  var s = [1], out = '';
  for (var j = Math.max(2, HAL - 1); j <= Math.min(hal - 1, HAL + 1); j++) s.push(j);
  s.push(hal);
  var akhir = 0;
  s.forEach(function (x) { if (x - akhir > 1) out += '<span class="pg-sela">…</span>'; out += '<button class="pg-no' + (x === HAL ? ' aktif' : '') + '" onclick="keHal(' + x + ')">' + x + '</button>'; akhir = x; });
  return '<div class="pg-nav"><button class="pg-no" onclick="keHal(' + (HAL - 1) + ')"' + (HAL === 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">‹</button>' + out +
    '<button class="pg-no" onclick="keHal(' + (HAL + 1) + ')"' + (HAL === hal ? ' disabled' : '') + ' aria-label="Berikutnya">›</button></div>';
}

/* ======================= v1.57: PENGUMUMAN ======================= */
var BLN_PG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function tglPg(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + BLN_PG[Number(m[2]) - 1] + ' ' + m[1] : h(s); }
function bukaPg(id) { tutupLampPg(); K = 'pengumuman'; PGI = id; pergi(); }
function teksPg(x) { var d = document.createElement('div'); d.innerHTML = String(x.isi || '').replace(/(<\/(p|li|div|ul|ol)>|<br\s*\/?>)/gi, '$1 '); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
function kotakPgHome() {
  var L = (D.pg || []).filter(function (x) { return x.pin; }).slice(0, 2);
  if (!L.length) return '';
  return '<div class="pg-home">' + L.map(function (x) {
    return '<a class="pg-hit" href="' + h(hrefK('pengumuman')) + '/' + encodeURIComponent(x.id) + '" onclick="bukaPg(' + js(x.id) + ');return false">' + (x.ft ? '<img src="' + h(x.ft) + '" alt="" loading="lazy">' : '<span class="pg-ik">📣</span>') +
      '<span><small>📌 Pengumuman · ' + tglPg(x.t) + '</small><b>' + h(x.j) + '</b><i>' + h(teksPg(x).slice(0, 140)) + (teksPg(x).length > 140 ? '…' : '') + '</i></span><span class="pg-ke">Baca →</span></a>';
  }).join('') + '</div>';
}
/* v1.57.6: lampiran PDF dibaca dulu (pratinjau layar penuh), unduh hanya bila diminta */
function lihatLampPg(id) {
  var x = (D.pg || []).filter(function (y) { return y.id === id; })[0]; if (!x || !x.lp) return;
  tutupLampPg();
  var el = document.createElement('div'); el.id = 'pg-lamp'; el.className = 'pg-lamp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pratinjau lampiran');
  el.innerHTML = '<div class="pg-lamp-k"><b>📎 ' + h(x.ln || 'Lampiran PDF') + '</b><span><a class="ud" href="' + h(x.lp) + '" rel="noopener">⬇ Unduh</a><button class="ud" onclick="tutupLampPg()">✕ Tutup</button></span></div>' +
    '<div class="pg-lamp-isi"><div class="pg-lamp-muat">Memuat pratinjau…</div><iframe src="' + h(x.lv || x.lb || x.lp) + '" title="Pratinjau ' + h(x.ln || 'lampiran') + '" allow="autoplay" onload="var m=this.previousSibling;if(m)m.remove()"></iframe></div>' +
    (x.lb ? '<div class="pg-lamp-b">Pratinjau tidak tampil? <a href="' + h(x.lb) + '" target="_blank" rel="noopener">Buka di tab baru ↗</a></div>' : '');
  document.body.appendChild(el); document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', escLampPg);
}
function tutupLampPg() { var el = document.getElementById('pg-lamp'); if (el) el.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', escLampPg); }
function escLampPg(e) { if (e.key === 'Escape') tutupLampPg(); }
function bagikanPg(id, judul) {
  var u = location.origin + BASE + 'pengumuman/' + encodeURIComponent(id);   // v1.61
  if (navigator.share) { navigator.share({ title: judul, url: u }).catch(function () { }); return; }
  var ok = function () { ztoast('🔗 Tautan disalin. Tempel di WhatsApp atau email.'); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { prompt('Salin tautan ini:', u); }); else prompt('Salin tautan ini:', u);
}
function renderPengumuman() {
  var el = document.getElementById('main'), L = D.pg || [];
  var x = PGI ? L.filter(function (y) { return y.id === PGI; })[0] : null;
  if (PGI && !x) { el.innerHTML = '<div class="card"><h2>Pengumuman</h2></div><div class="kosong">Pengumuman tidak ditemukan atau sudah tidak ditampilkan.<br><a href="' + h(hrefK('pengumuman')) + '" onclick="pilih(\'pengumuman\');return false">Lihat semua pengumuman</a></div>'; return; }
  if (x) {
    document.title = x.j + ' · Pengumuman SIPENA';
    el.innerHTML = '<div class="pg-baca card"><a href="' + h(hrefK('pengumuman')) + '" class="pg-kembali" onclick="pilih(\'pengumuman\');return false">← Semua pengumuman</a>' +
      '<div class="pg-tag">' + (x.pin ? '<span class="tag pin">📌 Disematkan</span>' : '') + (x.ar ? '<span class="tag">Arsip</span>' : '') + '<span class="tag">' + h(x.k) + '</span></div>' +
      '<h2>' + h(x.j) + '</h2><div class="mut">' + tglPg(x.t) + ' · Puslitpen LP2M UIN Ar-Raniry</div>' +
      '<div class="pg-isi-baca">' + (x.ft ? '<a href="' + h(x.fb || x.ft) + '" target="_blank" rel="noopener" class="pg-fl"><img src="' + h(x.fb || x.ft) + '" alt="Flyer ' + h(x.j) + '"></a>' : '') + '<div class="pg-teks">' + (x.isi || '') + '</div></div>' +
      '<div class="aksi">' + (x.lp ? '<button class="ud" onclick="lihatLampPg(' + js(x.id) + ')">📎 ' + h(x.ln || 'Lampiran PDF') + ' · Lihat</button>' : '') + '<button class="ud" onclick="bagikanPg(' + js(x.id) + ',' + js(x.j) + ')">🔗 Bagikan</button></div>' +
      (x.lp ? '<div class="mut" style="margin-top:6px;font-size:13px">Klik tombol lampiran untuk membaca PDF tanpa mengunduh.</div>' : '') + '</div>';
    window.scrollTo({ top: 0, behavior: 'auto' });
    return;
  }
  var q = PGQ.toLowerCase().trim(), aktif = L.filter(function (y) { return !y.ar; }), arsip = L.filter(function (y) { return y.ar; });
  var cocok = function (y) { return !q || (y.j + ' ' + y.k + ' ' + teksPg(y)).toLowerCase().indexOf(q) >= 0; };
  var kartu = function (y) {
    return '<div class="pg-it">' + (y.ft ? '<a class="pg-fl" href="' + h(hrefK('pengumuman')) + '/' + encodeURIComponent(y.id) + '" onclick="bukaPg(' + js(y.id) + ');return false"><img src="' + h(y.ft) + '" alt="Flyer" loading="lazy"></a>' : '<div class="pg-fl kosong-fl">📣</div>') +
      '<div><div class="pg-tag">' + (y.pin ? '<span class="tag pin">📌 Disematkan</span>' : '') + '<span class="tag">' + h(y.k) + '</span></div><h3><a href="' + h(hrefK('pengumuman')) + '/' + encodeURIComponent(y.id) + '" onclick="bukaPg(' + js(y.id) + ');return false">' + h(y.j) + '</a></h3>' +
      '<div class="mut">' + tglPg(y.t) + '</div><p>' + h(teksPg(y).slice(0, 220)) + (teksPg(y).length > 220 ? '…' : '') + '</p>' +
      '<div class="aksi"><button class="ud" onclick="bukaPg(' + js(y.id) + ')">Baca selengkapnya →</button>' + (y.lp ? '<button class="ud" onclick="lihatLampPg(' + js(y.id) + ')">📎 Lihat lampiran</button>' : '') + '<button class="ud" onclick="bagikanPg(' + js(y.id) + ',' + js(y.j) + ')">🔗 Bagikan</button></div></div></div>';
  };
  var A = aktif.filter(cocok), R = arsip.filter(cocok);
  el.innerHTML = '<div class="card"><h2>Pengumuman</h2><div class="mut" style="margin-top:4px">Informasi dari Pusat Penelitian dan Penerbitan LP2M UIN Ar-Raniry.</div>' +
    (L.length ? '<label class="cari"><input id="pgq" placeholder="Cari pengumuman…" value="' + h(PGQ) + '" oninput="PGQ=this.value;renderPengumuman();var i=document.getElementById(\'pgq\');i.focus();i.setSelectionRange(i.value.length,i.value.length)"></label>' : '') + '</div>' +
    (!L.length ? '<div class="kosong">Belum ada pengumuman.</div>' : (A.length ? '<div class="pg-daftar">' + A.map(kartu).join('') + '</div>' : '<div class="kosong">' + (q ? 'Tidak ada pengumuman yang cocok.' : 'Tidak ada pengumuman yang sedang tayang.') + '</div>') +
      (R.length ? '<h3 class="pg-arsip-j">Arsip pengumuman</h3><div class="pg-daftar arsip">' + R.map(kartu).join('') + '</div>' : ''));
}

/* ======================= v1.21: MENU DOWNLOAD ======================= */
function gambarNav() {   // v1.45: Home · Data ▼ · Rekap Data · Profil Dosen · Download ▼ · Masuk
  var dl = K === 'download' || SUB.some(function (x) { return x[0] === K; }), dt = !!LBL[K];
  var IKON = { penelitian: ['🔬', 'Penelitian, pengabdian & pendampingan Rumah Jurnal'], hki: ['🏅', 'Hak cipta, paten, dan sertifikatnya'], artikel: ['📰', 'Artikel jurnal dosen yang terverifikasi'], pb: ['📑', 'Tulisan untuk pengambil kebijakan & masyarakat'] };
  var dd = function (id, lbl, aktif, isi, kiri) {
    return '<div class="dd' + (DDON === id ? ' on' : '') + '"><button class="' + (aktif ? 'aktif' : '') + '" aria-haspopup="true" aria-expanded="' + (DDON === id) + '" onclick="DDON=DDON===\'' + id + '\'?\'\':\'' + id + '\';gambarNav();event.stopPropagation()">' + lbl + '<span class="car">▼</span></button><div class="ddm' + (kiri ? ' kiri' : '') + '">' + isi + '</div></div>';
  };
  document.getElementById('nav').innerHTML = '<button class="' + (K === 'home' ? 'aktif' : '') + '" onclick="pilih(\'home\')">Home</button>' +
    dd('data', 'Data', dt, Object.keys(LBL).map(function (k) { return '<a href="' + h(hrefK(k)) + '" class="' + (K === k ? 'aktif' : '') + '" onclick="pilih(\'' + k + '\');return false"><i>' + IKON[k][0] + '</i><span>' + LBL[k] + '<small>' + IKON[k][1] + '</small></span></a>'; }).join(''), true) +
    '<button class="' + (K === 'rekap' ? 'aktif' : '') + '" onclick="pilih(\'rekap\')">Rekap Data</button>' +
    '<button class="' + (K === 'peneliti' || K === 'dosen' ? 'aktif' : '') + '" onclick="pilih(\'peneliti\')">Profil Dosen</button>' +
    '<button class="' + (K === 'pengumuman' ? 'aktif' : '') + '" onclick="pilih(\'pengumuman\')">Pengumuman' + (D && D.pg && D.pg.some(function (x) { return x.pin; }) ? '<span class="pg-titik" aria-hidden="true"></span>' : '') + '</button>' +
    dd('dl', 'Download', dl, SUB.map(function (x) { return '<a href="' + h(hrefK(x[0])) + '" class="' + (K === x[0] ? 'aktif' : '') + '" onclick="pilih(\'' + x[0] + '\');return false"><i>' + x[1] + '</i><span>' + x[2] + '<small>' + x[3] + '</small></span></a>'; }).join('')) +
    '<a class="masuk" href="masuk.html">Masuk</a>' +
    '<button class="hpm-btn" aria-label="Buka menu" aria-expanded="' + HPON + '" onclick="bukaHp();event.stopPropagation()">☰</button>';
  gambarMenuHp();   // v1.91
}
/* ======================= v1.91: MENU RINGKAS DI HP (☰ + panel dari kanan) ======================= */
var HPON = false, HPSUB = { data: null, dl: null };
function gambarMenuHp() {
  var dl = K === 'download' || SUB.some(function (x) { return x[0] === K; }), dt = !!LBL[K];
  var IKON = { penelitian: ['🔬', 'Penelitian, pengabdian & pendampingan Rumah Jurnal'], hki: ['🏅', 'Hak cipta, paten, dan sertifikatnya'], artikel: ['📰', 'Artikel jurnal dosen yang terverifikasi'], pb: ['📑', 'Tulisan untuk pengambil kebijakan & masyarakat'] };
  var el = document.getElementById('mnav');
  if (!el) {
    el = document.createElement('div'); el.id = 'mnav'; document.body.appendChild(el);
    var st = document.createElement('style'); st.id = 'mnav-css';
    st.textContent = '.hpm-btn,#mnav{display:none}' +
      '@media (max-width:760px){header{flex-wrap:nowrap!important;gap:8px!important;padding-top:8px!important;padding-bottom:8px!important}header .brand{flex:1 1 auto;min-width:0}header .brand div{min-width:0}' +
      'header .brand strong,header .brand span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}header .brand img{flex:0 0 auto}' +
      'header #nav{flex:0 0 auto;flex-wrap:nowrap!important;width:auto!important;margin:0!important;gap:6px!important;padding:0!important;border:0!important}' +
      'header #nav>*:not(.masuk):not(.hpm-btn){display:none!important}header #nav .masuk{padding:8px 12px!important;font-size:13px!important;margin:0!important}' +
      '.hpm-btn{display:grid;place-items:center;width:40px;height:38px;border:0;border-radius:10px;background:#EEF5F0;color:#14532D;font-size:20px;line-height:1;cursor:pointer;padding:0}' +
      '#mnav{display:block}#mnav .tr{position:fixed;inset:0;background:rgba(10,30,18,.45);z-index:9998;opacity:0;pointer-events:none;transition:opacity .25s}' +
      '#mnav .pn{position:fixed;top:0;right:0;bottom:0;width:min(84vw,340px);background:#fff;z-index:9999;display:flex;flex-direction:column;box-shadow:-10px 0 24px rgba(0,0,0,.18);transform:translateX(105%);transition:transform .28s cubic-bezier(.2,.8,.2,1)}' +
      '#mnav.on .tr{opacity:1;pointer-events:auto}#mnav.on .pn{transform:none}' +
      '#mnav .ph{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid #E3E8E4}#mnav .ph b{color:#14532D;font-size:16px}' +
      '#mnav .x{width:38px;height:38px;border:0;border-radius:10px;background:#F2F5F3;font-size:18px;cursor:pointer}' +
      '#mnav .mn{padding:6px 8px;overflow-y:auto;flex:1}#mnav .mi{display:flex;align-items:center;gap:10px;width:100%;padding:12px 10px;border:0;background:none;border-radius:10px;font:inherit;font-size:15px;font-weight:600;color:#1F2A24;text-align:left;cursor:pointer;text-decoration:none}' +
      '#mnav .mi.aktif{background:#EEF5F0;color:#14532D}#mnav .mi .pa{margin-left:auto;color:#6B7A72;font-size:12px;transition:transform .2s}#mnav .mi.buka .pa{transform:rotate(180deg)}' +
      '#mnav .sub{margin:0 0 4px 16px;border-left:2px solid #E3E8E4;padding-left:6px}#mnav .sub a{display:flex;gap:8px;padding:9px 8px;border-radius:8px;font-size:14px;color:#1F2A24;text-decoration:none}#mnav .sub a.aktif{background:#EEF5F0;color:#14532D;font-weight:600}' +
      '#mnav .sub a small{display:block;font-size:11.5px;color:#6B7A72;font-weight:400}#mnav .pf{padding:12px 14px;border-top:1px solid #E3E8E4}#mnav .pf a{display:block;text-align:center;background:#14532D;color:#fff;border-radius:10px;padding:12px;font-weight:700;text-decoration:none}}';
    document.head.appendChild(st);
  }
  var itm = function (ikon, lbl, aktif, k) { return '<button class="mi' + (aktif ? ' aktif' : '') + '" onclick="tutupHp();pilih(\'' + k + '\')">' + ikon + ' ' + lbl + '</button>'; };
  var grup = function (id, ikon, lbl, aktif, isi) { var b = HPSUB[id] === null ? aktif : HPSUB[id]; return '<button class="mi' + (aktif ? ' aktif' : '') + (b ? ' buka' : '') + '" aria-expanded="' + b + '" onclick="HPSUB[\'' + id + '\']=!(' + b + ');gambarMenuHp()">' + ikon + ' ' + lbl + '<span class="pa">▼</span></button>' + (b ? '<div class="sub">' + isi + '</div>' : ''); };
  var tautan = function (k, i, l, s) { return '<a href="' + h(hrefK(k)) + '" class="' + (K === k ? 'aktif' : '') + '" onclick="tutupHp();pilih(\'' + k + '\');return false"><span>' + i + '</span><span>' + l + '<small>' + s + '</small></span></a>'; };
  el.className = HPON ? 'on' : '';
  el.innerHTML = '<div class="tr" onclick="tutupHp()"></div><div class="pn" role="dialog" aria-label="Menu" aria-hidden="' + !HPON + '"><div class="ph"><b>Menu</b><button class="x" aria-label="Tutup menu" onclick="tutupHp()">✕</button></div><div class="mn">' +
    itm('🏠', 'Home', K === 'home', 'home') +
    grup('data', '📂', 'Data', dt, Object.keys(LBL).map(function (k) { return tautan(k, IKON[k][0], LBL[k], IKON[k][1]); }).join('')) +
    itm('📊', 'Rekap Data', K === 'rekap', 'rekap') +
    itm('👤', 'Profil Dosen', K === 'peneliti' || K === 'dosen', 'peneliti') +
    itm('📢', 'Pengumuman', K === 'pengumuman', 'pengumuman') +
    grup('dl', '⬇️', 'Download', dl, SUB.map(function (x) { return tautan(x[0], x[1], x[2], x[3]); }).join('')) +
    '</div><div class="pf"><a href="masuk.html">Masuk</a></div></div>';
}
function bukaHp() { HPON = true; HPSUB = { data: null, dl: null }; gambarMenuHp(); document.documentElement.style.overflow = 'hidden'; }
function tutupHp() { if (!HPON) return; HPON = false; gambarMenuHp(); document.documentElement.style.overflow = ''; }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutupHp(); });
window.addEventListener('resize', function () { if (HPON && window.innerWidth > 760) tutupHp(); });
document.addEventListener('click', function () { if (DDON) { DDON = ''; gambarNav(); } });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && DDON) { DDON = ''; gambarNav(); } });
function ztoast(t) { var e = document.getElementById('ztoast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('on'); }, 3500); }
function unduhUrl(url) { var a = document.createElement('a'); a.href = url; a.rel = 'noopener'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 2000); }
function renderDl() {
  var el = document.getElementById('main');
  if (K === 'download') {   // v1.61: halaman pilihan unduhan (sipena.ar-raniry.ac.id/download)
    el.innerHTML = '<div class="card"><h2>Download</h2><div class="mut">Pilih jenis dokumen yang ingin diunduh.</div></div><div class="grid">' +
      SUB.map(function (x) { return '<a class="stat" href="' + h(hrefK(x[0])) + '" onclick="pilih(\'' + x[0] + '\');return false" style="text-decoration:none;color:inherit"><span>' + x[1] + ' ' + h(x[2]) + '</span><b style="font-size:13px;font-weight:600">' + h(x[3]) + '</b></a>'; }).join('') + '</div>';
    return;
  }
  if (K === 'sk') {
    var L = D.dl.sk.slice().sort(function (a, b) { return String(b.t).localeCompare(String(a.t)); });
    el.innerHTML = '<div class="card"><h2>Unduh SK Rektor</h2><div class="mut">SK Rektor tentang penetapan penerima bantuan, diurutkan dari tahun terbaru. Klik Unduh, file langsung tersimpan.</div></div><div class="daftar">' +
      (L.length ? L.map(function (x) { return '<div class="li"><div class="th">' + h(x.t) + '</div><div class="tx"><b>' + h(x.j) + '</b>' + (x.k ? '<span>' + h(x.k) + '</span>' : '') + '</div><a class="ud" href="' + h(x.u) + '" rel="noopener" onclick="ztoast(\'⬇ Mengunduh SK Rektor ' + h(x.t) + '…\')">⬇ Unduh</a></div>'; }).join('') : '<div class="kosong">Belum ada SK Rektor.</div>') + '</div>';
    return;
  }
  if (K === 'format') {
    var F = D.dl.fm;
    el.innerHTML = '<div class="card"><h2>Unduh Format Laporan</h2><div class="mut">Format dan panduan laporan untuk peneliti. Klik Unduh, file langsung tersimpan.</div></div><div class="daftar">' +
      (F.length ? F.map(function (x) { return '<div class="li"><div class="ic">' + (x.z ? '🗂' : '📄') + '</div><div class="tx"><b>' + h(x.j) + '</b><span>' + h([x.x, x.k].filter(String).join(' · ')) + '</span></div><a class="ud" href="' + h(x.u) + '" rel="noopener"' + (x.f ? ' target="_blank"' : '') + ' onclick="ztoast(\'' + (x.f ? '📂 Membuka folder ' : '⬇ Mengunduh ') + h(x.j).replace(/'/g, '') + '…\')">' + (x.f ? '📂 Buka folder' : '⬇ Unduh') + '</a></div>'; }).join('') : '<div class="kosong">Belum ada format laporan.</div>') + '</div>';
    return;
  }
  // Unduh Kontrak: hanya tahun yang punya Kontrak bertanda tangan
  var per = {};
  D.dl.kontrak.forEach(function (x) { (per[x.t] = per[x.t] || []).push(x); });
  var th = Object.keys(per).sort().reverse();
  if (!th.length) { el.innerHTML = '<div class="card"><h2>Unduh Kontrak (SPP) Bertanda Tangan</h2></div><div class="kosong">Belum ada Kontrak bertanda tangan.</div>'; return; }
  if (!per[KY]) { KY = th[0]; BUKA = {}; }
  var q = KQ.toLowerCase().trim(), kl = {}, urut = [];
  per[KY].forEach(function (x) {
    if (q && (x.reg + ' ' + x.n).toLowerCase().indexOf(q) < 0) return;
    if (!kl[x.k]) { kl[x.k] = []; urut.push(x.k); } kl[x.k].push(x);
  });
  urut.sort();
  var tot = urut.reduce(function (a, k) { return a + kl[k].length; }, 0);
  el.innerHTML = '<div class="card"><div><h2>Unduh Kontrak (SPP) Bertanda Tangan</h2><div class="mut" style="margin-top:4px">Kontrak yang sudah ditandatangani peneliti dan PPK, dikelompokkan per klaster.</div></div>' +
    '<label class="cari"><input id="kq" placeholder="Cari No. Registrasi atau nama ketua…" value="' + h(KQ) + '" oninput="KQ=this.value;renderDl();var i=document.getElementById(\'kq\');i.focus();i.setSelectionRange(i.value.length,i.value.length)"></label>' +
    '<div class="pills"><span class="mut" style="font-weight:600;font-size:13px">Tahun:</span>' + th.map(function (t) { return '<button class="pill' + (t === KY ? ' aktif' : '') + '" onclick="KY=\'' + t + '\';BUKA={};renderDl()">' + t + ' (' + per[t].length + ')</button>'; }).join('') + '</div>' +
    '<div class="barth"><div class="mut" style="font-size:13px">' + tot + ' Kontrak tahun ' + KY + ' · ' + urut.length + ' klaster' + (q ? ' · hasil pencarian "' + h(KQ) + '"' : '') + ' · <a href="#" onclick="semuaKl(1);return false">Buka semua</a> · <a href="#" onclick="semuaKl(0);return false">Tutup semua</a></div>' +
    '<button class="uds" id="uds" onclick="unduhSemuaKontrak(this)"><i>⬇</i><span>Unduh semua ' + KY + '<small>' + per[KY].length + ' Kontrak (ZIP, folder per klaster)</small></span></button></div><div id="zipdaftar"></div></div>' +
    (urut.length ? urut.map(function (k, gi) {
      var b = BUKA[gi] !== undefined ? BUKA[gi] : (q ? true : gi === 0);
      return '<div class="kl' + (b ? ' buka' : '') + '"><button onclick="BUKA[' + gi + ']=' + (!b) + ';renderDl()" aria-expanded="' + b + '"><span><span class="ch">▸</span>' + h(k) + '</span><span class="n">' + kl[k].length + '</span></button>' +
        '<table><thead><tr><th>No.</th><th>No. Registrasi</th><th>Nama Ketua</th><th></th></tr></thead><tbody>' + kl[k].map(function (x, i) {
          return '<tr><td class="no">' + (i + 1) + '.</td><td class="reg">' + h(x.reg) + '</td><td>' + h(x.n) + '</td><td style="text-align:right"><a class="ud" href="' + h(x.u) + '" rel="noopener" onclick="ztoast(\'⬇ Mengunduh Kontrak ' + h(x.reg) + '…\')">⬇ Unduh PDF</a></td></tr>';
        }).join('') + '</tbody></table></div>';
    }).join('') : '<div class="kosong">Tidak ada Kontrak yang cocok.</div>');
}
function semuaKl(b) { var n = document.querySelectorAll('.kl').length; for (var i = 0; i < n; i++) BUKA[i] = !!b; renderDl(); }
function unduhSemuaKontrak(btn) {
  var C = window.SIPENA_CFG || {}, l = btn.innerHTML, t = KY;
  btn.disabled = true; btn.innerHTML = '<i>⏳</i><span>Menyiapkan ZIP…<small>mohon tunggu, bisa ± 1 menit</small></span>';
  fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ fn: '_unduhKontrak', args: [t] }), credentials: 'omit', redirect: 'follow' })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      btn.disabled = false; btn.innerHTML = l;
      if (!j.ok) throw new Error(j.error);
      var f = j.data || [];
      if (f.length === 1) { unduhUrl(f[0].url); ztoast('⬇ Mengunduh ' + f[0].nama); return; }
      var z = document.getElementById('zipdaftar');
      if (z) z.innerHTML = '<div class="mut" style="font-size:13px;margin-top:4px">Ukurannya besar, jadi dibagi menjadi ' + f.length + ' file ZIP (masing-masing berisi folder per klaster). Klik satu per satu:</div><div class="aksi" style="margin-top:8px">' +
        f.map(function (x) { return '<a class="uds" href="' + h(x.url) + '" rel="noopener"><i>⬇</i><span>' + h(x.nama) + '<small>' + x.jumlah + ' Kontrak</small></span></a>'; }).join('') + '</div>';
    })
    .catch(function (e) { btn.disabled = false; btn.innerHTML = l; ztoast('Gagal menyiapkan ZIP: ' + (e.message || e)); });
}
/* v1.25: label Outcome → menuju penelitian asalnya */
function labelOc(id, th, jn) {   // v1.34.1: dengan tahun; v1.34.2: Penelitian / Pengabdian / Publikasi Ilmiah
  var t = '★ Outcome' + (th || jn ? ' ' + h(jn || 'Penelitian') + (th ? ' ' + h(th) : '') : '');
  if (id) return '<a class="tag oc" href="' + h(hrefK('penelitian')) + '" title="Lihat kegiatan asal Outcome ini" onclick="keOutcome(\'' + h(id) + '\');return false">' + t + '</a>';
  return th ? '<span class="tag oc mati" title="Kegiatan asal belum ditampilkan di portal">' + t + '</span>' : '';
}
function keOutcome(id) { keItem('penelitian', id); }   // v1.70: keItem membuka halaman penelitian
/** v1.45: Policy Brief & Artikel Populer = Output penelitian → label "▸ Output 2026" menuju penelitiannya */
function labelOut(id, th) {
  var t = '▸ Output' + (th ? ' ' + h(th) : '');
  if (id) return '<a class="tag out" href="' + h(hrefK('penelitian')) + '" title="Lihat penelitian asal Output ini" onclick="keOutcome(\'' + h(id) + '\');return false">' + t + '</a>';
  return th ? '<span class="tag out mati" title="Penelitian asal belum ditampilkan di portal">' + t + '</span>' : '';
}
function keHal(x) { HAL = x; draw(); var e = document.getElementById('hasil'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
/* ======================= v1.41: HOME & REKAP DATA ======================= */
var URUT_FAK = ['Tarbiyah dan Keguruan', 'Syariah dan Hukum', 'Dakwah dan Komunikasi', 'Adab dan Humaniora', 'Ushuluddin dan Filsafat', 'Ilmu Sosial dan Ilmu Pemerintahan', 'Psikologi', 'Sains dan Teknologi', 'Ekonomi dan Bisnis Islam', 'Kedokteran', 'Pascasarjana'];   // v1.50: urutan daftar resmi
/** v1.43: urutan fakultas baku (yang lain di bawahnya menurut abjad, "belum diisi" paling akhir) */
function urutFak(a, b) { var x = URUT_FAK.indexOf(a), y = URUT_FAK.indexOf(b); x = x < 0 ? (/belum/i.test(a) ? 999 : 500) : x; y = y < 0 ? (/belum/i.test(b) ? 999 : 500) : y; return x - y || String(a).localeCompare(String(b)); }
var HY = {}, RF = { f: '', p: '', jn: '', sg: '', d: '', s: '', hit: 'tim', tab: 'r' };
var JNS = ['Penelitian', 'Pengabdian', 'Pendampingan Rumah Jurnal'], SGS = ['Litapdimas', 'Mandiri', 'Lainnya'];
var WJ = { 'Penelitian': '#14532D', 'Pengabdian': '#1F9D5B', 'Pendampingan Rumah Jurnal': '#B45309' };
var URUT_SJ = ['Scopus Q1', 'Scopus Q2', 'Scopus Q3', 'Scopus Q4', 'Scopus Non Q', 'Web of Science', 'Sinta 1', 'Sinta 2', 'Sinta 3', 'Sinta 4', 'Sinta 5', 'Sinta 6', 'Non Sinta', 'Internasional lain', 'Belum terindeks / lainnya'];   // v1.70: + Non Sinta
function wSJ(k) { return /^Scopus/.test(k) ? '#1D4ED8' : k === 'Web of Science' ? '#7C3AED' : /^Sinta/.test(k) ? '#B45309' : '#9CA3AF'; }
function kSJ(k) { return /^Scopus/.test(k) ? 'sc' : k === 'Web of Science' ? 'wos' : /^Sinta/.test(k) ? 'st' : ''; }
function nf(n) { return Number(n || 0).toLocaleString('id-ID'); }
function ae(s) { return h(String(s == null ? '' : s)).replace(/'/g, '&#39;'); }
function js(s) { return h(JSON.stringify(String(s == null ? '' : s))).replace(/'/g, '&#39;'); }
/* --- grafik --- */
function vbar(rows, cols, klik, ini) {   // rows: [{t, nilai per kolom}], cols: [[nama, warna]]
  var mx = Math.max.apply(null, rows.map(function (r) { return cols.reduce(function (a, c) { return a + (r[c[0]] || 0); }, 0); }).concat([1]));
  return '<div class="vb">' + rows.map(function (r) {
    var tot = cols.reduce(function (a, c) { return a + (r[c[0]] || 0); }, 0);
    var tip = r.t + ': ' + nf(tot) + (cols.length > 1 ? ' · ' + cols.filter(function (c) { return r[c[0]]; }).map(function (c) { return c[0] + ' ' + nf(r[c[0]]); }).join(' · ') : '') + (klik ? ' · klik untuk daftarnya' : '');
    return '<div class="k" data-t="' + ae(tip) + '"' + (klik ? ' onclick="' + klik(r) + '"' : '') + '><b>' + nf(tot) + '</b><i style="height:' + Math.max(2, Math.round(tot / mx * 86)) + '%">' +
      cols.map(function (c) { return r[c[0]] ? '<u style="flex:' + r[c[0]] + ';background:' + c[1] + '"></u>' : ''; }).join('') + '</i></div>';
  }).join('') + '</div><div class="vx">' + rows.map(function (r) { return '<span' + (r.t === ini ? ' class="ini" title="tahun berjalan"' : '') + '>' + h(r.t) + '</span>'; }).join('') + '</div>' +
    (cols.length > 1 ? '<div class="lgd">' + cols.map(function (c) { return '<span style="--c:' + c[1] + '">' + h(c[0]) + '</span>'; }).join('') + '</div>' : '');
}
function hbar(rows, klik, sat) {   // rows: [{n, v, c}]
  if (!rows.length) return '<div class="kosong" style="padding:20px">Belum ada data.</div>';
  var mx = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([1]));
  return '<div class="hb' + (klik ? '' : ' mati') + '">' + rows.map(function (r) {
    return '<div class="r" data-t="' + ae(r.n + ': ' + nf(r.v) + ' ' + (sat || '') + (klik ? ' · klik untuk daftarnya' : '')) + '"' + (klik ? ' onclick="' + klik(r) + '"' : '') + '><span>' + h(r.n) + '</span><div class="t"><i style="width:' + Math.max(2, Math.round(r.v / mx * 100)) + '%' + (r.c ? ';background:' + r.c : '') + '"></i></div><b>' + nf(r.v) + '</b></div>';
  }).join('') + '</div>';
}
function donat(parts, label) {   // parts: [[nama, nilai, warna]]
  var tot = parts.reduce(function (a, p) { return a + p[1]; }, 0) || 1, sd = 0;
  var g = parts.map(function (p) { var a = sd; sd += p[1] / tot * 360; return p[2] + ' ' + a + 'deg ' + sd + 'deg'; }).join(',');
  return '<div class="dn"><div class="o" style="background:conic-gradient(' + g + ')"><div><b>' + nf(tot) + '</b><small>' + h(label) + '</small></div></div><div class="lgd">' +
    parts.map(function (p) { return '<span style="--c:' + p[2] + '">' + h(p[0]) + ': <b>' + nf(p[1]) + '</b> (' + Math.round(p[1] / tot * 100) + '%)</span>'; }).join('') + '</div></div>';
}
function pilTh(kunci, daftar, semua) {
  var v = HY[kunci] !== undefined ? HY[kunci] : thDef(daftar);
  return '<select onchange="HY[\'' + kunci + '\']=this.value;renderHome()">' + (semua ? '<option value=""' + (v === '' ? ' selected' : '') + '>Semua tahun</option>' : '') +
    daftar.map(function (t) { return '<option' + (String(t) === String(v) ? ' selected' : '') + '>' + h(t) + '</option>'; }).join('') + '</select>';
}
function thDef(daftar) { var ini = String(new Date().getFullYear()); return daftar.indexOf(ini) >= 0 ? ini : (daftar.filter(function (t) { return t && t <= ini; })[0] || daftar[0]); }
function thPilih(kunci, daftar) { return HY[kunci] !== undefined ? HY[kunci] : thDef(daftar); }
function kartu(judul, sub, isi, alat, kls) { return '<div class="card' + (kls ? ' ' + kls : '') + '"><div class="kh"><div><h2>' + judul + '</h2>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>' + (alat || '') + '</div>' + isi + '</div>'; }
function urutObj(o, batas) { return Object.keys(o || {}).map(function (k) { return { n: k, v: o[k] }; }).sort(function (a, b) { return b.v - a.v || a.n.localeCompare(b.n); }).slice(0, batas || 99); }
/* --- Home --- */
function renderHome() {
  var st = D.st || {}, el = document.getElementById('main');
  if (HY.sj === undefined) HY.sj = '';
  var thOk = function (t) { t = String(t); return /^20\d\d$/.test(t) && Number(t) <= new Date().getFullYear() + 1; };
  var per = (st.perTahun || []).filter(function (r) { return thOk(r.t); }), thAll = per.map(function (r) { return r.t; }), thDesc = thAll.slice().reverse(), ini = String(new Date().getFullYear());
  var sum = function (k) { return per.reduce(function (a, r) { return a + (r[k] || 0); }, 0); };
  var scop = D.artikel.filter(function (a) { return /^Scopus/.test(a.sk || ''); }).length;
  var kc = function (n, l, i, klik) { return '<button class="stat' + (klik ? '' : ' kc') + '"' + (klik ? ' onclick="' + klik + '"' : '') + '><b>' + nf(n) + '</b><span>' + l + '</span><i>' + i + '</i></button>'; };
  var rentang = thAll.length ? thAll[0] + '–' + thAll[thAll.length - 1] : '';
  var html = '<div class="grid g6">' + kc(sum('Penelitian'), 'Penelitian', rentang, "keJenis193('Penelitian')") + kc(sum('Pengabdian'), 'Pengabdian', rentang, "keJenis193('Pengabdian')") +
    kc(sum('Pendampingan Rumah Jurnal'), 'Pendampingan Rumah Jurnal', rentang, "keJenis193('Pendampingan Rumah Jurnal')") + kc(D.artikel.length, 'Artikel Jurnal', nf(scop) + ' terindeks Scopus', "pilih('artikel')") +
    kc(D.hki.length, 'HKI', 'bersertifikat', "pilih('hki')") + kc(st.dosen || 0, 'Dosen Peneliti', 'lihat profil', "pilih('peneliti')") + '</div>';
  html = kotakPgHome() + html + luar190();   // v1.57: pengumuman disematkan · v1.90: SINTA & Scopus
  if (!D.st) { el.innerHTML = html + '<div class="kosong">Ringkasan grafik sedang disiapkan. Muat ulang halaman sebentar lagi.</div>'; return; }
  // 1. per tahun
  var g1 = kartu('Jumlah per tahun', 'Penelitian, pengabdian, pendampingan Rumah Jurnal.',
    vbar(per, JNS.map(function (j) { return [j, WJ[j]]; }), function (r) { return "keDaftar('penelitian'," + js(r.t) + ",'')"; }, ini));
  // 2. fakultas
  var thF = thPilih('fak', thDesc), fk = {};
  Object.keys(st.fak || {}).forEach(function (t) { if (!thF || t === thF) Object.keys(st.fak[t]).forEach(function (f) { fk[f] = (fk[f] || 0) + st.fak[t][f]; }); });
  var g2 = kartu('Sebaran per fakultas', 'Berdasarkan fakultas ketua.', hbar(Object.keys(fk).sort(urutFak).map(function (k) { return { n: k, v: fk[k] }; }), function (r) { return "keRekap(" + js(r.n) + ")"; }, 'kegiatan'), pilTh('fak', thDesc, true));
  // 3-4. gender
  var gd = st.gender || { total: {}, perTahun: [] }, gt = gd.total || {};
  var g3 = kartu('Gender seluruh dosen peneliti', 'Dosen di Data Peneliti.', donat([['Laki-laki', gt['Laki-laki'] || 0, '#1D4ED8'], ['Perempuan', gt['Perempuan'] || 0, '#DB2777'], ['Belum diisi', gt['Belum diisi'] || 0, '#9CA3AF']], 'dosen'));
  var g4 = kartu('Gender dosen per tahun', 'Ketua & anggota.', vbar((gd.perTahun || []).filter(function (r) { return thOk(r.t); }), [['Laki-laki', '#1D4ED8'], ['Perempuan', '#DB2777'], ['Belum diisi', '#9CA3AF']], null, ini));
  // 5. status jurnal
  var thArt = {}; D.artikel.forEach(function (a) { if (thOk(a.t)) thArt[a.t] = 1; });
  var thA = Object.keys(thArt).sort().reverse(), thS = thPilih('sj', [''].concat(thA)), cs = {};
  D.artikel.forEach(function (a) { if (!thS || String(a.t) === thS) (skL(a).length ? skL(a) : ['Belum terindeks / lainnya']).forEach(function (k) { cs[k] = (cs[k] || 0) + 1; }); });   // v1.54
  var g5 = kartu('Outcome berdasarkan status jurnal', 'Artikel jurnal terbit yang sudah diverifikasi.',
    hbar(URUT_SJ.filter(function (k) { return cs[k]; }).map(function (k) { return { n: k, v: cs[k], c: wSJ(k) }; }), function (r) { return "keArtikel(" + js(r.n) + "," + js(thS) + ")"; }, 'artikel') +
    '<div class="lgd"><span style="--c:#1D4ED8">Scopus</span><span style="--c:#7C3AED">Web of Science</span><span style="--c:#B45309">Sinta</span><span style="--c:#9CA3AF">Lainnya</span></div>', pilTh('sj', thA, true));
  // 6. artikel per tahun
  var pa = {}; D.artikel.forEach(function (a) { var t = String(a.t || ''); if (!thOk(t)) return; pa[t] = pa[t] || { t: t, 'Scopus/WoS': 0, 'Sinta': 0, 'Lainnya': 0 }; var k = a.sk || ''; pa[t][/^Scopus|Web of/.test(k) ? 'Scopus/WoS' : /^Sinta/.test(k) ? 'Sinta' : 'Lainnya']++; });
  var pal = Object.keys(pa).sort().slice(-7).map(function (t) { return pa[t]; });
  var g6 = kartu('Artikel jurnal terbit per tahun', 'Tren publikasi dosen.', vbar(pal, [['Scopus/WoS', '#1D4ED8'], ['Sinta', '#B45309'], ['Lainnya', '#9CA3AF']], function (r) { return "keDaftar('artikel'," + js(r.t) + ",'')"; }, ini));
  // 7. klaster
  var thK = thPilih('kl', thDesc), kk = {};
  Object.keys(st.klaster || {}).forEach(function (t) { if (!thK || t === thK) Object.keys(st.klaster[t]).forEach(function (k) { kk[k] = (kk[k] || 0) + st.klaster[t][k]; }); });
  var g7 = kartu('Kegiatan per klaster', 'Klik untuk daftar kegiatannya.', hbar(urutObj(kk, 12), function (r) { return "keDaftar('penelitian'," + js(thK) + "," + js(r.n) + ")"; }, 'kegiatan'), pilTh('kl', thDesc, true));
  // 8. tahapan tahun berjalan
  var tp = st.tahap || {}, ttot = (tp.Kontrak || 0) + (tp.Pelaksanaan || 0) + (tp['Penyerahan Output'] || 0) + (tp.Selesai || 0);
  var bag = [['Selesai', '#14532D'], ['Penyerahan Output', '#1F9D5B'], ['Pelaksanaan', '#B45309'], ['Kontrak', '#9CA3AF']];
  var g8 = kartu('Status kegiatan tahun berjalan', 'Tahapan ' + h(tp.t || '') + '.', '<div class="big">' + nf(ttot) + ' <small>kegiatan ' + h(tp.t || '') + '</small></div><div class="tpb">' +
    bag.map(function (b) { return tp[b[0]] ? '<i style="flex:' + tp[b[0]] + ';background:' + b[1] + '" title="' + ae(b[0] + ': ' + tp[b[0]]) + '">' + tp[b[0]] + '</i>' : ''; }).join('') + '</div><div class="lgd">' +
    bag.map(function (b) { return '<span style="--c:' + b[1] + '">' + b[0] + '</span>'; }).join('') + '</div>');
  // 9. HKI per jenis
  var hj = {}; D.hki.forEach(function (x) { var j = x.jh || 'HKI'; hj[j] = (hj[j] || 0) + 1; });
  var g9 = kartu('HKI per jenis', 'Semua tahun.', hbar(urutObj(hj), function (r) { return "keDaftar('hki',''," + js(r.n) + ")"; }, 'HKI'));
  // 10. jabatan fungsional
  var thJ = thPilih('jab', thDesc), jb = {};
  Object.keys(st.jab || {}).forEach(function (t) { if (!thJ || t === thJ) Object.keys(st.jab[t]).forEach(function (k) { jb[k] = (jb[k] || 0) + st.jab[t][k]; }); });
  var g10 = kartu('Jabatan fungsional peneliti', 'Ketua & anggota yang terdata.', hbar(['Asisten Ahli', 'Lektor', 'Lektor Kepala', 'Guru Besar', 'Belum diisi / lainnya'].filter(function (k) { return jb[k]; }).map(function (k) { return { n: k, v: jb[k] }; }), null, 'dosen'), pilTh('jab', thDesc, true));
  // 11. kata kunci
  var kw = {}, asli = {};
  D.penelitian.forEach(function (p) { String(p.kw || '').split(/[,;]\s*/).forEach(function (k) { k = k.trim(); if (k.length < 3) return; var l = k.toLowerCase(); kw[l] = (kw[l] || 0) + 1; if (!asli[l]) asli[l] = k; }); });
  var kws = urutObj(kw, 24), kmx = kws.length ? kws[0].v : 1;
  var g11 = kartu('Kata kunci terpopuler', 'Klik untuk mencari kegiatannya.', kws.length ? '<div class="kwd">' + kws.map(function (k) { return '<a href="' + h(hrefK('penelitian')) + '" style="font-size:' + (12 + Math.round(k.v / kmx * 9)) + 'px" data-t="' + ae(asli[k.n] + ': ' + k.v + ' kegiatan') + '" onclick="keDaftar(\'penelitian\',\'\',' + js(asli[k.n]) + ');return false">' + h(asli[k.n]) + '</a>'; }).join('') + '</div>' : '<div class="kosong" style="padding:20px">Belum ada kata kunci.</div>');
  // 12. kolaborasi lintas fakultas
  var thC = thPilih('kol', thDesc), pas = {}, nK = 0;
  D.penelitian.forEach(function (p) {
    if (thC && String(p.t) !== thC) return;
    var fs = []; (p.tp || []).forEach(function (x) { var f = x.split('|')[0]; if (f && fs.indexOf(f) < 0) fs.push(f); });
    if (fs.length < 2) return; nK++; fs.sort(); var k = fs.slice(0, 2).join(' + ') + (fs.length > 2 ? ' + …' : ''); pas[k] = (pas[k] || 0) + 1;
  });
  var g12 = kartu('Kolaborasi lintas fakultas', 'Kegiatan yang timnya berasal dari lebih dari satu fakultas.', '<div class="big">' + nf(nK) + ' <small>kegiatan lintas fakultas' + (thC ? ' (' + h(thC) + ')' : '') + '</small></div>' + hbar(urutObj(pas, 6), null, 'kegiatan'), pilTh('kol', thDesc, true));
  // 13. v1.50: kolaborasi (mahasiswa, dosen PT lain, negara)
  var g13 = kartuKolaborasi(thDesc);
  // 14. v1.50: bidang ilmu
  var thB = thPilih('bi', thDesc), bi = {};
  D.penelitian.forEach(function (p) { if (thB && String(p.t) !== thB) return; var b = p.bi || 'Belum terpetakan'; bi[b] = (bi[b] || 0) + 1; });
  var g14 = kartu('Penelitian berdasarkan bidang ilmu', 'Bidang ilmu dari program studi ketua. Klik untuk daftar kegiatannya.', hbar(urutObj(bi, 20), function (r) { return "keDaftar('penelitian','" + "'," + js(r.n) + ")"; }, 'kegiatan'), pilTh('bi', thDesc, true), 'lebar');
  var ajak = '<div class="card ajak"><div><h2>Butuh data untuk akreditasi?</h2><p class="sub">Rekap penelitian, pengabdian, pendampingan Rumah Jurnal, HKI, dan artikel jurnal per fakultas dan program studi, siap dicetak ke PDF.</p></div><button class="btn" onclick="pilih(\'rekap\')">Buka Rekap Data →</button></div>';
  el.innerHTML = html + '<div class="dua">' + g1 + g2 + g3 + g4 + g5 + g6 + g7 + g8 + g9 + g10 + g11 + g12 + g13 + g14 + '</div>' + ajak;   // v1.42: tanpa "Kegiatan terbaru yang selesai"
}
/* ======================= v1.90: Statistik SINTA & Scopus (data/statistik-luar.json, diperbarui GitHub Actions tiap pagi) ======================= */
var SL190 = null, SL190_MUAT = false;
var SC_BIDANG = { SOCI: 'Social Sciences', ARTS: 'Arts and Humanities', ENVI: 'Environmental Science', EART: 'Earth and Planetary Sciences', ENGI: 'Engineering', PHYS: 'Physics and Astronomy', ECON: 'Economics, Econometrics and Finance', AGRI: 'Agricultural and Biological Sciences', BUSI: 'Business, Management and Accounting', ENER: 'Energy', COMP: 'Computer Science', MEDI: 'Medicine', MULT: 'Multidisciplinary', PSYC: 'Psychology', BIOC: 'Biochemistry, Genetics and Molecular Biology', CENG: 'Chemical Engineering', CHEM: 'Chemistry', MATE: 'Materials Science', PHAR: 'Pharmacology, Toxicology and Pharmaceutics', MATH: 'Mathematics', DECI: 'Decision Sciences', IMMU: 'Immunology and Microbiology', VETE: 'Veterinary', NURS: 'Nursing', HEAL: 'Health Professions', DENT: 'Dentistry', NEUR: 'Neuroscience' };
var SDG_NAMA = ['Tanpa Kemiskinan', 'Tanpa Kelaparan', 'Kehidupan Sehat dan Sejahtera', 'Pendidikan Berkualitas', 'Kesetaraan Gender', 'Air Bersih dan Sanitasi', 'Energi Bersih dan Terjangkau', 'Pekerjaan Layak dan Pertumbuhan Ekonomi', 'Industri, Inovasi dan Infrastruktur', 'Berkurangnya Kesenjangan', 'Kota dan Permukiman Berkelanjutan', 'Konsumsi dan Produksi Bertanggung Jawab', 'Penanganan Perubahan Iklim', 'Ekosistem Lautan', 'Ekosistem Daratan', 'Perdamaian, Keadilan dan Kelembagaan Tangguh', 'Kemitraan untuk Mencapai Tujuan'];
var SDG_WARNA = ['#E5243B', '#DDA63A', '#4C9F38', '#C5192D', '#FF3A21', '#26BDE2', '#FCC30B', '#A21942', '#FD6925', '#DD1367', '#FD9D24', '#BF8B2E', '#3F7E44', '#0A97D9', '#56C02B', '#00689D', '#19486A'];
function muatLuar190() {
  if (SL190_MUAT) return; SL190_MUAT = true;
  fetch(BASE + 'data/statistik-luar.json?t=' + Math.floor(Date.now() / 3600000)).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { d = d || {}; if (D && D.sl) ['sinta', 'scopus'].forEach(function (k) { if (D.sl[k] && (!d[k] || String(D.sl[k].diambil || '') > String(d[k].diambil || ''))) d[k] = D.sl[k]; }); if (d.sinta || d.scopus) { SL190 = d; if (K === 'home' && D) renderHome(); } }).catch(function () { });   // v1.95: + simpanan tombol admin
}
function tglLuar190(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); if (!m) return h(s || '-'); return Number(m[3]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(m[2]) - 1] + ' ' + m[1] + (m[4] ? ', ' + m[4] + '.' + m[5] + ' WIB' : ''); }
function kpiLuar190(n, l, warna, url) { return '<div class="kpi190"' + (url ? ' onclick="bukaLuar190(' + js(url) + ')" data-t="' + ae(l + ': ' + (n === null || n === undefined ? '-' : nf(n)) + ' · klik untuk membuka sumbernya') + '"' : '') + ' style="border-radius:12px;padding:12px 14px;background:' + (warna || '#F4F8F5') + ';border-left:4px solid ' + (warna ? '#B45309' : '#14532D') + '"><b style="display:block;font-size:22px;color:#14532D">' + (n === null || n === undefined ? '-' : nf(n)) + '</b><span style="font-size:12.5px;color:#52615A">' + l + '</span></div>'; }
function daftarLuar190(id, rows, warna, sat, cari, klik, ket) {   // 10 teratas + "Lihat semua"
  var mx = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
  var baris = function (r, i) { return '<div class="r190" data-n="' + ae(String(r[0]).toLowerCase()) + '" onclick="' + klik(r) + '" style="display:' + (i < 10 ? 'grid' : 'none') + '" data-t="' + ae(r[0] + ': ' + nf(r[1]) + ' ' + sat + ' · ' + ket) + '"><span style="line-height:1.25">' + h(r[0]) + '</span><i style="background:' + warna + ';width:' + Math.max(3, Math.round(r[1] / mx * 100)) + '%"></i><b style="font-size:12.5px">' + nf(r[1]) + '</b></div>'; };
  return '<div id="' + id + '">' + rows.map(baris).join('') + '</div>' + (rows.length > 10 ? '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btnk s190" onclick="lihatLuar190(\'' + id + '\',this)">Lihat semua ' + nf(rows.length) + ' ' + cari + '</button><input id="' + id + '-q" class="i q190" style="display:none" placeholder="Cari nama…" oninput="cariLuar190(\'' + id + '\',this.value)"></div>' : '');
}
function lihatLuar190(id, b) {
  var semua = b.getAttribute('data-buka') !== '1', L = document.querySelectorAll('#' + id + ' .r190');
  for (var i = 0; i < L.length; i++) L[i].style.display = (semua || i < 10) ? 'grid' : 'none';
  b.setAttribute('data-buka', semua ? '1' : '0'); b.textContent = semua ? 'Tampilkan 10 teratas' : b.textContent.replace('Tampilkan 10 teratas', '');
  if (!semua) b.textContent = 'Lihat semua ' + nf(L.length) + ' ' + (id === 'lm190' ? 'mitra' : 'jurnal');
  var q = document.getElementById(id + '-q'); if (q) { q.style.display = semua ? '' : 'none'; if (!semua) q.value = ''; }
  var box = document.getElementById(id); box.style.maxHeight = semua ? '420px' : ''; box.style.overflowY = semua ? 'auto' : '';
}
function cariLuar190(id, v) { v = String(v || '').toLowerCase().trim(); var L = document.querySelectorAll('#' + id + ' .r190'); for (var i = 0; i < L.length; i++) L[i].style.display = !v || L[i].getAttribute('data-n').indexOf(v) >= 0 ? 'grid' : 'none'; }
function donat190(parts, label) {   // v1.90.2: donat SVG, tiap irisan bisa disorot & diklik
  var tot = parts.reduce(function (a, p) { return a + p[1]; }, 0) || 1, sd = 0, R = 60, r0 = 38;
  var pt = function (a, rr) { a = (a - 90) * Math.PI / 180; return (70 + rr * Math.cos(a)).toFixed(2) + ' ' + (70 + rr * Math.sin(a)).toFixed(2); };
  var irisan = parts.filter(function (p) { return p[1]; }).map(function (p) {
    var a0 = sd, a1 = sd + p[1] / tot * 360; sd = a1; if (a1 - a0 >= 359.99) a1 = a0 + 359.99;
    var bsr = a1 - a0 > 180 ? 1 : 0, tengah = (a0 + a1) / 2, dx = Math.cos((tengah - 90) * Math.PI / 180) * 6, dy = Math.sin((tengah - 90) * Math.PI / 180) * 6;
    return '<path style="--dx:' + dx.toFixed(1) + 'px;--dy:' + dy.toFixed(1) + 'px" fill="' + p[2] + '" d="M ' + pt(a0, R) + ' A ' + R + ' ' + R + ' 0 ' + bsr + ' 1 ' + pt(a1, R) + ' L ' + pt(a1, r0) + ' A ' + r0 + ' ' + r0 + ' 0 ' + bsr + ' 0 ' + pt(a0, r0) + ' Z"' +
      (p[3] ? ' onclick="' + p[3] + '"' : '') + ' data-t="' + ae(p[0] + ': ' + nf(p[1]) + ' ' + label + ' (' + Math.round(p[1] / tot * 100) + '%)' + (p[3] ? ' · ' + (p[4] || 'klik untuk daftarnya') : '')) + '"></path>';
  }).join('');
  return '<div class="dn190"><svg viewBox="0 0 140 140" role="img" aria-label="' + ae(label) + '">' + irisan + '<text x="70" y="72" text-anchor="middle" font-size="20" font-weight="700" fill="#14532D">' + nf(tot) + '</text><text x="70" y="88" text-anchor="middle" font-size="10" fill="#52615A">' + h(label) + '</text></svg><div class="lg190">' +
    parts.map(function (p) { return '<span' + (p[3] ? ' onclick="' + p[3] + '"' : '') + ' data-t="' + ae(p[0] + ': ' + nf(p[1]) + (p[3] ? ' · ' + (p[4] || 'klik untuk daftarnya') : '')) + '"><i style="background:' + p[2] + '"></i>' + h(p[0]) + ': <b>' + nf(p[1]) + '</b> (' + Math.round(p[1] / tot * 100) + '%)</span>'; }).join('') + '</div></div>';
}
function bukaLuar190(u) { window.open(u, '_blank', 'noopener'); }
var CSS190 = '<style>' +
  '@keyframes t190y{from{transform:scaleY(0)}to{transform:scaleY(1)}}@keyframes t190x{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes t190o{from{opacity:0;transform:scale(.6) rotate(-40deg)}to{opacity:1;transform:none}}' +
  '.sl190 .vb{gap:2px;padding:0}.sl190 .vx{gap:2px;padding:7px 0 0}.sl190 .vx span{min-width:0;font-size:10.5px;overflow:hidden}' +
  '.sl190.tampil .vb .k i,.sl190.tampil .sd190 i{animation:t190y .8s cubic-bezier(.2,.8,.2,1) backwards;transform-origin:center bottom}' +
  '.sl190.tampil .hb .r i,.sl190.tampil .r190 i{animation:t190x .8s cubic-bezier(.2,.8,.2,1) backwards;transform-origin:left center}' +
  '.sl190.tampil .dn190 svg{animation:t190o .9s cubic-bezier(.2,.8,.2,1) backwards}' +
  '.kp190{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}' +
  '.kpi190{transition:transform .2s,box-shadow .2s}.kpi190[onclick]{cursor:pointer}.kpi190:hover{transform:translateY(-4px);box-shadow:0 10px 18px rgba(20,83,45,.15)}' +
  '.g190{display:grid;gap:12px;margin-top:12px}.g190.a{grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}.g190.b{grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))}' +
  '.kt190{border:1px solid #E6EBE7;border-radius:12px;padding:12px 14px;min-width:0;transition:box-shadow .2s}.kt190:hover{box-shadow:0 6px 18px rgba(20,83,45,.10)}.kt190 h3{margin:0 0 8px;font-size:14px;color:#14532D}' +
  '.r190{grid-template-columns:minmax(0,1.3fr) 1fr auto;gap:8px;align-items:center;font-size:13px;padding:3px 6px;margin:0 -6px;border-radius:8px;cursor:pointer;transition:background .2s}' +
  '.r190 i{display:block;height:11px;border-radius:6px;transition:transform .2s,filter .2s,box-shadow .2s;transform-origin:left center}.r190 b{font-size:12.5px;transition:transform .2s}.r190 span{line-height:1.25}' +
  '.r190:hover{background:#F2F7F3}.r190:hover i{transform:scaleY(1.5);filter:brightness(1.15);box-shadow:0 3px 8px rgba(0,0,0,.18)}.r190:hover b{transform:scale(1.15)}' +
  '.q190{max-width:240px;padding:6px 10px}' +
  '.sd190w{display:flex;gap:4px;align-items:flex-end;height:150px}.sd190{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:10px;min-width:0;cursor:pointer}' +
  '.sd190 i{display:block;width:70%;border-radius:3px 3px 0 0;transition:transform .2s,filter .2s,box-shadow .2s;transform-origin:center bottom}.sd190 b{font-size:10px;transition:transform .2s}' +
  '.sd190:hover i{transform:translateY(-5px) scaleX(1.15);filter:brightness(1.15);box-shadow:0 8px 14px rgba(0,0,0,.2)}.sd190:hover b{transform:translateY(-5px)}' +
  '.dn190{display:flex;flex-direction:column;align-items:center;gap:10px}.dn190 svg{width:170px;max-width:100%;overflow:visible}' +
  '.dn190 path{cursor:pointer;transition:transform .2s,filter .2s;stroke:#fff;stroke-width:1.5}.dn190 path:hover{transform:translate(var(--dx),var(--dy));filter:brightness(1.12) drop-shadow(0 3px 4px rgba(0,0,0,.25))}' +
  '.lg190{display:flex;flex-direction:column;gap:3px;font-size:13px;align-self:stretch}.lg190 span{display:flex;align-items:center;gap:6px;padding:2px 6px;border-radius:6px;cursor:pointer;transition:background .2s}.lg190 span:hover{background:#F2F7F3}.lg190 i{width:10px;height:10px;border-radius:3px;display:inline-block}' +
  '.tb190{overflow-x:auto}.tb190 tr{transition:background .2s}.tb190 tr:hover{background:#F2F7F3}' +
  '.dn .o{transition:transform .25s}.dn .o:hover{transform:scale(1.05) rotate(3deg)}' +
  '@media (max-width:640px){.sl190 .card{padding:14px}.kp190{grid-template-columns:1fr 1fr}.kp190>div{padding:10px 11px!important}.kp190 b{font-size:18px!important}' +
  '.c190{font-size:0}.c190::before{content:"\\2019";font-size:10px}.sl190 .vb{height:150px}.sl190 .vb .k b{font-size:10px}' +
  '.sd190w{flex-wrap:wrap;height:auto;row-gap:10px}.sd190{flex:0 0 calc(11.1% - 4px);height:110px}' +
  '.r190{grid-template-columns:minmax(0,1.7fr) .8fr auto;font-size:12.5px}.q190{max-width:none;flex:1 1 100%}.btnk.s190{flex:1 1 100%;text-align:center}' +
  '.tb190 table{min-width:330px}.sl190 .kh{flex-wrap:wrap;gap:8px}}' +
  '</style>';
function amatiLuar190() {   // animasi saat bagian ini mulai terlihat
  var L = document.querySelectorAll('.sl190:not(.tampil)');
  if (!('IntersectionObserver' in window)) { for (var i = 0; i < L.length; i++) L[i].classList.add('tampil'); return; }
  var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('tampil'); o.unobserve(e.target); } }); }, { threshold: 0.12 });
  for (var j = 0; j < L.length; j++) o.observe(L[j]);
}
function luar190() {
  if (!SL190) { muatLuar190(); return ''; }
  var s = SL190.sinta || {}, c = SL190.scopus || {}, out = '';
  var kotak = function (judul, isi) { return '<div class="kt190"><h3>' + judul + '</h3>' + isi + '</div>'; };
  var grid = function (kol, isi) { return '<div class="g190 ' + (kol === '260px' ? 'a' : 'b') + '">' + isi + '</div>'; };
  var US = s.sumber || 'https://sinta.kemdiktisaintek.go.id/affiliations/profile/3519', UC = c.sumber || 'https://www.scopus.com/pages/organization/60107288';
  var buka = function (u) { return 'bukaLuar190(' + js(u) + ')'; };
  var kaki = function (diambil, ket) { return '<div style="margin-top:10px;font-size:12px;color:#52615A;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px"><span>Diperbarui otomatis: ' + tglLuar190(diambil) + '</span><span>' + ket + '</span></div>'; };
  if (s.penulis || (s.tabel || {}).Documents) {
    var tb = s.tabel || {}, baris = [['Documents', 'Dokumen'], ['Citation', 'Sitasi'], ['Cited Document', 'Dokumen tersitasi'], ['Citation Per Researchers', 'Sitasi per peneliti']];
    var tabel = '<div class="tb190" onclick="' + buka(US) + '" style="cursor:pointer" data-t="Dokumen dan sitasi · klik untuk membuka halaman SINTA"><table style="width:100%;border-collapse:collapse;font-size:13px"><tr><th></th>' + ['Scopus', 'WoS', 'GScholar', 'Garuda'].map(function (x) { return '<th style="text-align:right;color:#B45309;padding:4px">' + x + '</th>'; }).join('') + '</tr>' +
      baris.map(function (b) { var r = tb[b[0]] || {}; return '<tr style="border-top:1px solid #F0F2F0"><td style="padding:5px 4px">' + b[1] + '</td>' + ['scopus', 'wos', 'gscholar', 'garuda'].map(function (k) { var v = r[k]; return '<td style="text-align:right;padding:5px 4px">' + (v === null || v === undefined ? '-' : (v % 1 ? String(v).replace('.', ',') : nf(v))) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    var th = (s.scopusPerTahun || []).slice(-10).map(function (r) { return { t: r[0], Scopus: r[1] }; });
    var q = s.kuartil || {};
    out += kartu('UIN Ar-Raniry di SINTA', 'Sumber: SINTA Kemdiktisaintek · Afiliasi ID 3519', '<div class="kp190">' + kpiLuar190(s.penulis, 'Penulis (dosen) di SINTA', '', 'https://sinta.kemdiktisaintek.go.id/affiliations/authors/3519') + kpiLuar190(s.prodi, 'Program studi', '', 'https://sinta.kemdiktisaintek.go.id/affiliations/departments/3519/201011') + kpiLuar190(s.jurnal, 'Jurnal dikelola', '', 'https://sinta.kemdiktisaintek.go.id/journals/index/3519') +
      kpiLuar190(s.skor, 'SINTA Score Overall · 3 thn: ' + nf(s.skor3), '#FDF6EC', US) + '</div>' +
      grid('260px', kotak('Artikel Scopus per tahun', th.length ? vbar(th, [['Scopus', '#1D4ED8']], function (r) { return "keDaftar('artikel'," + js(r.t) + ",'')"; }, String(new Date().getFullYear())).replace(/<span( class="ini"[^>]*)?>20(\d\d)<\/span>/g, '<span$1><em class="c190">20</em>$2</span>').replace(/ · klik untuk daftarnya/g, ' · klik untuk artikel SIPENA tahun ini') : '<div class="kosong">Belum ada data.</div>') +
        kotak('Kuartil Scopus', donat190([['Q1', q.Q1 || 0, '#1D4ED8', "keArtikel('Scopus Q1','')", 'klik untuk artikel SIPENA Scopus Q1'], ['Q2', q.Q2 || 0, '#3B82F6', "keArtikel('Scopus Q2','')", 'klik untuk artikel SIPENA Scopus Q2'], ['Q3', q.Q3 || 0, '#93C5FD', "keArtikel('Scopus Q3','')", 'klik untuk artikel SIPENA Scopus Q3'], ['Q4', q.Q4 || 0, '#BFDBFE', "keArtikel('Scopus Q4','')", 'klik untuk artikel SIPENA Scopus Q4'], ['Non Q', q.NonQ || 0, '#9CA3AF', "keArtikel('Scopus Non Q','')", 'klik untuk artikel SIPENA Scopus Non Q']], 'dokumen')) +
        kotak('Dokumen dan sitasi', tabel)) +
      kaki(s.diambil, 'Angka sesuai halaman SINTA, bukan hitungan SIPENA'), '<a class="btnk" target="_blank" rel="noopener" href="' + h(s.sumber || 'https://sinta.kemdiktisaintek.go.id/affiliations/profile/3519') + '">Lihat di SINTA ↗</a>', 'lebar');
  }
  if (c.dokumen) {
    var bid = (c.bidang || []).slice().sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10).map(function (r) { return { n: SC_BIDANG[r[0]] || r[0], v: r[1], c: '#1D4ED8' }; });
    var sdg = c.sdg || [], smx = Math.max.apply(null, sdg.map(function (r) { return r[1]; }).concat([1]));
    var sdgHtml = sdg.length ? '<div class="sd190w">' + sdg.map(function (r) { var i = Number(r[0]) - 1; return '<div class="sd190" onclick="' + buka(UC + '#tab=sdgs') + '" data-t="' + ae('SDG ' + r[0] + ' ' + (SDG_NAMA[i] || '') + ': ' + nf(r[1]) + ' dokumen · klik untuk membuka di Scopus') + '"><b>' + nf(r[1]) + '</b><i style="background:' + (SDG_WARNA[i] || '#888') + ';height:' + Math.max(3, Math.round(r[1] / smx * 110)) + 'px"></i><span>' + r[0] + '</span></div>'; }).join('') + '</div>' +
      '<div style="font-size:12px;color:#52615A;margin-top:6px">' + sdg.slice().sort(function (a, b) { return b[1] - a[1]; }).slice(0, 2).map(function (r) { return 'SDG ' + r[0] + ' ' + (SDG_NAMA[r[0] - 1] || '') + ' (' + nf(r[1]) + ')'; }).join(' · ') + '</div>' : '<div class="kosong">Belum ada data.</div>';
    out += kartu('UIN Ar-Raniry di Scopus', 'Sumber: Scopus (Elsevier) · Organization ID 60107288', '<div class="kp190">' + kpiLuar190(c.dokumen, 'Dokumen terindeks Scopus', '', UC) + kpiLuar190(c.penulis, 'Penulis berafiliasi UIN Ar-Raniry', '', UC) + kpiLuar190(c.jumlahMitra || (c.mitra || []).length, 'Institusi mitra kolaborasi', '', UC + '#tab=collaborators') + kpiLuar190((c.sumberJurnal || []).length, 'Jurnal/sumber publikasi', '', UC) + '</div>' +
      grid('320px', kotak('Dokumen per bidang (10 teratas)', hbar(bid, function () { return buka(UC); }, 'dokumen').replace(/ · klik untuk daftarnya/g, ' · klik untuk membuka di Scopus')) + kotak('Jurnal sumber teratas', (c.sumberJurnal || []).length ? daftarLuar190('lj190', c.sumberJurnal, '#B45309', 'dokumen', 'jurnal', function (r) { return "keDaftar('artikel',''," + js(r[0]) + ")"; }, 'klik untuk mencari artikelnya di SIPENA') : '<div class="kosong">Belum ada data.</div>')) +
      grid('320px', kotak('Mitra kolaborasi teratas (dokumen bersama)', (c.mitra || []).length ? daftarLuar190('lm190', c.mitra, '#0E7490', 'dokumen bersama', 'mitra', function () { return buka(UC + '#tab=collaborators'); }, 'klik untuk membuka di Scopus') : '<div class="kosong">Belum ada data.</div>') + kotak('Kontribusi SDGs (dokumen per tujuan)', sdgHtml)) +
      kaki(c.diambil, 'Satu dokumen bisa masuk lebih dari satu bidang atau SDG'), '<a class="btnk" target="_blank" rel="noopener" href="' + h(c.sumber || 'https://www.scopus.com/pages/organization/60107288') + '">Lihat di Scopus ↗</a>', 'lebar');
  }
  if (out) setTimeout(amatiLuar190, 30);
  return out ? CSS190 + '<div class="sl190" style="display:grid;gap:14px;margin:14px 0">' + out + '</div>' : '';
}

/* v1.50: kartu Kolaborasi Penelitian */
var KOLM = 't';
function kartuKolaborasi(thDesc) {
  var P = D.penelitian.filter(function (p) { return /^20\d\d$/.test(String(p.t)); }), per = {}, fak = {}, pt = {}, ng = {}, tMhs = 0, nMhs = 0, nLuar = 0, tLuar = 0;
  P.forEach(function (p) {
    var t = String(p.t), f = String(p.k1 || '').split('|')[0] || 'Fakultas belum diisi';
    var r = per[t] = per[t] || { t: t, n: 0, mp: 0, lp: 0, m: 0 };
    r.n++;
    if (p.km) { r.mp++; r.m += p.km; tMhs += p.km; nMhs++; (fak[f] = fak[f] || { m: 0, l: 0 }).m++; }
    if (p.kl) { r.lp++; nLuar++; tLuar += p.kl; (fak[f] = fak[f] || { m: 0, l: 0 }).l++; }
    (p.kp || []).forEach(function (x) { pt[x.toLowerCase()] = 1; });
    (p.kn || []).forEach(function (x) { ng[x] = (ng[x] || 0) + 1; });
  });
  var rows = Object.keys(per).sort().slice(-8).map(function (t) { return per[t]; });
  var pct = P.length ? Math.round(nMhs / P.length * 100) : 0, nNg = Object.keys(ng).length;
  var kpi = '<div class="kolk"><div><b>' + nf(tMhs) + '</b><span>mahasiswa terlibat</span></div><div><b>' + pct + '%</b><span>kegiatan melibatkan mahasiswa</span></div>' +
    '<div><b>' + nf(tLuar) + '</b><span>dosen perguruan tinggi lain</span></div><div><b>' + nf(Object.keys(pt).length) + '</b><span>perguruan tinggi mitra</span></div><div><b>' + nf(nNg) + '</b><span>negara mitra</span></div></div>';
  var seg = '<div class="pills" style="margin:0 0 6px"><button class="pill' + (KOLM === 't' ? ' aktif' : '') + '" onclick="KOLM=\'t\';renderHome()">Per tahun</button><button class="pill' + (KOLM === 'f' ? ' aktif' : '') + '" onclick="KOLM=\'f\';renderHome()">Per fakultas</button></div>';
  var isi;
  if (!rows.length) isi = '<div class="kosong" style="padding:20px">Belum ada data.</div>';
  else if (KOLM === 'f') {
    var F = Object.keys(fak).sort(urutFak), mx = Math.max.apply(null, F.map(function (f) { return fak[f].m + fak[f].l; }).concat([1]));
    isi = '<div class="hb mati">' + F.map(function (f) { var x = fak[f]; return '<div class="r" data-t="' + ae(f + ': ' + x.m + ' melibatkan mahasiswa · ' + x.l + ' dengan dosen PT lain') + '"><span>' + h(f) + '</span><div class="t" style="display:flex"><i style="width:' + (x.m / mx * 100) + '%;background:#2F7D4F"></i><i style="width:' + (x.l / mx * 100) + '%;background:#E0A458"></i></div><b>' + nf(x.m + x.l) + '</b></div>'; }).join('') + '</div>' +
      '<div class="lgd"><span style="--c:#2F7D4F">Melibatkan mahasiswa</span><span style="--c:#E0A458">Dengan dosen perguruan tinggi lain</span></div>';
  } else {
    var W = 900, H = 250, L = 40, Rr = 40, bw = (W - L - Rr) / rows.length, mxP = Math.max.apply(null, rows.map(function (r) { return Math.max(r.mp, r.lp); }).concat([1])), mxM = Math.max.apply(null, rows.map(function (r) { return r.m; }).concat([1]));
    var y = function (v, m) { return H - 30 - v / m * (H - 60); }, sv = '<svg class="kolsvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Kolaborasi per tahun">';
    for (var g = 0; g <= 3; g++) { var yy = y(g / 3 * mxP, mxP); sv += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + yy + '" y2="' + yy + '" stroke="#EEF2EC"/><text x="' + (L - 6) + '" y="' + (yy + 4) + '" font-size="11" text-anchor="end" fill="#7A867F">' + Math.round(g / 3 * mxP) + '</text><text x="' + (W - Rr + 6) + '" y="' + (yy + 4) + '" font-size="11" fill="#1D4ED8">' + Math.round(g / 3 * mxM) + '</text>'; }
    var pts = [];
    rows.forEach(function (r, i) {
      var x = L + i * bw + bw * 0.2, w = bw * 0.28;
      sv += '<rect x="' + x + '" y="' + y(r.mp, mxP) + '" width="' + w + '" height="' + (H - 30 - y(r.mp, mxP)) + '" rx="3" fill="#2F7D4F"><title>' + r.t + ': ' + r.mp + ' dari ' + r.n + ' kegiatan melibatkan mahasiswa</title></rect>' +
        '<rect x="' + (x + w + 3) + '" y="' + y(r.lp, mxP) + '" width="' + w + '" height="' + (H - 30 - y(r.lp, mxP)) + '" rx="3" fill="#E0A458"><title>' + r.t + ': ' + r.lp + ' kegiatan dengan dosen PT lain</title></rect>' +
        '<text x="' + (L + i * bw + bw / 2) + '" y="' + (H - 10) + '" font-size="12" text-anchor="middle" fill="#52615A">' + r.t + '</text>';
      pts.push([L + i * bw + bw / 2, y(r.m, mxM), r.m]);
    });
    sv += '<polyline fill="none" stroke="#1D4ED8" stroke-width="2.5" points="' + pts.map(function (q) { return q[0] + ',' + q[1]; }).join(' ') + '"/>' +
      pts.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4" fill="#1D4ED8"><title>' + q[2] + ' mahasiswa</title></circle><text x="' + q[0] + '" y="' + (q[1] - 9) + '" font-size="11" text-anchor="middle" fill="#1D4ED8">' + q[2] + '</text>'; }).join('') + '</svg>';
    isi = '<div class="kolw">' + sv + '</div><div class="lgd"><span style="--c:#2F7D4F">Kegiatan melibatkan mahasiswa</span><span style="--c:#E0A458">Kegiatan dengan dosen perguruan tinggi lain</span><span style="--c:#1D4ED8">Jumlah mahasiswa terlibat (garis)</span></div>';
  }
  var ngT = urutObj(ng, 12);
  var neg = ngT.length ? '<div class="ngm"><b>Negara mitra:</b> ' + ngT.map(function (x) { return h(x.n) + ' ' + x.v; }).join(' · ') + ' <span class="mut">(jumlah kegiatan)</span></div>' : '';
  return kartu('Kolaborasi penelitian', 'Keterlibatan mahasiswa UIN Ar-Raniry dan dosen perguruan tinggi lain (dalam & luar negeri).', kpi + seg + isi + neg, '', 'lebar');
}
function keJenis193(j) { pilih('penelitian'); JN193 = j; HAL = 1; render(); window.scrollTo(0, 0); }   // v1.93: kartu Beranda → daftar per jenis
function keDaftar(k, t, q) { K = k; Y = q ? '' : String(t || ''); Q = q || ''; SD = ''; JP = ''; SJF = ''; HAL = 1; pergi(); }
function keArtikel(sk, t) { K = 'artikel'; Y = String(t || ''); Q = ''; SD = ''; JP = ''; SJF = sk; HAL = 1; pergi(); }
function keRekap(f) { RF.f = f === 'Belum diisi' ? '' : f; RF.p = ''; RF.tab = 'r'; K = 'rekap'; pergi(); }
/* --- Rekap Data --- */
function unitItem(r) { var u = RF.hit === 'tim' ? (r.tp || []) : [r.k1 || (r.tp || [])[0] || '']; u = u.filter(String); return u.length ? u : ['|']; }
function fakDari(u) { return u.split('|')[0] || 'Fakultas belum diisi'; }
function prodiDari(u) { return u.split('|')[1] || 'Prodi belum diisi'; }
function cocokUnit(r) { if (!RF.f) return true; return unitItem(r).some(function (u) { return fakDari(u) === RF.f && (!RF.p || prodiDari(u) === RF.p); }); }
function dalamTh(r) { var t = String(r.t || ''); return (!RF.d || t >= RF.d) && (!RF.s || t <= RF.s); }
function itemRekap() {
  return {
    pen: D.penelitian.filter(function (r) { return dalamTh(r) && (!RF.jn || r.jn === RF.jn) && (!RF.sg || r.sg === RF.sg); }),
    hki: D.hki.filter(dalamTh), art: D.artikel.filter(dalamTh)
  };
}
function judulFilter() {
  return [RF.f ? RF.f + (RF.p ? ' · ' + RF.p : '') : 'Semua fakultas', RF.jn || 'Semua jenis', RF.sg || 'Semua sumber kegiatan', 'Tahun ' + (RF.d || 'awal') + '–' + (RF.s || 'terakhir'), RF.hit === 'tim' ? 'dihitung ketua & anggota' : 'dihitung ketua saja'].join(' · ');
}
function renderRekap() {
  var el = document.getElementById('main'), semua = D.penelitian.concat(D.hki, D.artikel), fk = {}, th = {};
  semua.forEach(function (r) { (r.tp || []).forEach(function (u) { var f = u.split('|')[0], p = u.split('|')[1]; if (f) { fk[f] = fk[f] || {}; if (p) fk[f][p] = 1; } }); if (/^\d{4}$/.test(String(r.t))) th[r.t] = 1; });
  var fl = Object.keys(fk).sort(urutFak), pl = RF.f && fk[RF.f] ? Object.keys(fk[RF.f]).sort() : [], tl = Object.keys(th).sort();
  var sel = function (id, v, opsi, kosong) { return '<select onchange="RF.' + id + '=this.value;' + (id === 'f' ? 'RF.p=\'\';' : '') + 'renderRekap()"><option value="">' + kosong + '</option>' + opsi.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + h(o) + '</option>'; }).join('') + '</select>'; };
  var tabs = [['r', '📊 Ringkasan'], ['k', '🔬 Penelitian, Pengabdian & Rumah Jurnal'], ['h', '🏅 HKI'], ['a', '📰 Artikel Jurnal']];
  var html = '<div class="card"><div class="phd"><h1>Rekap Data Penelitian, Pengabdian, Pendampingan Rumah Jurnal, HKI & Artikel Jurnal</h1><p>' + h(judulFilter()) + '</p><p>Sumber: SIPENA Puslitpen LP2M UIN Ar-Raniry · dicetak ' + h(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })) + '</p></div>' +
    '<div class="np"><h2>Rekap Data per Fakultas & Program Studi</h2><p class="sub">Untuk kebutuhan akreditasi dan laporan. Data dana tidak ditampilkan.</p></div>' +
    '<div class="rf np"><label>Fakultas' + sel('f', RF.f, fl, 'Semua fakultas') + '</label><label>Program Studi' + sel('p', RF.p, pl, RF.f ? 'Semua program studi' : 'Pilih fakultas dulu') + '</label>' +
    '<label>Jenis' + sel('jn', RF.jn, JNS, 'Semua jenis') + '</label><label>Sumber Kegiatan' + sel('sg', RF.sg, SGS, 'Semua sumber') + '</label>' +
    '<label>Dari tahun' + sel('d', RF.d, tl, 'Awal') + '</label><label>Sampai' + sel('s', RF.s, tl, 'Terakhir') + '</label>' +
    '<label>Hitung dosen<select onchange="RF.hit=this.value;renderRekap()"><option value="tim"' + (RF.hit === 'tim' ? ' selected' : '') + '>Ketua & anggota</option><option value="ketua"' + (RF.hit === 'ketua' ? ' selected' : '') + '>Ketua saja</option></select></label></div>' +
    '<div class="seg np" style="margin:14px 0">' + tabs.map(function (t) { return '<button class="' + (RF.tab === t[0] ? 'on' : '') + '" onclick="RF.tab=\'' + t[0] + '\';pergi()">' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div id="rkIsi"></div><div class="np" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px"><button class="btn" onclick="window.print()">🖨 Cetak / Simpan PDF</button>' +
    (RF.f || RF.jn || RF.sg || RF.d || RF.s ? '<button class="pill" onclick="RF={f:\'\',p:\'\',jn:\'\',sg:\'\',d:\'\',s:\'\',hit:RF.hit,tab:RF.tab};renderRekap()">Hapus filter</button>' : '') + '</div>' +
    '<p class="cat np" style="margin-top:12px">PDF berisi bagian yang sedang dibuka sesuai filter. Tidak memuat dana, rekening, NIP, NPWP, atau nomor HP. ' + (RF.hit === 'tim' ? 'Satu kegiatan dihitung sekali per prodi/fakultas walaupun beberapa dosennya terlibat; anggota dihitung bila tertaut ke Data Peneliti.' : 'Dihitung menurut prodi ketua.') + '</p></div>';
  el.innerHTML = html;
  var I = itemRekap(), x = document.getElementById('rkIsi');
  if (RF.tab === 'r') x.innerHTML = tabelRingkas(I);
  else if (RF.tab === 'k') x.innerHTML = tabelKeg(I.pen.filter(cocokUnit));
  else if (RF.tab === 'h') x.innerHTML = tabelHki(I.hki.filter(cocokUnit));
  else x.innerHTML = tabelArt(I.art.filter(cocokUnit));
  ganti();
}
function tabelRingkas(I) {
  var jn = RF.jn ? [RF.jn] : JNS, sg = RF.sg ? [RF.sg] : SGS, kol = [];
  jn.forEach(function (j) { sg.forEach(function (s) { kol.push([j, s]); }); });
  var R = {};   // fak -> {c:{}, p:{prodi:{c}}}
  var tambah = function (r, kunci) {
    var fs = {}, ps = {};
    unitItem(r).forEach(function (u) { fs[fakDari(u)] = 1; ps[fakDari(u) + '|' + prodiDari(u)] = 1; });
    Object.keys(fs).forEach(function (f) { R[f] = R[f] || { c: {}, p: {} }; R[f].c[kunci] = (R[f].c[kunci] || 0) + 1; });
    Object.keys(ps).forEach(function (fp) { var f = fp.split('|')[0], p = fp.split('|')[1]; R[f].p[p] = R[f].p[p] || {}; R[f].p[p][kunci] = (R[f].p[p][kunci] || 0) + 1; });
  };
  I.pen.forEach(function (r) { tambah(r, r.jn + '|' + r.sg); });
  I.hki.forEach(function (r) { tambah(r, 'HKI'); });
  I.art.forEach(function (r) { tambah(r, 'ART'); if (/^Scopus/.test(r.sk || '')) tambah(r, 'SC'); if (r.sk === 'Sinta 1' || r.sk === 'Sinta 2') tambah(r, 'S12'); });
  var fks = Object.keys(R).filter(function (f) { return !RF.f || f === RF.f; }).sort(urutFak);
  if (!fks.length) return '<div class="kosong">Belum ada data untuk pilihan ini.</div>';
  var sel = function (c, k) { return '<td class="n' + (k ? ' gl' : '') + '">' + nf(c[k] || 0) + '</td>'; };
  var isiBaris = function (c) { return kol.map(function (k, i) { return '<td class="n' + (i % sg.length === 0 ? ' gl' : '') + '">' + nf(c[k[0] + '|' + k[1]] || 0) + '</td>'; }).join('') + sel(c, 'HKI').replace('class="n gl"', 'class="n gl"') + '<td class="n">' + nf(c.ART || 0) + '</td><td class="n">' + nf(c.SC || 0) + '</td><td class="n">' + nf(c.S12 || 0) + '</td>'; };
  var head = '<thead><tr><th rowspan="2">Fakultas / Program Studi</th>' + jn.map(function (j) { return '<th class="n gl" colspan="' + sg.length + '">' + h(j) + '</th>'; }).join('') +
    '<th class="n gl" rowspan="2">HKI</th><th class="n" rowspan="2">Artikel</th><th class="n" rowspan="2">Scopus</th><th class="n" rowspan="2">Sinta 1–2</th></tr><tr>' +
    jn.map(function () { return sg.map(function (s, i) { return '<th class="n' + (i === 0 ? ' gl' : '') + '">' + h(s) + '</th>'; }).join(''); }).join('') + '</tr></thead>';
  var body = fks.map(function (f) {
    var ps = Object.keys(R[f].p).filter(function (p) { return !RF.p || p === RF.p; }).sort(function (a, b) { return (/belum/.test(a) ? 1 : 0) - (/belum/.test(b) ? 1 : 0) || a.localeCompare(b); });
    return '<tr class="fk kl2" data-t="Klik untuk melihat daftar kegiatan fakultas ini" onclick="RF.f=' + js(f) + ';RF.p=\'\';RF.tab=\'k\';pergi()"><td class="jd">' + h(f) + '</td>' + isiBaris(R[f].c) + '</tr>' +
      ps.map(function (p) { return '<tr class="pr kl2" data-t="Klik untuk melihat daftar kegiatan prodi ini" onclick="RF.f=' + js(f) + ';RF.p=' + js(p) + ';RF.tab=\'k\';pergi()"><td class="jd">' + h(p) + '</td>' + isiBaris(R[f].p[p]) + '</tr>'; }).join('');
  }).join('');
  return '<div class="tw"><table class="rk rs">' + head + '<tbody>' + body + '</tbody></table></div>';
}
function prodiHtml(r) { var a = prodiTeks(r); return a ? a.split('; ').map(function (p) { return '<div class="psl">' + h(p) + '</div>'; }).join('') : '-'; }   // v1.49: satu prodi per baris
function prodiTeks(r) { return unitItem(r).filter(function (u) { return !RF.f || fakDari(u) === RF.f; }).map(prodiDari).filter(function (p, i, a) { return a.indexOf(p) === i; }).join('; '); }
function urutTh(a) { return a.slice().sort(function (x, y) { return String(y.t).localeCompare(String(x.t)) || String(x.j).localeCompare(String(y.j)); }); }
function tabelKeg(L) {
  if (!L.length) return '<div class="kosong">Belum ada kegiatan untuk pilihan ini.</div>';
  return '<div class="tw"><table class="rk dft"><colgroup><col style="width:40px"><col style="width:54px"><col style="width:31%"><col style="width:22%"><col style="width:17%"><col style="width:20%"></colgroup><thead><tr><th class="n">No</th><th>Tahun</th><th>Judul</th><th>Ketua & Anggota</th><th>Jenis · Sumber</th><th>Program Studi</th></tr></thead><tbody>' + urutTh(L).map(function (r, i) {
    return '<tr class="kl2" onclick="keItem(\'penelitian\',' + js(r.id) + ')"><td class="n">' + (i + 1) + '</td><td data-l="Tahun">' + h(r.t) + '</td><td class="jd">' + h(r.j) + '<div class="ke">Lihat →</div></td><td data-l="Ketua & Anggota"><b>' + h(r.n) + '</b> <span class="mut">(ketua)</span>' + ((r.ag || []).length ? '<div class="nm">' + h(r.ag.join(' · ')) + '</div>' : '') + '</td>' +
      '<td data-l="Jenis · Sumber"><span class="tg2">' + h(r.jn || 'Penelitian') + '</span>' + h(r.sg || '') + (r.k ? '<br><small>' + h(r.k) + '</small>' : '') + '</td><td class="pst" data-l="Program Studi">' + prodiHtml(r) + '</td></tr>';
  }).join('') + '</tbody></table></div>';
}
function unduhFile(u) { var m = String(u || '').match(/\/d\/([\w-]{20,})/) || String(u || '').match(/[?&]id=([\w-]{20,})/); return m ? 'https://drive.google.com/uc?export=download&id=' + m[1] : u; }
function tabelHki(L) {
  if (!L.length) return '<div class="kosong">Belum ada HKI untuk pilihan ini.</div>';
  return '<div class="tw"><table class="rk dft"><colgroup><col style="width:40px"><col style="width:54px"><col style="width:25%"><col style="width:8%"><col style="width:9%"><col style="width:17%"><col style="width:20%"><col style="width:108px"></colgroup><thead><tr><th class="n">No</th><th>Tahun</th><th>Judul</th><th>Jenis HKI</th><th>Nomor</th><th>Pencipta / Inventor</th><th>Program Studi</th><th>Sertifikat</th></tr></thead><tbody>' + urutTh(L).map(function (r, i) {
    return '<tr class="kl2" onclick="keItem(\'hki\',' + js(r.id) + ')"><td class="n">' + (i + 1) + '</td><td data-l="Tahun">' + h(r.t) + '</td><td class="jd">' + h(r.j) + '</td><td data-l="Jenis HKI">' + h(r.jh) + '</td><td data-l="Nomor">' + d(r.no) + '</td><td class="nm" data-l="Pencipta / Inventor">' + d(r.pc) + '</td><td class="pst" data-l="Program Studi">' + prodiHtml(r) + '</td>' +
      '<td class="sert">' + ((r.fl || []).length ? '<a class="unduh" href="' + h(hrefDet('hki', kodeHki(r))) + '" onclick="event.stopPropagation();keDetail(\'hki\',' + js(kodeHki(r)) + ');return false">Lihat sertifikat</a>' : '<small>-</small>') + '</td></tr>';
  }).join('') + '</tbody></table></div>';
}
function linkArt(r) { var doi = String(r.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//, ''); return doi ? 'https://doi.org/' + doi : (r.lj || r.ljr || ''); }
function tabelArt(L) {
  if (!L.length) return '<div class="kosong">Belum ada artikel untuk pilihan ini.</div>';
  return '<div class="tw"><table class="rk dft"><colgroup><col style="width:40px"><col style="width:54px"><col style="width:27%"><col style="width:15%"><col style="width:11%"><col style="width:17%"><col style="width:20%"></colgroup><thead><tr><th class="n">No</th><th>Tahun</th><th>Judul</th><th>Jurnal</th><th>Status Jurnal</th><th>Penulis</th><th>Program Studi</th></tr></thead><tbody>' + urutTh(L).map(function (r, i) {
    var u = linkArt(r);
    return '<tr class="kl2" onclick="keItem(\'artikel\',' + js(r.id) + ')"><td class="n">' + (i + 1) + '</td><td data-l="Tahun">' + h(r.t) + '</td><td class="jd">' + h(r.j) + '<div class="ke">Lihat →</div></td><td data-l="Jurnal">' + d(r.nj) + '</td>' +
      '<td data-l="Status Jurnal">' + (sjSemua196(r).map(function (x) { return '<span class="sjp ' + kSJ196(x) + '">' + h(x) + '</span>'; }).join(' ') || '<span class="sjp">' + h(r.sk || '-') + '</span>') + '</td><td class="nm" data-l="Penulis">' + penulisArt189(r) + '</td><td class="pst" data-l="Program Studi">' + prodiHtml(r) + '</td></tr>';
  }).join('') + '</tbody></table></div>';
}
/* --- menuju satu butir di daftar --- */
function keItem(kat, id) {   // v1.70: penelitian, HKI, dan artikel membuka halaman sendiri
  if (kat === 'pb' && D && cariItem('pb', id)) { keDetail('pb', id); return; }   // v1.75
  var r0 = (kat === 'penelitian' || kat === 'hki' || kat === 'artikel') && D ? cariItem(kat, id) : null;
  if (r0) { keDetail(kat === 'penelitian' ? 'pen' : kat === 'hki' ? 'hki' : 'art', kat === 'penelitian' ? kodePen(r0) : kat === 'hki' ? kodeHki(r0) : r0.id); return; }
  DET = null; K = kat; Y = ''; Q = ''; SD = ''; JP = ''; SJF = ''; DDON = ''; pergi(id); }
function sorotItem(id) {
  var rows = saring(), i = -1;
  for (var k = 0; k < rows.length; k++) if (rows[k].id === id) { i = k; break; }
  if (i >= 0 && HAL !== Math.floor(i / PER) + 1) { HAL = Math.floor(i / PER) + 1; draw(); }
  setTimeout(function () {
    var el = document.getElementById((K === 'penelitian' ? 'pn_' : 'it_') + id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('sorot'); void el.offsetWidth; el.classList.add('sorot');
  }, 120);
}
/* ======================= v1.42: tombol Back/Forward browser ======================= */
var ITEM = '';
var KUNCI_RF = ['f', 'p', 'jn', 'sg', 'd', 's', 'hit', 'tab'];
function tulisHash() {
  var q = [], add = function (k, v) { if (v !== '' && v != null) q.push(k + '=' + encodeURIComponent(v)); };
  if (K === 'rekap') KUNCI_RF.forEach(function (k) { if (!(k === 'hit' && RF.hit === 'tim') && !(k === 'tab' && RF.tab === 'r')) add(k, RF[k]); });
  else if (K === 'peneliti') { add('q', PQ); add('f', PF); add('p', PP); add('i', PI); }   // v1.44
  else if (K === 'pengumuman') { }   // v1.61: kode pengumuman di jalur /pengumuman/kode
  else if (LBL[K]) { add('y', Y); add('q', Q); add('sd', SD); add('jp', JP); add('sj', SJF); if (HAL > 1) add('h', HAL); add('i', ITEM); }
  var jl = JALUR[K] != null ? JALUR[K] : K;   // v1.61: alamat rapi (tanpa #)
  if (K === 'pengumuman' && PGI) jl += '/' + encodeURIComponent(PGI);
  return jl + (q.length ? '?' + q.join('&') : '');
}
function bacaHash() {   // v1.61: baca alamat rapi; alamat lama (#… dan /nama-dosen) tetap dikenali lalu dirapikan oleh ganti()
  var hs = String(location.hash || '').replace(/^#/, ''), lama = hs && hs.indexOf('ke=') !== 0 ? hs : '', sg = segJalur(), k = '', sub = '', qs = '', p = {};
  DET = null;   // v1.70
  var keDsn = function (sl) { sl = String(sl).toLowerCase(); K = 'dosen'; if (DS !== sl) { DT = ''; DPT = ''; } DS = sl; Y = ''; Q = ''; ITEM = ''; DDON = ''; };
  if (lama) { k = lama.split('?')[0]; qs = lama.split('?')[1] || ''; }
  else {
    qs = location.search.replace(/^\?/, '');
    if (sg[0] === 'dosen' && sg[1]) { keDsn(sg[1]); var t185 = TABK185[sg[2] || ''] || ''; DT = t185; DPT = t185 === 'pub' ? (SUBK185[sg[3] || ''] || '') : ''; DPTP = !!DPT; return; }   // v1.85: tautan per tab
    if ((sg[0] === 'penelitian' || sg[0] === 'hki' || sg[0] === 'artikel') && sg[1]) {   // v1.70: halaman sendiri
      DET = { k: sg[0] === 'hki' ? 'hki' : sg[0] === 'artikel' ? 'art' : (sg[2] === 'eksekutif' ? 'es' : 'pen'), id: sg[1] };
      K = sg[0]; Y = ''; Q = ''; SD = ''; JP = ''; SJF = ''; HAL = 1; ITEM = ''; DDON = ''; PGI = ''; return;
    }
    if ((sg[0] === 'policy-brief' || sg[0] === 'artikel-populer') && sg[1]) {   // v1.75: halaman Policy Brief / Artikel Populer
      DET = { k: 'pb', id: sg[1] }; K = 'pb'; Y = ''; Q = ''; SD = ''; JP = ''; SJF = ''; HAL = 1; ITEM = ''; DDON = ''; PGI = ''; return;
    }
    if (sg[0] === 'artikel-populer' && !sg[1]) { K = 'pb'; Y = ''; Q = ''; SD = ''; JP = 'Artikel Populer'; SJF = ''; HAL = 1; ITEM = ''; DDON = ''; PGI = ''; return; }
    if (sg[0] === 'pengumuman' && sg[1]) { k = 'pengumuman'; sub = sg[1]; }
    else k = kunciDariJalur(sg.slice(0, 2).join('/')) || kunciDariJalur(sg[0] || '') || '';
    if (!k && sg.length === 1 && sg[0] && !/\.html?$/i.test(sg[0])) { keDsn(sg[0]); return; }   // profil lama /nama-dosen
  }
  qs.split('&').forEach(function (s) { var i = s.indexOf('='); if (i > 0) try { p[s.substring(0, i)] = decodeURIComponent(s.substring(i + 1)); } catch (e) { } });
  K = kunciSah(k) ? k : 'home';
  PGI = K === 'pengumuman' ? (sub || p.i || '') : '';
  if (K === 'peneliti') { PQ = p.q || ''; PF = p.f || ''; PP = p.p || ''; PI = p.i || ''; }
  Y = p.y || ''; Q = p.q || ''; SD = p.sd || ''; JP = p.jp || ''; SJF = p.sj || ''; HAL = Number(p.h) || 1; ITEM = p.i || ''; DDON = '';
  if (K === 'rekap') { RF = { f: '', p: '', jn: '', sg: '', d: '', s: '', hit: 'tim', tab: 'r' }; KUNCI_RF.forEach(function (k2) { if (p[k2]) RF[k2] = p[k2]; }); }
}
function terapkan() {
  var it = ITEM;
  if (K !== 'dosen') document.title = JUDUL0;
  render();
  SUDAH = urlKini();
  if (it && LBL[K] && !DET) sorotItem(it); else window.scrollTo({ top: 0, behavior: 'auto' });
  ITEM = '';   // sorotan hanya sekali; filter berikutnya tidak membawa butir ini
}
/** pindah halaman: tercatat di riwayat browser (bisa Back) */
function pergi(item) {
  ITEM = item || '';
  var u = urlTujuan();
  if (urlKini() !== u) try { history.pushState(null, '', u); } catch (e) { }   // v1.61: semua halaman memakai alamat rapi
  terapkan();
}
/** perubahan pilihan/filter: alamat diperbarui tanpa menambah riwayat */
function ganti() { if (!D) return; var u = urlTujuan(); if (urlKini() !== u) try { history.replaceState(null, '', u); } catch (e) { } SUDAH = urlKini(); }
window.addEventListener('hashchange', function () { if (!D || !location.hash || /^#ke=/.test(location.hash)) return; bacaHash(); terapkan(); });   // v1.61: tautan lama bertanda # dirapikan
/* ======================= v1.44: PROFIL DOSEN PENELITI ======================= */
var DPTP = false, DPT = '', DS = '', DT = '', PQ = '', PF = '', PP = '', PI = '', SUDAH = '';   // v1.49: PI = saringan Interest
/* v1.85: tautan sendiri per tab & sub-tab Profil Dosen + tombol Bagikan */
var TABJ185 = { pen: 'penelitian', pgb: 'pengabdian', pub: 'publikasi', hki: 'hki', web: 'website', exp: 'experience' };
var SUBJ185 = { art: 'artikel-jurnal', kp: 'artikel-populer', bk: 'buku', pb: 'policy-brief', mk: 'makalah' };
var TABK185 = {}, SUBK185 = {};
Object.keys(TABJ185).forEach(function (k) { TABK185[TABJ185[k]] = k; });
Object.keys(SUBJ185).forEach(function (k) { SUBK185[SUBJ185[k]] = k; });
function jalurTabDs185() {
  if (!DT || !TABJ185[DT]) return '';
  return '/' + TABJ185[DT] + (DT === 'pub' && DPTP && SUBJ185[DPT] ? '/' + SUBJ185[DPT] : '');
}
function pilihTabDs(t) { DT = t; DPT = ''; DPTP = false; renderDosen(); ganti(); }
function pilihSubDs(s) { DPT = s; DPTP = true; renderDosen(); ganti(); }
function bagikanDs(btn) {
  var u = location.origin + urlTujuan(), jd = document.title;
  var pesan = function (s) { var o = btn.textContent; btn.textContent = s; setTimeout(function () { btn.textContent = o; }, 2200); };
  if (navigator.share) { navigator.share({ title: jd, url: u }).catch(function () { }); return; }
  var salin = function () { var a = document.createElement('textarea'); a.value = u; a.style.position = 'absolute'; a.style.left = '-9999px'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); pesan('✓ Tautan disalin'); } catch (e) { window.prompt('Salin tautan ini:', u); } document.body.removeChild(a); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { pesan('✓ Tautan disalin'); }, salin); else salin();
}
function keInterest(t) { K = 'peneliti'; DS = ''; DT = ''; PQ = ''; PF = ''; PP = ''; PI = t; pergi(); }
function chipInt(t, sp) {   // sp: di dalam baris tautan → <span> (tautan tidak boleh bersarang)
  var c = 'dp-chip' + (PI && t.toLowerCase() === PI.toLowerCase() ? ' on' : ''), k = ' title="Lihat dosen dengan Interest ini" onclick="event.stopPropagation();event.preventDefault();keInterest(this.textContent)"';
  return sp ? '<span class="' + c + '" role="link" tabindex="0"' + k + ' onkeydown="if(event.key===\'Enter\'){event.preventDefault();event.stopPropagation();keInterest(this.textContent)}">' + h(t) + '</span>' : '<a class="' + c + '" href="' + h(hrefK('peneliti')) + '?i=' + encodeURIComponent(t) + '"' + k + '>' + h(t) + '</a>'; }
/* v1.61: BASE didefinisikan di awal (dekat JALUR) */
var EXK = ['Pengalaman Kerja', 'Pengalaman Organisasi', 'Editorial Member', 'Reviewer', 'Narasumber / Pembicara', 'Lainnya'];   // v1.55

/* ======================= v1.70: HALAMAN SENDIRI (penelitian · Executive Summary · HKI · artikel) ======================= */
var DET = null;   // { k: 'pen' | 'es' | 'hki' | 'art', id: kode }
function kodePen(r) { return String(r && (r.reg || r.id) || ''); }
function kodeHki(r) { var m = String(r && r.no || '').toUpperCase().replace(/\s+/g, '').match(/[A-Z]{1,4}\d{8,}/); return m ? m[0] : String(r && r.id || ''); }
function hrefDet(k, kode) { if (k === 'pb') return hrefPb175(kode); kode = encodeURIComponent(kode || ''); return BASE + (k === 'pen' ? 'penelitian/' + kode : k === 'es' ? 'penelitian/' + kode + '/eksekutif' : k === 'hki' ? 'hki/' + kode : 'artikel/' + kode); }
function jLink(k, kode, judul) { return '<a class="jl" href="' + h(hrefDet(k, kode)) + '" onclick="keDetail(\'' + k + '\',' + js(kode) + ');return false" title="Buka halaman">' + h(judul) + '</a>'; }
function keDetail(k, kode) { DET = { k: k, id: String(kode || '') }; K = k === 'hki' ? 'hki' : k === 'art' ? 'artikel' : k === 'pb' ? 'pb' : 'penelitian'; Y = ''; Q = ''; SD = ''; JP = ''; SJF = ''; HAL = 1; DDON = ''; pergi(); }
function cariPen(kode) { var r = null, u = String(kode).toUpperCase(); (D.penelitian || []).some(function (x) { if (String(x.reg || '') === kode || String(x.id).toUpperCase() === u) { r = x; return true; } }); return r; }
function cariHki(kode) { var r = null, u = String(kode).toUpperCase(); (D.hki || []).some(function (x) { if (kodeHki(x) === u || String(x.id).toUpperCase() === u) { r = x; return true; } }); return r; }
function cariArt(kode) { var r = null, u = String(kode).toUpperCase(); (D.artikel || []).some(function (x) { if (String(x.id).toUpperCase() === u) { r = x; return true; } }); return r; }
function penDariId(id) { return id ? cariItem('penelitian', id) : null; }
function labelOcDet(r) {   // label ★ Outcome → halaman penelitian asal
  var p = penDariId(r.oc), t = '★ Outcome' + (r.ot || r.oj ? ' ' + h(r.oj || 'Penelitian') + (r.ot ? ' ' + h(r.ot) : '') : '');
  if (p) return '<a class="tag oc" href="' + h(hrefDet('pen', kodePen(p))) + '" title="Lihat kegiatan asal Outcome ini" onclick="keDetail(\'pen\',' + js(kodePen(p)) + ');return false">' + t + '</a>';
  return r.ot ? '<span class="tag oc mati">' + t + '</span>' : '';
}
function sjTag(k) { return '<span class="tag ' + (kSJ(k) === 'sc' ? 'b' : kSJ(k) === 'wos' ? 'v' : kSJ(k) === 'st' ? 'y' : 'ns') + '">' + h(k) + '</span>'; }
function crumb(a) { return '<div class="dt-crumb">' + a.map(function (x) { return x[1] ? '<a href="' + h(x[2] || '#') + '" onclick="' + x[1] + ';return false">' + h(x[0]) + '</a>' : h(x[0]); }).join(' › ') + '</div>'; }
function kosongDet(t) { return '<div class="card"><div class="kosong">' + t + '</div><div class="aksi"><button class="btnk" onclick="pilih(\'' + (DET && DET.k === 'hki' ? 'hki' : DET && DET.k === 'art' ? 'artikel' : DET && DET.k === 'pb' ? 'pb' : 'penelitian') + '\')">← Kembali ke daftar</button></div></div>'; }
function ytEmbed(u) { var m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/); return m ? 'https://www.youtube-nocookie.com/embed/' + m[1] : ''; }
function renderDetail() {
  var m = document.getElementById('main'), k = DET.k;
  gambarNav();
  if (k === 'pen' || k === 'es') { var r = cariPen(DET.id); if (!r) { document.title = JUDUL0; m.innerHTML = kosongDet('Penelitian ini tidak ditemukan atau belum ditampilkan di portal.'); return; } return k === 'pen' ? detPen(m, r) : detEs(m, r); }
  if (k === 'pb') { var b = cariPb175(DET.id); if (!b) { document.title = JUDUL0; m.innerHTML = kosongDet('Policy Brief / Artikel Populer ini tidak ditemukan atau belum ditampilkan di portal.'); return; } return detPb175(m, b); }   // v1.75
  if (k === 'hki') { var x = cariHki(DET.id); if (!x) { document.title = JUDUL0; m.innerHTML = kosongDet('HKI ini tidak ditemukan atau belum ditampilkan di portal.'); return; } return detHki(m, x); }
  var a = cariArt(DET.id); if (!a) { document.title = JUDUL0; m.innerHTML = kosongDet('Artikel ini tidak ditemukan atau belum ditampilkan di portal.'); return; } detArt(m, a);
}
function detPen(m, r) {
  document.title = r.j + ' · SIPENA';
  var kode = kodePen(r), hk = (D.hki || []).filter(function (x) { return x.oc === r.id; }), ar = (D.artikel || []).filter(function (x) { return x.oc === r.id; }), pb = (D.pb || []).filter(function (x) { return x.op === r.id; });
  var kw = String(r.kw || '').split(/[,;]\s*/).filter(String).map(function (x) { return '<span class="kw">' + h(x) + '</span>'; }).join('');
  var ang = (r.ag || []).length ? r.ag.map(function (a, j) { var x = (r.ax || [])[j], o = (r.ao || [])[j]; if (!x && o && D.or && D.or[o] && D.or[o].s === 'p') x = 'Praktisi'; return ((r.as || [])[j] ? namaLink(a, r.as[j]) : namaOrang174(a, o)) + (x ? ' <span class="axl">' + h(x) + '</span>' : ''); }).join(', ') : '-';
  var yt = ytEmbed(r.vd);
  var lu = (r.es ? '<a class="dt-k" href="' + h(hrefDet('es', kode)) + '" onclick="keDetail(\'es\',' + js(kode) + ');return false"><div class="ik">📄</div><b>Executive Summary</b><span>Ringkasan eksekutif hasil kegiatan</span></a>' : '') +
    hk.map(function (x) { return '<a class="dt-k" href="' + h(hrefDet('hki', kodeHki(x))) + '" onclick="keDetail(\'hki\',' + js(kodeHki(x)) + ');return false"><div class="ik">🏅</div><b>HKI · ' + h(x.jh) + '</b><span>' + h(x.j) + '</span></a>'; }).join('') +
    ar.map(function (x) { return '<a class="dt-k" href="' + h(hrefDet('art', x.id)) + '" onclick="keDetail(\'art\',' + js(x.id) + ');return false"><div class="ik">📰</div><b>Artikel Jurnal</b><span>' + h(x.j) + (x.nj ? ' · ' + h(x.nj) : '') + '</span><div style="margin-top:6px">' + sjSemua196(x).map(sjTag196).join(' ') + '</div></a>'; }).join('') +
    pb.map(function (x) { return '<a class="dt-k" href="' + h(hrefDet('pb', x.id)) + '" onclick="keDetail(\'pb\',' + js(x.id) + ');return false"><div class="ik">📝</div><b>' + h(x.jp) + '</b><span>' + h(x.j) + '</span></a>'; }).join('') +
    (r.vd && !yt ? '<a class="dt-k" href="' + h(r.vd) + '" target="_blank" rel="noopener"><div class="ik">▶</div><b>Video</b><span>Tonton video kegiatan ↗</span></a>' : '');
  m.innerHTML = crumb([[r.jn || 'Penelitian', 'keJenis193(' + js(r.jn || 'Penelitian') + ')', hrefK('penelitian')], [r.reg || r.j]]) +   // v1.96.1: breadcrumb mengikuti jenis
    '<div class="card"><div class="tags"><span class="tag">' + h(r.t) + '</span>' + (r.jn ? '<span class="tag b">' + h(r.jn) + '</span>' : '') + '<span class="tag g">Terverifikasi</span>' + (r.th ? '<span class="tag ' + (r.th === 'Selesai' ? 'g selesai' : 'y') + '">' + h(r.th) + '</span>' : '') + '</div>' +
    '<h1 class="dt-h1">' + h(r.j) + '</h1><div class="dt-meta">' + (r.reg ? '<div>Nomor Registrasi</div><div>' + h(r.reg) + '</div>' : '') +
    '<div>Klaster</div><div>' + d(r.k) + '</div><div>Tahun</div><div>' + d(r.t) + '</div><div>Sumber Dana</div><div>' + d(r.sd) + '</div>' +
    '<div>Ketua</div><div>' + (r.n ? namaLink(r.n, r.ks) : '-') + '</div><div>Anggota</div><div>' + ang + '</div><div>Program Studi</div><div>' + d(r.ps) + ' · <b>Fakultas:</b> ' + d(r.f) + '</div></div>' +
    '<div class="aksi"><button class="btnk" onclick="salinDet(this)">🔗 Salin tautan</button></div></div>' +
    '<div class="card"><h3 style="margin:0">Abstrak</h3>' + (r.a ? '<div class="abs" style="margin:0">' + d(r.a) + '</div>' : '<div class="mut">Abstrak belum tersedia.</div>') + (kw ? '<div class="tags"><b class="mut">Kata kunci:</b> ' + kw + '</div>' : '') + '</div>' +
    (yt ? '<div class="card"><h3 style="margin:0">Video</h3><div class="dt-vidw"><div class="dt-vid"><iframe src="' + h(yt) + '" title="Video kegiatan" allowfullscreen loading="lazy"></iframe></div></div></div>' : '') +
    (lu ? '<div class="card"><h3 style="margin:0">Luaran</h3><div class="dt-lu">' + lu + '</div></div>' : '');
}
function detEs(m, r) {
  document.title = 'Executive Summary · ' + r.j + ' · SIPENA';
  var kode = kodePen(r);
  m.innerHTML = crumb([[r.jn || 'Penelitian', 'keJenis193(' + js(r.jn || 'Penelitian') + ')', hrefK('penelitian')], [r.reg || 'Kegiatan', "keDetail('pen'," + js(kode) + ")", hrefDet('pen', kode)], ['Executive Summary']]) +
    '<div class="card"><h1 class="dt-h1">' + h(r.j) + '</h1><div class="mut">Ketua: ' + d(r.n) + ' · ' + d(r.t) + '</div>' +
    '<div class="aksi"><a class="btnk" href="' + h(hrefDet('pen', kode)) + '" onclick="keDetail(\'pen\',' + js(kode) + ');return false">← Halaman kegiatan</a><button class="btnk p" id="dt-unduh" disabled>⬇ Unduh PDF</button></div>' +
    (r.es ? '<div class="dt-vw" id="dt-vw"><div class="mut">Memuat Executive Summary…</div></div>' : '<div class="kosong">Executive Summary belum tersedia.</div>') + '</div>';
  if (r.es) tampilBerkas('es', r.id, 0);
}
function detHki(m, r) {
  document.title = r.j + ' · HKI · SIPENA';
  m.innerHTML = crumb([['HKI', "pilih('hki')", hrefK('hki')], [kodeHki(r)]]) +
    '<div class="card"><div class="tags"><span class="tag o">' + h(r.jh) + '</span><span class="tag">' + h(r.t) + '</span>' + labelOcDet(r) + '</div><h1 class="dt-h1">' + h(r.j) + '</h1>' +
    '<div class="dt-meta"><div>Jenis HKI</div><div>' + d(r.jh) + '</div><div>Nomor</div><div>' + d(r.no) + '</div>' + (r.tg ? '<div>Tanggal</div><div>' + h(r.tg) + '</div>' : '') +
    '<div>Pencipta / Inventor</div><div>' + d(r.pc) + '</div><div>Pemegang hak</div><div>' + h(r.ph || 'UIN Ar-Raniry Banda Aceh') + '</div><div>Program Studi</div><div>' + (typeof prodiTeks === 'function' ? d(prodiTeks(r)) : '-') + '</div></div>' +
    '<div class="aksi"><button class="btnk" onclick="salinDet(this)">🔗 Salin tautan</button></div></div>' +
    ((r.fl || []).length ? '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h3 style="margin:0">Sertifikat</h3><button class="btnk p" id="dt-unduh" disabled>⬇ Unduh sertifikat</button></div>' +
      (r.fl.length > 1 ? '<div class="pills">' + r.fl.map(function (u, j) { return '<button class="pill' + (j ? '' : ' aktif') + '" onclick="document.querySelectorAll(\'.dt-sp\').forEach(function(b){b.classList.remove(\'aktif\')});this.classList.add(\'aktif\');tampilBerkas(\'hki\',' + js(r.id) + ',' + j + ')" class="dt-sp">Sertifikat ' + (j + 1) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="dt-vw" id="dt-vw"><div class="mut">Memuat sertifikat…</div></div></div>' : '<div class="card"><div class="kosong">Sertifikat belum tersedia.</div></div>');
  if ((r.fl || []).length) tampilBerkas('hki', r.id, 0);
}
function detArt(m, r) {
  document.title = r.j + ' · Artikel Jurnal · SIPENA';
  var doi = String(r.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim(), du = doi ? 'https://doi.org/' + doi : '';
  var baca = r.lj || r.ljr || du;
  m.innerHTML = crumb([['Artikel Jurnal', "pilih('artikel')", hrefK('artikel')], [r.id]]) +
    '<div class="card"><h1 class="dt-h1">' + h(r.j) + '</h1><div class="dt-meta">' +
    '<div>Judul</div><div><b>' + h(r.j) + '</b></div><div>Penulis</div><div>' + penulisArt189(r) + '</div><div>Jurnal</div><div>' + d(r.nj) + '</div>' +
    '<div>Status Jurnal</div><div>' + (sjSemua196(r).length ? sjSemua196(r).map(sjTag196).join(' ') : '-') + '</div>' +
    '<div>Volume/Edisi</div><div id="dt-vol">' + (doi ? '<span class="mut">memuat…</span>' : '-') + '</div><div>Tahun</div><div>' + d(r.t) + '</div>' +
    '<div>DOI</div><div>' + (du ? '<a href="' + h(du) + '" target="_blank" rel="noopener">' + h(du) + '</a>' : '-') + '</div></div>' +
    (labelOcDet(r) ? '<div class="tags">' + labelOcDet(r) + '</div>' : '') +
    '<div class="aksi">' + (baca ? '<a class="btnk p" href="' + h(baca) + '" target="_blank" rel="noopener">🌐 Baca di situs jurnal</a>' : '') + '<button class="btnk" onclick="salinDet(this)">🔗 Salin tautan</button></div></div>';
  if (doi) volumeDoi(doi);
}
var VOL = {};
function volumeDoi(doi) {
  var isi = function (t) { var e = document.getElementById('dt-vol'); if (e) e.innerHTML = t ? h(t) : '-'; };
  if (VOL[doi] != null) { isi(VOL[doi]); return; }
  fetch('https://api.crossref.org/works/' + encodeURIComponent(doi)).then(function (x) { if (!x.ok) throw 0; return x.json(); }).then(function (j) {
    var w = j.message || {}, th = ((w['published-print'] || w['published-online'] || w.issued || {})['date-parts'] || [[]])[0][0] || '';
    var a = []; if (w.volume) a.push('Vol. ' + w.volume); if (w.issue) a.push('Nomor ' + w.issue); if (a.length && th) a.push(th);
    VOL[doi] = a.join(', '); isi(VOL[doi]);
  }).catch(function () { VOL[doi] = ''; isi(''); });
}
function salinDet(b) { var u = location.origin + urlKini(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = '✓ Tautan disalin'; }, function () { prompt('Salin tautan ini:', u); }); }
/* penampil berkas: Executive Summary & sertifikat HKI diambil lewat SIPENA (tanpa membuka Google Drive) */
var PDFJS = null;
function muatPdfJs() {
  if (PDFJS) return PDFJS;
  PDFJS = new Promise(function (ok, gg) {
    var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    sc.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; ok(window.pdfjsLib); };
    sc.onerror = function () { PDFJS = null; gg(new Error('Penampil PDF tidak bisa dimuat.')); }; document.head.appendChild(sc);
  });
  return PDFJS;
}
var BKS = {};
function tampilBerkas(kat, id, n) {
  var vw = document.getElementById('dt-vw'), un = document.getElementById('dt-unduh'), kunci = kat + '|' + id + '|' + n, C = window.SIPENA_CFG || {};
  if (!vw) return;
  vw.innerHTML = '<div class="mut">Memuat…</div>'; if (un) un.disabled = true;
  var ambil = BKS[kunci] ? Promise.resolve(BKS[kunci]) : fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ fn: '_berkas', args: [kat, id, n] }), credentials: 'omit', redirect: 'follow' })
    .then(function (x) { return x.json(); }).then(function (j) { if (!j.ok) throw new Error(j.error); BKS[kunci] = j.data; return j.data; });
  ambil.then(function (b) {
    var bin = atob(b.b64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    if (un) { un.disabled = false; un.onclick = function () { var url = URL.createObjectURL(new Blob([u8], { type: b.mime })); var a = document.createElement('a'); a.href = url; a.download = b.nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); }; }
    if (/^image\//.test(b.mime)) { vw.innerHTML = ''; var im = new Image(); im.alt = b.nama; im.src = URL.createObjectURL(new Blob([u8], { type: b.mime })); vw.appendChild(im); return; }
    return muatPdfJs().then(function (lib) { return lib.getDocument({ data: u8 }).promise; }).then(function (pdf) {
      vw.innerHTML = '';
      var lebar = Math.min(900, vw.clientWidth - 28 || 800), r = window.devicePixelRatio || 1, urut = Promise.resolve();
      for (var p = 1; p <= pdf.numPages; p++) (function (p) {
        urut = urut.then(function () { return pdf.getPage(p).then(function (pg) {
          var v0 = pg.getViewport({ scale: 1 }), sk = lebar / v0.width, v = pg.getViewport({ scale: sk * r }), c = document.createElement('canvas');
          c.width = v.width; c.height = v.height; c.style.width = (v.width / r) + 'px'; vw.appendChild(c);
          return pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
        }); });
      })(p);
      return urut;
    });
  }).catch(function (e) { vw.innerHTML = '<div class="mut">' + h((e && e.message) || 'Berkas tidak bisa ditampilkan.') + '</div>'; });
}
/* profil dosen: Riwayat Pendidikan (sesudah Brief Profile) */
function pdHtml(p) {
  var a = p.pd || []; if (!a.length) return '';
  return '<div class="dp-pd"><h3>🎓 Riwayat Pendidikan</h3><table><tbody>' + a.map(function (x) { return '<tr><td>' + h(x.j) + '</td><td>' + h(x.p) + '<div class="mut">' + h(x.u) + (x.t ? ' · ' + h(x.t) : '') + '</div></td></tr>'; }).join('') + '</tbody></table></div>';
}
var JUDUL0 = 'Portal Sistem Informasi Penelitian · SIPENA';   // v1.52
function slugPath() { var s = location.pathname.substring(BASE.length).replace(/\/(index\.html)?$/, ''); return s && !/\.html?$/i.test(s) && s.indexOf('/') < 0 ? decodeURIComponent(s).toLowerCase() : ''; }
function dosenDari(s) { return (D.ds || []).filter(function (x) { return x.s === s; })[0]; }
function keDosen(s) { if (!s) return; DET = null; K = 'dosen'; DS = s; DT = ''; DPT = ''; DDON = ''; pergi(); }
/* v1.89: nama penulis artikel yang dosen SIPENA bisa diklik ke profilnya; pemilik profil ditebalkan */
function penulisArt189(r, kecuali) {
  var au = String(r.pn || '').split(/\s*;\s*/).filter(String); if (!au.length) return '-';
  var ps = r.pds || [];
  return au.map(function (nm, j) { var s = ps[j]; if (s && s === kecuali) return '<strong class="pmk" style="display:inline;color:#14532D">' + h(nm) + '</strong>'; return s ? '<a class="np" href="' + h(BASE + 'dosen/' + s) + '" onclick="event.stopPropagation();keDosen(\'' + h(s) + '\');return false" title="Lihat profil dosen">' + h(nm) + '</a>' : h(nm); }).join('; ');
}
function namaLink(nm, s) { return s ? '<a class="np" href="' + h(BASE + 'dosen/' + s) + '" onclick="keDosen(\'' + h(s) + '\');return false" title="Lihat profil dosen">' + h(nm) + '</a>' : h(nm); }
/* v1.51: foto kecil / avatar (laki-laki · perempuan berjilbab · inisial) */
function avL() { return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#E3EEE6"/><path d="M10 64c1-12 10-19 22-19s21 7 22 19z" fill="#1F3A5F"/><path d="M26 45l6 9 6-9z" fill="#fff"/><path d="M30.5 47h3l-.6 12h-1.8z" fill="#14532D"/><rect x="27" y="37" width="10" height="9" rx="3" fill="#E9B98F"/><ellipse cx="32" cy="27" rx="11" ry="12.5" fill="#F1C7A0"/><path d="M21 25c0-9 5-13.5 11-13.5S43 16 43 25c-2-4-5-6.5-11-6.5S23 21 21 25z" fill="#2B2B2B"/><circle cx="28" cy="28" r="1.2" fill="#3a2a20"/><circle cx="36" cy="28" r="1.2" fill="#3a2a20"/><path d="M29 33.5q3 2 6 0" stroke="#a5654a" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>'; }
function avP() { return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#E3EEE6"/><path d="M9 64c1-13 10-20 23-20s22 7 23 20z" fill="#5B6B8C"/><path d="M32 10c-11 0-17 8-17 18 0 7 3 12 6 15l-3 7c5 3 9 4 14 4s9-1 14-4l-3-7c3-3 6-8 6-15 0-10-6-18-17-18z" fill="#2F7D6B"/><ellipse cx="32" cy="29" rx="9.5" ry="11" fill="#F1C7A0"/><path d="M22.5 25c1-7 5-9.5 9.5-9.5s8.5 2.5 9.5 9.5c-3-2.5-6-3.2-9.5-3.2s-6.5.7-9.5 3.2z" fill="#2F7D6B"/><circle cx="28.5" cy="29.5" r="1.2" fill="#3a2a20"/><circle cx="35.5" cy="29.5" r="1.2" fill="#3a2a20"/><path d="M29.3 34.5q2.7 1.8 5.4 0" stroke="#b5654a" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>'; }
function avI(n) { return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#DCE7DF"/><text x="32" y="39" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="20" fill="#14532D">' + h(inisial(n)) + '</text></svg>'; }
function avatarDs(p) { return p.jk === 'P' ? avP() : p.jk === 'L' ? avL() : avI(p.n); }
function avGagal(img) { var p = dosenDari(img.getAttribute('data-s')); img.parentNode.innerHTML = p ? avatarDs(p) : ''; }
function fotoDs(p) { return p.ft ? '<img src="' + h(p.ft) + '" alt="" loading="lazy" data-s="' + h(p.s) + '" onerror="avGagal(this)">' : avatarDs(p); }
function inisial(n) { return String(n || '').split(/\s+/).filter(String).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); }
var LABEL_NA = 'Pensiun/Meninggal Dunia/Non Aktif';   // v1.58
function renderPeneliti() {
  var L0 = (D.ds || []).filter(function (p) { return !p.x; });
  var fk = {}, pr = {}; L0.forEach(function (p) { if (p.f) fk[p.f] = 1; if (p.ps && (!PF || p.f === PF)) pr[p.ps] = 1; });
  if (PP && !pr[PP]) PP = '';
  var q = PQ.toLowerCase();
  var pi = PI.toLowerCase();
  var L = L0.filter(function (p) { var it = (p.it || []).join(' | ').toLowerCase();
    return (!q || p.n.toLowerCase().indexOf(q) >= 0 || p.ng.toLowerCase().indexOf(q) >= 0 || it.indexOf(q) >= 0) && (!PF || p.f === PF) && (!PP || p.ps === PP) &&
      (!pi || (p.it || []).some(function (x) { return x.toLowerCase() === pi; })); });   // v1.49: Interest
  var gr = {}; L.forEach(function (p) { var c = (p.n[0] || '#').toUpperCase(); if (!/[A-Z]/.test(c)) c = '#'; (gr[c] = gr[c] || []).push(p); });
  var hf = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (c) { return '<a class="' + (gr[c] ? '' : 'mati') + '" onclick="var e=document.getElementById(\'dg' + c + '\');if(e)e.scrollIntoView({behavior:\'smooth\'})">' + c + '</a>'; }).join('');
  document.getElementById('main').innerHTML = '<div class="card">' +
    '<div class="dp-cari"><input id="dpq" placeholder="Cari nama dosen atau Interest…" value="' + h(PQ) + '" oninput="PQ=this.value;renderDsInti();ganti()">' +
    '<select onchange="PF=this.value;PP=\'\';renderPeneliti();ganti()"><option value="">Semua fakultas</option>' + Object.keys(fk).sort(urutFak).map(function (f) { return '<option' + (PF === f ? ' selected' : '') + '>' + h(f) + '</option>'; }).join('') + '</select>' +
    '<select onchange="PP=this.value;renderPeneliti();ganti()"><option value="">Semua program studi</option>' + Object.keys(pr).sort().map(function (f) { return '<option' + (PP === f ? ' selected' : '') + '>' + h(f) + '</option>'; }).join('') + '</select></div>' +
    (PI ? '<div class="dp-fi">Disaring Interest: <span class="dp-chip on">' + h(PI) + '</span><button onclick="PI=\'\';renderPeneliti();ganti()">✕ hapus saringan</button></div>' : '') +
    '<div class="dp-huruf">' + hf + '</div></div>' +
    '<div class="card"><div class="mut" style="font-size:13px">' + L.length.toLocaleString('id-ID') + ' dosen</div>' + (L.length ? '<div class="dp-rh"><span>Nama</span><span>Program Studi</span><span>Fakultas</span></div>' +
    Object.keys(gr).sort().map(function (c) { return '<div class="dp-grp"><h3 id="dg' + c + '">' + c + '</h3>' + gr[c].map(function (p) {
      return '<a class="dp-row" href="' + h(BASE + 'dosen/' + p.s) + '" onclick="keDosen(\'' + h(p.s) + '\');return false"><div class="dp-nm"><span class="dp-mini">' + fotoDs(p) + '</span><div><b>' + h(p.n) + '</b>' + (p.na ? ' <span class="dp-na kecil">' + LABEL_NA + '</span>' : '') + ((p.it || []).length ? '<div class="dp-cs">' + p.it.map(function (t) { return chipInt(t, 1); }).join('') + '</div>' : '') + '</div></div><span><i class="dp-lb">Program Studi: </i>' + d(p.ps) + '</span><span><i class="dp-lb">Fakultas: </i>' + d(p.f) + '</span></a>'; }).join('') + '</div>'; }).join('') :
    '<div class="kosong">Tidak ada dosen untuk pencarian ini.</div>') + '</div>';
}
function renderDsInti() {   // ketik pencarian: fokus tetap di kotak cari
  var i0 = document.getElementById('dpq'), pos = i0 ? i0.selectionStart : 0;
  renderPeneliti(); ganti();
  var i = document.getElementById('dpq'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) { } }
}
function cariItem(kat, id) { var r = null; (D[kat] || []).some(function (x) { if (x.id === id) { r = x; return true; } }); return r; }
function renderDosen() {
  var p = dosenDari(DS), m = document.getElementById('main');
  if (!p && D && D.al && D.al[DS] && dosenDari(D.al[DS])) { DS = D.al[DS]; p = dosenDari(DS); try { ganti(); } catch (e) { } }   // v1.72: alamat profil lama → baru
  if (!p) { document.title = JUDUL0; m.innerHTML = '<div class="card"><a class="dp-back" onclick="pilih(\'peneliti\')">← Semua dosen</a><div class="kosong">Profil dosen ini tidak ditemukan. Periksa kembali alamatnya.</div></div>'; return; }
  document.title = p.ng + ' · Profil Dosen · SIPENA';   // judul per tab diatur di bawah
  if (p.pr && !p.ld) muatProfilDosen(p);   // Brief Profile & Experience dimuat terpisah agar portal tetap ringan
  var pen = [], pgb = [];
  p.pn.forEach(function (x) { var r = cariItem('penelitian', x[0]); if (r) (r.jn === 'Pengabdian' ? pgb : pen).push([r, x[1]]); });
  var urut = function (a, b) { return String(b[0].t).localeCompare(String(a[0].t)); };
  pen.sort(urut); pgb.sort(urut);
  var art = p.ar.map(function (id) { return cariItem('artikel', id); }).filter(Boolean).sort(function (a, b) { return String(b.t).localeCompare(String(a.t)); });
  var hk = p.hk.map(function (id) { return cariItem('hki', id); }).filter(Boolean).sort(function (a, b) { return String(b.t).localeCompare(String(a.t)); });
  var bk = (p.bk || []).slice().sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
  // v1.82: Policy Brief & Artikel Populer luaran penelitian dosen ini (dari data Policy Brief portal), tanpa dobel judul
  var pnId = {}; (p.pn || []).forEach(function (x) { pnId[x[0]] = 1; });
  var kunciJ = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 60); };
  var pbMilik = (D.pb || []).filter(function (r) { return pnId[r.op] || (r.pls || []).indexOf(p.s) >= 0; });
  var pbA = pbMilik.filter(function (r) { return r.jp === 'Policy Brief'; }).sort(function (a, b) { return String(b.t).localeCompare(String(a.t)); });
  var adaKp = {}; (p.kp || []).forEach(function (k) { adaKp[kunciJ(k[1])] = 1; });
  var kpA = (p.kp || []).map(function (k) { return { k: k }; }).concat(pbMilik.filter(function (r) { return r.jp !== 'Policy Brief' && !adaKp[kunciJ(r.j)]; }).map(function (r) { return { r: r }; }));
  var ex = {}; (p.ex || []).forEach(function (e) { (ex[e.k] = ex[e.k] || []).push(e); });
  var ids = [['sc', 'Scopus', 'https://www.scopus.com/authid/detail.uri?authorId=', p.sc], ['wos', 'Web of Science', 'https://www.webofscience.com/wos/author/record/', p.wos],
    ['st', 'SINTA', 'https://sinta.kemdiktisaintek.go.id/authors/profile/', p.st], ['gs', 'Google Scholar', 'https://scholar.google.com/citations?user=', p.gs], ['orc', 'ORCID', 'https://orcid.org/', p.orc]].filter(function (x) { return x[3]; })
    .map(function (x) { return [x[0], x[1], /^https?:\/\//i.test(x[3]) ? x[3] : x[2] + encodeURIComponent(x[3])]; });
  var tabs = [['brief', 'Brief Profile', !!p.br || !!(p.pd && p.pd.length) || (p.pr && !p.ld)], ['pen', 'Penelitian (' + pen.length + ')', true], ['pgb', 'Pengabdian (' + pgb.length + ')', true], ['pub', 'Publikasi (' + (art.length + bk.length + kpA.length + (p.mk || []).length + pbA.length) + ')', true],
    ['hki', 'HKI (' + hk.length + ')', hk.length > 0], ['web', 'Personal Website', !!p.web], ['exp', 'Experience', (p.ex || []).length > 0 || (p.pr && !p.ld)]].filter(function (t) { return t[2]; });
  if (!DT || !tabs.some(function (t) { return t[0] === DT; })) DT = tabs[0][0];
  var LBT185 = { pen: 'Penelitian', pgb: 'Pengabdian', pub: 'Publikasi', hki: 'HKI', web: 'Personal Website', exp: 'Experience' }, LBS185 = { art: 'Artikel Jurnal', kp: 'Artikel Populer', bk: 'Buku', pb: 'Policy Brief', mk: 'Makalah' };
  if (LBT185[DT]) document.title = (DT === 'pub' && DPTP && LBS185[DPT] ? LBS185[DPT] : LBT185[DT]) + ' · ' + p.ng + ' · Profil Dosen · SIPENA';   // v1.85
  var kartu = function (cls, n, lbl, tab, gaya) { return '<button class="' + cls + '"' + (gaya ? ' style="' + gaya + '"' : '') + ' title="Lihat daftar ' + lbl.toLowerCase() + '" onclick="keTabDs(\'' + tab + '\')"><b>' + n + '</b><span>' + lbl + '</span></button>'; };
  var head = '<div class="card"><a class="dp-back" href="' + h(hrefK('peneliti')) + '" onclick="pilih(\'peneliti\');return false">← Semua dosen</a><div class="dp-ph"><div class="dp-av' + (p.ft ? '' : ' dp-avs') + '">' + fotoDs(p) + '</div>' +
    '<div><h2>' + h(p.ng) + '</h2>' + (p.na ? '<p class="dp-na">' + LABEL_NA + '</p>' : '') + (p.jab ? '<p class="sub">' + h(p.jab) + '</p>' : '') + (p.ps ? '<p class="sub"><b class="dp-lk">Program Studi:</b> ' + h(p.ps) + '</p>' : '') + (p.f ? '<p class="sub"><b class="dp-lk">Fakultas:</b> ' + h(String(p.f).replace(/^Fakultas\s+/i, '')) + '</p>' : '') +
    '<div class="dp-int"><span class="lb">Interest:</span>' + ((p.it || []).length ? p.it.map(function (t) { return chipInt(t); }).join('') : ' -') + '</div>' +   // v1.49
    (p.e ? '<a class="mail" href="mailto:' + h(p.e) + '">✉ ' + h(p.e) + '</a>' : '') +
    (ids.length ? '<div class="dp-idb">' + ids.map(function (x) { return '<a class="' + x[0] + '" href="' + h(x[2]) + '" target="_blank" rel="noopener">' + x[1] + ' ↗</a>'; }).join('') + '</div>' : '') + '</div></div>' +
    '<div class="dp-kt">' + kartu('k1', pen.length, 'Penelitian', 'pen') + kartu('k2', pgb.length, 'Pengabdian', 'pgb') + kartu('k3', art.length + kpA.length + bk.length + pbA.length + (p.mk || []).length, 'Publikasi Ilmiah', 'pub') + kartu('k4', hk.length, 'HKI', hk.length ? 'hki' : 'pub', '--w:#A16207;--m:#FEF3C7') + '</div></div>';   // v1.97.4: Publikasi Ilmiah (semua isi tab) + HKI
  var kosong = '<p class="dp-cat">Belum ada data.</p>', isi = '';
  var tahun = function (t) { return '<span class="th">' + h(t || '-') + '</span>'; };
  if ((DT === 'brief' || DT === 'exp') && p.pr && !p.ld) isi = '<p class="dp-cat">Memuat profil…</p>';
  else if (DT === 'brief') isi = (p.br ? '<div class="dp-brief">' + h(p.br) + '</div>' : '') + pdHtml(p);   // v1.70: + Riwayat Pendidikan
  else if (DT === 'pen' || DT === 'pgb') {
    var L = DT === 'pen' ? pen : pgb;
    isi = L.length ? L.map(function (x) { var r = x[0];
      return '<a class="dp-it" href="' + h(hrefK('penelitian')) + '?i=' + encodeURIComponent(r.id) + '" onclick="keItem(\'penelitian\',\'' + h(r.id) + '\');return false">' + tahun(r.t) + '<div><b>' + h(r.j) + '</b><small><span class="dp-tg' + (x[1] === 'Ketua' ? ' k' : '') + '">' + x[1] + '</span>' + h(r.jn || 'Penelitian') + (r.sg ? ' · ' + h(r.sg) : '') + (r.k ? ' · ' + h(r.k) : '') + (r.sd ? ' · <b class="dp-sd">Sumber Dana: ' + h(r.sd) + '</b>' : '') + '</small></div><span class="ke">Lihat →</span></a>'; }).join('') : kosong;   // v1.54
  } else if (DT === 'pub') {
    var artR = function (r) { var u = r.lj || r.doi || r.ljr || '';   // v1.89: kartu jadi div agar nama penulis di dalamnya bisa diklik
      return (u ? '<div class="dp-it" data-u="' + h(u) + '" onclick="window.open(this.getAttribute(\'data-u\'),\'_blank\',\'noopener\')">' : '<div class="dp-it diam">') + tahun(r.t) + '<div><b>' + h(r.j) + '</b><small>' + (r.oc || r.ot ? '<span class="dp-tg oc">★ Luaran Penelitian</span>' : '') + sjSemua196(r).map(function (x) { return '<span class="dp-tg sj">' + h(x) + '</span>'; }).join('') + h(r.nj || '') + (r.pn ? (r.nj ? ' · ' : '') + penulisArt189(r, DS) : '') + '</small></div>' + (u ? '<span class="ke">Buka jurnal ↗</span></div>' : '</div>'); };
    var bukuR = function (b) { return (b[4] ? '<a class="dp-it" href="' + h(b[4]) + '" target="_blank" rel="noopener">' : '<div class="dp-it diam">') + tahun(b[0]) + '<div><b>' + h(b[1]) + '</b><small>' + (b[5] ? '<span class="dp-tg oc">★ Luaran Penelitian</span>' : '') + h(b[2] || '') + (b[3] ? ' · ISBN ' + h(b[3]) : '') + '</small></div>' + (b[4] ? '<span class="ke">Lihat ↗</span></a>' : '</div>'); };
    // v1.55: Artikel Jurnal · Buku · Artikel Populer & Opini · Makalah Konferensi/Seminar
    var tglK = function (d) { var m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? Number(m[3]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(m[2]) - 1] + ' ' + m[1] : String(d || ''); };
    var buka = function (u) { return u ? '<a class="dp-it" href="' + h(u) + '" target="_blank" rel="noopener">' : '<div class="dp-it diam">'; };
    var tutup = function (u, t) { return u ? '<span class="ke">' + t + ' ↗</span></a>' : '</div>'; };
    var kpR = function (k) { return buka(k[3]) + tahun(String(k[0]).substring(0, 4)) + '<div><b>' + h(k[1]) + '</b><small>' + (k[5] ? '<span class="dp-tg oc">★ Luaran Penelitian</span>' : '') + '<span class="dp-tg ap">' + h(k[4]) + '</span>' + h([k[2], /-/.test(k[0]) ? tglK(k[0]) : ''].filter(String).join(' · ')) + '</small></div>' + tutup(k[3], 'Baca'); };
    var mkR = function (k) { return buka(k[7]) + tahun(String(k[0]).substring(0, 4)) + '<div><b>' + h(k[1]) + '</b><small><span class="dp-tg ap">' + h(k[5] || 'Makalah') + '</span>' + (k[9] ? '<span class="dp-tg sj">Prosiding ' + h(k[9]) + '</span>' : '') + h([k[2], k[3], k[4], tglK(k[0]), k[6]].filter(String).join(' · ')) + (k[8] ? ' · ' + h(k[8]) : '') + '</small></div>' + tutup(k[7], 'Lihat'); };
    var grup = function (t, L) { return L.length ? '<h3 class="dp-gp">' + t + '</h3>' + L.join('') : ''; };
    // v1.82: sub-tab berwarna · daftar per tahun (tahun terbaru terbuka)
    var pbR = function (r) { var u = hrefPb175(r.id);
      return '<a class="dp-it" href="' + h(u) + '" onclick="keDetail(\'pb\',' + js(r.id) + ');return false">' + tahun(r.t) + '<div><b>' + h(r.j) + '</b><small><span class="dp-tg oc">\u2605 Luaran Penelitian</span><span class="dp-tg ap">' + h(r.jp) + '</span>' + h(r.pj || '') + '</small></div><span class="ke">Lihat \u2192</span></a>'; };
    var thK = function (k) { return String(k[0] || '').substring(0, 4); };
    var bukuBab = function (b) { return /^dalam\s/.test(String(b[2] || '')); };
    var bukuR2 = function (b) { return bukuR(b).replace('<small>', '<small>' + (bukuBab(b) ? '<span class="dp-tg ap">Bab buku</span>' : '')); };
    var SUB = [
      ['art', 'Artikel Jurnal', art.map(function (r) { return { t: String(r.t || '').substring(0, 4), x: artR(r) }; }), 'artikel'],
      ['kp', 'Artikel Populer', kpA.map(function (o) { return o.k ? { t: thK(o.k), x: kpR(o.k) } : { t: String(o.r.t || '').substring(0, 4), x: pbR(o.r) }; }), 'artikel'],
      ['bk', 'Buku', bk.map(function (b) { return { t: String(b[0] || '').substring(0, 4), x: bukuR2(b) }; }), 'buku'],
      ['pb', 'Policy Brief', pbA.map(function (r) { return { t: String(r.t || '').substring(0, 4), x: pbR(r) }; }), 'policy brief'],
      ['mk', 'Makalah', (p.mk || []).map(function (k) { return { t: thK(k), x: mkR(k) }; }), 'makalah']];
    if (!DPT || !SUB.some(function (s) { return s[0] === DPT; })) DPT = (SUB.filter(function (s) { return s[2].length; })[0] || SUB[0])[0];
    var aktif = SUB.filter(function (s) { return s[0] === DPT; })[0], grp = {}, urutT = [];
    aktif[2].forEach(function (o) { var y = o.t || '-'; if (!grp[y]) { grp[y] = []; urutT.push(y); } grp[y].push(o.x); });
    urutT.sort(function (a, b) { return String(b).localeCompare(String(a)); });
    isi = '<div class="dp-sub">' + SUB.map(function (s) { return '<button class="s-' + s[0] + (s[0] === DPT ? ' on' : '') + '" onclick="pilihSubDs(\'' + s[0] + '\')">' + s[1] + ' (' + s[2].length + ')</button>'; }).join('') + '</div>' +
      '<div class="dp-subp s-' + aktif[0] + '"><h3 class="dp-gp">' + aktif[1] + ' <small>' + aktif[2].length + ' ' + aktif[3] + '</small></h3>' +
      (urutT.length ? urutT.map(function (y, i) { return '<details class="dp-thn"' + (i === 0 ? ' open' : '') + '><summary><span>Tahun ' + h(y) + '</span><small>' + grp[y].length + ' ' + aktif[3] + '</small></summary>' + grp[y].join('') + '</details>'; }).join('') : kosong) + '</div>';
  } else if (DT === 'hki') {
    isi = hk.map(function (r) { var f = (r.fl || [])[0];
      return '<div class="dp-it" onclick="keItem(\'hki\',\'' + h(r.id) + '\')">' + tahun(r.t) + '<div><b>' + h(r.j) + '</b><small>' + (r.oc ? '<span class="dp-tg oc">★ Luaran Penelitian</span>' : '') + '<span class="dp-tg">' + h(r.jh || 'HKI') + '</span>' + (r.no ? 'Nomor ' + h(r.no) : '') + '</small></div>' +   // v1.56
        '<span class="ke">' + (f ? '<a href="' + h(f) + '" target="_blank" rel="noopener" onclick="event.stopPropagation()">Sertifikat ↓</a> · ' : '') + 'Lihat →</span></div>'; }).join('');
  } else if (DT === 'web') isi = '<div class="dp-web"><div><b>Website pribadi</b><br><span class="mut">' + h(p.web) + '</span></div><a class="btn" href="' + h(p.web) + '" target="_blank" rel="noopener">Kunjungi website ↗</a></div>';
  else isi = '<div class="dp-ex">' + EXK.filter(function (k) { return ex[k]; }).map(function (k) {
    return '<h3>' + k + '</h3>' + ex[k].slice().sort(function (a, b) { return (b.s ? Number(b.s) : 9999) - (a.s ? Number(a.s) : 9999) || Number(b.m || 0) - Number(a.m || 0); }).map(function (e) {
      return '<div class="e"><b>' + h(e.m ? e.m + ' – ' + (e.s ? (e.s === e.m ? '' : e.s) : 'sekarang') : (e.s || '')).replace(/ – $/, '') + '</b><span>' + h(e.ket) + '</span></div>'; }).join(''); }).join('') + '</div>';
  m.innerHTML = head + '<div class="card"><div class="dp-seg" id="dpseg">' + tabs.map(function (t) { return '<button class="' + (DT === t[0] ? 'on' : '') + '" onclick="pilihTabDs(\'' + t[0] + '\')">' + t[1] + '</button>'; }).join('') +
    '<button class="dp-bagi" title="Bagikan tautan tab ini" onclick="bagikanDs(this)">🔗 Bagikan</button>' + (p.s ? '<button class="dp-pdf" title="Unduh profil ini sebagai PDF" onclick="unduhProfilPdf(this,\'' + h(p.s) + '\')">⬇ Unduh PDF</button>' : '') + '</div>' + isi + '</div>';   // v1.54
}
function muatProfilDosen(p) {
  if (p.mm) return;
  p.mm = 1;
  var C = window.SIPENA_CFG || {};
  fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ fn: '_profilDosen', args: [p.s] }), credentials: 'omit', redirect: 'follow' })
    .then(function (r) { return r.json(); })
    .then(function (j) { if (!j.ok) throw new Error(j.error); p.br = (j.data || {}).br || ''; p.ex = (j.data || {}).ex || []; p.pd = (j.data || {}).pd || []; })
    .catch(function () { p.br = p.br || ''; p.ex = p.ex || []; })
    .then(function () { p.ld = 1; if (K === 'dosen' && DS === p.s) { var y = window.scrollY; renderDosen(); window.scrollTo(0, y); } });
}
/* v1.54: status jurnal ganda (Scopus/Sinta + WoS) & unduh Profil Dosen PDF */
function sjSemua196(r) {   // v1.96: semua indeks artikel (Scopus → WoS → Sinta → lainnya)
  var parts = String((r && r.sj) || '').split(/\s*;\s*/).filter(Boolean);
  if (!parts.length) { var a = []; if (r && r.sk && !/^Belum/.test(r.sk)) a.push(r.sk); if (r && r.w && r.sk !== 'Web of Science') a.push('WoS'); return a; }
  var sc = [], wo = [], si = [], ln = [];
  parts.forEach(function (x) { x = String(x).trim(); if (/^scopus/i.test(x)) sc.push(x.replace(/non\s*q/i, 'Non-Q')); else if (/\bwos\b|web of science|^(scie|ssci|ahci|esci)$/i.test(x)) wo.push(/^web of science$/i.test(x) ? 'WoS' : x); else if (/^(sinta\s*-?\s*|s\s*)[1-6]$/i.test(x)) si.push('Sinta ' + x.replace(/\D/g, '')); else if (!/^lainnya$/i.test(x)) ln.push(x); });
  return sc.concat(wo, si, ln);
}
function kSJ196(x) { return /^Scopus/i.test(x) ? 'sc' : /^(WoS|Web of)/i.test(x) ? 'wos' : /^Sinta/i.test(x) ? 'st' : ''; }
function sjTag196(x) { var k = kSJ196(x); return '<span class="tag ' + (k === 'sc' ? 'b' : k === 'wos' ? 'v' : k === 'st' ? 'y' : 'ns') + '">' + h(x) + '</span>'; }
function skL(r) { var a = r && r.sk ? [r.sk] : []; if (r && r.w && r.sk !== 'Web of Science') a.push('Web of Science'); if (r && r.ss && a.indexOf(r.ss) < 0) a.push(r.ss); return a; }   // v1.94: + Sinta pendamping
function sjTeks(s) { return String(s || '').replace(/\s*;\s*/g, ' · '); }
function unduhProfilPdf(btn, slug) {
  var C = window.SIPENA_CFG || {}, l = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan PDF…';
  fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ fn: '_profilPdf', args: [slug] }), credentials: 'omit', redirect: 'follow' })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j.ok) throw new Error(j.error || 'Gagal membuat PDF');
      var bin = atob(j.data.b64), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var url = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' })), a = document.createElement('a');
      a.href = url; a.download = j.data.nama || 'Profil Dosen.pdf'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    })
    .catch(function (e) { alert('PDF profil belum dapat dibuat: ' + (e.message || e) + '. Silakan coba lagi.'); })
    .then(function () { btn.disabled = false; btn.textContent = l; });
}
function keTabDs(t) { DT = t; DPT = ''; DPTP = false; renderDosen(); ganti(); var e = document.getElementById('dpseg'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function urlTujuan() { if (DET) return hrefDet(DET.k, DET.id); return K === 'dosen' ? BASE + 'dosen/' + encodeURIComponent(DS) + jalurTabDs185() : BASE + tulisHash(); }   // v1.61
function urlKini() { return location.pathname + location.search + location.hash; }
window.addEventListener('popstate', function () { if (!D || urlKini() === SUDAH) return; bacaHash(); terapkan(); });
/* --- keterangan saat disorot --- */
(function () {
  var t = document.createElement('div'); t.className = 'tip'; document.body.appendChild(t);
  document.addEventListener('mousemove', function (e) {
    var k = e.target.closest && e.target.closest('[data-t]');
    if (!k) { t.style.display = 'none'; return; }
    t.textContent = k.getAttribute('data-t'); t.style.display = 'block';
    t.style.left = Math.min(e.clientX + 12, window.innerWidth - 270) + 'px'; t.style.top = (e.clientY - 34) + 'px';
  });
})();

/* v1.74: mahasiswa, dosen perguruan tinggi lain, dan praktisi → popup identitas (tanpa akun; NIM hanya untuk mahasiswa) */
function namaOrang174(nm, o) { return o && D && D.or && D.or[o] ? '<a class="np" href="javascript:void 0" onclick="popOrang174(\'' + h(o) + '\');return false" title="Lihat identitas">' + h(nm) + '</a>' : h(nm); }
var ST174 = { m: ['Mahasiswa UIN Ar-Raniry', '#F1E8FB', '#6B2FA3'], l: ['Dosen perguruan tinggi lain', '#E4EEFB', '#1D4F91'], p: ['Praktisi', '#FDEEDC', '#9A4A0E'] };
function popOrang174(kode) {
  var o = D && D.or && D.or[kode]; if (!o) return;
  var st = ST174[o.s] || ['', '#eee', '#333'], kv = [];
  if (o.s === 'm') { if (o.nim) kv.push(['NIM', o.nim]); kv.push(['Program Studi', o.ps], ['Fakultas', o.fk], ['Institusi', 'UIN Ar-Raniry Banda Aceh']); }
  else if (o.s === 'l') kv.push(['Institusi', o.pt], ['Fakultas', o.fk], ['Program Studi', o.ps], ['Negara', o.ng || 'Indonesia']);
  else kv.push(['Instansi', o.pt], ['Profesi', o.ps], ['Negara', o.ng || 'Indonesia']);
  var pen = (o.p || []).map(function (id) { return (D.penelitian || []).filter(function (r) { return r.id === id; })[0]; }).filter(Boolean)
    .sort(function (a, b) { return String(b.t).localeCompare(String(a.t)); });
  var w = document.getElementById('pop174');
  if (!w) { w = document.createElement('div'); w.id = 'pop174'; w.className = 'pop174'; w.onclick = function (e) { if (e.target === w) tutupOrang174(); }; document.body.appendChild(w); }
  w.innerHTML = '<div class="pop174-k" role="dialog" aria-modal="true" aria-label="' + h(o.n) + '"><button class="pop174-x" onclick="tutupOrang174()" aria-label="Tutup">✕</button>' +
    '<span class="pop174-st" style="background:' + st[1] + ';color:' + st[2] + '">' + h(st[0]) + '</span><h3>' + h(o.n) + '</h3>' +
    '<div class="pop174-kv">' + kv.filter(function (x) { return x[1]; }).map(function (x) { return '<span>' + h(x[0]) + '</span><span>' + h(x[1]) + '</span>'; }).join('') + '</div>' +
    '<b>Penelitian di UIN Ar-Raniry (' + pen.length + ')</b><ul>' + pen.map(function (r) { return '<li>' + h(r.t) + ' · <a href="' + h(hrefDet('pen', kodePen(r))) + '" onclick="tutupOrang174();keDetail(\'pen\',\'' + h(kodePen(r)) + '\');return false">' + h(r.j) + '</a></li>'; }).join('') + '</ul>' +
    (o.s === 'm' ? '' : '<p class="pop174-c">Nomor identitas tidak ditampilkan di portal publik.</p>') + '</div>';
  w.classList.add('on');
  document.addEventListener('keydown', escOrang174);
}
function tutupOrang174() { var w = document.getElementById('pop174'); if (w) w.classList.remove('on'); document.removeEventListener('keydown', escOrang174); }
function escOrang174(e) { if (e.key === 'Escape') tutupOrang174(); }

/* ======================= v1.75: Policy Brief & Artikel Populer — halaman sendiri, Penulis ======================= */
function cariPb175(kode) { var r = null, u = String(kode || '').toUpperCase(); (D.pb || []).some(function (x) { if (String(x.id).toUpperCase() === u || String(x.kd || '').toUpperCase() === u) { r = x; return true; } }); return r; }
function hrefPb175(kode) { var r = D ? cariPb175(kode) : null; return BASE + (r && r.jp === 'Artikel Populer' ? 'artikel-populer/' : 'policy-brief/') + encodeURIComponent(kode || ''); }
/** Penulis: ketua = penulis pertama, lalu anggota sesuai urutan tim. Dosen UIN → profil; lainnya → popup. */
function penulisPb175(r, bernomor) {
  var L = r.pl && r.pl.length ? r.pl : (r.n ? [r.n] : []);
  if (!L.length) return '-';
  var p = r.op && r.pl && r.pl.length ? penDariId(r.op) : null;   // slug & kode diambil dari penelitian asal (sudah lengkap di data portal)
  var satu = function (nm, j) {
    var sl = (r.pls || [])[j] || (p ? (j ? (p.as || [])[j - 1] : p.ks) : ''), o = (r.plo || [])[j] || (p && j ? (p.ao || [])[j - 1] : ''), x = (r.plx || [])[j] || (p && j ? (p.ax || [])[j - 1] : '');
    if (!x && o && D.or && D.or[o] && D.or[o].s === 'p') x = 'Praktisi';
    return (sl ? namaLink(nm, sl) : namaOrang174(nm, o)) + (x ? ' <span class="axl">' + h(x) + '</span>' : '');
  };
  return bernomor ? L.map(function (nm, j) { return (j + 1) + '. ' + satu(nm, j); }).join('<br>') : L.map(satu).join(', ');
}
function detPb175(m, r) {
  document.title = r.j + ' · ' + r.jp + ' · SIPENA';
  var p = r.op ? penDariId(r.op) : null;
  m.innerHTML = crumb([['Policy Brief & Artikel Populer', "pilih('pb')", hrefK('pb')], [r.jp]]) +
    '<div class="card"><div class="tags"><span class="tag">' + h(r.t) + '</span><span class="tag ' + (r.jp === 'Policy Brief' ? 'b' : 'o') + '">' + h(r.jp) + '</span>' + (r.lk ? '<span class="tag g">Sudah diterbitkan</span>' : '') + (r.sp ? '<span class="tag g">Diterbitkan di SIPENA</span>' : '') +
    (p ? '<a class="tag out" href="' + h(hrefDet('pen', kodePen(p))) + '" onclick="keDetail(\'pen\',' + js(kodePen(p)) + ');return false">▸ Output Penelitian' + (r.ot ? ' ' + h(r.ot) : '') + '</a>' : labelOut('', r.ot)) + '</div>' +
    '<h1 class="dt-h1">' + h(r.j) + '</h1><div class="dt-meta"><div>Penulis</div><div>' + penulisPb175(r, true) + '</div>' +
    (r.ins ? '<div>Instansi sasaran</div><div>' + h(r.ins) + '</div>' : '') +
    '<div>Dari penelitian</div><div>' + (p ? '<a class="np" href="' + h(hrefDet('pen', kodePen(p))) + '" onclick="keDetail(\'pen\',' + js(kodePen(p)) + ');return false">' + h(r.pj || p.j) + '</a>' + (r.ot ? ' (' + h(r.ot) + ')' : '') : d(r.pj)) + '</div></div>' +
    (r.rg ? '<div class="ring"><b>RINGKASAN/INTISARI</b>' + h(r.rg) + '</div>' : '') +
    '<div class="aksi">' + (r.lk ? '<a class="btnk p" target="_blank" rel="noopener" href="' + h(r.lk) + '">Lihat terbitan ↗</a>' : '') + (r.sp && !r.pf && r.fl && r.fl.length ? '<a class="btnk p" target="_blank" rel="noopener" href="' + h(String(r.fl[0]).replace(/\/view$/, '/preview')) + '">📄 Baca ' + h(r.jp) + ' ↗</a>' : '') +
    '<button class="btnk" onclick="salinDet(this)">🔗 Salin tautan</button><a class="btnk" href="' + h(hrefK('pb')) + '" onclick="pilih(\'pb\');return false">← Kembali ke daftar</a></div></div>' +
    (r.pf && (r.fl || []).length ? '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h3 style="margin:0">Policy Brief (PDF)</h3><button class="btnk p" id="dt-unduh" disabled>⬇ Unduh PDF</button></div><div id="dt-vw" class="dt-vw" style="margin-top:12px"></div></div>' : '');   // v1.93: PDF Policy Brief 2026 dst.
  if (r.pf && (r.fl || []).length) setTimeout(function () { tampilBerkas('pb', r.id, 0); }, 0);
}

/* ======================= v1.92: ANIMASI SAAT DIGULIR (muncul pelan saat masuk layar, memudar saat keluar) ======================= */
(function () {
  if (!('IntersectionObserver' in window)) return;
  var diam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (diam) return;
  var st = document.createElement('style'); st.id = 'rv-css';
  st.textContent = '.rv{opacity:0;translate:0 34px;transition:opacity .7s ease,translate .7s cubic-bezier(.2,.8,.2,1);will-change:opacity,translate}' +
    '.rv.rv-atas{translate:0 -34px}.rv.muncul{opacity:1;translate:0 0}';
  document.head.appendChild(st);
  var SEL = '#main > *, #main .grid > *, #main .card, .kt190, .kp190 > div, #hdua > *, #hrek > *, .hero h1, .hero .hsub, footer .fwrap > *, footer .fket';
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var el = e.target;
      if (e.isIntersecting) { el.classList.remove('rv-atas'); el.classList.add('muncul'); }
      else { el.classList.remove('muncul'); el.classList.toggle('rv-atas', e.boundingClientRect.top < 0); }
    });
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  var daftar = function () {
    var L = document.querySelectorAll(SEL), jeda = 0;
    for (var i = 0; i < L.length; i++) {
      var el = L[i]; if (el.classList.contains('rv')) continue;
      if (el.closest('#mnav')) continue;
      el.classList.add('rv');
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { el.style.transitionDelay = Math.min(jeda, 6) * 70 + 'ms'; jeda++; (function (x) { setTimeout(function () { x.style.transitionDelay = ''; }, 1200); })(el); }
      io.observe(el);
    }
  };
  var tunda = null, jadwal = function () { clearTimeout(tunda); tunda = setTimeout(daftar, 40); };
  var mulai = function () {
    daftar();
    ['main', 'hdua', 'hrek'].forEach(function (id) { var t = document.getElementById(id); if (t) new MutationObserver(jadwal).observe(t, { childList: true, subtree: true }); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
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
