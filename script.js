// ══════════════════════════════════════════════════
// DATA STORE
// ══════════════════════════════════════════════════
const DB = {
  masuk:  [],
  keluar: [],
  stok:   {},
  ctr: { masuk:0, keluar:0 }
};

// Kategori → badge class & default satuan & rak
const KAT_CFG = {
  'Semen & Beton':    { badge:'b-amber',  sat:'Sak',    rak:'Rak A - Semen'    },
  'Besi & Baja':      { badge:'b-blue',   sat:'Batang', rak:'Rak B - Besi'     },
  'Cat & Pelapis':    { badge:'b-purple', sat:'Kaleng', rak:'Rak C - Cat'      },
  'Keramik & Granit': { badge:'b-teal',   sat:'M2',     rak:'Rak D - Keramik'  },
  'Pipa & Sanitasi':  { badge:'b-blue',   sat:'Batang', rak:'Rak E - Pipa'     },
  'Kayu & Triplek':   { badge:'b-orange', sat:'Lembar', rak:'Rak F - Kayu'     },
  'Atap & Rangka':    { badge:'b-coral',  sat:'Lembar', rak:'Rak G - Atap'     },
  'Listrik & Lampu':  { badge:'b-purple', sat:'Pcs',    rak:'Rak H - Listrik'  },
  'Alat Tangan':      { badge:'b-green',  sat:'Pcs',    rak:'Rak I - Alat'     },
  'Lainnya':          { badge:'b-teal',   sat:'Pcs',    rak:'Rak I - Alat'     }
};

// ══════════════════════════════════════════════════
// CONTOH DATA AWAL (Toko Bangunan)
// ══════════════════════════════════════════════════
function seedData() {
  items.forEach(item => {
    const key = toKey(item.nama);
    const cfg = KAT_CFG[item.kat] || KAT_CFG['Lainnya'];
    DB.stok[key] = { nama:item.nama, kat:item.kat, badge:cfg.badge, sat:item.sat, rak:item.rak, stok:item.stok, min:item.min, totalIn:item.stok, totalOut:0 };

    DB.ctr.masuk++;
    const id = 'IN-' + String(DB.ctr.masuk).padStart(3,'0');
    const tgl = `2025-05-0${Math.min(DB.ctr.masuk, 9)}`;
    DB.masuk.push({ id, nama:item.nama, kat:item.kat, jml:item.stok, sat:item.sat, supplier:item.sup, rak:item.rak, metode:'FIFO', tgl, catatan:'' });
  });
}

// ══════════════════════════════════════════════════
// NAVIGATION
// ══════════════════════════════════════════════════
let curPage = 'masuk';
const PAGE_BTN = { masuk:'＋ Tambah Barang Masuk', keluar:'＋ Tambah Barang Keluar', stok:'＋ Tambah Barang' };
const PAGE_TITLE = { masuk:'Barang Masuk', keluar:'Barang Keluar', stok:'Stok & Gudang' };

function showPage(id, el) {
  curPage = id;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  if (el) el.classList.add('active');
  document.getElementById('pg-title').textContent  = PAGE_TITLE[id];
  document.getElementById('topbar-btn').textContent = PAGE_BTN[id];
  renderAll();
}

function openTambah() {
  if (curPage === 'masuk')  { updateDatalist(); openM('m-masuk'); }
  else if (curPage === 'keluar') { isiDropdownBarang(); openM('m-keluar'); }
  else  { updateDatalist(); openM('m-masuk'); }
}

// ══════════════════════════════════════════════════
// MODAL HELPERS
// ══════════════════════════════════════════════════
function openM(id)  { document.getElementById(id).classList.add('open'); }
function closeM(id) { document.getElementById(id).classList.remove('open'); }

// ══════════════════════════════════════════════════
// FORM HELPERS
// ══════════════════════════════════════════════════
function setSatuanDefault() {
  const kat = v('mi-kat');
  const cfg = KAT_CFG[kat];
  if (cfg) {
    document.getElementById('mi-sat').value = cfg.sat;
    document.getElementById('mi-rak').value = cfg.rak;
  }
}


