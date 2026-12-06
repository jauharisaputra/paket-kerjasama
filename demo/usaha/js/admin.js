/* ===== Tirta Contoh — admin.js ===== */
(function () {
  'use strict';
  const API = (window.BI_CONFIG.API_URL || '').trim();
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const ST_K = ['Baru', 'Dihubungi', 'Terjadwal', 'Selesai', 'Batal'];
  const ST_P = ['Baru', 'Penawaran Dikirim', 'Deal', 'Proses Instalasi', 'Selesai', 'Batal'];
  const BAYAR = ['Gratis', 'Belum Bayar', 'Menunggu Verifikasi', 'Lunas'];
  let key = '', data = { konsultasi: [], pesanan: [] }, tab = 'konsultasi';

  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2400); }
  async function post(body) {
    if (!API) { // versi demo: data fiktif di browser
      if (body.key !== 'demo123') return { ok: false, error: 'Kunci admin salah. Kunci demo: demo123' };
      if (body.action === 'admin_list') return Object.assign({ ok: true }, window.DEMO_DB.list());
      if (body.action === 'admin_update') { window.DEMO_DB.update(body.jenis, body.kode, body.fields); return { ok: true }; }
    }
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    return r.json();
  }
  const opts = (list, v) => list.map(o => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('');
  const waLink = n => 'https://wa.me/' + String(n).replace(/\D/g, '');

  async function loadData() {
    const r = await post({ action: 'admin_list', key });
    if (!r.ok) throw new Error(r.error);
    data = r;
    renderStats(); render();
  }

  function renderStats() {
    const k = data.konsultasi, p = data.pesanan;
    const pendapatan = k.filter(x => x['Status Bayar'] === 'Lunas').reduce((a, x) => a + Number(x['Biaya'] || 0), 0);
    $('#stats').innerHTML = [
      [k.filter(x => x.Status === 'Baru').length, 'Konsultasi baru'],
      [k.length, 'Total konsultasi'],
      [p.filter(x => x.Status === 'Baru').length, 'Penawaran baru'],
      [rp(pendapatan), 'Konsultasi lunas']
    ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');
  }

  function render() {
    const q = $('#q').value.toLowerCase();
    const rows = data[tab].filter(r => !q || JSON.stringify(r).toLowerCase().includes(q));
    if (!rows.length) { $('#table').innerHTML = '<p class="empty">Belum ada data.</p>'; return; }
    if (tab === 'konsultasi') {
      $('#table').innerHTML = `<table><thead><tr><th>Kode / Waktu</th><th>Klien</th><th>Masalah</th><th>Paket</th><th>Status</th><th>Bayar</th><th>Catatan admin</th><th></th></tr></thead><tbody>
      ${rows.map(r => `<tr data-k="${esc(r.Kode)}">
        <td><b>${esc(r.Kode)}</b><div class="small">${esc(r.Waktu)}</div></td>
        <td>${esc(r.Nama)}<div class="small"><a class="wa-link" href="${waLink(r.WhatsApp)}" target="_blank" rel="noopener">${esc(r.WhatsApp)}</a>\n${esc(r['Kota/Kecamatan'])} ${esc(r.Alamat)}</div></td>
        <td><div class="small">${esc(r['Sumber Air'])}\n${esc(r['Gejala/Masalah'])}\n${esc(r.Keterangan)}</div></td>
        <td>${esc(r.Paket)}<div class="small">${rp(r.Biaya)} · ${esc(r.Metode)}\n${esc(r['Jadwal Diminta'])}</div></td>
        <td><select data-f="Status">${opts(ST_K, r.Status)}</select></td>
        <td><select data-f="Status Bayar">${opts(BAYAR, r['Status Bayar'])}</select></td>
        <td><input data-f="Catatan Admin" value="${esc(r['Catatan Admin'])}" placeholder="Tampil di cek status"/></td>
        <td><button class="save">Simpan</button></td></tr>`).join('')}</tbody></table>`;
    } else {
      $('#table').innerHTML = `<table><thead><tr><th>Kode / Waktu</th><th>Klien</th><th>Item</th><th>Estimasi</th><th>Status</th><th>Catatan admin</th><th></th></tr></thead><tbody>
      ${rows.map(r => `<tr data-k="${esc(r.Kode)}">
        <td><b>${esc(r.Kode)}</b><div class="small">${esc(r.Waktu)}</div></td>
        <td>${esc(r.Nama)}<div class="small"><a class="wa-link" href="${waLink(r.WhatsApp)}" target="_blank" rel="noopener">${esc(r.WhatsApp)}</a>\n${esc(r.Alamat)}\nInstalasi: ${esc(r['Butuh Instalasi'])}</div></td>
        <td><div class="small">${esc(r.Item)}\n${esc(r.Catatan)}</div></td>
        <td>${rp(r['Estimasi Total'])}</td>
        <td><select data-f="Status">${opts(ST_P, r.Status)}</select></td>
        <td><input data-f="Catatan Admin" value="${esc(r['Catatan Admin'])}" placeholder="Tampil di cek status"/></td>
        <td><button class="save">Simpan</button></td></tr>`).join('')}</tbody></table>`;
    }
  }

  $('#table').addEventListener('click', async e => {
    const b = e.target.closest('.save'); if (!b) return;
    const tr = b.closest('tr');
    const fields = {};
    tr.querySelectorAll('[data-f]').forEach(el => fields[el.dataset.f] = el.value);
    b.disabled = true; b.textContent = '…';
    try {
      const r = await post({ action: 'admin_update', key, jenis: tab, kode: tr.dataset.k, fields });
      if (!r.ok) throw new Error(r.error);
      const row = data[tab].find(x => x.Kode === tr.dataset.k); Object.assign(row, fields);
      renderStats(); toast('Tersimpan');
    } catch (err) { toast('Gagal: ' + err.message); }
    b.disabled = false; b.textContent = 'Simpan';
  });

  $('.tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    tab = b.dataset.t;
    document.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b));
    render();
  });
  $('#q').oninput = render;
  $('#refresh').onclick = () => loadData().then(() => toast('Data diperbarui')).catch(e => toast(e.message));

  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#loginErr');
        key = e.target.key.value;
    try {
      await loadData();
      try { sessionStorage.setItem('bi_admin', key); } catch (x) { /* abaikan */ }
      showPanel();
    } catch (x) { err.hidden = false; err.textContent = x.message; }
  });

  function showPanel() { $('#loginForm').hidden = true; $('#panel').hidden = false; $('#logout').hidden = false; }
  $('#logout').onclick = () => { try { sessionStorage.removeItem('bi_admin'); } catch (x) { } location.reload(); };

  // sesi tersimpan
  try {
    const saved = sessionStorage.getItem('bi_admin');
    if (saved) { key = saved; loadData().then(showPanel).catch(() => sessionStorage.removeItem('bi_admin')); }
  } catch (x) { /* abaikan */ }
})();
