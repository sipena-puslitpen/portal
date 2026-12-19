/**
 * SIPENA v1.52 — pembuat Kartu Profil Dosen (dijalankan otomatis oleh GitHub Actions)
 * Untuk setiap dosen di data Portal Publik dibuat folder  <nama-dosen>/index.html :
 *  - salinan halaman portal (index.html) dengan <base href> + kartu pratinjau (judul, deskripsi, foto)
 *  - saat dibuka langsung menampilkan profil dosen seperti biasa
 * Hanya memakai data publik (tanpa kunci rahasia). Folder buatan skrip ditandai file ".kartu".
 * Jangan diubah di GitHub; sumbernya ada di paket SIPENA.
 */
const fs = require('fs'), path = require('path');
const AKAR = process.cwd();
const SITUS = (process.env.SITUS || 'https://sipena-puslitpen.github.io/portal/').replace(/\/?$/, '/');
const BASE_PATH = new URL(SITUS).pathname;              // "/portal/"
const LOGO = SITUS + 'logo.png';
const TANDA = '.kartu';

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function main() {
  const cfg = fs.readFileSync(path.join(AKAR, 'config.js'), 'utf8');
  const m = cfg.match(/API_URL\s*:\s*'([^']+)'/);
  if (!m) throw new Error('API_URL tidak ditemukan di config.js');
  const tpl = fs.readFileSync(path.join(AKAR, 'index.html'), 'utf8');
  if (!/<!--KARTU-->[\s\S]*<!--\/KARTU-->/.test(tpl)) throw new Error('index.html belum versi v1.52 (penanda KARTU tidak ada). Unggah index.html terbaru dulu.');

  let data = null;
  for (let coba = 1; coba <= 3 && !data; coba++) {
    try {
      const r = await fetch(m[1], { method: 'POST', body: JSON.stringify({ fn: '_publik', args: [] }), redirect: 'follow' });
      const j = await r.json();
      if (j && j.ok && j.data && Array.isArray(j.data.ds)) data = j.data;
      else throw new Error('jawaban tidak sesuai');
    } catch (e) { console.log('Percobaan ' + coba + ' gagal: ' + e.message); await new Promise(s => setTimeout(s, 5000)); }
  }
  if (!data) throw new Error('Data portal tidak bisa diambil. Tidak ada yang diubah.');
  const ds = data.ds.filter(p => p && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.s || ''));
  if (!ds.length) throw new Error('Daftar dosen kosong. Tidak ada yang diubah.');

  const isiAkar = new Set(fs.readdirSync(AKAR));
  const dibuat = new Set();
  let n = 0;
  for (const p of ds) {
    const dir = path.join(AKAR, p.s);
    if (isiAkar.has(p.s) && !fs.existsSync(path.join(dir, TANDA))) { console.log('Lewati (nama dipakai berkas lain): ' + p.s); continue; }
    const nama = p.ng || p.n;
    const judul = nama + ' · Profil Dosen Peneliti';
    const des = [p.ps ? 'Program Studi: ' + p.ps : '', p.f ? 'Fakultas: ' + String(p.f).replace(/^Fakultas\s+/i, '') : ''].filter(Boolean).join(' · ') + ' — UIN Ar-Raniry';
    const url = SITUS + p.s;
    const gbr = p.ft ? p.ft.replace(/sz=w\d+/, 'sz=w600') : LOGO;
    const kartu = '<!--KARTU--><base href="' + BASE_PATH + '">\n<title>' + esc(nama + ' · Profil Dosen · SIPENA') + '</title>\n' +
      '<meta name="description" content="' + esc(des) + '">\n' +
      '<meta property="og:type" content="profile">\n<meta property="og:site_name" content="SIPENA · Puslitpen LP2M UIN Ar-Raniry">\n' +
      '<meta property="og:title" content="' + esc(judul) + '">\n<meta property="og:description" content="' + esc(des) + '">\n' +
      '<meta property="og:url" content="' + esc(url) + '">\n<meta property="og:image" content="' + esc(gbr) + '">\n' +
      '<link rel="canonical" href="' + esc(url) + '">\n<meta name="twitter:card" content="' + (p.ft ? 'summary_large_image' : 'summary') + '"><!--/KARTU-->';
    const html = tpl.replace(/<!--KARTU-->[\s\S]*?<!--\/KARTU-->/, () => kartu);
    fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, 'index.html');
    if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== html) { fs.writeFileSync(f, html); n++; }
    fs.writeFileSync(path.join(dir, TANDA), 'dibuat otomatis oleh SIPENA\n');
    dibuat.add(p.s);
  }
  // hapus kartu dosen yang sudah tidak ada di portal (hanya folder bertanda .kartu)
  let h = 0;
  for (const nm of fs.readdirSync(AKAR)) {
    const dir = path.join(AKAR, nm);
    if (!dibuat.has(nm) && fs.existsSync(path.join(dir, TANDA)) && fs.statSync(dir).isDirectory()) { fs.rmSync(dir, { recursive: true, force: true }); h++; }
  }
  console.log('Kartu profil: ' + dibuat.size + ' dosen (' + n + ' diperbarui, ' + h + ' dihapus).');
}
main().catch(e => { console.error('GAGAL: ' + e.message); process.exit(1); });