function updateDatalist() {
  // Datalist barang
  const dl = document.getElementById('dl-barang');
  dl.innerHTML = Object.values(DB.stok).map(s => `<option value="${s.nama}">`).join('');
  // Datalist supplier
  const dls = document.getElementById('dl-supplier');
  const sups = [...new Set(DB.masuk.map(x => x.supplier).filter(s => s && s !== '—'))];
  dls.innerHTML = sups.map(s => `<option value="${s}">`).join('');
}

function isiDropdownBarang() {
  const sel = document.getElementById('ko-brg');
  const cur = sel.value;
  sel.innerHTML = '<option value="">— pilih barang dari stok tersedia —</option>';
  Object.entries(DB.stok).forEach(([key, s]) => {
    if (s.stok > 0) {
      const o = document.createElement('option');
      o.value = key;
      o.textContent = `${s.nama}  [${s.stok} ${s.sat}]`;
      sel.appendChild(o);
    }
  });
  sel.value = cur || '';
  // Datalist pelanggan
  const dlp = document.getElementById('dl-pelanggan');
  const pels = [...new Set(DB.keluar.map(x => x.pelanggan).filter(Boolean))];
  dlp.innerHTML = pels.map(p => `<option value="${p}">`).join('');
  updateInfoKeluar();
}

function updateInfoKeluar() {
  const key = v('ko-brg');
  const el  = document.getElementById('ko-info');
  if (!key || !DB.stok[key]) { el.style.display='none'; return; }
  const s = DB.stok[key];
  el.style.display = 'block';
  el.innerHTML =
`<b>${s.nama}</b><br>` +
    `Rak: <b>${s.rak}</b> &nbsp;·&nbsp; Kategori: <b>${s.kat}</b><br>` +
    `Stok tersedia: <b style="color:var(--teal)">${s.stok} ${s.sat}</b> &nbsp;·&nbsp; Min: <b>${s.min} ${s.sat}</b>`;
}

// ══════════════════════════════════════════════════
// SIMPAN MASUK
// ══════════════════════════════════════════════════
function simpanMasuk() {
  const nama  = v('mi-nama').trim();
  const kat   = v('mi-kat');
  const jml   = parseInt(v('mi-jml'));
  const sat   = v('mi-sat');
  if (!nama)        { toast('Nama barang wajib diisi', 'amber'); return; }
  if (!kat)         { toast('Pilih kategori barang', 'amber'); return; }
  if (!jml || jml<1){ toast('Jumlah harus minimal 1', 'amber'); return; }

  const min   = parseInt(v('mi-min')) || 10;
  const sup   = v('mi-sup').trim() || '—';
  const rak   = v('mi-rak');
  const met   = v('mi-met');
  const tgl   = v('mi-tgl') || todayStr();
  const cat   = v('mi-cat').trim();

  DB.ctr.masuk++;
  const id = 'IN-' + String(DB.ctr.masuk).padStart(3,'0');
  DB.masuk.unshift({ id, nama, kat, jml, sat, supplier:sup, rak, metode:met, tgl, catatan:cat });

  const key = toKey(nama);
  const cfg = KAT_CFG[kat] || KAT_CFG['Lainnya'];
  if (!DB.stok[key]) {
    DB.stok[key] = { nama, kat, badge:cfg.badge, sat, rak, stok:0, min, totalIn:0, totalOut:0 };
  } else {
    DB.stok[key].min = min;
  }
  DB.stok[key].stok    += jml;
  DB.stok[key].totalIn += jml;

  closeM('m-masuk');
  clearFg('mi-');
  renderAll();
  toast(`"${nama}" × ${jml} ${sat} masuk ke gudang`, 'teal');
}

