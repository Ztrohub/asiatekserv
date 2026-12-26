// Dashboard Pekerjaan (dipakai admin dan pekerja non-admin)
import {
  api,
  esc,
  toast,
  openForm,
  openDetail,
  openModal,
  closeModal,
  mountTable,
  bindCombo,
  confirmDialog,
  isMobile,
  chip,
  badge,
  rupiah,
  fmtDate,
  todayIso,
  monthRange,
  STATUS_LABEL,
  STATUS_KIND,
  BAYAR_LABEL,
  BAYAR_KIND,
  type Field,
  type Col,
  type RowAction,
} from './ui';

const STATUS_OPTS = Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }));
// Pilihan status di form (status dihapus hanya bisa dilihat, tidak bisa dipilih)
const FORM_STATUS_OPTS = STATUS_OPTS.filter((o) => o.value !== 'dihapus');

// Status pembayaran yang berlaku: pekerjaan dibatalkan atau dihapus tidak punya status pembayaran
const pay = (r: any) => (r.status === 'dibatalkan' || r.status === 'dihapus' ? '' : r.status_pembayaran);
const isCounted = (r: any) => r.status !== 'dibatalkan' && r.status !== 'dihapus';
const BAYAR_OPTS = Object.entries(BAYAR_LABEL).map(([value, label]) => ({ value, label }));

const jobFields: Field[] = [
  { name: 'customer_id', label: 'Customer', type: 'select', options: '/api/customer', required: true, addNew: true },
  { name: 'tipe_pekerjaan_id', label: 'Jenis pekerjaan', type: 'select', options: '/api/tipe-pekerjaan', required: true },
  { name: 'deskripsi', label: 'Deskripsi pekerjaan', type: 'textarea', required: true },
  { name: 'status', label: 'Status pekerjaan', type: 'select', options: FORM_STATUS_OPTS, required: true, workerEdit: true },
  { name: 'jadwal_at', label: 'Tanggal & jam dijadwalkan', type: 'datehour', hourMin: 9, hourMax: 16 },
  { name: 'pekerja_ids', label: 'Pekerja yang ditugaskan', type: 'multiselect', options: '/api/pekerja?non_admin=1' },
  { name: 'selesai_at', label: 'Tanggal & jam selesai', type: 'datehour', hourMin: 0, hourMax: 23, workerEdit: true },
  { name: 'biaya_service', label: 'Biaya service (Rp)', type: 'money', workerEdit: true },
  { name: 'barang', label: 'Biaya barang', type: 'barang', workerEdit: true },
  {
    name: 'status_pembayaran',
    label: 'Status pembayaran',
    type: 'select',
    options: BAYAR_OPTS,
    required: true,
    workerEdit: true,
  },
  { name: 'keterangan_pekerja', label: 'Keterangan pekerja', type: 'textarea', workerEdit: true },
  { name: 'ref_pekerjaan_id', label: 'Merujuk ke pekerjaan', type: 'hidden' },
];

const customerFields: Field[] = [
  { name: 'nama', label: 'Nama customer', required: true },
  { name: 'alamat', label: 'Alamat', type: 'textarea' },
  { name: 'no_telp', label: 'No telp', type: 'tel' },
];

const pekerjaChips = (r: any) => (r.pekerja ?? []).map((p: any) => chip(p.nama, p.warna)).join(' ');

