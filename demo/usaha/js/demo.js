/* Penyimpanan DEMO: data fiktif di browser pengunjung, tidak terhubung ke Google Sheets. */
(function () {
  const KEY = 'demo-usaha-v1';
  const now = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const contoh = () => ({
    konsultasi: [
      { Kode: 'TC-7K2Q', Waktu: '2026-12-01 09:12', Nama: 'Ibu Sari (contoh)', WhatsApp: '6280000000011', 'Kota/Kecamatan': 'Sambas', Alamat: 'Jl. Contoh No. 1', 'Sumber Air': 'Sumur bor', 'Gejala/Masalah': 'Berbau besi, Kuning/keruh', Keterangan: 'Air menguning setelah didiamkan', Paket: 'Konsultasi Mendalam Online', Biaya: 150000, Metode: 'Online', 'Jadwal Diminta': '2026-12-08', Status: 'Terjadwal', 'Status Bayar': 'Lunas', 'Catatan Admin': 'Video call Senin 10.00' },
      { Kode: 'TC-P9ZD', Waktu: '2026-12-03 14:40', Nama: 'Pak Andi (contoh)', WhatsApp: '6280000000012', 'Kota/Kecamatan': 'Pemangkat', Alamat: 'Desa Contoh', 'Sumber Air': 'Air gambut', 'Gejala/Masalah': 'Coklat/gambut, Asam', Keterangan: '', Paket: 'Survei & Analisis Lokasi', Biaya: 350000, Metode: 'Kunjungan', 'Jadwal Diminta': '2026-12-10', Status: 'Baru', 'Status Bayar': 'Belum Bayar', 'Catatan Admin': '' },
      { Kode: 'TC-3MWA', Waktu: '2026-12-04 08:05', Nama: 'Kebun Sawit Maju (contoh)', WhatsApp: '6280000000013', 'Kota/Kecamatan': 'Tebas', Alamat: 'Blok C', 'Sumber Air': 'Kanal kebun', 'Gejala/Masalah': 'Banjir saat hujan', Keterangan: 'Lahan 25 ha', Paket: 'Konsultasi Kebun Sawit Online', Biaya: 250000, Metode: 'Online', 'Jadwal Diminta': '', Status: 'Dihubungi', 'Status Bayar': 'Menunggu Verifikasi', 'Catatan Admin': '' }
    ],
    pesanan: [
      { Kode: 'TCP-8HJ4', Waktu: '2026-12-02 10:30', Nama: 'Depot Air Segar (contoh)', WhatsApp: '6280000000021', Alamat: 'Singkawang', 'Butuh Instalasi': 'Ya', Item: '1x Filter Air Gambut 2 Tabung', Catatan: 'Mohon survei dulu', 'Estimasi Total': 4500000, Status: 'Penawaran Dikirim', 'Catatan Admin': 'Penawaran dikirim via WA' }
    ]
  });
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || contoh(); } catch (e) { return contoh(); } };
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
  window.DEMO_DB = {
    list: load,
    add(jenis, row) { const d = load(); row.Waktu = now(); d[jenis].unshift(row); save(d); },
    update(jenis, kode, fields) { const d = load(); const r = d[jenis].find(x => x.Kode === kode); if (r) Object.assign(r, fields); save(d); },
    find(kode, wa) { const d = load(), w = String(wa).replace(/\D/g, '').replace(/^0/, '62'); const k = String(kode).toUpperCase();
      for (const j of ['konsultasi', 'pesanan']) { const r = d[j].find(x => x.Kode === k); if (r && String(r.WhatsApp).replace(/\D/g, '').replace(/^0/, '62') === w) return { j, r }; } return null; },
    reset() { try { localStorage.removeItem(KEY); } catch (e) { } location.reload(); }
  };
})();
