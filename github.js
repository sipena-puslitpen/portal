/* =========================================================
   SIPENA di GitHub Pages · penghubung ke server Apps Script
   File ini dimuat SETELAH sipena.js dan mengganti cara memanggil server
   (google.script.run diganti fetch) serta cara masuk (Masuk dengan Google).
   ========================================================= */
(function () {
  var CFG = window.SIPENA_CFG || {};
  S.token = '';
  S.emailGoogle = '';
  // v1.77: tetap masuk selama tab masih terbuka (muat ulang tidak perlu masuk lagi); tutup tab / Keluar = keluar
  var SESI = 'sipenaSesi177';
  try { var s0 = JSON.parse(sessionStorage.getItem(SESI) || 'null'); if (s0 && s0.t) { S.token = s0.t; S.emailGoogle = s0.e || ''; S.lanjut177 = 1; } } catch (e) { }
  function simpanSesi() { try { if (S.token) sessionStorage.setItem(SESI, JSON.stringify({ t: S.token, e: S.emailGoogle })); else sessionStorage.removeItem(SESI); } catch (e) { } }
  function hapusSesi() { try { sessionStorage.removeItem(SESI); sessionStorage.removeItem('sipenaSambut177'); } catch (e) { } simpanan = {}; }
  var gisSiap = false;
  // v1.69: masuk akun percetakan (Gmail) lewat masuk.html?percetakan
  var modePct = /[?&]percetakan\b/.test(location.search);

  /* ---------- panggil server ---------- */
  function api(fn, args) {
    if (!CFG.API_URL || CFG.API_URL.indexOf('https://script.google.com/') !== 0) {
      return Promise.reject(new Error('Alamat server (API_URL) di config.js belum diisi.'));
    }
    // v1.33: Lihat sebagai Peneliti — hanya fungsi baca; email peneliti dikirim sebagai "sbg"
    var sbg = '';
    if (S.lihat && (window.API_LIHAT_BEBAS || []).indexOf(fn) < 0) {
      if ((window.API_LIHAT || []).indexOf(fn) < 0) return Promise.reject(new Error(window.PESAN_LIHAT || 'Mode hanya lihat.'));
      sbg = S.lihat.email;
    }
    return fetch(CFG.API_URL, {
      method: 'POST',
      body: JSON.stringify({ fn: fn, args: args || [], t: S.token || '', sbg: sbg }),
      credentials: 'omit',
      redirect: 'follow'
    }).catch(function () {
      throw new Error('Tidak dapat terhubung ke server SIPENA. Periksa internet Anda, lalu coba lagi.');
    }).then(function (r) { return r.text(); }).then(function (tx) {
      var j;
      try { j = JSON.parse(tx); } catch (e) { throw new Error('Jawaban server tidak terbaca. Periksa API_URL di config.js dan akses deploy ("Anyone").'); }
      if (j.ok) {
        if (fn === 'initApp' && j.data) { j.data.portalUrl = './'; if (!j.data.logo) j.data.logo = 'logo.png'; }
        return j.data;
      }
      if (j.kode === 'KUNCI') { S.token = ''; S.init = null; S.lihat = null; hapusSesi(); halamanGoogle(j.error); }
      var err = new Error(j.error || 'Terjadi kesalahan.');
      err.kode = j.kode || '';
      throw err;
    });
  }
  window.api = api;
  // v1.13: data yang sudah dibuka disimpan sementara di browser; setiap perubahan data mengosongkannya
  // v1.77: fungsi baca ditambah (ringkas, profil, periode, cari, …) agar tidak lagi mengosongkan simpanan
  var BACA = /^(init|beranda|daftar|detail|riwayat|rekap|info|artikelSaya|statusAmbil|cekKolom|butirPengajuan|link|dataPengaturan|_publik|ringkas|profilWajibSaya|profilSaya$|profilPublikSaya|periode|cari|kekurangan|penelitianLainSaya|formatLaporanSaya|luaranDiserahkan|lapAntaraPenelitian|kandidatArtikel|antreanCetak|setelanCetak|drafKwitansiTahun|reviewerTahunLain|pimpinanPortalAdmin|dataJadwal|perkiraan|hitung|jenisBerkas|bukaSerah176|bukaSurat176|bukaPb176|bukaKel176)/;
  // v1.77: daftar & rekap yang baru dibuka disimpan 2 menit di browser (menu yang dibuka lagi tampil seketika);
  // setiap perubahan data (simpan/kirim/verifikasi/…) langsung mengosongkan simpanan ini
  var SIMPAN = /^(beranda|daftar|rekap|ringkas|detail|riwayat|dataJadwal)/, UMUR = 120000, simpanan = {};
  var salin = function (d) { try { return d == null ? d : JSON.parse(JSON.stringify(d)); } catch (e) { return d; } };
  var kosongkan = function () { simpanan = {}; if (window.S) { S.cacheK = {}; S.pd = null; } };
  window.run = function (fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (SIMPAN.test(fn)) {
      var k = fn + '|' + (S.lihat ? S.lihat.email : '') + '|' + JSON.stringify(args), c = simpanan[k];
      if (c && Date.now() - c.w < UMUR) return c.p.then(salin);
      var p0 = api(fn, args); simpanan[k] = { p: p0, w: Date.now() };
      p0.catch(function () { if (simpanan[k] && simpanan[k].p === p0) delete simpanan[k]; });
      return p0.then(salin);
    }
    if (!BACA.test(fn)) simpanan = {};
    var p = api(fn, args);
    if (!BACA.test(fn)) p.then(kosongkan, kosongkan);
    return p;
  };

  /* ---------- buka berkas Google Drive dengan akun yang sedang masuk SIPENA ---------- */
  var RE_GOOGLE = /^https:\/\/(drive|docs)\.google\.com\//;
  function denganAkun(u) {
    u = String(u || '');
    if (S.emailGoogle && RE_GOOGLE.test(u) && !/[?&]authuser=/.test(u)) {
      u += (u.indexOf('?') >= 0 ? '&' : '?') + 'authuser=' + encodeURIComponent(S.emailGoogle);
    }
    return u;
  }
  var bukaAsli = window.open;
  window.open = function (u, target, fitur) {
    var url = denganAkun(u);
    var w = bukaAsli.call(window, url, target, fitur);
    if (!w && url) {
      var lbl = window.__labelBuka || 'Buka file';
      window.__labelBuka = '';
      bukaModal(lbl, '<p style="margin:0">Browser menahan tab baru. Klik tombol di bawah untuk melanjutkan.</p>' +
        '<a class="btn primer" target="_blank" rel="noopener" href="' + h(url) + '" onclick="tutupModal()">' + h(lbl) + '</a>');
    }
    return w;
  };
  window.denganAkun = denganAkun;
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (a && RE_GOOGLE.test(a.href)) a.href = denganAkun(a.href);
  }, true);

  /* ---------- halaman masuk dengan Google ---------- */
  function tungguGis(cb) {
    var n = 0;
    (function cek() {
      if (window.google && google.accounts && google.accounts.id) return cb();
      if (++n > 150) return cb(new Error('gis'));
      setTimeout(cek, 100);
    })();
  }

  /* ---------- alamat di browser: masuk.html (belum masuk) · dasbor.html (sudah masuk) ---------- */
  function keAlamat(nama) {
    try {
      var tujuan = new URL(nama, location.href);
      if (location.pathname !== tujuan.pathname) history.replaceState(null, '', tujuan.pathname);
    } catch (e) { }
  }
  window.keAlamatSipena = keAlamat;

  window.halamanGoogle = function (pesanGagal, pesanOk) {
    keAlamat('masuk.html');
    kartuMasuk({ logo: 'logo.png', portalUrl: './' },
      (pesanOk ? '<div class="lg-ok">✓ ' + h(pesanOk) + '</div>' : '') +
      '<p class="lg-eye">MASUK KE SIPENA</p><h2>Selamat datang</h2>' +
      (modePct ? '<p class="lg-sub">Masuk dengan <b>akun Google percetakan</b> yang didaftarkan Tim Puslitpen.</p>' : '<p class="lg-sub">Masuk dengan akun Google kampus <span style="white-space:nowrap">(@ar-raniry.ac.id)</span> untuk melanjutkan.</p>') +
      '<div id="g-btn" class="g-btn"><span class="lg-sub">Memuat tombol Google…</span></div>' +
      '<div id="t-err" class="lg-err"' + (pesanGagal ? ' style="display:block"' : '') + '>' + h(pesanGagal || '') + '</div>' +
      '<p class="lg-litap">SIPENA merupakan sistem pendukung administrasi dan arsip penelitian Puslitpen LP2M UIN Ar-Raniry. Pengajuan, penilaian, dan pelaporan utama tetap melalui <a href="https://litapdimas.kemenag.go.id/" target="_blank" rel="noopener">Litapdimas Kemenag RI</a>.</p>' +
      (modePct ? '<p class="lg-catatan">🔒 Khusus akun percetakan. <a href="masuk.html">Masuk sebagai dosen/Tim Puslitpen</a></p>' : '<p class="lg-catatan">🔒 Hanya akun @ar-raniry.ac.id. Akun Google lain di browser ini tidak terganggu, dan keluar dari SIPENA tidak mengeluarkan akun Google Anda.</p>' +
        '<p class="lg-catatan" style="margin-top:4px">Percetakan? <a href="masuk.html?percetakan">Masuk akun percetakan</a></p>'));
    tungguGis(function (e) {
      if (!ada('g-btn')) return;
      if (e) { $('g-btn').innerHTML = '<div class="lg-err" style="display:block">Tombol Google tidak termuat. Periksa internet, lalu muat ulang halaman.</div>'; return; }
      if (!gisSiap) {
        var opsiGis = {
          client_id: CFG.CLIENT_ID, callback: terimaGoogle, auto_select: false,
          cancel_on_tap_outside: true, hd: 'ar-raniry.ac.id', ux_mode: 'popup', context: 'signin'
        };
        if (modePct) delete opsiGis.hd;   // v1.69: akun percetakan (Gmail)
        google.accounts.id.initialize(opsiGis);
        gisSiap = true;
      }
      $('g-btn').innerHTML = '';
      google.accounts.id.renderButton($('g-btn'), {
        type: 'standard', theme: 'filled_blue', size: 'large', text: 'signin_with',
        shape: 'pill', logo_alignment: 'left', width: 300, locale: 'id'
      });
    });
  };

  function terimaGoogle(resp) {
    if (ada('g-btn')) $('g-btn').innerHTML = '<span class="lg-sub">Memeriksa akun…</span>';
    api('_masukGoogle', [resp && resp.credential]).then(function (r) {
      S.token = r.t; S.emailGoogle = r.email; simpanSesi();
      keAlamat('dasbor.html');
      mulaiAsli(false);
    }).catch(function (e) { halamanGoogle((e && e.message) || String(e)); });
  }
  window.terimaGoogle = terimaGoogle;

  /* ---------- ganti alur bawaan ---------- */
  var mulaiAsli = window.mulai;
  window.mulai = function (lanjut) {
    if (!S.token) return halamanGoogle();
    if (S.lanjut177) { S.lanjut177 = 0; lanjut = true; keAlamat('dasbor.html'); }   // v1.77: tab yang sama dimuat ulang → lanjutkan sesi
    return mulaiAsli(lanjut);
  };

  // "Gunakan akun Google lain" → kembali ke tombol Masuk dengan Google
  window.urlGantiAkun = function () { return 'javascript:gantiAkun()'; };
  window.gantiAkun = function () {
    var selesai = function () {
      S.token = ''; S.emailGoogle = ''; S.init = null; hapusSesi();
      try { google.accounts.id.disableAutoSelect(); } catch (e) { }
      halamanGoogle();
    };
    if (S.token) api('keluarSipena', []).then(selesai, selesai); else selesai();
  };

  // Keluar dari SIPENA saja (akun Google tetap login)
  window.keluarSipena = function () {
    var selesai = function () {
      S.token = ''; S.emailGoogle = ''; S.init = null; S.view = ''; hapusSesi();
      try { google.accounts.id.disableAutoSelect(); } catch (e) { }
      halamanGoogle('', 'Anda sudah keluar dari SIPENA. Akun Google Anda tetap login.');
    };
    api('keluarSipena', []).then(selesai, selesai);
  };
})();
