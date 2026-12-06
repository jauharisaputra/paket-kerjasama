/* Backend DEMO: kode server asli berjalan di browser dengan data fiktif.
   Tidak terhubung ke Google Sheet mana pun. Data disimpan di browser pengunjung. */
(function(){
const sheets={};function mkSheet(n){const d=[];const S={d,getLastRow:()=>d.length,getLastColumn:()=>Math.max(0,...d.map(r=>r.length)),getMaxRows:()=>1000,appendRow:r=>d.push(r.slice()),setFrozenRows(){},
 getRange(a,b,c,e){if(typeof a==='string')return{setNumberFormat(){}};const o={setNumberFormat:()=>o,getValues:()=>{const out=[];for(let i=0;i<(c||1);i++){const row=d[a-1+i]||[];const r=[];for(let j=0;j<(e||1);j++)r.push(row[b-1+j]??'');out.push(r)}return out},setValues:v=>{v.forEach((row,i)=>{const r=d[a-1+i]=d[a-1+i]||[];row.forEach((x,j)=>r[b-1+j]=x)})}};return o},
 getDataRange:()=>({getValues:()=>{const w=S.getLastColumn();return d.map(r=>{const x=r.slice();while(x.length<w)x.push('');return x})}}),deleteRow:r=>d.splice(r-1,1)};return S}
window.SpreadsheetApp={getActiveSpreadsheet:()=>({getSheetByName:n=>sheets[n],insertSheet:n=>(sheets[n]=mkSheet(n)),getSheets:()=>Object.values(sheets),deleteSheet(){}})};
const h=s=>{let x=2166136261;for(const c of s){x^=c.charCodeAt(0);x=Math.imul(x,16777619)>>>0}return x.toString(16)};
window.Utilities={formatDate:(d,tz,f)=>{d=new Date(d);const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())},getUuid:()=>Math.random().toString(36).slice(2)+Date.now(),base64Encode:b=>b,computeDigest:(a,s)=>h(s),DigestAlgorithm:{SHA_256:1}};
const P={};window.PropertiesService={getScriptProperties:()=>({getProperty:k=>P[k],setProperty:(k,v)=>P[k]=v,_all:()=>Object.assign({},P)})};
const C={};window.CacheService={getScriptCache:()=>({get:k=>C[k]||null,put:(k,v)=>C[k]=v,remove:k=>delete C[k],_all:()=>Object.assign({},C)})};
window.LockService={getScriptLock:()=>({waitLock(){},releaseLock(){}})};
window.ContentService={createTextOutput:t=>({setMimeType(){return t}}),MimeType:{JSON:1}};
window.__sheets=sheets;
})();

(function(){
const KEY='demo-ssb-v1';
/**
 * Portal Pelatih SSB — backend Google Apps Script + Google Sheet
 * Cara pasang: lihat README.md di repo.
 *
 * 1. Ganti PIN_PELATIH_AWAL di bawah (6 angka) sebelum menjalankan setup().
 * 2. Jalankan fungsi setup() sekali dari editor Apps Script.
 * 3. Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
 */
const PIN_PELATIH_AWAL = '123456';
/* PIN developer (pembuat website), terpisah dari PIN pelatih. Isi sementara, jalankan pasangPinDeveloper(), lalu kosongkan lagi. */
const PIN_DEVELOPER = '';
const TZ = 'Asia/Jakarta';

const HEAD = {
  Pemain: ['id', 'nama', 'hp', 'tgl_lahir', 'posisi', 'pin_hash', 'status', 'klub_lain', 'pernyataan', 'tgl_daftar', 'catatan',
    'tempat_lahir', 'nik', 'tahun_gabung', 'surat_keluar'],
  Bayar: ['bulan', 'id', 'tgl'],
  Terkirim: ['bulan', 'hp', 'tgl'],
  Pengaturan: ['kunci', 'nilai']
};

const CFG0 = {
  ssb: 'Sekolah Sepak Bola',
  coach: '',
  coach_hp: '',
  fee: 100000,
  due: 10,
  tpl: 'Halo Bapak/Ibu, kami mengingatkan iuran latihan {tim} atas nama {nama} untuk bulan {bulan} sebesar {iuran}, jatuh tempo tanggal {tempo}. Pembayaran dapat diserahkan kepada {pelatih}. Jika sudah membayar, mohon abaikan pesan ini. Terima kasih.'
};

const SEED = [];

/* ---------- utilitas ---------- */
function ss() { return SpreadsheetApp.getActiveSpreadsheet(); }
function today() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function dig(p) { let d = String(p || '').replace(/\D/g, ''); if (d.charAt(0) === '0') d = '62' + d.slice(1); return d; }
function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function str(v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v == null ? '' : v); }
function props() { return PropertiesService.getScriptProperties(); }
function hash(pin) {
  const salt = props().getProperty('SALT');
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + pin));
}
function okPin(pin) { if (!/^\d{6}$/.test(String(pin || ''))) throw new Error('PIN harus 6 angka.'); }