const columns: Col[] = [
  { key: 'id', label: 'No', render: (r) => `<span class="cell-sub">#${r.id}</span>` },
  {
    key: 'customer_nama',
    label: 'Customer',
    mobile: true,
    prio: 1,
    render: (r) =>
      `<div class="cell-title">${esc(r.customer_nama)}</div>` +
      (r.customer_alamat ? `<div class="cell-sub">${esc(r.customer_alamat)}</div>` : '') +
      (r.customer_telp ? `<div class="cell-sub">${esc(r.customer_telp)}</div>` : ''),
  },
  {
    key: 'status',
    label: 'Status & pekerja',
    mobile: true,
    prio: 2,
    render: (r) =>
      badge(STATUS_LABEL[r.status] ?? r.status, STATUS_KIND[r.status] ?? 'muted') +
      (r.pekerja?.length
        ? `<div class="chips">${pekerjaChips(r)}</div>`
        : `<div class="cell-warn">⚠ Belum ada pekerja</div>`),
  },
  { key: 'tipe_nama', label: 'Jenis' },
  { key: 'deskripsi', label: 'Deskripsi', render: (r) => `<span class="cell-desc">${esc(r.deskripsi || '-')}</span>` },
  {
    key: 'jadwal_at',
    label: 'Dijadwalkan',
    render: (r) => (r.jadwal_at ? esc(fmtDate(r.jadwal_at)) : '<span class="cell-warn">⚠ Belum dijadwalkan</span>'),
  },
  { key: 'total', label: 'Total', render: (r) => esc(rupiah(r.total)) },
  {
    key: 'status_pembayaran',
    label: 'Bayar',
    render: (r) => (pay(r) ? badge(BAYAR_LABEL[pay(r)] ?? '-', BAYAR_KIND[pay(r)] ?? 'muted') : '-'),
  },
];

const detailRows = (r: any) => [
  { label: 'Customer', value: `${esc(r.customer_nama)}` },
  { label: 'Alamat', value: esc(r.customer_alamat || '-') },
  { label: 'No telp', value: esc(r.customer_telp || '-') },
  { label: 'Jenis pekerjaan', value: esc(r.tipe_nama) },
  { label: 'Deskripsi', value: esc(r.deskripsi || '-') },
  { label: 'Status', value: badge(STATUS_LABEL[r.status] ?? r.status, STATUS_KIND[r.status] ?? 'muted') },
  { label: 'Merujuk ke', value: r.ref_pekerjaan_id ? `Pekerjaan #${r.ref_pekerjaan_id}` : '-' },
  { label: 'Pekerja', value: pekerjaChips(r) || '-' },
  { label: 'Dijadwalkan', value: r.jadwal_at ? esc(fmtDate(r.jadwal_at)) : '<span class="cell-warn">⚠ Belum dijadwalkan</span>' },
  { label: 'Selesai', value: esc(fmtDate(r.selesai_at)) },
  { label: 'Keterangan pekerja', value: esc(r.keterangan_pekerja || '-') },
  { label: 'Biaya service', value: esc(rupiah(r.biaya_service)) },
  {
    label: 'Biaya barang',
    value: (r.barang ?? []).map((b: any) => `${esc(b.nama)} · ${esc(rupiah(b.harga))}${Number(b.biaya_tambahan) > 0 ? ` + biaya tambahan ${esc(rupiah(b.biaya_tambahan))}` : ''}`).join('<br>') || '-',
  },
  { label: 'Total', value: `<strong>${esc(rupiah(r.total))}</strong>` },
  { label: 'Pembayaran', value: pay(r) ? badge(BAYAR_LABEL[pay(r)] ?? '-', BAYAR_KIND[pay(r)] ?? 'muted') : '-' },
];

type Filters = { q: string; status: string; pembayaran: string; pekerja: string; from: string; to: string };

const searchText = (r: any) =>
  Object.values(r)
    .map((v) => (typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v ?? '')))
    .join(' ')
    .toLowerCase();

const fmtIso = (s: string) => (s ? fmtDate(s + 'T00:00').split(' ')[0] : '');

