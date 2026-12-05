/* ===== inti bersama paket kerja sama (dipakai halaman SSB & Website Usaha) ===== */
let state={f:{},t:{},chips:{},setuju:false};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2800)}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- tab ---------- */
$$('#nav button').forEach(b=>b.onclick=()=>gotoTab(b.dataset.t));
function gotoTab(t){$$('#nav button').forEach(x=>x.classList.toggle('on',x.dataset.t===t));$$('.tab').forEach(x=>x.classList.toggle('on',x.id==='tab-'+t));if(t==='dok')renderDok();if(t==='ekspor')ringkas();window.scrollTo(0,0)}

/* ---------- tabel dinamis ---------- */
function sel(opts,v){return `<select>${opts.map(o=>`<option${o===v?' selected':''}>${esc(o)}</option>`).join('')}</select>`}
function tambahBaris(id,n=1,v){const T=CFG.tables[id];
  for(let i=0;i<n;i++){const x=v||T.cols.map(c=>c.def||'');const tr=document.createElement('tr');
    tr.innerHTML=T.cols.map((c,j)=>`<td>${c.opts?sel(c.opts,x[j]):`<input type="${c.type||'text'}" value="${esc(x[j])}" placeholder="${esc(c.ph||'')}"${c.type==='number'?' min="0"':''}>`}</td>`).join('')+`<td><button class="bx" type="button">Hapus</button></td>`;
    $('#t-'+id+' tbody').appendChild(tr)}}
document.addEventListener('click',e=>{const b=e.target.closest('.bx');if(b){b.closest('tr').remove();simpan()}});
function barisIsi(id){return (state.t[id]||[]).filter(r=>norm(r[0]))}
function isiTabel(id,rows){$('#t-'+id+' tbody').innerHTML='';rows.forEach(r=>tambahBaris(id,1,r))}

/* ---------- simpan / muat ---------- */
function simpan(){
  $$('[data-k]').forEach(e=>state.f[e.dataset.k]=e.value);
  Object.keys(CFG.tables).forEach(id=>state.t[id]=$$('#t-'+id+' tbody tr').map(tr=>$$('input,select',tr).map(i=>i.value)));
  $$('.chips[data-c]').forEach(c=>state.chips[c.dataset.c]=$$('input:checked',c).map(i=>i.value));
  state.setuju=$('#setuju').checked;
  try{localStorage.setItem(CFG.key,JSON.stringify(state))}catch(e){}
  Object.keys(CFG.tables).forEach(id=>{const s=$('#sum-'+id);if(s){const n=barisIsi(id).length;s.textContent=n?n+' '+CFG.tables[id].unit:''}});
  alur();
  if($('#tab-dok').classList.contains('on'))renderDok();
}
function alur(){const d=(i,c)=>{const e=$('#a'+i);if(e)e.classList.toggle('done',!!c)};CFG.alur(state.f,d)}
function muat(){
  try{const s=JSON.parse(localStorage.getItem(CFG.key)||'null');if(s)state=Object.assign(state,s)}catch(e){}
  /* pengaturan penyedia ikut dari paket lain di situs ini bila belum diisi */
  if(!state.f.pen_wa){for(const k of ['paket_erapor_v1','paket_ssb_v1','paket_usaha_v1']){if(k===CFG.key)continue;try{const o=JSON.parse(localStorage.getItem(k)||'null');if(o&&o.f&&o.f.pen_wa){['pen_nama','pen_kerja','pen_alamat','pen_wa','pen_email','pen_rek','pen_rekan','pen_kota','h_pn'].forEach(x=>{if(o.f[x])state.f[x]=o.f[x]});break}}catch(e){}}}
  $$('[data-k]').forEach(e=>{if(state.f[e.dataset.k]!==undefined)e.value=state.f[e.dataset.k]});
  Object.keys(CFG.tables).forEach(id=>{const rows=(state.t[id]&&state.t[id].length)?state.t[id]:(CFG.tables[id].start||[null]);rows.forEach(v=>tambahBaris(id,1,v||undefined))});
  $$('.chips[data-c]').forEach(c=>{const v=state.chips[c.dataset.c];if(v)$$('input',c).forEach(i=>i.checked=v.includes(i.value))});
  $('#setuju').checked=!!state.setuju;
  const t=today();
  if(!state.f.tglisi)$('[data-k=tglisi]').value=t;
  if(!state.f.h_tglsurat)$('[data-k=h_tglsurat]').value=t;
  simpan();
}
document.addEventListener('input',()=>simpan());document.addEventListener('change',()=>simpan());

