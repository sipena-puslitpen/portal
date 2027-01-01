/* SIPENA v1.90 — ambil statistik afiliasi UIN Ar-Raniry dari SINTA dan Scopus, simpan ke data/statistik-luar.json.
 * Dijalankan GitHub Actions setiap pagi. Bila salah satu sumber gagal dibaca, angka lama dipertahankan. */
const fs = require('fs');
const FILE = 'data/statistik-luar.json';
const SINTA_ID = '3519', SCOPUS_ID = '60107288';
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; SIPENA-Puslitpen/1.90; +https://sipena.ar-raniry.ac.id)', 'Accept-Language': 'id,en;q=0.8' };

const angka = s => { s = String(s || '').trim().replace(/\./g, '').replace(',', '.'); const n = Number(s); return isNaN(n) ? null : n; };
const waktu = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 16);

function parseSinta(t) {
  const o = { sumber: 'https://sinta.kemdiktisaintek.go.id/affiliations/profile/' + SINTA_ID };
  const pasang = (a, b) => { const r = {}; const re = new RegExp('class="' + a + '">([^<]*)</div>\\s*<div class="' + b + '">([^<]*)</div>', 'g'); let m; while ((m = re.exec(t))) r[m[2].trim()] = angka(m[1]); return r; };
  const st = pasang('stat-num', 'stat-text'), pr = pasang('pr-num', 'pr-txt');
  o.penulis = st['Authors']; o.prodi = st['Departments']; o.jurnal = st['Journals'];
  o.skor = pr['SINTA Score Overall']; o.skor3 = pr['SINTA Score 3Yr']; o.skorProd = pr['SINTA Score Productivity']; o.skorProd3 = pr['SINTA Score Productivity 3Yr'];
  const tb = (t.match(/<table[^>]*stat-table[\s\S]*?<\/table>/) || [''])[0];
  o.tabel = {};
  (tb.match(/<tr>[\s\S]*?<\/tr>/g) || []).forEach(function (tr) {
    const lbl = (tr.match(/<td class="text-left"[^>]*>([^<]*)/) || [])[1]; if (!lbl) return;
    const sel = k => { const m = tr.match(new RegExp('<td class="' + k + '[^"]*">([^<]*)</td>')); return m ? angka(m[1]) : null; };
    o.tabel[lbl.trim()] = { scopus: sel('text-warning'), gscholar: sel('text-success'), wos: sel('text-primary'), garuda: sel('text-danger') };
  });
  const q = {}; let m; const rq = /value:\s*([\d.]+),\s*name:\s*'(Q[1-4]|No-Q)'/g;
  while ((m = rq.exec(t))) q[m[2] === 'No-Q' ? 'NonQ' : m[2]] = Number(m[1]);
  o.kuartil = q;
  const rad = t.match(/name:\s*'Article'[\s\S]*?value:\s*\[\s*([\d\s,]+)\]/);
  if (rad) { const v = rad[1].split(',').map(x => Number(x.trim())).filter(x => !isNaN(x)); o.luaran = { artikel: v[0], konferensi: v[1], lainnya: v[2] }; }
  const k = t.indexOf("getElementById('scopus-chart-articles')");
  if (k > 0) {
    const s = t.slice(k, k + 4000);
    const th = (s.match(/data:\s*\[([^\]]*'\d{4}'[^\]]*)\]/) || [])[1];
    const s2 = th ? s.slice(s.indexOf(th) + th.length) : '';
    const nilai = (s2.match(/data:\s*\[([\d\s,]+)\]/) || [])[1];
    if (th && nilai) {
      const Y = th.match(/\d{4}/g), N = nilai.split(',').map(x => Number(x.trim())).filter(x => !isNaN(x));
      o.scopusPerTahun = Y.map((y, i) => [y, N[i] || 0]);
    }
  }
  o.diperbaruiSinta = ((t.match(/Last update\s*:\s*([\d-]+ [\d:]+)/) || [])[1]) || '';
  if (!o.penulis && !o.tabel.Documents) throw new Error('Halaman SINTA tidak berisi angka yang dikenali');
  return o;
}

async function ambil(url, json) {
  const r = await fetch(url, { headers: Object.assign({ Accept: json ? 'application/json' : 'text/html' }, UA) });
  if (!r.ok) throw new Error(url + ' → ' + r.status);
  return json ? r.json() : r.text();
}

(async function () {
  let lama = {}; try { lama = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { }
  const baru = Object.assign({}, lama), catatan = [];
  try { baru.sinta = parseSinta(await ambil('https://sinta.kemdiktisaintek.go.id/affiliations/profile/' + SINTA_ID, false)); baru.sinta.diambil = waktu(); }
  catch (e) { catatan.push('SINTA: ' + e.message); }
  try {
    const org = await ambil('https://www.scopus.com/gateway/organisation-profile-api/organizations/' + SCOPUS_ID, true);
    let sub = null; try { sub = await ambil('https://www.scopus.com/gateway/organisation-profile-api/organizations/' + SCOPUS_ID + '/documents/subject-area', true); } catch (e) { }
    let kol = null, sdg = null;
    let src = null; try { src = await ambil('https://www.scopus.com/gateway/organisation-profile-api/organizations/' + SCOPUS_ID + '/documents/source', true); } catch (e) { }
    try { kol = await ambil('https://www.scopus.com/gateway/organisation-profile-api/organizations/' + SCOPUS_ID + '/collaborators', true); } catch (e) { }
    try { sdg = await ambil('https://www.scopus.com/gateway/sdg-service/sdg/organizations/' + SCOPUS_ID + '/goals', true); } catch (e) { }
    const L = (lama.scopus || {});
    baru.scopus = { sumber: 'https://www.scopus.com/pages/organization/' + SCOPUS_ID, nama: org.preferredName, dokumen: (org.metrics || {}).documentsCount, penulis: (org.metrics || {}).authorsCount,
      bidang: sub && sub.documentsBySubjectAreaCount ? sub.documentsBySubjectAreaCount.map(x => [x.code, x.documentsCount]) : (L.bidang || []),
      mitra: kol && kol.collaborators ? kol.collaborators.map(x => [x.name, x.mutualDocumentsCount]).sort((p, q) => q[1] - p[1]) : (L.mitra || []),
      jumlahMitra: kol && kol.collaborators ? kol.collaborators.length : (L.jumlahMitra || 0),
      sumberJurnal: src && src.documentsBySource ? src.documentsBySource.map(x => [x.title, x.documentsCount]).sort((p, q) => q[1] - p[1]) : (L.sumberJurnal || []),
      sdg: sdg && sdg.sdgList ? sdg.sdgList.map(x => [x.goalIndex, x.documentCount]) : (L.sdg || []), diambil: waktu() };
  } catch (e) { catatan.push('Scopus: ' + e.message); }
  baru.catatan = catatan;
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(baru, null, 1));
  console.log(JSON.stringify(baru).slice(0, 800));
  if (catatan.length) console.log('Catatan:', catatan.join(' | '));
})();