// ══════════════════════════════════════════════════
// SIMPAN KELUAR
// ══════════════════════════════════════════════════
function simpanKeluar() {
  const key   = v('ko-brg');
  const jml   = parseInt(v('ko-jml'));
  const pel   = v('ko-pel').trim();
  if (!key)         { toast('Pilih barang terlebih dulu', 'amber'); return; }
  if (!jml || jml<1){ toast('Jumlah harus minimal 1', 'amber'); return; }
  if (!pel)         { toast('Nama pelanggan wajib diisi', 'amber'); return; }

  const s = DB.stok[key];
  if (!s) { toast('Data barang tidak ditemukan', 'coral'); return; }
  if (jml > s.stok) { toast(`Stok tidak cukup! Tersedia: ${s.stok} ${s.sat}`, 'coral'); return; }

  s.stok     -= jml;
  s.totalOut += jml;

  const tgl = v('ko-tgl') || todayStr();
  const ket = v('ko-ket').trim();
  DB.ctr.keluar++;
  const id = 'OUT-' + String(DB.ctr.keluar).padStart(3,'0');
  DB.keluar.unshift({ id, key, nama:s.nama, jml, sat:s.sat, pelanggan:pel, tgl, ket, sisa:s.stok });

  closeM('m-keluar');
  clearFg('ko-');
  document.getElementById('ko-info').style.display = 'none';
  renderAll();
  toast(`"${s.nama}" × ${jml} ${s.sat} keluar ke "${pel}". Sisa: ${s.stok} ${s.sat}`, 'teal');

  if (s.stok > 0 && s.stok <= s.min)
    setTimeout(() => toast(`⚠ Stok "${s.nama}" kritis! Sisa ${s.stok} ${s.sat}`, 'amber'), 900);
  if (s.stok === 0)
    setTimeout(() => toast(`🔴 Stok "${s.nama}" HABIS! Segera hubungi supplier.`, 'coral'), 900);
}

// ══════════════════════════════════════════════════
// EDIT
// ══════════════════════════════════════════════════
function bukaEdit(key) {
  const s = DB.stok[key];
  if (!s) return;
  document.getElementById('edit-key').value   = key;
  document.getElementById('edit-nama').value  = s.nama;
  document.getElementById('edit-kat').value   = s.kat;
  document.getElementById('edit-stok').value  = s.stok;
  document.getElementById('edit-min').value   = s.min;
  document.getElementById('edit-sat').value   = s.sat;
  document.getElementById('edit-rak').value   = s.rak;
  openM('m-edit');
}

function simpanEdit() {
  const key = document.getElementById('edit-key').value;
  const s   = DB.stok[key];
  if (!s) return;
  s.nama  = document.getElementById('edit-nama').value.trim()  || s.nama;
  s.kat   = document.getElementById('edit-kat').value          || s.kat;
  s.stok  = parseInt(document.getElementById('edit-stok').value) || 0;
  s.min   = parseInt(document.getElementById('edit-min').value)  || s.min;
  s.sat   = document.getElementById('edit-sat').value           || s.sat;
  s.rak   = document.getElementById('edit-rak').value.trim()    || s.rak;
  const cfg = KAT_CFG[s.kat] || KAT_CFG['Lainnya'];
  s.badge = cfg.badge;
  closeM('m-edit');
  renderAll();
  toast(`Data "${s.nama}" berhasil diperbarui`, 'teal');
}

// ══════════════════════════════════════════════════
// HAPUS
// ══════════════════════════════════════════════════
let _hapusFn = null;
function bukaTanyaHapus(label, fn) {
  document.getElementById('hapus-label').textContent = label;
  _hapusFn = fn;
  openM('m-hapus');
}
function konfirmHapus() {
  if (_hapusFn) _hapusFn();
  _hapusFn = null;
  closeM('m-hapus');
}

function hapusMasuk(id) {
  const d = DB.masuk.find(x => x.id === id);
  if (!d) return;
  bukaTanyaHapus(`"${d.nama}" (${id})`, () => {
    const key = toKey(d.nama);
    if (DB.stok[key]) {
      DB.stok[key].stok    = Math.max(0, DB.stok[key].stok - d.jml);
      DB.stok[key].totalIn = Math.max(0, DB.stok[key].totalIn - d.jml);
      if (DB.stok[key].totalIn <= 0 && DB.stok[key].totalOut === 0) delete DB.stok[key];
    }
    DB.masuk = DB.masuk.filter(x => x.id !== id);
    renderAll();
    toast(`Data masuk ${id} dihapus`, 'coral');
  });
}

