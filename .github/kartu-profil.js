/**
 * SIPENA v1.52 · v1.70 · v1.71 · v1.85 — pembuat halaman portal otomatis (dijalankan oleh GitHub Actions)
 *  - 404.html dan halaman bagian (penelitian, hki, artikel, …) dari index.html
 *  - halaman per dosen       : dosen/<nama-dosen>/
 *  - halaman per penelitian  : penelitian/<no-registrasi>/  (+ eksekutif/ bila ada Executive Summary)
 *  - halaman per HKI         : hki/<nomor permohonan atau kode SIPENA>/
 *  - halaman per artikel     : artikel/<kode SIPENA>/
 *  - halaman Policy Brief / Artikel Populer (v1.75): policy-brief/<kode>/ · artikel-populer/<kode>/
 *  - sitemap.xml dan robots.txt (agar dirayapi & ditemukan Google)
 * Setiap halaman berstatus 200, punya judul/deskripsi/alamat resmi sendiri, isi utama dalam HTML, dan data terstruktur (schema.org).
 * Hanya memakai data publik (tanpa kunci rahasia). Folder buatan skrip ditandai file ".kartu".
 * Jangan diubah di GitHub; sumbernya ada di paket SIPENA.
 */
const fs = require('fs'), path = require('path');
const AKAR = process.cwd();
const SITUS = (process.env.SITUS || 'https://sipena.ar-raniry.ac.id/').replace(/\/?$/, '/');
const BASE_PATH = new URL(SITUS).pathname;              // "/"
const LOGO = SITUS + 'logo.png';
const TANDA = '.kartu';
const NAMA_SITUS = 'SIPENA · Puslitpen LP2M UIN Ar-Raniry';

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const potong = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
const sah = k => /^[A-Za-z0-9_-]{1,80}$/.test(String(k || ''));
const ldJson = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';

let TPL = '';
function halaman(o) {   // o: {judul, des, url, jenis, gambar, isi, ld, noindex}
  const kartu = '<!--KARTU--><base href="' + BASE_PATH + '">\n<title>' + esc(o.judul) + '</title>\n' +
    '<meta name="description" content="' + esc(o.des) + '">\n' + (o.noindex ? '<meta name="robots" content="noindex">\n' : '') +
    '<meta property="og:type" content="' + (o.jenis || 'website') + '">\n<meta property="og:site_name" content="' + esc(NAMA_SITUS) + '">\n' +
    '<meta property="og:title" content="' + esc(o.ogJudul || o.judul) + '">\n<meta property="og:description" content="' + esc(o.des) + '">\n' +
    (o.url ? '<meta property="og:url" content="' + esc(o.url) + '">\n<link rel="canonical" href="' + esc(o.url) + '">\n' : '') +
    '<meta property="og:image" content="' + esc(o.gambar || LOGO) + '">\n<meta name="twitter:card" content="' + (o.gambar ? 'summary_large_image' : 'summary') + '">' +
    (o.ld ? '\n' + ldJson(o.ld) : '') + '<!--/KARTU-->';
  let html = TPL.replace(/<!--KARTU-->[\s\S]*?<!--\/KARTU-->/, () => kartu);
  if (o.isi) html = html.replace(/<main id="main">[\s\S]*?<\/main>/, () => '<main id="main"><div class="kosong seo-muat">Memuat data…</div><div class="seo-statis">' + o.isi + '</div></main>');   // v1.84: isi statis untuk mesin pencari, disembunyikan saat portal dimuat
  return html;
}
let NB = 0;
function tulis(f, html) { fs.mkdirSync(path.dirname(f), { recursive: true }); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== html) { fs.writeFileSync(f, html); NB++; } }
function tulisFolder(dir, html) { tulis(path.join(dir, 'index.html'), html); fs.writeFileSync(path.join(dir, TANDA), 'dibuat otomatis oleh SIPENA\n'); }
function bersihkan(akarBagian, simpan) {   // hapus folder bertanda .kartu yang tidak dibuat lagi
  let h = 0; if (!fs.existsSync(akarBagian)) return 0;
  for (const nm of fs.readdirSync(akarBagian)) {
    const dir = path.join(akarBagian, nm);
    if (!simpan.has(nm) && fs.statSync(dir).isDirectory() && fs.existsSync(path.join(dir, TANDA))) { fs.rmSync(dir, { recursive: true, force: true }); h++; }
  }
  return h;
}
const kodePen = r => String(r.reg || r.id || '');
const kodeHki = r => { const m = String(r.no || '').toUpperCase().replace(/\s+/g, '').match(/[A-Z]{1,4}\d{8,}/); return m ? m[0] : String(r.id || ''); };
const kartuHtml = (judul, isi) => '<div class="card">' + (judul ? '<h1 class="dt-h1">' + esc(judul) + '</h1>' : '') + isi + '</div>';
const meta = baris => '<div class="dt-meta">' + baris.filter(b => b[1]).map(b => '<div>' + esc(b[0]) + '</div><div>' + b[1] + '</div>').join('') + '</div>';