function tab(name) {
  const sh = ss().getSheetByName(name);
  const v = sh.getDataRange().getValues();
  const h = v.shift().map(String);
  return { sh: sh, h: h, list: v.map(function (r, i) {
    const o = { _r: i + 2 };
    h.forEach(function (k, j) { o[k] = str(r[j]); });
    if (o.bulan) o.bulan = o.bulan.slice(0, 7); // Sheets kadang mengubah "2026-12" jadi tanggal
    return o;
  }) };
}
/* tulis sebagai teks agar Sheets tidak mengubah "2026-12" jadi tanggal atau "+62..." jadi rumus */
function writeRow(t, r, o) {
  t.sh.getRange(r, 1, 1, t.h.length).setNumberFormat('@')
    .setValues([t.h.map(function (k) { return o[k] == null ? '' : String(o[k]); })]);
}
function add(name, o) { const t = tab(name); writeRow(t, t.sh.getLastRow() + 1, o); }
function setRow(t, o) { writeRow(t, o._r, o); }
function delRows(t, list) { list.map(function (o) { return o._r; }).sort(function (a, b) { return b - a; }).forEach(function (r) { t.sh.deleteRow(r); }); }

function cfg() {
  const c = {};
  tab('Pengaturan').list.forEach(function (r) { c[r.kunci] = r.nilai; });
  Object.keys(CFG0).forEach(function (k) { if (c[k] == null || c[k] === '') c[k] = String(CFG0[k]); });
  c.fee = Number(c.fee) || 0; c.due = Number(c.due) || 10;
  return c;
}
function maskNik(n) { n = String(n || ''); return n.length === 16 ? n.slice(0, 4) + '********' + n.slice(12) : ''; }
function pub(p, admin) {
  const o = { id: p.id, nama: p.nama, hp: p.hp, tgl_lahir: p.tgl_lahir, posisi: p.posisi, status: p.status,
    klub_lain: p.klub_lain, pernyataan: p.pernyataan, tgl_daftar: p.tgl_daftar, catatan: p.catatan, punya_pin: !!p.pin_hash,
    tempat_lahir: p.tempat_lahir || '', tahun_gabung: p.tahun_gabung || '', surat_keluar: p.surat_keluar || '',
    nik_mask: maskNik(p.nik), punya_nik: !!p.nik };
  if (admin) o.nik = p.nik || '';
  return o;
}