function hapusKeluar(id) {
  const d = DB.keluar.find(x => x.id === id);
  if (!d) return;
  bukaTanyaHapus(`"${d.nama}" (${id})`, () => {
    if (DB.stok[d.key]) {
      DB.stok[d.key].stok     += d.jml;
      DB.stok[d.key].totalOut  = Math.max(0, DB.stok[d.key].totalOut - d.jml);
    }
    DB.keluar = DB.keluar.filter(x => x.id !== id);
    renderAll();
    toast(`Data keluar ${id} dihapus, stok dikembalikan`, 'coral');
  });
}

function hapusStok(key) {
  const s = DB.stok[key];
  if (!s) return;
  bukaTanyaHapus(`"${s.nama}" dari inventaris`, () => {
    delete DB.stok[key];
    renderAll();
    toast(`"${s.nama}" dihapus dari inventaris`, 'coral');
  });
}

// ══════════════════════════════════════════════════
// DETAIL
// ══════════════════════════════════════════════════
function lihatDetail(type, id) {
  let rows = '', title = '';
  if (type === 'masuk') {
    const d = DB.masuk.find(x => x.id === id);
    if (!d) return;
    title = '📦 Detail Barang Masuk';
    rows = dr('No. Transaksi','#'+d.id) + dr('Nama Barang',d.nama) + dr('Kategori',d.kat)
         + dr('Jumlah',`${d.jml} ${d.sat}`) + dr('Supplier',d.supplier)
         + dr('Lokasi Rak',d.rak) + dr('Metode',d.metode)
         + dr('Tanggal Masuk',fmtDate(d.tgl)) + dr('Catatan',d.catatan||'—');
  } else {
    const d = DB.keluar.find(x => x.id === id);
    if (!d) return;
    title = '🚚 Detail Barang Keluar';
    rows = dr('No. Transaksi','#'+d.id) + dr('Nama Barang',d.nama)
         + dr('Jumlah Keluar',`${d.jml} ${d.sat}`) + dr('Pelanggan',d.pelanggan)
         + dr('Tanggal Keluar',fmtDate(d.tgl)) + dr('Sisa Stok',`${d.sisa} ${d.sat}`)
         + dr('Keterangan',d.ket||'—');
  }
  document.getElementById('detail-title').textContent = title;
  document.getElementById('detail-body').innerHTML = `<table style="width:100%;border-collapse:collapse">${rows}</table>`;
  openM('m-detail');
}
function dr(k,v) {
  return `<tr style="border-bottom:1px solid var(--border)">
    <td style="padding:7px 0;color:var(--muted);width:38%">${k}</td>
    <td style="padding:7px 0;font-weight:500">${v}</td>
  </tr>`;
}

// ══════════════════════════════════════════════════
// RENDER
// ══════════════════════════════════════════════════
function renderAll() { renderMasuk(); renderKeluar(); renderStok(); }

function renderMasuk() {
  const tb = document.getElementById('tb-masuk');
  const em = document.getElementById('em-masuk');
  if (!DB.masuk.length) { tb.innerHTML=''; em.style.display='block'; statsMasuk(); return; }
  em.style.display = 'none';
  tb.innerHTML = DB.masuk.map((d, i) => `
    <tr>
      <td style="color:var(--muted);font-size:11px">${DB.masuk.length - i}</td>
      <td><span style="font-weight:600">${d.nama}</span></td>
      <td><span class="badge ${(KAT_CFG[d.kat]||KAT_CFG['Lainnya']).badge}">${d.kat}</span></td>
      <td><b>${d.jml}</b></td>
      <td><span class="unit-tag">${d.sat}</span></td>
      <td style="color:var(--muted2)">${d.supplier}</td>
      <td style="font-size:12px">${d.rak}</td>
      <td style="color:var(--muted);font-size:12px">${fmtDate(d.tgl)}</td>
      <td style="white-space:nowrap">
        <button class="btn btn-g btn-sm btn-ico" title="Detail" onclick="lihatDetail('masuk','${d.id}')">👁</button>
        <button class="btn btn-del btn-sm btn-ico" title="Hapus" onclick="hapusMasuk('${d.id}')" style="margin-left:4px">🗑</button>
      </td>
    </tr>`).join('');
  statsMasuk();
}