/* ---------- ekspor ---------- */
function periksa(){simpan();const k=[];
  CFG.wajib.forEach(([x,l])=>{if(!norm(state.f[x]))k.push(l)});
  (CFG.wajibTabel||[]).forEach(([id,l])=>{if(!barisIsi(id).length)k.push(l)});
  if(!state.setuju)k.push('Persetujuan pada bagian terakhir formulir');
  return k}
function ringkas(){const k=periksa();
  $('#ringkas').innerHTML=`<div class="stat">${Object.keys(CFG.tables).map(id=>`<div><b>${barisIsi(id).length}</b>${esc(CFG.tables[id].unit)}</div>`).join('')}</div>`+
  (k.length?`<div class="note"><b>Belum lengkap:</b><ul style="margin:6px 0 0;padding-left:18px">${k.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'<div class="note ok">Semua bagian wajib sudah terisi.</div>')}
const namaFile=()=>(state.f.nama||'klien').replace(/[^a-z0-9]+/gi,'_');
function unduhExcel(){const k=periksa();
  if(k.length&&!confirm('Belum lengkap:\n- '+k.join('\n- ')+'\n\nTetap unduh?'))return;
  if(typeof XLSX==='undefined'){toast('Library Excel belum termuat (butuh internet).');return}
  const wb=XLSX.utils.book_new();
  const A=[['FORMULIR '+CFG.judul.toUpperCase()],['Dibuat',new Date().toLocaleString('id-ID')],[],['Isian','Nilai'],...Object.keys(CFG.label).map(x=>[CFG.label[x],state.f[x]||'']),...Object.keys(state.chips).map(c=>[CFG.chipLabel[c]||c,(state.chips[c]||[]).join('; ')])];
  let w=XLSX.utils.aoa_to_sheet(A);w['!cols']=[{wch:34},{wch:70}];XLSX.utils.book_append_sheet(wb,w,CFG.sheetUtama);
  CFG.sheets().forEach(([nama,rows,lebar])=>{const s=XLSX.utils.aoa_to_sheet(rows);if(lebar)s['!cols']=lebar.map(x=>({wch:x}));XLSX.utils.book_append_sheet(wb,s,nama)});
  XLSX.writeFile(wb,'Paket-Data-'+namaFile()+'.xlsx');toast('Paket Data diunduh')}
function unduhJson(){simpan();const b=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='Cadangan-Formulir-'+namaFile()+'.json';a.click()}
function muatJson(file){const r=new FileReader();r.onload=()=>{try{const s=JSON.parse(r.result);if(!s||!s.f)throw 0;localStorage.setItem(CFG.key,JSON.stringify(s));location.reload()}catch(e){toast('File cadangan tidak dikenali.')}};r.readAsText(file)}
function hapusDraft(){if(confirm('Kosongkan seluruh isian (termasuk pengaturan penyedia dan harga)?')){localStorage.removeItem(CFG.key);location.reload()}}

/* ---------- dokumen ---------- */
const BULAN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
function tb(n){n=Math.floor(n);const s=['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
  if(n===0)return '';if(n<12)return s[n];if(n<20)return tb(n-10)+' belas';if(n<100)return tb(Math.floor(n/10))+' puluh'+(n%10?' '+tb(n%10):'');
  if(n<200)return 'seratus'+(n>100?' '+tb(n-100):'');if(n<1000)return tb(Math.floor(n/100))+' ratus'+(n%100?' '+tb(n%100):'');
  if(n<2000)return 'seribu'+(n>1000?' '+tb(n-1000):'');if(n<1e6)return tb(Math.floor(n/1000))+' ribu'+(n%1000?' '+tb(n%1000):'');
  if(n<1e9)return tb(Math.floor(n/1e6))+' juta'+(n%1e6?' '+tb(n%1e6):'');return tb(Math.floor(n/1e9))+' miliar'+(n%1e9?' '+tb(n%1e9):'')}
const terbilang=n=>n>0?tb(n).replace(/^./,c=>c.toUpperCase())+' rupiah':'Nol rupiah';
function tglIndo(iso){if(!iso)return '';const m=String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?`${+m[3]} ${BULAN[+m[2]-1]} ${m[1]}`:iso}
function hariIndo(iso){if(!iso)return '';const d=new Date(iso+'T12:00:00');return ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][d.getDay()]}
function tambahHari(iso,n){if(!iso)return '';const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+Number(n||0));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const V=(x,ph)=>x&&String(x).trim()?esc(x):`<span class="ph">[${esc(ph)}]</span>`;
function lh(){const f=state.f;return `<div class="lh"><div><b>${esc((f.pen_nama||'NAMA PENYEDIA').toUpperCase())}</b><small>${esc(f.pen_usaha||'')}</small></div><div class="r">${esc(f.pen_alamat||'')}<br>WA: ${V(f.pen_wa,'nomor WA')} &nbsp;|&nbsp; Email: ${V(f.pen_email,'email')}</div></div><div class="lh2"></div>`}
function ctx(){const f=state.f,h=n=>Number(f[n])||0;const setup=h('h_setup'),dp=Math.round(setup*h('h_dp')/100);
  return Object.assign({f,setup,bulan:h('h_bulan'),fitur:h('h_fitur'),dp,pelunasan:setup-dp,hari:h('h_hari'),klien:f.nama,kota:f.pen_kota||'Tebas',wakil:f.wakil,jab:f.wakil_jab||CFG.jabDefault},CFG.ctx?CFG.ctx():{})}
function docPenawaran(c){const f=c.f;const batas=tglIndo(tambahHari(f.h_tglsurat,f.h_berlaku));
  return `<div class="page">${lh()}
<table style="width:100%;font-size:11pt;border-collapse:collapse"><tr><td style="width:75%;vertical-align:top"><table style="border-collapse:collapse"><tr><td style="width:70px">Nomor</td><td>: ${V(f.h_nosurat,'nomor surat')}</td></tr><tr><td>Lampiran</td><td>: -</td></tr><tr><td>Perihal</td><td>: <b>Penawaran Jasa Pembuatan dan Pemeliharaan ${esc(CFG.produk)}</b></td></tr></table></td><td style="text-align:right;vertical-align:top">${esc(c.kota)}, ${V(tglIndo(f.h_tglsurat),'tanggal')}</td></tr></table>
<p style="margin-top:12px">Kepada Yth.<br><b>${V(c.wakil,'Nama '+c.jab)}</b><br>${esc(c.jab)} ${V(c.klien,'Nama '+CFG.klien)}<br>di ${V(f.kabupaten,'Kota/Kabupaten')}</p>
<p>Dengan hormat,</p>
<p>Saya, <b>${V(f.pen_nama,'nama')}</b>, menawarkan pembuatan ${esc(CFG.produk)} untuk <b>${V(c.klien,'Nama '+CFG.klien)}</b>. ${CFG.pengantar}</p>
<p style="margin-bottom:2px">Cakupan:</p><ul>${CFG.cakupan(c).map(x=>`<li>${x}</li>`).join('')}</ul>
<p style="margin:8px 0 3px"><b>Rincian biaya</b></p>
<table class="f"><tr><th style="width:28px">No</th><th style="width:105px">Komponen</th><th style="width:130px">Biaya</th><th>Keterangan</th></tr>
<tr><td>1</td><td><b>Setup awal</b></td><td>${rp(c.setup)}</td><td>${CFG.setupKet}</td></tr>
<tr><td>2</td><td><b>Pemeliharaan</b></td><td>${rp(c.bulan)} per bulan</td><td>${CFG.bulanKet}</td></tr>
<tr><td>3</td><td><b>Fitur tambahan</b></td><td>${rp(c.fitur)} per fitur</td><td>Dikerjakan hanya atas persetujuan tertulis</td></tr></table>
${CFG.catatanBiaya?`<p class="small" style="font:9.5pt Arial;color:#5b6475">${CFG.catatanBiaya}</p>`:''}
<p><b>Jadwal.</b> ${esc(CFG.produkPendek)} siap dipakai <b>${c.hari} hari kerja</b> setelah data dan berkas lengkap kami terima. Pembayaran setup: ${f.h_dp}% (${rp(c.dp)}) saat kontrak ditandatangani dan ${100-f.h_dp}% (${rp(c.pelunasan)}) saat serah terima.</p>
<p><b>Masa berlaku.</b> Penawaran ini berlaku sampai <b>${V(batas,'tanggal')}</b>, ${f.h_berlaku} hari sejak surat ini dibuat.</p>
<p>Demikian penawaran ini kami sampaikan. Kami bersedia memberi demonstrasi singkat sebelum Bapak/Ibu memutuskan. Atas perhatian dan kepercayaannya, kami ucapkan terima kasih.</p>
<div class="ttd"><div></div><div>Hormat saya,<div class="sp"></div><b><u>${V(f.pen_nama,'nama')}</u></b><br><i>Penyedia Jasa</i></div></div></div>`}
function docKontrak(c){const f=c.f,tk=f.h_tglkontrak;
  const P=[['Pasal 1. Ruang Lingkup',`Pihak Pertama membuat ${esc(CFG.produk)} untuk Pihak Kedua sesuai Surat Penawaran nomor ${V(f.h_nosurat,'nomor')}, mencakup ${CFG.lingkup}.`],
  ['Pasal 2. Biaya dan Pembayaran',`Setup ${rp(c.setup)}, dibayar ${f.h_dp}% (${rp(c.dp)}) saat perjanjian ditandatangani dan ${100-f.h_dp}% (${rp(c.pelunasan)}) saat serah terima. Pemeliharaan ${rp(c.bulan)} per bulan, dibayar paling lambat tanggal ${f.h_tempo} setiap bulan. Fitur di luar penawaran dihitung terpisah (${rp(c.fitur)} per fitur) atas persetujuan tertulis.${CFG.biayaLuar?' '+CFG.biayaLuar:''} Keterlambatan pembayaran lebih dari ${f.h_telat} hari memberi hak kepada Pihak Pertama menghentikan pemeliharaan.`],
  ['Pasal 3. Jadwal',`${esc(CFG.produkPendek)} diserahkan dalam ${c.hari} hari kerja sejak data dan berkas yang lengkap diterima. Keterlambatan karena data dari Pihak Kedua memperpanjang jadwal sebesar waktu keterlambatan itu.`],
  ['Pasal 4. Kepemilikan',CFG.kepemilikan],
  ['Pasal 5. Data dan Keamanan',CFG.pasalData],
  ['Pasal 6. Pemeliharaan',`Perbaikan kesalahan ditangani dalam ${f.h_respon} hari kerja sejak dilaporkan lewat ${esc(f.h_kanal||'')}. Pihak Pertama tidak bertanggung jawab atas gangguan layanan Google atau GitHub, jaringan internet, atau kesalahan pengisian oleh pengguna.`],
  ['Pasal 7. Jangka Waktu dan Pengakhiran',`Perjanjian berlaku ${f.h_masa} bulan sejak ditandatangani dan diperpanjang otomatis kecuali salah satu pihak memberi tahu tertulis ${f.h_telat} hari sebelumnya. Pihak yang melanggar dan tidak memperbaiki dalam 14 hari setelah ditegur memberi hak kepada pihak lain mengakhiri perjanjian.`],
  ['Pasal 8. Penyelesaian Sengketa',`Perselisihan diselesaikan secara musyawarah. Bila tidak berhasil, kedua pihak menempuh jalur hukum melalui ${V(f.h_pn,'pengadilan')}.`]];
  return `<div class="page k">${lh()}
<div class="dtitle" style="font-size:13pt">PERJANJIAN JASA</div><div class="dtitle" style="font-size:11pt">PEMBUATAN DAN PEMELIHARAAN ${esc(CFG.produk.toUpperCase())}</div>
<div style="text-align:center;font:9.5pt Arial;color:#5b6475;margin:2px 0 8px">Nomor: ${V(f.h_nokontrak,'nomor kontrak')}</div>
<p>Pada hari ${V(hariIndo(tk),'hari')}, tanggal ${V(tglIndo(tk),'tanggal')} di ${esc(c.kota)}, yang bertanda tangan di bawah ini:</p>
<p style="padding-left:16px;text-indent:-16px">1.&nbsp; <b>${V(f.pen_nama,'nama')}</b>, ${V(f.pen_kerja,'pekerjaan')}, beralamat di ${V(f.pen_alamat,'alamat')}, selanjutnya disebut <b>Pihak Pertama</b> (Penyedia Jasa).</p>
<p style="padding-left:16px;text-indent:-16px">2.&nbsp; <b>${V(c.wakil,'Nama '+c.jab)}</b>, ${esc(c.jab)} ${V(c.klien,'Nama '+CFG.klien)}, beralamat di ${V(f.alamat,'alamat')}, bertindak atas nama ${esc(CFG.klien.toLowerCase())}, selanjutnya disebut <b>Pihak Kedua</b> (${esc(CFG.klien)}).</p>
<p>Kedua pihak sepakat mengikatkan diri dalam perjanjian ini dengan ketentuan sebagai berikut:</p>
${P.map(([h,t])=>`<div class="psl">${h}</div><p>${t}</p>`).join('')}
<p style="margin-top:6px">Perjanjian ini dibuat rangkap dua bermeterai cukup, masing-masing berkekuatan hukum yang sama.</p>
<div class="ttd"><div><b style="font-family:Arial;color:#1f2a44">PIHAK PERTAMA</b><br>Penyedia Jasa<div class="mt"><span>Meterai</span></div><b><u>${V(f.pen_nama,'nama')}</u></b></div><div><b style="font-family:Arial;color:#1f2a44">PIHAK KEDUA</b><br>${esc(c.jab)} ${V(c.klien,'Nama '+CFG.klien)}<div class="mt"><span style="border:none;color:#aaa">cap (jika ada)</span></div><b><u>${V(c.wakil,'Nama '+c.jab)}</u></b></div></div></div>`}
function docBast(c){const f=c.f,tk=f.h_tglkontrak;const it=CFG.bast(c);
  return `<div class="page">${lh()}
<div class="dtitle" style="font-size:13pt;margin-top:6px">BERITA ACARA SERAH TERIMA</div><div class="dtitle" style="font-size:11pt">${esc(CFG.produk.toUpperCase())}</div>
<div style="text-align:center;font:9.5pt Arial;color:#5b6475;margin:2px 0 12px">Berdasarkan Perjanjian Jasa Nomor ${V(f.h_nokontrak,'nomor kontrak')}</div>
<p>Pada hari ${V(hariIndo(tk),'hari')}, tanggal ${V(tglIndo(tk),'tanggal')}, kami yang bertanda tangan di bawah ini:</p>
<p style="padding-left:16px;text-indent:-16px">1.&nbsp; <b>${V(f.pen_nama,'nama')}</b>, selaku <b>Pihak Pertama</b> (Penyedia Jasa).</p>
<p style="padding-left:16px;text-indent:-16px">2.&nbsp; <b>${V(c.wakil,'Nama '+c.jab)}</b>, ${esc(c.jab)} ${V(c.klien,'Nama '+CFG.klien)}, selaku <b>Pihak Kedua</b> (${esc(CFG.klien)}).</p>
<p>Menyatakan bahwa Pihak Pertama telah menyerahkan dan Pihak Kedua telah menerima ${esc(CFG.produk)} dengan hasil pemeriksaan sebagai berikut:</p>
<table class="f"><tr><th style="width:28px">No</th><th>Butir pemeriksaan</th><th style="width:70px;text-align:center">Sesuai</th></tr>${it.map((x,i)=>`<tr><td>${i+1}</td><td>${x}</td><td style="text-align:center">&#9744;</td></tr>`).join('')}</table>
<p><b>Informasi akses</b></p>
<table class="f"><tr><td style="width:170px">Alamat website</td><td>: ____________________________________________</td></tr><tr><td>Akses admin / PIN</td><td>: ____________________________________________</td></tr><tr><td>Penyimpanan data</td><td>: Google Sheets milik ${V(c.klien,'Nama '+CFG.klien)}</td></tr><tr><td>Kontak bantuan</td><td>: ${V(f.pen_wa,'WA')} (${esc(f.h_kanal||'')})</td></tr></table>
<p>Sejak berita acara ini ditandatangani, masa pemeliharaan sesuai Pasal 6 perjanjian berlaku. Pihak Kedua bertanggung jawab menjaga kerahasiaan PIN dan kata sandi admin. Demikian berita acara ini dibuat rangkap dua dan ditandatangani kedua pihak.</p>
<div class="ttd"><div><b style="font-family:Arial;color:#1f2a44">PIHAK PERTAMA</b><br>Penyedia Jasa<div class="sp"></div><b><u>${V(f.pen_nama,'nama')}</u></b></div><div><b style="font-family:Arial;color:#1f2a44">PIHAK KEDUA</b><br>${esc(c.jab)} ${V(c.klien,'Nama '+CFG.klien)}<div class="sp"></div><b><u>${V(c.wakil,'Nama '+c.jab)}</u></b></div></div></div>`}
function docKuitansi(c){const f=c.f,j=$('#kw-jenis').value,p=CFG.produkPendek+' '+(c.klien||'');
  const M={dp:[c.dp,`Uang muka ${f.h_dp}% biaya setup ${p}`],lunas:[c.pelunasan,`Pelunasan biaya setup ${p}`],bulan:[c.bulan,`Biaya pemeliharaan ${p} periode 1 bulan`],fitur:[c.fitur,`Biaya fitur tambahan ${p}`]};
  const [n,u]=M[j];const nom=f.h_nokontrak?'KW/'+f.h_nokontrak:'';
  return `<div class="page last" style="min-height:0;padding-bottom:12mm">${lh()}
<div class="dtitle" style="font-size:15pt;letter-spacing:3px;margin:8px 0 2px">KUITANSI</div><div style="text-align:center;font:9.5pt Arial;color:#5b6475;margin-bottom:12px">${nom?'No. '+esc(nom):''}</div>
<table style="width:100%;font-size:11pt;border-collapse:collapse;line-height:1.8"><tr><td style="width:150px">Telah terima dari</td><td>: <b>${V(c.klien,'Nama '+CFG.klien)}</b>${c.wakil?` (${esc(c.wakil)})`:''}</td></tr>
<tr><td>Uang sejumlah</td><td>: <b><i>${esc(terbilang(n))}</i></b></td></tr><tr><td>Untuk pembayaran</td><td>: ${esc(u)}</td></tr></table>
<div style="margin:14px 0;border:1.5px solid #1f2a44;display:inline-block;padding:6px 18px;font:700 14pt Arial;color:#1f2a44">${rp(n)}</div>
${f.pen_rek?`<p style="font:9.5pt Arial;color:#5b6475">Pembayaran dapat ditransfer ke ${esc(f.pen_rek)}${f.pen_rekan?' a.n. '+esc(f.pen_rekan):''}.</p>`:''}
<div class="ttd"><div></div><div>${esc(c.kota)}, ${V(tglIndo(f.h_tglkontrak||f.h_tglsurat),'tanggal')}<br>Penerima,<div class="mt"><span>Meterai</span></div><b><u>${V(f.pen_nama,'nama')}</u></b></div></div></div>`}
function renderDok(){const d=$('#dok-pilih').value;$('#kw-jenis').classList.toggle('hide',d!=='kuitansi');const c=ctx();
  $('#dok-area').innerHTML=({penawaran:docPenawaran,kontrak:docKontrak,bast:docBast,kuitansi:docKuitansi})[d](c).replace('<div class="page','<div class="page last')}
$('#dok-pilih').onchange=renderDok;$('#kw-jenis').onchange=renderDok;