/* ---------- NIK: 16 angka, tanggal lahir di digit 7-12 (perempuan +40 pada tanggal) ---------- */
function cekNik(nik, lahir) {
  nik = String(nik || '').replace(/\D/g, '');
  if (!/^\d{16}$/.test(nik)) throw new Error('NIK harus 16 angka.');
  let dd = Number(nik.substr(6, 2)); const mm = Number(nik.substr(8, 2)), yy = nik.substr(10, 2);
  if (dd > 40) dd -= 40;
  if (dd < 1 || dd > 31 || mm < 1 || mm > 12) throw new Error('NIK tidak valid: bagian tanggal lahir di NIK tidak benar.');
  const m = String(lahir || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m && (Number(m[3]) !== dd || Number(m[2]) !== mm || m[1].slice(2) !== yy))
    throw new Error('NIK tidak cocok dengan tanggal lahir. Periksa kembali NIK di Kartu Keluarga.');
  return nik;
}
function nikDipakai(list, nik, kecualiId) {
  return nik && list.find(function (p) { return p.nik === nik && p.status !== 'ditolak' && p.id !== kecualiId; });
}
function tglIndo(d) {
  const m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? Number(m[3]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(m[2]) - 1] + ' ' + m[1] : d;
}
/* pesan bentrok NIK; nama pemain lain hanya ditampilkan ke pelatih */
function pesanNik(x, untuk) {
  const hp6 = dig(x.hp).slice(-6), tgl = tglIndo(x.tgl_daftar);
  if (untuk === 'pelatih') {
    return x.status === 'menunggu'
      ? 'NIK ini sudah dipakai pendaftaran "' + x.nama + '" (menunggu verifikasi, HP ...' + hp6 + ', daftar ' + tgl + '). Jika anaknya sama, tolak pendaftaran itu dulu di menu Verifikasi, lalu simpan lagi.'
      : 'NIK ini sudah dipakai pemain aktif "' + x.nama + '". Periksa kembali NIK di Kartu Keluarga.';
  }
  if (x.status === 'menunggu') {
    if (untuk === 'member') return 'NIK ini sudah dipakai di pendaftaran baru yang masih menunggu verifikasi pelatih (nomor HP berakhiran ' + hp6 + ', didaftarkan ' + tgl +
      '). Kemungkinan anak ini juga didaftarkan lewat "Daftar baru". Hubungi pelatih agar pendaftaran ganda itu ditolak, lalu simpan data diri lagi.';
    return 'NIK ini sudah dipakai di pendaftaran lain yang masih menunggu verifikasi pelatih. Kemungkinan anak ini sudah didaftarkan, jadi tidak perlu mendaftar lagi. Hubungi pelatih bila ada yang keliru.';
  }
  return 'NIK ini sudah terdaftar atas nama pemain aktif lain di akademi ini. Periksa kembali NIK di Kartu Keluarga. Jika NIK sudah benar, hubungi pelatih.';
}
/* tambah kolom baru di sheet Pemain lama tanpa menghapus data */
function pastikanKolom() {
  const sh = ss().getSheetByName('Pemain');
  if (!sh) return;
  const n = Math.max(sh.getLastColumn(), 1), h = sh.getRange(1, 1, 1, n).getValues()[0].map(String);
  const kurang = HEAD.Pemain.filter(function (k) { return h.indexOf(k) < 0; });
  if (kurang.length) {
    sh.getRange(1, n + 1, 1, kurang.length).setValues([kurang]);
    sh.getRange(1, n + 1, sh.getMaxRows(), kurang.length).setNumberFormat('@');
  }
}

/* ---------- sesi & batas percobaan ---------- */
function newSess(o) { const t = Utilities.getUuid(); CacheService.getScriptCache().put('s' + t, JSON.stringify(o), 21600); return t; }
function sess(token, role) {
  const v = token && CacheService.getScriptCache().get('s' + token);
  if (!v) throw new Error('SESI');
  const o = JSON.parse(v);
  if (role && o.role !== role) throw new Error('Akses ditolak.');
  return o;
}
function guard(key) {
  const c = CacheService.getScriptCache(), n = Number(c.get('f' + key) || 0);
  if (n >= 5) throw new Error('Terlalu banyak percobaan salah. Coba lagi 15 menit lagi.');
  return { fail: function () { c.put('f' + key, String(n + 1), 900); }, ok: function () { c.remove('f' + key); } };
}

/* ---------- setup sekali ---------- */
function setup() {
  const s = ss();
  Object.keys(HEAD).forEach(function (n) {
    const sh = s.getSheetByName(n) || s.insertSheet(n);
    sh.getRange('A:Z').setNumberFormat('@');
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD[n]); sh.setFrozenRows(1); }
  });
  const p = props();
  if (!p.getProperty('SALT')) p.setProperty('SALT', Utilities.getUuid());
  if (!p.getProperty('ADMIN_HASH')) p.setProperty('ADMIN_HASH', hash(PIN_PELATIH_AWAL));
  const pm = s.getSheetByName('Pemain');
  if (pm.getLastRow() === 1) {
    const t = today();
    pm.getRange(2, 1, SEED.length, HEAD.Pemain.length).setValues(SEED.map(function (x, i) {
      return ['p' + (i + 1), x[0], x[1], '', '', '', 'aktif', 'tidak', 'Didaftarkan pelatih', t, '', '', '', '', 'Tidak perlu'];
    }));
  }
  const cf = s.getSheetByName('Pengaturan');
  if (cf.getLastRow() === 1) {
    const k = Object.keys(CFG0);
    cf.getRange(2, 1, k.length, 2).setValues(k.map(function (x) { return [x, String(CFG0[x])]; }));
  }
  const def = s.getSheetByName('Sheet1') || s.getSheetByName('Lembar1');
  if (def && def.getLastRow() === 0 && s.getSheets().length > 1) s.deleteSheet(def);
}