async function main() {
  const cfg = fs.readFileSync(path.join(AKAR, 'config.js'), 'utf8');
  const m = cfg.match(/API_URL\s*:\s*'([^']+)'/);
  if (!m) throw new Error('API_URL tidak ditemukan di config.js');
  TPL = fs.readFileSync(path.join(AKAR, 'index.html'), 'utf8');
  if (!/<!--KARTU-->[\s\S]*<!--\/KARTU-->/.test(TPL)) throw new Error('index.html belum versi v1.52 (penanda KARTU tidak ada). Unggah index.html terbaru dulu.');
  const verif = fs.existsSync(path.join(AKAR, 'google-verifikasi.txt')) ? fs.readFileSync(path.join(AKAR, 'google-verifikasi.txt'), 'utf8').trim() : '';
  if (/^[\w-]{20,}$/.test(verif)) TPL = TPL.replace('<!--KARTU-->', '<meta name="google-site-verification" content="' + verif + '">\n<!--KARTU-->');

  // 1. 404.html dan halaman bagian (tidak butuh data)
  const BAGIAN = [['penelitian', 'Penelitian, Pengabdian, dan Pendampingan', 'Daftar penelitian, pengabdian kepada masyarakat, dan pendampingan Rumah Jurnal dosen UIN Ar-Raniry yang terverifikasi.'],
    ['hki', 'HKI', 'Hak Kekayaan Intelektual dosen UIN Ar-Raniry: hak cipta, paten, dan lainnya.'], ['artikel', 'Artikel Jurnal', 'Artikel jurnal dosen UIN Ar-Raniry beserta status jurnal (Scopus, WoS, Sinta).'],
    ['policy-brief', 'Policy Brief & Artikel Populer', 'Policy brief dan artikel populer hasil penelitian dosen UIN Ar-Raniry.'], ['artikel-populer', 'Artikel Populer', 'Artikel populer hasil penelitian dosen UIN Ar-Raniry.'], ['rekap', 'Rekap Data', 'Rekap data penelitian, pengabdian, HKI, dan publikasi UIN Ar-Raniry.'],
    ['pengumuman', 'Pengumuman', 'Pengumuman Puslitpen LP2M UIN Ar-Raniry.'], ['dosen', 'Profil Dosen', 'Profil dosen peneliti UIN Ar-Raniry.'],
    ['download', 'Download', 'Unduhan kontrak, SK Rektor, dan format laporan PPIPKM UIN Ar-Raniry.'], ['download/kontrak', 'Download Kontrak', ''], ['download/sk', 'Download SK Rektor', ''], ['download/format', 'Download Format Laporan', '']];
  const sitemap = [SITUS];
  tulis(path.join(AKAR, '404.html'), halaman({ judul: 'Portal Sistem Informasi Penelitian · SIPENA', des: 'Pusat informasi Penelitian, Publikasi Ilmiah dan Pengabdian kepada Masyarakat dosen UIN Ar-Raniry.', noindex: true }));
  for (const [b, jd, ds0] of BAGIAN) {
    const url = SITUS + b + '/';
    tulis(path.join(AKAR, b, 'index.html'), halaman({ judul: jd + ' · SIPENA UIN Ar-Raniry', des: ds0 || jd + ' · SIPENA UIN Ar-Raniry', url }));
    sitemap.push(url);
  }
  console.log('Halaman bagian & 404 siap.');

  // 2. data portal
  let data = null;
  for (let coba = 1; coba <= 3 && !data; coba++) {
    try {
      const r = await fetch(m[1], { method: 'POST', body: JSON.stringify({ fn: '_publik', args: [] }), redirect: 'follow' });
      const j = await r.json();
      if (j && j.ok && j.data && Array.isArray(j.data.ds)) data = j.data;
      else throw new Error('jawaban tidak sesuai');
    } catch (e) { console.log('Percobaan ' + coba + ' gagal: ' + e.message); await new Promise(s => setTimeout(s, 5000)); }
  }
  if (!data) throw new Error('Data portal tidak bisa diambil. Halaman per item tidak diubah.');
  const ds = data.ds.filter(p => p && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.s || ''));
  if (!ds.length) throw new Error('Daftar dosen kosong. Halaman per item tidak diubah.');
  const PEN = data.penelitian || [], HKI = data.hki || [], ART = data.artikel || [];
  const penById = {}; PEN.forEach(r => { penById[r.id] = r; });
  const slugNama = {}; ds.forEach(p => { slugNama[p.n] = p.s; });
  const tautDosen = (n, s) => { s = s || slugNama[n]; return s ? '<a href="' + esc(SITUS + 'dosen/' + s + '/') + '">' + esc(n) + '</a>' : esc(n); };
  const urlPen = r => SITUS + 'penelitian/' + encodeURIComponent(kodePen(r)) + '/';   // garis miring akhir = alamat folder (tanpa pengalihan)
  const urlHki = r => SITUS + 'hki/' + encodeURIComponent(kodeHki(r)) + '/';
  const urlArt = r => SITUS + 'artikel/' + encodeURIComponent(r.id) + '/';
  const labelOc = r => { const p = penById[r.oc]; return p ? '<p><a class="tag oc" href="' + esc(urlPen(p)) + '">★ Outcome ' + esc(r.oj || 'Penelitian') + (r.ot ? ' ' + esc(r.ot) : '') + '</a></p>' : ''; };
  const skL = r => {   // v1.96: semua indeks (Scopus → WoS → Sinta → lainnya)
    const parts = String(r.sj || '').split(/\s*;\s*/).filter(Boolean);
    if (!parts.length) return (r.sk && !/^Belum/.test(r.sk) ? [r.sk] : []).concat(r.w ? ['Web of Science'] : []);
    const sc = [], wo = [], si = [], ln = [];
    parts.forEach(x => { x = String(x).trim(); if (/^scopus/i.test(x)) sc.push(x.replace(/non\s*q/i, 'Non-Q')); else if (/\bwos\b|web of science|^(scie|ssci|ahci|esci)$/i.test(x)) wo.push(/^web of science$/i.test(x) ? 'WoS' : x); else if (/^(sinta\s*-?\s*|s\s*)[1-6]$/i.test(x)) si.push('Sinta ' + x.replace(/\D/g, '')); else if (!/^lainnya$/i.test(x)) ln.push(x); });
    return sc.concat(wo, si, ln);
  };

  // 3. dosen
  const dibuatDs = new Set();
  for (const p of ds) {
    const url = SITUS + 'dosen/' + p.s + '/', nama = p.ng || p.n;
    const des = [p.ps ? 'Program Studi: ' + p.ps : '', p.f ? 'Fakultas: ' + String(p.f).replace(/^Fakultas\s+/i, '') : ''].filter(Boolean).join(' · ') + ' — UIN Ar-Raniry';
    const pen = (p.pn || []).map(x => penById[Array.isArray(x) ? x[0] : x]).filter(Boolean);
    const ar = (p.ar || []).map(id => ART.find(a => a.id === id)).filter(Boolean), hk = (p.hk || []).map(id => HKI.find(a => a.id === id)).filter(Boolean);
    const daftar = (jd, a, f) => a.length ? '<h2>' + jd + '</h2><ul>' + a.slice(0, 60).map(f).join('') + '</ul>' : '';
    const isi = kartuHtml(nama, meta([['Program Studi', esc(p.ps)], ['Fakultas', esc(p.f)]]) +
      daftar('Penelitian & Pengabdian', pen, r => '<li><a href="' + esc(urlPen(r)) + '">' + esc(r.j) + '</a> (' + esc(r.t) + ')</li>') +
      daftar('Artikel Jurnal', ar, r => '<li><a href="' + esc(urlArt(r)) + '">' + esc(r.j) + '</a> (' + esc(r.t) + ')</li>') +
      daftar('HKI', hk, r => '<li><a href="' + esc(urlHki(r)) + '">' + esc(r.j) + '</a> (' + esc(r.t) + ')</li>'));
    tulisFolder(path.join(AKAR, 'dosen', p.s), halaman({ judul: nama + ' · Profil Dosen · SIPENA', ogJudul: nama + ' · Profil Dosen UIN Ar-Raniry', des, url, jenis: 'profile',
      gambar: p.ft ? p.ft.replace(/sz=w\d+/, 'sz=w600') : '', isi,
      ld: { '@context': 'https://schema.org', '@type': 'Person', name: nama, url, image: p.ft || undefined, affiliation: { '@type': 'CollegeOrUniversity', name: 'UIN Ar-Raniry Banda Aceh' }, worksFor: { '@type': 'CollegeOrUniversity', name: 'UIN Ar-Raniry Banda Aceh' } } }));
    // v1.85: halaman per tab & sub-tab (tautan sendiri + pratinjau WhatsApp sendiri)
    {
      const gbr = p.ft ? p.ft.replace(/sz=w\d+/, 'sz=w600') : '';
      const pnId = new Set((p.pn || []).map(x => Array.isArray(x) ? x[0] : x));
      const pbM = (data.pb || []).filter(r => pnId.has(r.op) || (r.pls || []).indexOf(p.s) >= 0);
      const kj = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 60);
      const adaKp = new Set((p.kp || []).map(x => kj(x[1])));
      const nPgb = pen.filter(r => r.jn === 'Pengabdian').length, nPen = pen.length - nPgb;
      const nPb = pbM.filter(r => r.jp === 'Policy Brief').length, nKp = (p.kp || []).length + pbM.filter(r => r.jp !== 'Policy Brief' && !adaKp.has(kj(r.j))).length;
      const nBk = (p.bk || []).length, nMk = (p.mk || []).length, nPub = ar.length + nKp + nBk + nMk + nPb;
      const SUBH = [['artikel-jurnal', 'Artikel Jurnal', ar.length, 'artikel jurnal'], ['artikel-populer', 'Artikel Populer', nKp, 'artikel populer'], ['buku', 'Buku', nBk, 'buku'], ['policy-brief', 'Policy Brief', nPb, 'policy brief'], ['makalah', 'Makalah', nMk, 'makalah']];
      const TABH = [['penelitian', 'Penelitian', nPen, 'penelitian', true], ['pengabdian', 'Pengabdian', nPgb, 'pengabdian', true], ['publikasi', 'Publikasi', nPub, 'publikasi', true], ['hki', 'HKI', hk.length, 'HKI', hk.length > 0], ['website', 'Personal Website', 0, '', !!p.web], ['experience', 'Experience', 0, '', !!p.pr]];
      const satu = (rel, lbl, n, sat) => {
        const u = url + rel + '/';
        tulisFolder(path.join(AKAR, 'dosen', p.s, ...rel.split('/')), halaman({ judul: lbl + ' · ' + nama + ' · Profil Dosen · SIPENA', ogJudul: lbl + ' · ' + nama + ' · Profil Dosen UIN Ar-Raniry',
          des: (sat ? n + ' ' + sat + ' · ' : '') + des, url: u, jenis: 'profile', gambar: gbr, isi }));
      };
      for (const [rel, lbl, n, sat, ada] of TABH) if (ada) satu(rel, lbl, n, sat);
      for (const [rel, lbl, n, sat] of SUBH) satu('publikasi/' + rel, lbl, n, sat);
    }
    dibuatDs.add(p.s); sitemap.push(url);
  }
  // v1.72: alamat profil lama (nama bergelar) → dialihkan ke alamat baru
  const AL = data.al && typeof data.al === 'object' ? data.al : {};
  let nAlih = 0;
  for (const lama of Object.keys(AL)) {
    const baru = AL[lama];
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(lama) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(baru) || dibuatDs.has(lama) || !dibuatDs.has(baru)) continue;
    const tuju = SITUS + 'dosen/' + baru + '/';
    tulisFolder(path.join(AKAR, 'dosen', lama), '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Dialihkan · SIPENA</title><meta name="robots" content="noindex"><link rel="canonical" href="' + esc(tuju) + '"><meta http-equiv="refresh" content="0; url=' + esc(tuju) + '"><script>location.replace(' + JSON.stringify(tuju) + ')</script></head><body><p>Halaman ini pindah ke <a href="' + esc(tuju) + '">' + esc(tuju) + '</a>.</p></body></html>\n');
    dibuatDs.add(lama); nAlih++;
  }
  let h = bersihkan(path.join(AKAR, 'dosen'), dibuatDs);
  for (const nm of fs.readdirSync(AKAR)) {   // kartu lama di akar (sebelum v1.70)
    const dir = path.join(AKAR, nm);
    if (!['dosen', 'penelitian', 'hki', 'artikel', 'policy-brief', 'artikel-populer'].includes(nm) && fs.statSync(dir).isDirectory() && fs.existsSync(path.join(dir, TANDA))) { fs.rmSync(dir, { recursive: true, force: true }); h++; }
  }

  // 4. penelitian (+ eksekutif)
  const dibuatPen = new Set();
  for (const r of PEN) {
    const kode = kodePen(r); if (!sah(kode) || dibuatPen.has(kode)) continue;
    const url = urlPen(r), dir = path.join(AKAR, 'penelitian', kode);
    const hk = HKI.filter(x => x.oc === r.id), ar = ART.filter(x => x.oc === r.id);
    const jn = r.jn || 'Penelitian', des = potong(jn + ' ' + r.t + ' · Ketua: ' + (r.n || '-') + ' · ' + (r.k || '') + (r.a ? ' — ' + r.a : ''), 300);
    const lu = (r.es ? '<li><a href="' + esc(url + 'eksekutif/') + '">Executive Summary</a></li>' : '') + hk.map(x => '<li><a href="' + esc(urlHki(x)) + '">HKI · ' + esc(x.jh) + ': ' + esc(x.j) + '</a></li>').join('') +
      ar.map(x => '<li><a href="' + esc(urlArt(x)) + '">Artikel Jurnal: ' + esc(x.j) + (x.nj ? ' · ' + esc(x.nj) : '') + '</a></li>').join('');
    const isi = kartuHtml(r.j, meta([['Nomor Registrasi', esc(r.reg)], ['Jenis', esc(jn)], ['Klaster', esc(r.k)], ['Tahun', esc(r.t)], ['Sumber Dana', esc(r.sd)], ['Ketua', r.n ? tautDosen(r.n, r.ks) : ''],
      ['Anggota', (r.ag || []).map((a, j) => tautDosen(a, (r.as || [])[j])).join(', ')], ['Program Studi', esc(r.ps)], ['Fakultas', esc(r.f)]])) +
      '<div class="card"><h2>Abstrak</h2><div class="abs">' + (r.a ? esc(r.a) : 'Abstrak belum tersedia.') + '</div>' + (r.kw ? '<p><b>Kata kunci:</b> ' + esc(r.kw) + '</p>' : '') + '</div>' +
      (lu ? '<div class="card"><h2>Luaran</h2><ul>' + lu + '</ul></div>' : '');
    const orang = [r.n].concat(r.ag || []).filter(Boolean).map(n => ({ '@type': 'Person', name: n }));
    tulisFolder(dir, halaman({ judul: potong(r.j, 110) + ' · SIPENA', ogJudul: r.j, des, url, jenis: 'article', isi,
      ld: { '@context': 'https://schema.org', '@type': 'ResearchProject', name: r.j, description: r.a || undefined, keywords: r.kw || undefined, url, identifier: r.reg || undefined,
        dateCreated: r.t || undefined, contributor: orang, funder: r.sd ? { '@type': 'Organization', name: r.sd } : undefined, parentOrganization: { '@type': 'CollegeOrUniversity', name: 'UIN Ar-Raniry Banda Aceh' } } }));
    sitemap.push(url);
    const esDir = path.join(dir, 'eksekutif');
    if (r.es) {
      tulisFolder(esDir, halaman({ judul: 'Executive Summary · ' + potong(r.j, 90) + ' · SIPENA', ogJudul: 'Executive Summary · ' + r.j, des: potong('Executive Summary ' + jn + ' ' + r.t + ' · Ketua: ' + (r.n || '-') + ' — ' + (r.a || r.j), 300), url: url + 'eksekutif/', jenis: 'article',
        isi: kartuHtml('Executive Summary: ' + r.j, '<p>Ketua: ' + (r.n ? tautDosen(r.n, r.ks) : '-') + ' · ' + esc(r.t) + '</p><p><a href="' + esc(url) + '">← Halaman kegiatan</a></p>'),
        ld: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: 'Executive Summary · ' + r.j, url: url + 'eksekutif/', isPartOf: { '@type': 'ResearchProject', name: r.j, url }, author: orang } }));
      sitemap.push(url + 'eksekutif/');
    } else if (fs.existsSync(path.join(esDir, TANDA))) fs.rmSync(esDir, { recursive: true, force: true });
    dibuatPen.add(kode);
  }
  h += bersihkan(path.join(AKAR, 'penelitian'), dibuatPen);

  // 5. HKI
  const dibuatHki = new Set();
  for (const r of HKI) {
    const kode = kodeHki(r); if (!sah(kode) || dibuatHki.has(kode)) continue;
    const url = urlHki(r);
    const isi = kartuHtml(r.j, meta([['Jenis HKI', esc(r.jh)], ['Nomor', esc(r.no)], ['Tanggal', esc(r.tg)], ['Pencipta / Inventor', esc(r.pc)], ['Tahun', esc(r.t)]]) + labelOc(r));
    tulisFolder(path.join(AKAR, 'hki', kode), halaman({ judul: potong(r.j, 110) + ' · HKI · SIPENA', ogJudul: r.j, des: potong((r.jh || 'HKI') + ' ' + (r.no || '') + ' · ' + (r.pc || '') + ' · ' + r.t + ' — UIN Ar-Raniry', 300), url, jenis: 'article', isi,
      ld: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: r.j, url, identifier: r.no || undefined, dateCreated: r.t || undefined, genre: r.jh || undefined,
        creator: String(r.pc || '').split(/\s*;\s*/).filter(Boolean).map(n => ({ '@type': 'Person', name: n })) } }));
    dibuatHki.add(kode); sitemap.push(url);
  }
  h += bersihkan(path.join(AKAR, 'hki'), dibuatHki);

  // 6. artikel
  const dibuatArt = new Set();
  for (const r of ART) {
    const kode = String(r.id || ''); if (!sah(kode) || dibuatArt.has(kode)) continue;
    const url = urlArt(r), doi = String(r.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim(), du = doi ? 'https://doi.org/' + doi : '';
    const isi = kartuHtml(r.j, meta([['Penulis', esc(r.pn)], ['Jurnal', esc(r.nj)], ['Status Jurnal', esc(skL(r).join(', '))], ['Tahun', esc(r.t)], ['DOI', du ? '<a href="' + esc(du) + '" rel="noopener">' + esc(du) + '</a>' : '']]) + labelOc(r));
    tulisFolder(path.join(AKAR, 'artikel', kode), halaman({ judul: potong(r.j, 110) + ' · Artikel Jurnal · SIPENA', ogJudul: r.j, des: potong((r.pn || '') + ' · ' + (r.nj || '') + ' · ' + r.t + (skL(r).length ? ' · ' + skL(r).join(', ') : ''), 300), url, jenis: 'article', isi,
      ld: { '@context': 'https://schema.org', '@type': 'ScholarlyArticle', headline: potong(r.j, 110), name: r.j, url, datePublished: r.t || undefined, sameAs: du || undefined,
        author: String(r.pn || '').split(/\s*;\s*/).filter(Boolean).map(n => ({ '@type': 'Person', name: n })), isPartOf: r.nj ? { '@type': 'Periodical', name: r.nj } : undefined } }));
    dibuatArt.add(kode); sitemap.push(url);
  }
  h += bersihkan(path.join(AKAR, 'artikel'), dibuatArt);

  // 6b. v1.75: Policy Brief & Artikel Populer (Penulis: ketua = penulis pertama, lalu anggota)
  const PB = data.pb || [], dibuatPb = { 'policy-brief': new Set(), 'artikel-populer': new Set() };
  for (const r of PB) {
    const kode = String(r.id || ''), bag = r.jp === 'Artikel Populer' ? 'artikel-populer' : 'policy-brief';
    if (!sah(kode) || dibuatPb[bag].has(kode)) continue;
    const url = SITUS + bag + '/' + encodeURIComponent(kode) + '/', p = penById[r.op];
    const pl = (r.pl && r.pl.length ? r.pl : [r.n]).filter(Boolean);
    const penulis = pl.map((n, j) => (j + 1) + '. ' + tautDosen(n, (r.pls || [])[j] || (p && r.pl && r.pl.length ? (j ? (p.as || [])[j - 1] : p.ks) : ''))).join('<br>');
    const isi = kartuHtml(r.j, meta([['Jenis', esc(r.jp)], ['Tahun', esc(r.t)], ['Penulis', penulis], ['Instansi sasaran', esc(r.ins)],
      ['Dari penelitian', p ? '<a href="' + esc(urlPen(p)) + '">' + esc(r.pj || p.j) + '</a>' : esc(r.pj)]]) +
      (r.rg ? '<div class="ring"><b>RINGKASAN/INTISARI</b>' + esc(r.rg) + '</div>' : '') + (r.lk ? '<p><a href="' + esc(r.lk) + '" rel="noopener">Lihat terbitan</a></p>' : ''));
    tulisFolder(path.join(AKAR, bag, kode), halaman({ judul: potong(r.j, 110) + ' · ' + r.jp + ' · SIPENA', ogJudul: r.j, des: potong(r.jp + ' ' + r.t + ' · ' + pl.join(', ') + (r.rg ? ' — ' + r.rg : ''), 300), url, jenis: 'article', isi,
      ld: { '@context': 'https://schema.org', '@type': 'Article', headline: potong(r.j, 110), name: r.j, url, datePublished: r.t || undefined, genre: r.jp, abstract: r.rg || undefined, sameAs: r.lk || undefined,
        author: pl.map(n => ({ '@type': 'Person', name: n })), isBasedOn: p ? { '@type': 'ResearchProject', name: p.j, url: urlPen(p) } : undefined } }));
    dibuatPb[bag].add(kode); sitemap.push(url);
  }
  h += bersihkan(path.join(AKAR, 'policy-brief'), dibuatPb['policy-brief']) + bersihkan(path.join(AKAR, 'artikel-populer'), dibuatPb['artikel-populer']);

  // 7. sitemap.xml & robots.txt
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemap.map(u => '<url><loc>' + esc(u) + '</loc></url>').join('\n') + '\n</urlset>\n';
  tulis(path.join(AKAR, 'sitemap.xml'), xml);
  tulis(path.join(AKAR, 'robots.txt'), 'User-agent: *\nAllow: /\nDisallow: /dasbor.html\nDisallow: /masuk.html\n\nSitemap: ' + SITUS + 'sitemap.xml\n');
  console.log('Halaman: ' + (dibuatDs.size - nAlih) + ' dosen' + (nAlih ? ' (+' + nAlih + ' alamat lama dialihkan)' : '') + ', ' + dibuatPen.size + ' penelitian, ' + dibuatHki.size + ' HKI, ' + dibuatArt.size + ' artikel, ' + (dibuatPb['policy-brief'].size + dibuatPb['artikel-populer'].size) + ' policy brief/artikel populer · ' + sitemap.length + ' alamat di sitemap · ' + NB + ' file diperbarui · ' + h + ' folder lama dihapus.');
}
main().catch(e => { console.error('GAGAL: ' + e.message); process.exit(1); });