function statsMasuk() {
  const total = DB.masuk.reduce((a,b)=>a+b.jml,0);
  const sups  = new Set(DB.masuk.map(x=>x.supplier).filter(s=>s&&s!=='—')).size;
  document.getElementById('s-masuk-unit').textContent = total;
  document.getElementById('s-masuk-trx').textContent  = DB.masuk.length;
  document.getElementById('s-masuk-sup').textContent  = sups;
  document.getElementById('s-masuk-item').textContent = Object.keys(DB.stok).length;
}

function renderKeluar() {
  const tb = document.getElementById('tb-keluar');
  const em = document.getElementById('em-keluar');
  if (!DB.keluar.length) { tb.innerHTML=''; em.style.display='block'; statsKeluar(); return; }
  em.style.display = 'none';
  tb.innerHTML = DB.keluar.map((d, i) => {
    const s = DB.stok[d.key];
    const cl = d.sisa===0?'c-low':d.sisa<=(s?.min||10)?'c-med':'c-ok';
    return `<tr>
      <td style="color:var(--muted);font-size:11px">${DB.keluar.length - i}</td>
      <td><span style="font-weight:600">${d.nama}</span></td>
      <td><b>${d.jml}</b></td>
      <td><span class="unit-tag">${d.sat}</span></td>
      <td style="color:var(--muted2)">${d.pelanggan}</td>
      <td style="color:var(--muted);font-size:12px">${fmtDate(d.tgl)}</td>
      <td class="${cl}">${d.sisa} <span style="font-size:11px;font-weight:400">${d.sat}</span></td>
      <td style="white-space:nowrap">
        <button class="btn btn-g btn-sm btn-ico" title="Detail" onclick="lihatDetail('keluar','${d.id}')">👁</button>
        <button class="btn btn-del btn-sm btn-ico" title="Hapus" onclick="hapusKeluar('${d.id}')" style="margin-left:4px">🗑</button>
      </td>
    </tr>`;
  }).join('');
  statsKeluar();
}

function statsKeluar() {
  const total = DB.keluar.reduce((a,b)=>a+b.jml, 0);
  const pels  = new Set(DB.keluar.map(x=>x.pelanggan).filter(Boolean)).size;
  document.getElementById('s-keluar-unit').textContent  = total;
  document.getElementById('s-keluar-trx').textContent   = DB.keluar.length;
  document.getElementById('s-keluar-pel').textContent   = pels;
}

function renderStok() {
  const tb = document.getElementById('tb-stok');
  const em = document.getElementById('em-stok');
  const items = Object.entries(DB.stok);
  if (!items.length) { tb.innerHTML=''; em.style.display='block'; statsStok(); return; }
  em.style.display = 'none';

  // Sort: kritis dulu
  items.sort((a,b) => {
    const pa = a[1].stok / (a[1].min||1);
    const pb = b[1].stok / (b[1].min||1);
    return pa - pb;
  });

  tb.innerHTML = items.map(([key, s]) => {
    const pct = s.min>0 ? Math.min(100, Math.round(s.stok/s.min*100)) : 100;
    let badge2, stokCl, barClr;
    if (s.stok === 0)              { badge2='<span class="badge b-red">Habis</span>';   stokCl='c-low'; barClr='var(--red)'; }
    else if (s.stok <= s.min)      { badge2='<span class="badge b-coral">Kritis</span>';stokCl='c-low'; barClr='var(--coral)'; }
    else if (s.stok <= s.min*1.5)  { badge2='<span class="badge b-amber">Waspada</span>';stokCl='c-med'; barClr='var(--amber)'; }
    else                           { badge2='<span class="badge b-teal">Normal</span>';  stokCl='c-ok';  barClr='var(--teal)'; }
    return `<tr>
      <td><span style="font-weight:600">${s.nama}</span></td>
      <td><span class="badge ${s.badge}">${s.kat}</span></td>
      <td style="font-size:12px;color:var(--muted2)">${s.rak}</td>
      <td>
        <span class="${stokCl}">${s.stok}</span>
        <div class="pbar-wrap" style="width:64px"><div class="pbar" style="width:${pct}%;background:${barClr}"></div></div>
      </td>
      <td><span class="unit-tag">${s.sat}</span></td>
      <td style="color:var(--muted)">${s.min}</td>
      <td style="color:var(--teal)">${s.totalIn}</td>
      <td style="color:var(--coral)">${s.totalOut}</td>
      <td>${badge2}</td>
      <td style="white-space:nowrap">
        <button class="btn btn-edit btn-sm btn-ico" title="Edit" onclick="bukaEdit('${key}')">✎</button>
        <button class="btn btn-del btn-sm btn-ico" title="Hapus" onclick="hapusStok('${key}')" style="margin-left:4px">🗑</button>
      </td>
    </tr>`;
  }).join('');
  statsStok();
}

