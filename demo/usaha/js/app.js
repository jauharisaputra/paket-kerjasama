/* ===== Tirta Contoh — app.js ===== */
(function () {
  'use strict';

  const CFG = window.BI_CONFIG || {};
  const API = (CFG.API_URL || '').trim();
  const DEMO = !API;
  const state = {
    produk: [], layanan: [], set: {},
    filter: 'Semua', q: '', gejala: new Set(),
    cart: load('bi_cart', [])
  };

  /* ---------- helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } }
  function waNumber() { return String(state.set.WHATSAPP || CFG.WHATSAPP || '').replace(/\D/g, ''); }
  function waLink(msg) { return 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(msg); }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }

  async function apiGet(params) {
    const u = new URL(API);
    Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
    const r = await fetch(u.toString());
    return r.json();
  }
  async function apiPost(body) {
    // text/plain agar tidak memicu preflight CORS di Apps Script
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    return r.json();
  }

  const ICONS = {
    drop: '<path d="M32 6C24 18 14 27 14 38a18 18 0 0 0 36 0C50 27 40 18 32 6z"/>',
    leaf: '<path d="M14 50C14 26 30 12 52 12c0 24-14 40-38 38z"/><path d="M14 50L36 28"/>',
    filter: '<rect x="20" y="8" width="24" height="48" rx="8"/><path d="M20 22h24M20 42h24"/><path d="M32 2v6M32 56v6"/>',
    glass: '<path d="M16 10h32l-4 44H20z"/><path d="M18 26h28"/><path d="M28 36c0 3 2 5 4 5"/>',
    sun: '<circle cx="32" cy="32" r="10"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13 13l6 6M45 45l6 6M13 51l6-6M45 19l6-6"/>',
    store: '<path d="M8 24l6-14h36l6 14"/><path d="M10 24v30h44V24"/><path d="M8 24h48"/><rect x="26" y="36" width="12" height="18"/>',
    home: '<path d="M8 30L32 10l24 20"/><path d="M14 26v28h36V26"/><path d="M28 54V40h8v14"/>',
    rain: '<path d="M18 30a10 10 0 0 1 2-20 14 14 0 0 1 26 4 8 8 0 0 1 0 16z"/><path d="M22 38l-3 8M32 38l-3 8M42 38l-3 8M27 50l-2 6M37 50l-2 6"/>',
    tank: '<rect x="14" y="12" width="36" height="40" rx="10"/><path d="M14 26h36M14 40h36"/>',
    pump: '<circle cx="26" cy="36" r="14"/><path d="M40 36h16M26 22V10h18"/><circle cx="26" cy="36" r="4"/>',
    box: '<path d="M8 20l24-12 24 12v26L32 58 8 46z"/><path d="M8 20l24 12 24-12M32 32v26"/>',
    palm: '<path d="M32 58V28"/><path d="M32 28C26 18 16 16 8 20c8 0 16 2 24 8z"/><path d="M32 28c6-10 16-12 24-8-8 0-16 2-24 8z"/><path d="M32 28c-2-10-8-18-16-20 6 4 12 12 16 20z"/><path d="M32 28c2-10 8-18 16-20-6 4-12 12-16 20z"/>',
    meter: '<rect x="20" y="6" width="24" height="44" rx="6"/><rect x="25" y="12" width="14" height="10" rx="2"/><path d="M32 50v10"/>'
  };
  const icon = k => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ICONS.drop}</svg>`;

  /* ---------- data ---------- */
  async function init() {
    $('#year').textContent = new Date().getFullYear();
    let data = window.BI_FALLBACK;
    if (DEMO) {
      $('#demoBar').hidden = false;
    } else {
      try {
        const res = await apiGet({ action: 'init' });
        if (res.ok) data = res;
        else throw new Error(res.error);
      } catch (e) {
        console.warn('Gagal memuat data dari Google Sheets, memakai data cadangan.', e);
        toast('Data online belum termuat — menampilkan data contoh');
      }
    }
    state.produk = data.produk || [];
    state.layanan = data.layanan || [];
    state.set = Object.assign({}, window.BI_FALLBACK.pengaturan, data.pengaturan || {});

    applySettings();
    renderGejala();
    renderPricing();
    renderFilters();
    renderProducts();
    renderCart();
    bindWa();
  }

  function applySettings() {
    const s = state.set;
    $$('.owner-inline').forEach(el => el.textContent = s.PEMILIK || 'Pak Budi');
    $('#ownerName').textContent = s.PEMILIK || 'Pak Budi';
    $('.avatar').textContent = (s.PEMILIK || 'F').trim().charAt(0).toUpperCase();
    $('#infoAlamat').textContent = s.ALAMAT || '';
    $('#footAlamat').textContent = s.ALAMAT || '';
    $('#infoJam').textContent = s.JAM_OPERASIONAL || '';
    $('#infoWa').textContent = '+' + waNumber();
    if (s.EMAIL) $('#footEmail').innerHTML = `<a href="mailto:${esc(s.EMAIL)}">${esc(s.EMAIL)}</a>`;
  }

  function bindWa() {
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-wa]');
      if (!a) return;
      e.preventDefault();
      window.open(waLink(a.dataset.wa), '_blank', 'noopener');
    });
  }

  /* ---------- diagnosa ---------- */
  function renderGejala() {
    const G = window.BI_GEJALA;
    $('#gejalaChips').innerHTML = G.map(g => `<button type="button" class="chip" data-g="${g.id}">${esc(g.label)}</button>`).join('');
    $('#gejalaChecks').innerHTML = G.map(g => `<label><input type="checkbox" name="gejala" value="${esc(g.label)}" data-g="${g.id}"/>${esc(g.label)}</label>`).join('');

    $('#gejalaChips').addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      const id = b.dataset.g;
      state.gejala.has(id) ? state.gejala.delete(id) : state.gejala.add(id);
      b.classList.toggle('on');
      renderDiag();
    });
  }

  function renderDiag() {
    const box = $('#diagResult');
    const picked = window.BI_GEJALA.filter(g => state.gejala.has(g.id));
    if (!picked.length) {
      box.innerHTML = `<div class="diag-empty">${icon('drop')}<p>Pilih gejala di sebelah kiri untuk melihat hasil diagnosa.</p></div>`;
      return;
    }
    const prodIds = [...new Set(picked.flatMap(g => g.produk))];
    const prods = prodIds.map(id => state.produk.find(p => p.id === id)).filter(Boolean);
    // pilih paket paling "dalam" yang disarankan
    const order = ['L01', 'L02', 'L06', 'L03', 'L07', 'L04', 'L05'];
    const paketId = picked.map(g => g.paket).sort((a, b) => order.indexOf(b) - order.indexOf(a))[0];
    const paket = state.layanan.find(l => l.id === paketId) || state.layanan[0];

    box.innerHTML = `
      <p class="rec-title" style="margin-top:0">Kemungkinan penyebab</p>
      ${picked.map(g => `<div class="cause"><b>${esc(g.sebab)}</b><span>${esc(g.label)}</span></div>`).join('')}
      <p class="rec-title">Solusi yang biasanya cocok</p>
      ${prods.map(p => `<div class="rec"><div>${esc(p.nama)}<small>${esc(p.kategori)}</small></div><button class="add ${inCart(p.id) ? 'in' : ''}" data-add="${esc(p.id)}">${inCart(p.id) ? '✓ Ditambah' : '+ Penawaran'}</button></div>`).join('')}
      ${paket ? `<p class="rec-title">Saran konsultasi: ${esc(paket.nama)} <span class="pill">${paket.harga ? rp(paket.harga) : 'Gratis'}</span></p>` : ''}
      <p style="font-size:.84rem;color:var(--muted)">Diagnosa ini bersifat perkiraan awal. Kepastian penyebab perlu uji air.</p>
      <div class="diag-actions">
        <a href="#booking" class="btn btn-primary btn-sm" data-book="${paket ? esc(paket.id) : ''}">Booking konsultasi</a>
        <a href="#" class="btn btn-outline btn-sm" data-wa="Halo Tirta Contoh, air saya mengalami: ${esc(picked.map(g => g.label).join(', '))}. Mohon sarannya.">Tanya via WA</a>
      </div>`;
  }

  // klik "booking" dari diagnosa → isi form otomatis
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-book]');
    if (!b) return;
    if (b.dataset.book) $('#paketSelect').value = b.dataset.book;
    $$('#gejalaChecks input').forEach(c => { c.checked = state.gejala.has(c.dataset.g); });
    updateBookingTotal();
  });

  /* ---------- pricing ---------- */
  function renderPricing() {
    $('#pricing').innerHTML = state.layanan.map(l => `
      <div class="plan reveal ${l.populer ? 'pop' : ''}">
        ${l.populer ? '<span class="tag">PALING DIPILIH</span>' : ''}
        <h3>${esc(l.nama)}</h3>
        <div class="price">${l.harga ? rp(l.harga) : 'Gratis'} ${l.harga ? `<small>${esc(l.satuan)}</small>` : ''}</div>
        <p class="meta">${esc(l.durasi)} · ${esc(l.metode)}</p>
        <ul>${(l.fitur || []).map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        <a href="#booking" class="btn ${l.populer ? 'btn-primary' : 'btn-outline'} btn-block" data-book="${esc(l.id)}">Pilih paket</a>
      </div>`).join('');

    $('#paketSelect').innerHTML = state.layanan.map(l =>
      `<option value="${esc(l.id)}">${esc(l.nama)} — ${l.harga ? rp(l.harga) : 'Gratis'}</option>`).join('');
    const pop = state.layanan.find(l => l.harga === 0);
    if (pop) $('#paketSelect').value = pop.id;
    updateBookingTotal();
    observe();
  }

  function updateBookingTotal() {
    const l = state.layanan.find(x => x.id === $('#paketSelect').value);
    $('#bookingTotal').innerHTML = l ? `<span>Biaya konsultasi</span><strong>${l.harga ? rp(l.harga) : 'Gratis'}</strong>` : '';
    if (l) {
      const m = $('#bookingForm select[name=metode]');
      m.value = /kunjungan/i.test(l.metode) ? 'Kunjungan ke lokasi' : 'Online (video call / WA)';
    }
  }

  /* ---------- produk ---------- */
  function renderFilters() {
    const cats = ['Semua', ...new Set(state.produk.map(p => p.kategori))];
    $('#filters').innerHTML = cats.map(c => `<button class="${c === state.filter ? 'on' : ''}" data-f="${esc(c)}">${esc(c)}</button>`).join('');
    $('#filters').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      state.filter = b.dataset.f;
      $$('#filters button').forEach(x => x.classList.toggle('on', x === b));
      renderProducts();
    };
    $('#search').oninput = e => { state.q = e.target.value.toLowerCase(); renderProducts(); };
  }

  function renderProducts() {
    const list = state.produk
      .filter(p => state.filter === 'Semua' || p.kategori === state.filter)
      .filter(p => !state.q || (p.nama + ' ' + p.deskripsi + ' ' + p.kategori).toLowerCase().includes(state.q))
      .sort((a, b) => (b.unggulan - a.unggulan));
    $('#products').innerHTML = list.length ? list.map(p => `
      <article class="product">
        <div class="p-visual">${p.unggulan ? '<span class="feat">Unggulan</span>' : ''}${icon(p.ikon)}</div>
        <div class="p-body">
          <span class="p-cat">${esc(p.kategori)}</span>
          <h3>${esc(p.nama)}</h3>
          <p>${esc(p.deskripsi)}</p>
          <div class="p-foot">
            <div class="p-price"><small>${/mulai/i.test(p.satuan) ? 'mulai dari' : 'mulai / ' + esc(p.satuan)}</small>${rp(p.harga)}</div>
            <button class="add ${inCart(p.id) ? 'in' : ''}" data-add="${esc(p.id)}">${inCart(p.id) ? '✓ Ditambah' : '+ Penawaran'}</button>
          </div>
        </div>
      </article>`).join('') : '<p class="empty">Produk tidak ditemukan.</p>';
  }

  /* ---------- cart / penawaran ---------- */
  const inCart = id => state.cart.some(i => i.id === id);

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const id = b.dataset.add;
    if (inCart(id)) { openDrawer(); return; }
    state.cart.push({ id, qty: 1 });
    save('bi_cart', state.cart);
    renderCart(); renderProducts(); if (state.gejala.size) renderDiag();
    const badge = $('#cartCount'); badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
    toast('Ditambahkan ke daftar penawaran');
  });

  function renderCart() {
    state.cart = state.cart.filter(i => state.produk.some(p => p.id === i.id) || !state.produk.length);
    $('#cartCount').textContent = state.cart.reduce((a, i) => a + i.qty, 0);
    let total = 0;
    $('#cartItems').innerHTML = state.cart.length ? state.cart.map(i => {
      const p = state.produk.find(x => x.id === i.id); if (!p) return '';
      total += p.harga * i.qty;
      return `<div class="ci"><div><b>${esc(p.nama)}</b><br/><small>${rp(p.harga)} × ${i.qty}</small></div>
        <div class="qty"><button data-q="-1" data-id="${esc(p.id)}">−</button><span>${i.qty}</span><button data-q="1" data-id="${esc(p.id)}">+</button><button class="rm" data-rm="${esc(p.id)}">Hapus</button></div></div>`;
    }).join('') : '<p class="empty">Belum ada produk. Tambahkan dari katalog atau hasil diagnosa.</p>';
    $('#cartTotal').textContent = rp(total);
  }

  $('#cartItems').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const it = state.cart.find(i => i.id === q.dataset.id); it.qty = Math.max(1, Math.min(99, it.qty + Number(q.dataset.q))); }
    if (rm) state.cart = state.cart.filter(i => i.id !== rm.dataset.rm);
    if (q || rm) { save('bi_cart', state.cart); renderCart(); renderProducts(); }
  });

  function openDrawer() { $('#drawer').classList.add('open'); $('#overlay').classList.add('show'); }
  function closeDrawer() { $('#drawer').classList.remove('open'); $('#overlay').classList.remove('show'); }
  $('#cartBtn').onclick = openDrawer;
  $('#closeDrawer').onclick = closeDrawer;
  $('#overlay').onclick = closeDrawer;

  /* ---------- validasi ---------- */
  function validate(form) {
    let ok = true;
    $$('[required]', form).forEach(el => {
      let bad = !el.value.trim();
      if (el.name === 'wa') bad = el.value.replace(/\D/g, '').length < 9;
      el.classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) toast('Lengkapi kolom yang wajib diisi');
    return ok;
  }

  /* ---------- submit booking ---------- */
  $('#paketSelect').addEventListener('change', updateBookingTotal);

  $('#bookingForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    if (!validate(f)) return;
    const fd = new FormData(f);
    const data = Object.fromEntries(fd.entries());
    data.gejala = fd.getAll('gejala');
    const btn = $('button[type=submit]', f);
    btn.disabled = true; btn.textContent = 'Mengirim…';
    try {
      let res;
      if (DEMO) {
        const l = state.layanan.find(x => x.id === data.paketId);
        res = { ok: true, kode: 'TC-' + Math.random().toString(36).slice(2, 6).toUpperCase(), paket: l.nama, biaya: l.harga, bankInfo: l.harga ? state.set.BANK_INFO : '' };
        window.DEMO_DB.add('konsultasi', { Kode: res.kode, Nama: data.nama, WhatsApp: data.wa, 'Kota/Kecamatan': data.kota || '', Alamat: data.alamat || '', 'Sumber Air': data.sumber || '', 'Gejala/Masalah': (data.gejala || []).join(', '), Keterangan: data.keterangan || '', Paket: l.nama, Biaya: l.harga, Metode: l.metode, 'Jadwal Diminta': data.jadwal || '', Status: 'Baru', 'Status Bayar': l.harga ? 'Belum Bayar' : 'Gratis', 'Catatan Admin': '' });
      } else {
        res = await apiPost({ action: 'booking', data });
      }
      if (!res.ok) throw new Error(res.error);
      f.reset(); updateBookingTotal();
      showModal(`
        <div class="check-ico">✓</div>
        <h3>Booking terkirim!</h3>
        <p>Simpan kode berikut untuk cek status:</p>
        <div class="code">${esc(res.kode)}</div>
        <p>Paket: <strong>${esc(res.paket)}</strong> — ${res.biaya ? rp(res.biaya) : 'Gratis'}</p>
        ${res.biaya ? `<div class="bank"><strong>Pembayaran</strong><br/>${esc(res.bankInfo)}<br/><small>Kirim bukti transfer via WhatsApp dengan menyebutkan kode booking.</small></div>` : '<p>Kami akan menghubungi Anda melalui WhatsApp.</p>'}
        <a class="btn btn-primary btn-block" href="${waLink(`Halo Tirta Contoh, saya sudah booking ${res.paket} dengan kode ${res.kode}.`)}" target="_blank" rel="noopener">Konfirmasi via WhatsApp</a>
        ${DEMO ? '<p style="margin-top:.8rem;font-size:.8rem">(Versi demo: data ini muncul di <a href="admin.html">halaman admin</a>, kunci <b>demo123</b>)</p>' : ''}`);
    } catch (err) {
      toast('Gagal: ' + err.message);
    } finally {
      btn.disabled = false; btn.textContent = 'Kirim booking';
    }
  });

  /* ---------- submit pesanan ---------- */
  $('#orderForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    if (!state.cart.length) { toast('Daftar penawaran masih kosong'); return; }
    if (!validate(f)) return;
    const data = Object.fromEntries(new FormData(f).entries());
    data.instalasi = f.instalasi.checked;
    data.items = state.cart;
    const btn = $('button[type=submit]', f);
    btn.disabled = true; btn.textContent = 'Mengirim…';
    try {
      let res;
      const lines = state.cart.map(i => { const p = state.produk.find(x => x.id === i.id); return `${i.qty}x ${p.nama}`; });
      if (DEMO) {
        res = { ok: true, kode: 'TCP-' + Math.random().toString(36).slice(2, 6).toUpperCase(), total: state.cart.reduce((a, i) => a + state.produk.find(p => p.id === i.id).harga * i.qty, 0) };
        window.DEMO_DB.add('pesanan', { Kode: res.kode, Nama: data.nama, WhatsApp: data.wa, Alamat: data.alamat || '', 'Butuh Instalasi': data.instalasi ? 'Ya' : 'Tidak', Item: lines.join(', '), Catatan: data.catatan || '', 'Estimasi Total': res.total, Status: 'Baru', 'Catatan Admin': '' });
      } else {
        res = await apiPost({ action: 'order', data });
      }
      if (!res.ok) throw new Error(res.error);
      state.cart = []; save('bi_cart', state.cart); renderCart(); renderProducts(); f.reset(); closeDrawer();
      showModal(`
        <div class="check-ico">✓</div>
        <h3>Permintaan terkirim!</h3>
        <p>Kode penawaran Anda:</p>
        <div class="code">${esc(res.kode)}</div>
        <p>Estimasi awal ${rp(res.total)}. Penawaran resmi akan dikirim setelah kami memastikan kebutuhan Anda.</p>
        <a class="btn btn-primary btn-block" href="${waLink(`Halo Tirta Contoh, saya minta penawaran (kode ${res.kode}):\n${lines.join('\n')}`)}" target="_blank" rel="noopener">Kirim juga via WhatsApp</a>`);
    } catch (err) {
      toast('Gagal: ' + err.message);
    } finally {
      btn.disabled = false; btn.textContent = 'Minta penawaran resmi';
    }
  });

  /* ---------- cek status ---------- */
  $('#statusForm').addEventListener('submit', async e => {
    e.preventDefault();
    const kode = e.target.kode.value.trim(), wa = e.target.wa.value.trim();
    const out = $('#statusResult');
    if (!kode || !wa) return;
    if (DEMO) { const f = window.DEMO_DB.find(kode, wa);
      if (!f) { out.innerHTML = '<p class="err">Kode atau nomor WhatsApp tidak cocok. Coba kode TC-7K2Q dengan nomor 6280000000011.</p>'; return; }
      const r = f.r, rows = f.j === 'pesanan'
        ? [['Jenis', 'Pesanan'], ['Status', `<span class="pill">${esc(r.Status)}</span>`], ['Item', esc(r.Item)], ['Estimasi', rp(r['Estimasi Total'])], ['Catatan', esc(r['Catatan Admin'] || '-')]]
        : [['Jenis', 'Konsultasi'], ['Paket', esc(r.Paket)], ['Status', `<span class="pill">${esc(r.Status)}</span>`], ['Pembayaran', esc(r['Status Bayar'])], ['Jadwal', esc(r['Jadwal Diminta'] || '-')], ['Catatan', esc(r['Catatan Admin'] || '-')]];
      out.innerHTML = `<div class="status-card"><p class="eyebrow">${esc(r.Kode)}</p><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>`; return; }
    out.innerHTML = '<p style="color:var(--muted)">Memeriksa…</p>';
    try {
      const r = await apiGet({ action: 'status', kode, wa });
      if (!r.ok) throw new Error(r.error);
      const rows = r.jenis === 'Pesanan'
        ? [['Jenis', r.jenis], ['Status', `<span class="pill">${esc(r.status)}</span>`], ['Item', esc(r.item)], ['Estimasi', rp(r.total)], ['Catatan', esc(r.catatan || '-')]]
        : [['Jenis', r.jenis], ['Paket', esc(r.paket)], ['Status', `<span class="pill">${esc(r.status)}</span>`], ['Pembayaran', esc(r.bayar)], ['Jadwal', esc(r.jadwal || '-')], ['Catatan', esc(r.catatan || '-')]];
      out.innerHTML = `<div class="status-card"><p class="eyebrow">${esc(r.kode)}</p><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>`;
    } catch (err) {
      out.innerHTML = `<p class="err">${esc(err.message)}</p>`;
    }
  });

  /* ---------- modal ---------- */
  function showModal(html) { $('#modalBody').innerHTML = html; $('#modal').classList.add('show'); }
  $('#closeModal').onclick = () => $('#modal').classList.remove('show');
  $('#modal').onclick = e => { if (e.target.id === 'modal') $('#modal').classList.remove('show'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('#modal').classList.remove('show'); closeDrawer(); } });

  /* ---------- nav & reveal ---------- */
  $('#burger').onclick = () => { $('#menu').classList.toggle('open'); $('#burger').classList.toggle('x1'); };
  $$('#menu a').forEach(a => a.onclick = () => { $('#menu').classList.remove('open'); $('#burger').classList.remove('x1'); });
  window.addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 10), { passive: true });

  let io;
  function observe() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(el => el.classList.add('in')); return; }
    io = io || new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12 });
    $$('.reveal:not(.in)').forEach(el => io.observe(el));
  }

  observe();
  init();
})();