function pasangPinDeveloper() {
  if (!/^\d{6}$/.test(PIN_DEVELOPER)) throw new Error('Isi PIN_DEVELOPER dengan 6 angka dulu.');
  if (hash(PIN_DEVELOPER) === props().getProperty('ADMIN_HASH')) throw new Error('PIN developer harus berbeda dari PIN pelatih.');
  props().setProperty('DEV_HASH', hash(PIN_DEVELOPER));
}

/* ---------- web app ---------- */
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return out({ ok: true, info: 'Portal Pelatih SSB API aktif' }); }
function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) {}
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    pastikanKolom();
    const f = A[b.action];
    if (!f) throw new Error('Aksi tidak dikenal.');
    return out(Object.assign({ ok: true }, f(b)));
  } catch (err) {
    return out({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

const A = {
  info: function () { const c = cfg(); return { ssb: c.ssb, coach: c.coach }; },

  /* member masuk dengan nomor HP + PIN; saudara dengan nomor & PIN sama masuk bersama */
  login: function (b) {
    const hp = dig(b.hp), pin = String(b.pin || ''), g = guard(hp);
    const t = tab('Pemain'), all = t.list.filter(function (p) { return dig(p.hp) === hp; });
    if (!all.length) { g.fail(); throw new Error('Nomor HP belum terdaftar. Silakan daftar dulu.'); }
    const akt = all.filter(function (p) { return p.status === 'aktif'; });
    if (!akt.length) {
      throw new Error(all.some(function (p) { return p.status === 'menunggu'; })
        ? 'Pendaftaran Anda masih menunggu persetujuan pelatih.'
        : 'Pendaftaran dengan nomor ini ditolak. Hubungi pelatih.');
    }
    if (akt.every(function (p) { return !p.pin_hash; })) return { aktivasi: true, nama: akt.map(function (p) { return p.nama; }) };
    okPin(pin);
    const h = hash(pin), cocok = akt.filter(function (p) { return p.pin_hash === h; });
    if (!cocok.length) { g.fail(); throw new Error('PIN salah.'); }
    akt.filter(function (p) { return !p.pin_hash; }).forEach(function (p) { p.pin_hash = h; setRow(t, p); cocok.push(p); });
    g.ok();
    return { role: 'member', token: newSess({ role: 'member', ids: cocok.map(function (p) { return p.id; }) }) };
  },

  /* pemain lama (didaftarkan pelatih) membuat PIN pertama kali */
  aktivasi: function (b) {
    const hp = dig(b.hp); okPin(b.pin);
    const t = tab('Pemain'), list = t.list.filter(function (p) { return dig(p.hp) === hp && p.status === 'aktif' && !p.pin_hash; });
    if (!list.length) throw new Error('Tidak ada akun yang perlu diaktifkan untuk nomor ini.');
    const h = hash(b.pin);
    list.forEach(function (p) { p.pin_hash = h; setRow(t, p); });
    const ids = t.list.filter(function (p) { return dig(p.hp) === hp && p.status === 'aktif' && p.pin_hash === h; }).map(function (p) { return p.id; });
    return { role: 'member', token: newSess({ role: 'member', ids: ids }) };
  },

  /* pendaftaran baru: wajib pernyataan, masih terdaftar di klub lain = ditolak */
  daftar: function (b) {
    const nama = String(b.nama || '').trim(), hp = String(b.hp || '').trim(), lahir = String(b.tgl_lahir || '');
    if (nama.length < 2 || dig(hp).length < 10 || !/^\d{4}-\d{2}-\d{2}$/.test(lahir)) throw new Error('Lengkapi nama, tanggal lahir, dan nomor HP dengan benar.');
    okPin(b.pin);
    if (b.setuju !== true) throw new Error('Anda harus menyetujui pernyataan pendaftaran.');
    if (['tidak', 'pernah', 'masih'].indexOf(b.klub_status) < 0) throw new Error('Pilih status klub sebelumnya.');
    if (b.klub_status === 'pernah' && b.setuju_keluar !== true) throw new Error('Centang pernyataan surat keluar dari SSB sebelumnya.');
    const tempat = String(b.tempat_lahir || '').trim();
    if (tempat.length < 2) throw new Error('Isi tempat lahir.');
    const nik = cekNik(b.nik, lahir);
    const t = tab('Pemain');
    const bentrok = nikDipakai(t.list, nik);
    if (bentrok) throw new Error(pesanNik(bentrok, 'publik'));
    const dup = t.list.find(function (p) {
      return p.status !== 'ditolak' && norm(p.nama) === norm(nama) && (dig(p.hp) === dig(hp) || (p.tgl_lahir && p.tgl_lahir === lahir));
    });
    if (dup) throw new Error('Pemain dengan nama ini sudah terdaftar di klub ini. Hubungi pelatih jika lupa PIN.');
    const klub = String(b.klub_nama || '').trim();
    const base = { id: 'p' + Date.now().toString(36), nama: nama, hp: hp, tgl_lahir: lahir, posisi: String(b.posisi || ''),
      pin_hash: hash(b.pin), klub_lain: b.klub_status, tgl_daftar: today(), tempat_lahir: tempat, nik: nik,
      tahun_gabung: String(b.tahun_gabung || new Date().getFullYear()).replace(/\D/g, '').slice(0, 4),
      surat_keluar: b.klub_status === 'pernah' ? 'Diserahkan' : 'Tidak perlu' };
    if (b.klub_status === 'masih') {
      add('Pemain', Object.assign(base, { status: 'ditolak', pernyataan: 'Mengaku masih terdaftar di klub lain / sistem PSSI',
        catatan: 'Ditolak otomatis: masih terdaftar di ' + (klub || 'klub lain') }));
      throw new Error('Pendaftaran ditolak. Pemain yang masih terdaftar di klub lain atau di sistem PSSI tidak bisa bergabung, agar tidak merebut pemain klub lain. Selesaikan dulu surat keluar atau mutasi dari klub lama.');
    }
    add('Pemain', Object.assign(base, { status: 'menunggu',
      pernyataan: 'Menyatakan tidak sedang berlatih di SSB lain maupun terdaftar di sistem PSSI' +
        (b.klub_status === 'pernah' ? ', dan sudah menyerahkan surat pernyataan keluar dari SSB sebelumnya kepada manajemen' : '') + ' (' + today() + ')',
      catatan: b.klub_status === 'pernah' ? 'Pernah di ' + (klub || 'SSB lain') + '; menyatakan surat pernyataan keluar sudah diserahkan ke manajemen.' : '' }));
    return { pesan: 'Pendaftaran terkirim. Akun aktif setelah pelatih memverifikasi.' };
  },

  me: function (b) {
    const s = sess(b.token, 'member');
    const ps = tab('Pemain').list.filter(function (p) { return s.ids.indexOf(p.id) >= 0 && p.status === 'aktif'; });
    const pay = {};
    tab('Bayar').list.forEach(function (r) { if (s.ids.indexOf(r.id) >= 0) (pay[r.bulan] = pay[r.bulan] || {})[r.id] = r.tgl; });
    const c = cfg();
    return { players: ps.map(pub), pay: pay, cfg: { ssb: c.ssb, coach: c.coach, coach_hp: c.coach_hp, fee: c.fee, due: c.due } };
  },

  /* member melengkapi data diri yang masih kosong */
  me_update: function (b) {
    const s = sess(b.token, 'member');
    if (s.ids.indexOf(b.id) < 0) throw new Error('Akses ditolak.');
    const t = tab('Pemain'), p = t.list.find(function (x) { return x.id === b.id; });
    if (!p) throw new Error('Pemain tidak ditemukan.');
    const lahir = String(b.tgl_lahir || p.tgl_lahir || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lahir)) throw new Error('Isi tanggal lahir.');
    const tempat = String(b.tempat_lahir || p.tempat_lahir || '').trim();
    if (tempat.length < 2) throw new Error('Isi tempat lahir.');
    if (!p.nik || b.nik) {
      const nik = cekNik(b.nik || p.nik, lahir);
      if (p.nik && nik !== p.nik) throw new Error('NIK yang sudah tersimpan hanya bisa diubah pelatih.');
      const bentrok = nikDipakai(t.list, nik, p.id);
      if (bentrok) throw new Error(pesanNik(bentrok, 'member'));
      p.nik = nik;
    } else cekNik(p.nik, lahir);
    p.tgl_lahir = lahir; p.tempat_lahir = tempat;
    if (b.posisi) p.posisi = String(b.posisi);
    setRow(t, p);
    return { player: pub(p) };
  },

  admin_login: function (b) {
    const g = guard('admin'); okPin(b.pin);
    const h = hash(b.pin), dev = props().getProperty('DEV_HASH');
    const who = h === props().getProperty('ADMIN_HASH') ? 'pelatih' : (dev && h === dev ? 'developer' : '');
    if (!who) { g.fail(); throw new Error('PIN pelatih salah.'); }
    g.ok();
    return { role: 'admin', token: newSess({ role: 'admin', who: who }) };
  },

  admin_data: function (b) {
    sess(b.token, 'admin');
    const pay = {}, sent = {};
    tab('Bayar').list.forEach(function (r) { (pay[r.bulan] = pay[r.bulan] || {})[r.id] = r.tgl; });
    tab('Terkirim').list.forEach(function (r) { (sent[r.bulan] = sent[r.bulan] || {})[r.hp] = r.tgl; });
    return { players: tab('Pemain').list.map(function (p) { return pub(p, true); }), pay: pay, sent: sent, cfg: cfg() };
  },

  admin_pay: function (b) {
    sess(b.token, 'admin');
    const t = tab('Bayar'), ex = t.list.filter(function (r) { return r.bulan === b.bulan && r.id === b.id; });
    if (b.paid && !ex.length) add('Bayar', { bulan: b.bulan, id: b.id, tgl: today() });
    if (!b.paid && ex.length) delRows(t, ex);
    return { tgl: b.paid ? (ex[0] ? ex[0].tgl : today()) : '' };
  },

  admin_sent: function (b) {
    sess(b.token, 'admin');
    if (b.reset) { const t = tab('Terkirim'); delRows(t, t.list.filter(function (r) { return r.bulan === b.bulan; })); return {}; }
    add('Terkirim', { bulan: b.bulan, hp: dig(b.hp), tgl: today() });
    return { tgl: today() };
  },

  admin_player: function (b) {
    sess(b.token, 'admin');
    const nama = String(b.nama || '').trim(), hp = String(b.hp || '').trim();
    if (nama.length < 2 || dig(hp).length < 10) throw new Error('Nama dan nomor HP wajib diisi dengan benar.');
    const t = tab('Pemain'), lahir = String(b.tgl_lahir || '');
    const nik = b.nik ? cekNik(b.nik, lahir) : '';
    const bentrok = nikDipakai(t.list, nik, b.id || '');
    if (bentrok) throw new Error(pesanNik(bentrok, 'pelatih'));
    const isi = function (p) {
      p.tgl_lahir = lahir; p.posisi = String(b.posisi || ''); p.tempat_lahir = String(b.tempat_lahir || '').trim(); p.nik = nik;
      p.tahun_gabung = String(b.tahun_gabung || '').replace(/\D/g, '').slice(0, 4);
      if (b.surat_keluar) p.surat_keluar = String(b.surat_keluar);
    };
    if (b.id) {
      const p = t.list.find(function (x) { return x.id === b.id; });
      if (!p) throw new Error('Pemain tidak ditemukan.');
      p.nama = nama; p.hp = hp; isi(p);
      setRow(t, p);
      return { player: pub(p, true) };
    }
    if (t.list.some(function (p) { return p.status !== 'ditolak' && norm(p.nama) === norm(nama) && dig(p.hp) === dig(hp); })) throw new Error('Pemain ini sudah ada.');
    const o = { id: 'p' + Date.now().toString(36), nama: nama, hp: hp, tgl_lahir: String(b.tgl_lahir || ''), posisi: String(b.posisi || ''),
      pin_hash: '', status: 'aktif', klub_lain: 'tidak', pernyataan: 'Didaftarkan pelatih', tgl_daftar: today(), catatan: '' };
    isi(o);
    if (!o.surat_keluar) o.surat_keluar = 'Tidak perlu';
    add('Pemain', o);
    return { player: pub(o, true) };
  },

  admin_delete: function (b) {
    sess(b.token, 'admin');
    const t = tab('Pemain'); delRows(t, t.list.filter(function (p) { return p.id === b.id; }));
    const bt = tab('Bayar'); delRows(bt, bt.list.filter(function (r) { return r.id === b.id; }));
    return {};
  },

  admin_status: function (b) {
    sess(b.token, 'admin');
    if (['aktif', 'ditolak'].indexOf(b.status) < 0) throw new Error('Status tidak valid.');
    const t = tab('Pemain'), p = t.list.find(function (x) { return x.id === b.id; });
    if (!p) throw new Error('Pemain tidak ditemukan.');
    p.status = b.status;
    if (b.catatan) p.catatan = String(b.catatan);
    if (b.status === 'aktif' && p.surat_keluar === 'Diserahkan') p.surat_keluar = 'Diterima manajemen';
    setRow(t, p);
    return { player: pub(p, true) };
  },

  admin_reset_pin: function (b) {
    sess(b.token, 'admin');
    const t = tab('Pemain'), p = t.list.find(function (x) { return x.id === b.id; });
    if (!p) throw new Error('Pemain tidak ditemukan.');
    p.pin_hash = ''; setRow(t, p);
    return { player: pub(p, true) };
  },

  admin_cfg: function (b) {
    sess(b.token, 'admin');
    const t = tab('Pengaturan'), c = b.cfg || {};
    Object.keys(CFG0).forEach(function (k) {
      if (c[k] == null) return;
      const r = t.list.find(function (x) { return x.kunci === k; });
      if (r) { r.nilai = String(c[k]); setRow(t, r); } else add('Pengaturan', { kunci: k, nilai: String(c[k]) });
    });
    return { cfg: cfg() };
  },

  admin_pin: function (b) {
    const s = sess(b.token, 'admin'); okPin(b.lama); okPin(b.baru);
    const key = s.who === 'developer' ? 'DEV_HASH' : 'ADMIN_HASH'; // tiap orang hanya mengganti PIN-nya sendiri
    if (hash(b.lama) !== props().getProperty(key)) throw new Error('PIN lama salah.');
    props().setProperty(key, hash(b.baru));
    return {};
  }
};

window.__demo={A:A,doPost:doPost,setup:setup,newSess:newSess};
})();
(function(){
const KEY='demo-ssb-v1',S=window.__sheets,D=window.__demo;
function snap(){try{localStorage.setItem(KEY,JSON.stringify({s:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,v.d])),p:PropertiesService.getScriptProperties()._all(),c:CacheService.getScriptCache()._all()}))}catch(e){}}
function restore(){try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(!j)return false;D.setup();for(const k in j.s){S[k].d.length=0;j.s[k].forEach(r=>S[k].d.push(r))}for(const k in j.p)PropertiesService.getScriptProperties().setProperty(k,j.p[k]);for(const k in (j.c||{}))if(k.charAt(0)==='s')CacheService.getScriptCache().put(k,j.c[k]);return true}catch(e){return false}}
function seed(){
  const _now=Date.now;let t0=_now();Date.now=()=>++t0; // id unik saat mengisi data contoh
  D.setup();
  const A=D.A,tok=D.newSess({role:'admin',who:'pelatih'});
  A.admin_cfg({token:tok,cfg:{ssb:'Akademi Sepak Bola Contoh',coach:'Coach Demo',coach_hp:'+62 800-0000-0000',fee:75000,due:10}});
  const y=new Date().getFullYear(),pad=n=>String(n).padStart(2,'0');
  // [nama, hp, umur, bulan, tgl, perempuan, posisi, tempat]
  const P=[['Raka Pratama','+62 800-0000-0101',7,3,14,0,'Striker','Pontianak'],['Dimas Pratama','+62 800-0000-0101',10,8,2,0,'Defender','Pontianak'],
   ['Bima Saputra','+62 800-0000-0102',8,1,21,0,'Midfielder','Singkawang'],['Kevin Wijaya','+62 800-0000-0103',9,11,5,0,'Goal Keeper','Sambas'],
   ['Fajar Hidayat','+62 800-0000-0104',10,6,30,0,'Defender','Sambas'],['Nabila Putri','+62 800-0000-0105',11,2,9,1,'Midfielder','Pemangkat'],
   ['Rizky Ananda','+62 800-0000-0106',12,4,17,0,'Striker','Singkawang'],['Yoga Firmansyah','+62 800-0000-0107',12,9,1,0,'Defender','Tebas'],
   ['Aditya Ramadhan','+62 800-0000-0108',13,7,23,0,'Midfielder','Pontianak'],['Galih Permana','+62 800-0000-0109',14,12,12,0,'Goal Keeper','Sambas'],
   ['Hendra Kurniawan','+62 800-0000-0110',15,5,6,0,'Striker','Pemangkat'],['Ilham Maulana','+62 800-0000-0111',16,10,19,0,'Defender','Tebas'],
   ['Joko Susilo','+62 800-0000-0112',17,3,3,0,'Midfielder','Singkawang'],['Kurnia Sari','+62 800-0000-0113',13,1,28,1,'Defender','Sambas'],
   ['Lutfi Hakim','+62 800-0000-0114',18,8,15,0,'Striker','Pontianak'],['Muhammad Zidan','+62 800-0000-0115',9,6,8,0,'']];
  const nik=(i,yy,m,d,f)=>'610101'+pad(d+(f?40:0))+pad(m)+String(yy).slice(2)+String(1001+i);
  P.forEach((p,i)=>{const by=y-p[2],lahir=by+'-'+pad(p[3])+'-'+pad(p[4]),lengkap=i<14;
    A.admin_player({token:tok,nama:p[0],hp:p[1],tgl_lahir:lahir,tempat_lahir:lengkap?p[7]:'',nik:lengkap?nik(i,by,p[3],p[4],p[5]):'',posisi:p[6]||'',tahun_gabung:String(y-1-(i%3)),surat_keluar:i===8?'Diterima manajemen':'Tidak perlu'})});
  // akun orang tua demo (kakak-adik Pratama) dan beberapa pemain lain sudah punya PIN
  A.aktivasi({hp:'+62 800-0000-0101',pin:'111111'});
  ['+62 800-0000-0102','+62 800-0000-0104','+62 800-0000-0106'].forEach((h,i)=>A.aktivasi({hp:h,pin:'22222'+i}));
  // riwayat iuran
  const now=new Date(),ids=S.Pemain.d.slice(1).map(r=>r[0]);
  for(let k=5;k>=0;k--){const d=new Date(now.getFullYear(),now.getMonth()-k,1),b=d.getFullYear()+'-'+pad(d.getMonth()+1);
    ids.forEach((id,i)=>{if(k>0?((i*7+k)%9!==0):(i%3!==1))A.admin_pay({token:tok,bulan:b,id,paid:true})})}
  // pendaftaran yang menunggu verifikasi
  const by=y-11;
  A.daftar({nama:'Satria Nugraha',hp:'+62 800-0000-0120',tgl_lahir:by+'-05-04',tempat_lahir:'Singkawang',nik:'610101040'+'5'+String(by).slice(2)+'2001',posisi:'Midfielder',tahun_gabung:String(y),klub_status:'tidak',pin:'333333',setuju:true});
  const by2=y-13;
  A.daftar({nama:'Taufik Akbar',hp:'+62 800-0000-0121',tgl_lahir:by2+'-09-11',tempat_lahir:'Pontianak',nik:'610101110'+'9'+String(by2).slice(2)+'2002',posisi:'Striker',tahun_gabung:String(y),klub_status:'pernah',klub_nama:'SSB Garuda Contoh',setuju_keluar:true,pin:'444444',setuju:true});
  Date.now=_now;snap();
}
if(!restore())seed();
const real=window.fetch.bind(window);
window.fetch=function(u,o){
  if(String(u).indexOf('/DEMO/')<0)return real(u,o);
  return new Promise(res=>setTimeout(()=>{const t=D.doPost({postData:{contents:o&&o.body||'{}'}});snap();res({json:async()=>JSON.parse(t)})},180));
};
window.resetDemo=function(){try{localStorage.removeItem(KEY);localStorage.removeItem('ssb-tok');localStorage.removeItem('ssb-role')}catch(e){}location.reload()};
})();