function statsStok() {
  const items  = Object.values(DB.stok);
  const kritis = items.filter(s=>s.stok<=s.min).length;
  const unit   = items.reduce((a,b)=>a+b.stok,0);
  document.getElementById('s-stok-sku').textContent    = items.length;
  document.getElementById('s-stok-kritis').textContent = kritis;
  document.getElementById('s-stok-unit').textContent   = unit;
  document.getElementById('s-keluar-pel') && (document.getElementById('s-keluar-pel').textContent = new Set(DB.keluar.map(x=>x.pelanggan).filter(Boolean)).size);
}

// ══════════════════════════════════════════════════
// FILTER / SEARCH
// ══════════════════════════════════════════════════
function filterTbl(tbId, q) {
  document.querySelectorAll('#'+tbId+' tr').forEach(r => {
    r.style.display = r.textContent.toLowerCase().includes(q.toLowerCase()) ? '' : 'none';
  });
}
function filterKat(val) {
  document.querySelectorAll('#tb-stok tr').forEach(r => {
    r.style.display = !val || r.textContent.includes(val) ? '' : 'none';
  });
}

// ══════════════════════════════════════════════════
// EXPORT CSV
// ══════════════════════════════════════════════════
function doExport(tbId, filename) {
  const tbl = document.getElementById(tbId).closest('table');
  const headers = [...tbl.querySelectorAll('thead th')].map(th=>th.textContent.trim());
  const rows = [headers];
  document.querySelectorAll('#'+tbId+' tr').forEach(tr => {
    if (tr.style.display==='none') return;
    const cells = [...tr.querySelectorAll('td')].map(td=>td.textContent.replace(/\s+/g,' ').trim());
    if (cells.length) rows.push(cells);
  });
  if (rows.length<=1) { toast('Tidak ada data untuk diexport','amber'); return; }
  const csv = rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.download = filename+'-'+todayStr()+'.csv';
  a.click();
  toast(`Data "${filename}" berhasil diexport`, 'teal');
}

// ══════════════════════════════════════════════════
// TOAST
// ══════════════════════════════════════════════════
function toast(msg, type) {
  const C = {teal:'var(--teal)',amber:'var(--amber)',coral:'var(--coral)',info:'var(--blue)'};
  const I = {teal:'✓',amber:'⚠',coral:'⚠',info:'ℹ'};
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span style="color:${C[type]||C.teal};font-size:16px">${I[type]||'✓'}</span><span>${msg}</span>`;
  document.getElementById('twrap').appendChild(el);
  setTimeout(()=>{ el.style.cssText+='opacity:0;transform:translateX(20px);transition:all .3s'; setTimeout(()=>el.remove(),300); }, 4000);
}

// ══════════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════════
function v(id)      { return document.getElementById(id)?.value||''; }
function toKey(s)   { return s.toLowerCase().replace(/[^a-z0-9]/g,'_'); }
function todayStr() { return new Date().toISOString().split('T')[0]; }
function fmtDate(d) {
  if(!d) return '—';
  const [y,m,day]=d.split('-');
  return `${day}/${m}/${String(y).slice(2)}`;
}
function clearFg(prefix) {
  document.querySelectorAll(`[id^="${prefix}"]`).forEach(el => {
    if (el.tagName==='INPUT'||el.tagName==='TEXTAREA') el.value='';
    else if (el.tagName==='SELECT') el.selectedIndex=0;
  });
}

// ══════════════════════════════════════════════════
// INIT
// ══════════════════════════════════════════════════
['mi-tgl','ko-tgl'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.value = todayStr();
});
seedData();
renderAll();