export function mountPekerjaan(root: HTMLElement, mode: 'admin' | 'worker') {
  const admin = mode === 'admin';
  const state: Filters = { q: '', status: '', pembayaran: '', pekerja: '', from: todayIso(), to: todayIso() };
  let all: any[] = [];

  root.innerHTML = `
    <div class="kpis">
      <button class="kpi k-info" type="button" data-kpi="status">
        <div class="kpi-label">Dijadwalkan</div>
        <div class="kpi-value" data-v="dijadwalkan">0</div>
        <div class="kpi-sub">Klik untuk filter</div>
      </button>
      <button class="kpi k-danger" type="button" data-kpi="pembayaran">
        <div class="kpi-label">Belum bayar</div>
        <div class="kpi-value" data-v="belum">0</div>
        <div class="kpi-sub">Klik untuk filter</div>
      </button>
      <button class="kpi" type="button" data-kpi="total">
        <div class="kpi-label">Total pekerjaan</div>
        <div class="kpi-value" data-v="total">0</div>
        <div class="kpi-sub" data-v="range"></div>
      </button>
    </div>
    <div class="card">
      <div class="toolbar">
        <input class="input search" type="search" placeholder="Cari customer, alamat, jenis, pekerja..." data-q>
        <span class="spacer"></span>
        ${admin ? '<button class="btn btn-primary btn-lg" type="button" data-add>+ Tambah Pekerjaan</button>' : ''}
      </div>
      <div class="filters">
        <div class="f"><label>Status</label>
          <select class="input" data-f="status"><option value="">Semua status</option>
            ${STATUS_OPTS.map((o) => `<option value="${o.value}">${o.label}</option>`).join('')}</select></div>
        <div class="f"><label>Status pembayaran</label>
          <select class="input" data-f="pembayaran"><option value="">Semua pembayaran</option>
            ${BAYAR_OPTS.map((o) => `<option value="${o.value}">${o.label}</option>`).join('')}</select></div>
        ${
          admin
            ? `<div class="f"><label>Pekerja</label><div class="combo" data-combo-pekerja>
                <input type="hidden" value="">
                <input class="input combo-input" type="text" autocomplete="off" placeholder="Cari pekerja..." data-combo-input>
                <span class="combo-caret">▼</span>
                <div class="combo-list hidden" data-combo-list></div>
              </div></div>`
            : ''
        }
        <div class="f"><label>Tanggal dijadwalkan</label>
          <button class="input" type="button" data-range style="text-align:left"></button></div>
      </div>
      <div data-table></div>
      <p class="count muted" data-count></p>
    </div>`;

  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;

  // ---------- Filter ----------
  const matches = (r: any, skip: { status?: boolean; pembayaran?: boolean }) => {
    if (!skip.status && state.status && r.status !== state.status) return false;
    // Pekerjaan dihapus hanya tampil pada filter status Dihapus
    if (r.status === 'dihapus' && state.status !== 'dihapus') return false;
    if (!skip.pembayaran && state.pembayaran && pay(r) !== state.pembayaran) return false;
    if (state.pekerja && !(r.pekerja_ids ?? []).map(String).includes(state.pekerja)) return false;
    // Pekerjaan yang belum dijadwalkan tetap tampil pada tanggal berapa pun
    if ((state.from || state.to) && r.jadwal_at) {
      const d = String(r.jadwal_at).slice(0, 10);
      if (state.from && d < state.from) return false;
      if (state.to && d > state.to) return false;
    }
    if (state.q) return searchText(r).includes(state.q.toLowerCase());
    return true;
  };

  function rangeLabel() {
    if (!state.from && !state.to) return 'Semua tanggal';
    if (state.from === state.to) return fmtIso(state.from);
    return `${fmtIso(state.from) || '…'} – ${fmtIso(state.to) || '…'}`;
  }

  function syncControls() {
    $<HTMLSelectElement>('[data-f="status"]').value = state.status;
    $<HTMLSelectElement>('[data-f="pembayaran"]').value = state.pembayaran;
    $('[data-range]').textContent = rangeLabel();
    $('[data-v="range"]').textContent = 'Hari ini';
    root.querySelector<HTMLElement>('[data-kpi="status"]')!.classList.toggle('active', state.status === 'dijadwalkan');
    root.querySelector<HTMLElement>('[data-kpi="pembayaran"]')!.classList.toggle('active', state.pembayaran === 'belum_bayar');
  }

  // Urutan tampilan: draft, dijadwalkan, problem, selesai belum bayar, selesai sudah bayar, dibatalkan
  const rank = (r: any) => {
    if (r.status === 'draft') return 0;
    if (r.status === 'dijadwalkan') return 1;
    if (r.status === 'problem') return 2;
    if (r.status === 'selesai') return r.status_pembayaran === 'belum_bayar' ? 3 : 4;
    if (r.status === 'dibatalkan') return 5;
    return 6;  // dihapus paling bawah
  };

  function render() {
    const rows = all.filter((r) => matches(r, {})).sort((a, b) => rank(a) - rank(b));
    const filtered = !!(state.q || state.status || state.pembayaran || state.pekerja);
    table.setRows(rows, filtered ? 'Tidak ada data yang cocok' : 'Belum ada data');
    // Ringkasan tidak mengikuti filter: semua data (dijadwalkan, belum bayar), dan total hari ini
    const today = todayIso();
    // Pekerjaan dibatalkan dan dihapus tidak dihitung
    const dijadwalkan = all.filter((r) => r.status === 'dijadwalkan').length;
    const belum = all.filter((r) => isCounted(r) && pay(r) === 'belum_bayar').length;
    const total = all.filter((r) => isCounted(r) && r.jadwal_at && String(r.jadwal_at).slice(0, 10) === today).length;
    $('[data-v="dijadwalkan"]').textContent = String(dijadwalkan);
    $('[data-v="belum"]').textContent = String(belum);
    $('[data-v="total"]').textContent = String(total);
    $('[data-count]').textContent = `${rows.length} pekerjaan ditampilkan`;
    syncControls();
  }

  // ---------- Popup rentang tanggal ----------
  function openRange() {
    const body = document.createElement('div');
    body.className = 'form-grid';
    body.innerHTML = `
      <div class="field"><label>Dari tanggal</label><input type="date" class="input" data-from value="${state.from}"></div>
      <div class="field"><label>Sampai tanggal</label><input type="date" class="input" data-to value="${state.to}"></div>
      <div class="full" style="display:flex;gap:.5rem;flex-wrap:wrap">
        <button type="button" class="btn btn-sm" data-preset="today">Hari ini</button>
        <button type="button" class="btn btn-sm" data-preset="month">Bulan ini</button>
        <button type="button" class="btn btn-sm" data-preset="lastmonth">Bulan lalu</button>
        <button type="button" class="btn btn-sm" data-preset="all">Semua tanggal</button>
      </div>`;
    const foot = document.createElement('div');
    foot.innerHTML = `<button type="button" class="btn btn-ghost" data-close>Batal</button>
      <button type="button" class="btn btn-primary" data-apply>Terapkan</button>`;
    const fromI = body.querySelector<HTMLInputElement>('[data-from]')!;
    const toI = body.querySelector<HTMLInputElement>('[data-to]')!;
    body.querySelector('[data-preset="today"]')!.addEventListener('click', () => {
      fromI.value = todayIso();
      toI.value = todayIso();
    });
    body.querySelector('[data-preset="all"]')!.addEventListener('click', () => {
      fromI.value = '';
      toI.value = '';
    });
    const setRange = (r: { from: string; to: string }) => {
      fromI.value = r.from;
      toI.value = r.to;
    };
    body.querySelector('[data-preset="month"]')!.addEventListener('click', () => setRange(monthRange(0)));
    body.querySelector('[data-preset="lastmonth"]')!.addEventListener('click', () => setRange(monthRange(-1)));
    foot.querySelector('[data-apply]')!.addEventListener('click', () => {
      let f = fromI.value;
      let t = toI.value;
      if (f && t && f > t) [f, t] = [t, f];
      state.from = f;
      state.to = t;
      closeModal(true);
      render();
    });
    openModal('Tanggal dijadwalkan', body, foot);
  }

  // ---------- Form tambah / ubah ----------
  async function openEditor(row: any | null, preset?: Record<string, any>) {
    const isEdit = !!row;
    const fields = jobFields.filter((f) => admin || f.workerEdit);
    const defaults = { status: 'dijadwalkan', status_pembayaran: 'belum_bayar', biaya_service: 0, barang: [] };
    const values = { ...(row ?? defaults), ...(preset ?? {}) };
    await openForm({
      title: `${isEdit ? 'Ubah' : 'Tambah'} Pekerjaan`,
      fields,
      values,
      isEdit,
      // Di mobile, hapus dilakukan dari dalam form ubah
      onDelete: isEdit && admin ? () => {
        closeModal(true);
        remove(row);
      } : undefined,
      onSubmit: async (data) => {
        if (isEdit) await api('PUT', `/api/pekerjaan/${row.id}`, data);
        else await api('POST', '/api/pekerjaan', data);
        toast(isEdit ? 'Perubahan disimpan' : 'Pekerjaan ditambahkan');
        await load();
      },
      // Tambah customer baru dari dalam form pekerjaan
      onAddNew: (_f, snapshot) => {
        closeModal(true);
        openNewCustomer(row, snapshot);
      },
    });
  }

  function openNewCustomer(row: any | null, snapshot: Record<string, any>) {
    openForm({
      title: 'Tambah Customer',
      fields: customerFields,
      // Ditutup tanpa simpan: kembali ke form pekerjaan dengan data yang sudah diisi
      onCancel: () => openEditor(row, snapshot),
      onSubmit: async (data) => {
        const r = await api<{ id: number }>('POST', '/api/customer', data);
        toast('Customer ditambahkan');
        // Kembali ke form pekerjaan dengan data yang sudah diisi, customer baru terpilih
        setTimeout(() => openEditor(row, { ...snapshot, customer_id: String(r.id) }), 0);
      },
    });
  }

  async function remove(r: any) {
    const ok = await confirmDialog('Hapus pekerjaan?', 'Pekerjaan dipindah ke status Dihapus dan hanya bisa dilihat.', 'Hapus', true);
    if (!ok) return;
    try {
      await api('DELETE', `/api/pekerjaan/${r.id}`);
      toast('Pekerjaan dihapus');
      await load();
    } catch (e) {
      toast((e as Error).message, false);
    }
  }

  // Data lengkap untuk PUT: nilai dari baris, ditimpa perubahan tertentu
  const fullPayload = (r: any, over: Record<string, any>) => ({
    customer_id: r.customer_id,
    tipe_pekerjaan_id: r.tipe_pekerjaan_id,
    deskripsi: r.deskripsi,
    status: r.status,
    ref_pekerjaan_id: r.ref_pekerjaan_id,
    jadwal_at: r.jadwal_at,
    selesai_at: r.selesai_at,
    keterangan_pekerja: r.keterangan_pekerja,
    biaya_service: r.biaya_service,
    status_pembayaran: r.status_pembayaran,
    pekerja_ids: r.pekerja_ids,
    barang: r.barang,
    ...over,
  });

  // Popup Selesai: status default selesai, harga service dan barang, keterangan pekerja
  function openFinish(r: any) {
    const now = `${todayIso()}T${String(new Date().getHours()).padStart(2, '0')}:00`;
    openForm({
      title: `Selesaikan Pekerjaan #${r.id}`,
      fields: [
        {
          name: 'status',
          label: 'Status pekerjaan',
          type: 'select',
          options: [
            { value: 'selesai', label: 'Selesai' },
            { value: 'problem', label: 'Problem' },
            { value: 'dibatalkan', label: 'Dibatalkan' },
          ],
          required: true,
        },
        { name: 'selesai_at', label: 'Tanggal & jam selesai', type: 'datehour', hourMin: 0, hourMax: 23 },
        { name: 'biaya_service', label: 'Biaya service (Rp)', type: 'money' },
        { name: 'barang', label: 'Biaya barang', type: 'barang' },
        { name: 'keterangan_pekerja', label: 'Keterangan pekerja', type: 'textarea' },
      ],
      values: { ...r, status: 'selesai', selesai_at: r.selesai_at || now },
      isEdit: true,
      onSubmit: async (data) => {
        await api('PUT', `/api/pekerjaan/${r.id}`, fullPayload(r, {
          status: data.status,
          selesai_at: data.selesai_at || null,
          biaya_service: data.biaya_service,
          barang: data.barang,
          keterangan_pekerja: data.keterangan_pekerja || null,
        }));
        toast('Pekerjaan diselesaikan');
        await load();
      },
    });
  }

  // Popup Bayar: pilih transfer atau tunai
  function openPay(r: any) {
    openForm({
      title: `Bayar Pekerjaan #${r.id}`,
      fields: [
        {
          name: 'status_pembayaran',
          label: 'Status pembayaran',
          type: 'select',
          options: [
            { value: 'transfer', label: 'Transfer' },
            { value: 'tunai', label: 'Tunai' },
          ],
          required: true,
        },
      ],
      values: { status_pembayaran: 'transfer' },
      isEdit: true,
      onSubmit: async (data) => {
        await api('PUT', `/api/pekerjaan/${r.id}`, fullPayload(r, { status_pembayaran: data.status_pembayaran }));
        toast('Pembayaran dicatat');
        await load();
      },
    });
  }

  // Mobile: hanya tombol Ubah. Desktop: Ubah, Hapus (admin), Selesai, Bayar sesuai status.
  const actionsFor = (r: any): RowAction[] => {
    const list: RowAction[] = [];
    // Pekerjaan dihapus hanya bisa dilihat
    if (r.status === 'dihapus') return list;
    // Status problem: buat pekerjaan baru yang merujuk ke pekerjaan ini
    if (admin && r.status === 'problem') {
      list.push({
        label: 'Buat lanjutan',
        cls: 'btn-primary',
        onClick: () =>
          openEditor(null, {
            customer_id: String(r.customer_id),
            tipe_pekerjaan_id: String(r.tipe_pekerjaan_id),
            pekerja_ids: r.pekerja_ids,
            ref_pekerjaan_id: r.id,
            deskripsi: `Lanjutan dari pekerjaan #${r.id}${r.deskripsi ? ': ' + r.deskripsi : ''}`,
            status: 'dijadwalkan',
            status_pembayaran: 'belum_bayar',
            biaya_service: 0,
            barang: [],
          }),
      });
    }
    list.push({ label: 'Ubah', onClick: () => openEditor(r) });
    if (!isMobile()) {
      if (admin) list.push({ label: 'Hapus', cls: 'btn-danger', onClick: () => remove(r) });
      if (r.status === 'dijadwalkan') list.push({ label: 'Selesai', cls: 'btn-primary', onClick: () => openFinish(r) });
      if (r.status === 'selesai' && pay(r) === 'belum_bayar')
        list.push({ label: 'Bayar', cls: 'btn-primary', onClick: () => openPay(r) });
    }
    return list;
  };

  const table = mountTable({
    root: $('[data-table]'),
    columns,
    rowActions: actionsFor,
    onDetail: (r) => openDetail(`Pekerjaan #${r.id}`, detailRows(r), actionsFor(r)),
  });

  async function load() {
    all = await api<any[]>('GET', '/api/pekerjaan');
    render();
  }

  // ---------- Event ----------
  $<HTMLInputElement>('[data-q]').addEventListener('input', (e) => {
    state.q = (e.target as HTMLInputElement).value;
    render();
  });
  $<HTMLSelectElement>('[data-f="status"]').addEventListener('change', (e) => {
    state.status = (e.target as HTMLSelectElement).value;
    render();
  });
  $<HTMLSelectElement>('[data-f="pembayaran"]').addEventListener('change', (e) => {
    state.pembayaran = (e.target as HTMLSelectElement).value;
    render();
  });
  $('[data-range]').addEventListener('click', openRange);
  $('[data-kpi="status"]').addEventListener('click', () => {
    state.status = state.status === 'dijadwalkan' ? '' : 'dijadwalkan';
    render();
  });
  // Belum bayar: filter belum bayar dan semua tanggal
  $('[data-kpi="pembayaran"]').addEventListener('click', () => {
    const on = state.pembayaran !== 'belum_bayar';
    state.pembayaran = on ? 'belum_bayar' : '';
    if (on) {
      state.from = '';
      state.to = '';
    }
    render();
  });
  // Total hari ini: semua status, hanya hari ini
  $('[data-kpi="total"]').addEventListener('click', () => {
    state.status = '';
    state.pembayaran = '';
    state.from = todayIso();
    state.to = todayIso();
    render();
  });
  root.querySelector<HTMLButtonElement>('[data-add]')?.addEventListener('click', () => openEditor(null));

  // Filter pekerja: combobox yang bisa dicari, urut sesuai jabatan lalu nama
  const pekerjaCombo = root.querySelector<HTMLElement>('[data-combo-pekerja]');
  if (admin && pekerjaCombo) {
    api<any[]>('GET', '/api/pekerja?non_admin=1')
      .then((rows) => {
        const opts = [
          { value: '', label: 'Semua pekerja' },
          ...rows.map((p) => ({ value: p.id, label: p.nama, color: p.warna ?? undefined })),
        ];
        bindCombo(pekerjaCombo, opts, null, (opt) => {
          state.pekerja = opt ? String(opt.value) : '';
          render();
        });
      })
      .catch(() => {});
  }

  load().catch((e) => toast((e as Error).message, false));
}
