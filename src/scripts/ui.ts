// Komponen UI bersama: fetch API, popup, konfirmasi, form, combobox, chip jabatan, dan tabel DataTables
import DataTable from 'datatables.net-responsive-dt';

export type Opt = { value: string | number; label: string; sub?: string; color?: string };

export type FieldType =
  | 'text'
  | 'tel'
  | 'password'
  | 'money'
  | 'datehour'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'multiselect'
  | 'barang'
  | 'hidden';

export type Field = {
  name: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  // Pilihan statis (select biasa), atau URL API (combobox yang bisa dicari)
  options?: Opt[] | string;
  // datehour: rentang jam yang bisa dipilih
  hourMin?: number;
  hourMax?: number;
  // Combobox: tampilkan opsi "+ Tambah baru" (lihat onAddNew di openForm)
  addNew?: boolean;
  // Jika true, field ini juga bisa diubah oleh pekerja non-admin
  workerEdit?: boolean;
};

export type Col = {
  key: string;
  label: string;
  render?: (row: any) => string;
  cls?: string;
  // Tampil di layar kecil (prioritas tinggi)
  mobile?: boolean;
  // Prioritas tampil di tabel responsif: angka kecil dipertahankan lebih dulu
  prio?: number;
};

export type RowAction = { label: string; cls?: string; onClick: () => void };

export const esc = (v: unknown): string =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export async function api<T = any>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    credentials: 'same-origin',
    // Selalu kirim content-type JSON untuk method selain GET (termasuk DELETE tanpa body)
    headers: method === 'GET' ? undefined : { 'content-type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && location.pathname !== '/login') location.href = '/login';
    throw new Error(data.error || 'Terjadi kesalahan');
  }
  return data as T;
}

export function toast(msg: string, ok = true) {
  let box = document.getElementById('toasts');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toasts';
    document.body.appendChild(box);
  }
  const t = document.createElement('div');
  t.className = `toast ${ok ? 'ok' : 'bad'}`;
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// Popup konfirmasi (pengganti confirm() bawaan browser)
export function confirmDialog(title: string, message: string, okLabel = 'Ya', danger = false): Promise<boolean> {
  return new Promise((resolve) => {
    const ov = document.createElement('div');
    ov.className = 'modal-overlay confirm-overlay';
    ov.innerHTML = `
      <div class="modal confirm-modal" role="alertdialog" aria-modal="true">
        <div class="modal-body">
          <h2 class="confirm-title">${esc(title)}</h2>
          <p class="muted confirm-text">${esc(message)}</p>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-no>Batal</button>
          <button type="button" class="btn ${danger ? 'btn-danger-solid' : 'btn-primary'}" data-yes>${esc(okLabel)}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const done = (v: boolean) => {
      document.removeEventListener('keydown', onKey, true);
      ov.remove();
      resolve(v);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        done(false);
      }
    };
    ov.querySelector('[data-no]')!.addEventListener('click', () => done(false));
    ov.querySelector('[data-yes]')!.addEventListener('click', () => done(true));
    ov.addEventListener('click', (e) => {
      if (e.target === ov) done(false);
    });
    document.addEventListener('keydown', onKey, true);
    (ov.querySelector('[data-yes]') as HTMLButtonElement).focus();
  });
}

export const rupiah = (n: unknown) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
export const fmtMoney = (n: unknown) => (n === null || n === undefined || n === '' ? '' : Number(n).toLocaleString('id-ID'));
export const parseMoney = (s: string) => Number(String(s).replace(/\D/g, '')) || 0;

// "2026-12-24T10:30" -> "24/12/2026 10:30"
export function fmtDate(s: string | null | undefined): string {
  if (!s) return '-';
  const [d, t] = s.split('T');
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}${t ? ' ' + t : ''}`;
}

// Rentang satu bulan (YYYY-MM-DD): offset 0 = bulan ini, -1 = bulan lalu
export function monthRange(offset = 0): { from: string; to: string } {
  const d = new Date();
  const first = new Date(d.getFullYear(), d.getMonth() + offset, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + offset + 1, 0);
  const p = (n: number) => String(n).padStart(2, '0');
  const iso = (x: Date) => `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
  return { from: iso(first), to: iso(last) };
}

export const todayIso = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft',
  dijadwalkan: 'Dijadwalkan',
  dibatalkan: 'Dibatalkan',
  selesai: 'Selesai',
  problem: 'Problem',
  dihapus: 'Dihapus',
};
export const STATUS_KIND: Record<string, string> = {
  draft: 'muted',
  dijadwalkan: 'info',
  dibatalkan: 'muted',
  selesai: 'success',
  problem: 'danger',
  dihapus: 'muted',
};
export const BAYAR_LABEL: Record<string, string> = {
  belum_bayar: 'Belum bayar',
  transfer: 'Transfer',
  tunai: 'Tunai',
};
export const BAYAR_KIND: Record<string, string> = { belum_bayar: 'danger', transfer: 'info', tunai: 'success' };

export const badge = (text: string, kind: string) => `<span class="badge badge-${kind}">${esc(text)}</span>`;

// Chip berwarna sesuai jabatan (warna disimpan di database per jabatan)
export const chip = (text: string, warna?: string | null) =>
  `<span class="chip" style="--c:${esc(warna || '#64748b')}">${esc(text)}</span>`;

// ---------- Popup ----------

let overlay: HTMLDivElement | null = null;
let guard: (() => boolean | Promise<boolean>) | null = null;
let cancelCb: (() => void) | null = null;
let closing = false;

export const isMobile = () => window.matchMedia('(max-width: 767px)').matches;

function ensureOverlay(): HTMLDivElement {
  if (overlay) return overlay;
  overlay = document.createElement('div');
  overlay.className = 'modal-overlay hidden';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head">
        <h2 class="modal-title"></h2>
        <button type="button" class="btn btn-ghost btn-icon" data-close aria-label="Tutup">✕</button>
      </div>
      <div class="modal-body"></div>
      <div class="modal-foot"></div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t === overlay || t.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    // Jika popup konfirmasi sedang tampil, dia yang menangani Escape
    if (document.querySelector('.confirm-overlay')) return;
    if (e.key === 'Escape' && overlay && !overlay.classList.contains('hidden')) closeModal();
  });
  return overlay;
}

// Menutup popup. Jika form belum disimpan, minta konfirmasi dulu (kecuali force).
export async function closeModal(force = false) {
  if (!overlay || overlay.classList.contains('hidden') || closing) return;
  closing = true;
  try {
    if (!force && guard) {
      const ok = await guard();
      if (!ok) return;
    }
    const cb = cancelCb;
    guard = null;
    cancelCb = null;
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
    // Ditutup user (bukan karena sudah disimpan): kembali ke layar sebelumnya bila ada
    if (!force && cb) cb();
  } finally {
    closing = false;
  }
}

export function openModal(
  title: string,
  body: HTMLElement,
  foot?: HTMLElement,
  confirmLeave?: () => boolean | Promise<boolean>,
  onCancel?: () => void
) {
  const el = ensureOverlay();
  el.querySelector('.modal-title')!.textContent = title;
  el.querySelector('.modal-body')!.replaceChildren(body);
  const f = el.querySelector('.modal-foot')!;
  f.replaceChildren();
  if (foot) f.append(...Array.from(foot.childNodes));
  guard = confirmLeave ?? null;
  cancelCb = onCancel ?? null;
  el.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  el.querySelector<HTMLElement>('.modal')!.scrollTop = 0;
}

export type RowActionRef = RowAction;

export function openDetail(title: string, rows: { label: string; value: string }[], actions: RowAction[] = []) {
  const body = document.createElement('dl');
  body.className = 'detail-list';
  body.innerHTML = rows.map((r) => `<div class="detail-row"><dt>${esc(r.label)}</dt><dd>${r.value}</dd></div>`).join('');
  const foot = document.createElement('div');
  foot.innerHTML = `<button type="button" class="btn btn-ghost" data-close>← Kembali ke tabel</button>`;
  for (const a of actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `btn ${a.cls ?? ''}`;
    b.textContent = a.label;
    b.addEventListener('click', () => {
      closeModal(true);
      a.onClick();
    });
    foot.appendChild(b);
  }
  openModal(title, body, foot);
}

// ---------- Form ----------

const barangRow = (item: { nama?: string; harga?: number; biaya_tambahan?: number } = {}) => `
  <div class="barang-row">
    <input class="input" data-k="nama" placeholder="Nama barang" value="${esc(item.nama ?? '')}">
    <input class="input money-input" data-k="harga" inputmode="numeric" placeholder="Harga" value="${esc(fmtMoney(item.harga))}">
    <input class="input money-input" data-k="biaya_tambahan" inputmode="numeric" placeholder="Tambahan" title="Biaya tambahan (opsional)" value="${item.biaya_tambahan ? esc(fmtMoney(item.biaya_tambahan)) : ''}">
    <button type="button" class="btn btn-sm btn-danger" data-del-barang>Hapus</button>
  </div>`;

// Format angka ribuan saat mengetik (1.500.000)
function bindMoney(input: HTMLInputElement) {
  // Saat diklik atau disentuh, seluruh angka terseleksi, sehingga ketikan pertama mengganti isinya.
  // Dilakukan setelah event browser selesai agar seleksi tidak dibatalkan browser.
  const selectAll = () => setTimeout(() => input.select(), 0);
  input.addEventListener('focus', selectAll);
  input.addEventListener('mouseup', selectAll);
  input.addEventListener('touchend', selectAll);
  input.addEventListener('input', () => {
    const digits = input.value.replace(/\D/g, '');
    input.value = digits ? Number(digits).toLocaleString('id-ID') : '';
  });
}

function fieldHtml(f: Field, v: Record<string, any>, isEdit: boolean): string {
  const id = `f-${f.name}`;
  const req = f.required ? 'required' : '';
  const label = `<label for="${id}">${esc(f.label)}${f.required ? ' <span class="req">*</span>' : ''}</label>`;
  const val = v[f.name] ?? '';
  const type = f.type ?? 'text';
  const full = type === 'textarea' || type === 'multiselect' || type === 'barang' ? ' full' : '';

  switch (type) {
    case 'hidden':
      return `<input type="hidden" name="${f.name}" value="${esc(val)}">`;

    case 'textarea':
      return `<div class="field${full}">${label}<textarea id="${id}" name="${f.name}" class="input" rows="3" ${req}>${esc(val)}</textarea></div>`;

    case 'select': {
      // Pilihan statis: select biasa
      if (Array.isArray(f.options)) {
        return `<div class="field">${label}<select id="${id}" name="${f.name}" class="input" ${req}>
        ${f.options
          .map((o) => `<option value="${esc(o.value)}" ${String(o.value) === String(val) ? 'selected' : ''}>${esc(o.label)}</option>`)
          .join('')}
      </select></div>`;
      }
      // Pilihan dari API: combobox yang bisa dicari, dengan info alamat dan no telp customer
      return `<div class="field">${label}<div class="combo" data-combo="${f.name}">
        <input type="hidden" name="${f.name}" value="${esc(val)}">
        <input id="${id}" class="input combo-input" type="text" autocomplete="off" placeholder="Ketik untuk mencari..." data-combo-input>
        <span class="combo-caret">▼</span>
        <div class="combo-list hidden" data-combo-list></div>
      </div>
      <div class="combo-info hidden" data-combo-info></div></div>`;
    }

    case 'checkbox':
      return `<div class="field"><label class="check"><input type="checkbox" id="${id}" name="${f.name}" ${val ? 'checked' : ''}> ${esc(f.label)}</label></div>`;

    case 'multiselect':
      return `<div class="field full">${label}<div data-multi="${f.name}">
        <div class="checklist" data-multi-list></div></div></div>`;

    case 'barang': {
      const items = Array.isArray(val) ? val : [];
      return `<div class="field full">${label}<div class="barang-list" data-barang="${f.name}">
        ${items.map((i: any) => barangRow(i)).join('')}
        <button type="button" class="btn btn-sm" data-add-barang>+ Tambah barang</button>
      </div></div>`;
    }

    case 'money':
      return `<div class="field">${label}<input id="${id}" name="${f.name}" class="input money-input" inputmode="numeric"
        value="${esc(fmtMoney(val))}" placeholder="0" ${req}></div>`;

    case 'datehour': {
      // Tanggal + jam (tanpa menit). Jam dibatasi sesuai hourMin/hourMax
      const [d, t] = String(val || '').split('T');
      const curHour = t ? Number(t.slice(0, 2)) : -1;
      const min = f.hourMin ?? 0;
      const max = f.hourMax ?? 23;
      const hours: number[] = [];
      for (let h = min; h <= max; h++) hours.push(h);
      if (curHour >= 0 && (curHour < min || curHour > max)) hours.push(curHour);
      hours.sort((a, b) => a - b);
      return `<div class="field">${label}<div class="datehour" data-dh="${f.name}">
        <input type="date" class="input" value="${esc(d || '')}" data-dh-date ${req}>
        <select class="input" data-dh-hour ${req}>
          <option value="">Jam</option>
          ${hours.map((h) => `<option value="${h}" ${h === curHour ? 'selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('')}
        </select>
      </div></div>`;
    }

    default: {
      const placeholder = type === 'password' ? (isEdit ? 'Kosongkan jika tidak diubah' : 'Minimal 6 karakter') : '';
      const r = type === 'password' && isEdit ? '' : req;
      return `<div class="field">${label}<input id="${id}" name="${f.name}" type="${type}" class="input"
        value="${esc(val)}" placeholder="${esc(placeholder)}" ${r} ${type === 'password' ? 'autocomplete="new-password"' : ''}></div>`;
    }
  }
}

// Combobox: ketik untuk mencari, pilih dari daftar. onChoose dipanggil setelah memilih.
export function bindCombo(
  combo: HTMLElement,
  opts: Opt[],
  onAddNew: (() => void) | null,
  onChoose?: (opt: Opt | undefined) => void
) {
  const hidden = combo.querySelector<HTMLInputElement>('input[type="hidden"]')!;
  const input = combo.querySelector<HTMLInputElement>('[data-combo-input]')!;
  const list = combo.querySelector<HTMLElement>('[data-combo-list]')!;
  const find = (v: string) => opts.find((o) => String(o.value) === v);
  const labelOf = (v: string) => find(v)?.label ?? '';
  input.value = labelOf(hidden.value);

  const render = () => {
    const q = input.value.trim().toLowerCase();
    const selected = hidden.value;
    const matches = opts
      .filter((o) => !q || o.label.toLowerCase().includes(q) || (o.sub ?? '').toLowerCase().includes(q))
      .slice(0, 80);
    const add = onAddNew ? `<div class="combo-opt add" data-v="__new__">+ Tambah baru</div>` : '';
    const items = matches
      .map(
        (o) =>
          `<div class="combo-opt${String(o.value) === selected ? ' focus' : ''}" data-v="${esc(o.value)}">${
            o.color ? `<span class="swatch" style="--c:${esc(o.color)}"></span>` : ''
          }${esc(o.label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</div>`
      )
      .join('');
    list.innerHTML = add + (items || (q ? '<div class="combo-empty">Tidak ditemukan</div>' : ''));
    list.classList.remove('hidden');
  };

  const choose = (v: string) => {
    hidden.value = v;
    input.value = labelOf(v);
    list.classList.add('hidden');
    onChoose?.(find(v));
  };

  input.addEventListener('focus', () => {
    // Saat diklik lagi, pencarian dikosongkan dan semua pilihan tampil.
    // Jika tidak jadi memilih, nilai semula kembali saat keluar dari kolom.
    input.value = '';
    render();
  });
  input.addEventListener('input', render);
  input.addEventListener('blur', () =>
    setTimeout(() => {
      list.classList.add('hidden');
      input.value = labelOf(hidden.value);
    }, 150)
  );
  list.addEventListener('mousedown', (e) => {
    e.preventDefault(); // jaga agar input tidak kehilangan fokus sebelum pilihan diproses
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-v]');
    if (!el) return;
    if (el.dataset.v === '__new__') return onAddNew?.();
    choose(el.dataset.v!);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !list.classList.contains('hidden')) {
      e.stopPropagation();
      list.classList.add('hidden');
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const first = list.querySelector<HTMLElement>('[data-v]:not([data-v="__new__"])');
      if (first && !list.classList.contains('hidden')) choose(first.dataset.v!);
    }
  });
}

export async function openForm(o: {
  title: string;
  fields: Field[];
  values?: Record<string, any>;
  isEdit?: boolean;
  onSubmit: (data: Record<string, any>) => Promise<void>;
  // Dipanggil saat user memilih "+ Tambah baru". Pemanggil menutup form ini dan membuka form tambah.
  onAddNew?: (field: Field, snapshot: Record<string, any>) => void;
  // Jika diisi, tombol Hapus tampil di form ini
  onDelete?: () => void;
  // Dipanggil saat form ditutup tanpa disimpan (untuk kembali ke form sebelumnya)
  onCancel?: () => void;
}) {
  const v = o.values ?? {};
  const isEdit = !!o.isEdit;
  const formId = 'form-' + Math.random().toString(36).slice(2, 9);

  // Ambil pilihan dari API untuk combobox dan checklist
  const optsMap: Record<string, Opt[]> = {};
  await Promise.all(
    o.fields
      .filter((f) => typeof f.options === 'string')
      .map(async (f) => {
        const rows = await api<any[]>('GET', f.options as string);
        optsMap[f.name] = rows.map((r) => ({
          value: r.id,
          label: r.nama,
          sub: [r.alamat, r.no_telp].filter(Boolean).join(' · ') || undefined,
          color: r.warna ?? undefined,
        }));
      })
  );
  for (const f of o.fields) if (Array.isArray(f.options)) optsMap[f.name] = f.options;

  const form = document.createElement('form');
  form.id = formId;
  form.className = 'form-grid';
  form.setAttribute('novalidate', '');
  form.innerHTML = o.fields.map((f) => fieldHtml(f, v, isEdit)).join('') + `<p class="form-error" hidden></p>`;
  const err = form.querySelector<HTMLElement>('.form-error')!;

  // Input harga: format ribuan
  form.querySelectorAll<HTMLInputElement>('.money-input').forEach(bindMoney);

  // Tanggal dipilih tetapi jam belum: jam otomatis 09:00 (dalam rentang jam field)
  for (const f of o.fields.filter((x) => x.type === 'datehour')) {
    const d = form.querySelector<HTMLInputElement>(`[data-dh="${f.name}"] [data-dh-date]`);
    const h = form.querySelector<HTMLSelectElement>(`[data-dh="${f.name}"] [data-dh-hour]`);
    d?.addEventListener('change', () => {
      if (d.value && h && h.value === '') {
        h.value = String(Math.min(f.hourMax ?? 23, Math.max(f.hourMin ?? 0, 9)));
      }
    });
  }

  // Combobox (dari API)
  for (const f of o.fields.filter((x) => (x.type ?? 'text') === 'select' && typeof x.options === 'string')) {
    const combo = form.querySelector<HTMLElement>(`[data-combo="${f.name}"]`)!;
    const info = combo.parentElement!.querySelector<HTMLElement>('[data-combo-info]')!;
    const addNew = f.addNew && o.onAddNew ? () => o.onAddNew!(f, collect()) : null;
    const showInfo = (opt: Opt | undefined) => {
      if (opt && opt.sub) {
        info.textContent = opt.sub;
        info.classList.remove('hidden');
      } else {
        info.textContent = '';
        info.classList.add('hidden');
      }
    };
    bindCombo(combo, optsMap[f.name] ?? [], addNew, showInfo);
    showInfo(optsMap[f.name]?.find((x) => String(x.value) === String(v[f.name] ?? '')));
  }

  // Checklist pekerja: bisa dicari, diberi warna jabatan
  for (const f of o.fields.filter((x) => (x.type ?? 'text') === 'multiselect')) {
    const wrap = form.querySelector<HTMLElement>(`[data-multi="${f.name}"]`)!;
    const list = wrap.querySelector<HTMLElement>('[data-multi-list]')!;
    const selected = new Set(Array.isArray(v[f.name]) ? v[f.name].map(String) : []);
    const opts = optsMap[f.name] ?? [];
    list.innerHTML = opts.length
      ? opts
          .map(
            (o2) =>
              `<label class="check pick" data-label="${esc(o2.label.toLowerCase())}" style="--c:${esc(o2.color ?? '#64748b')}"><input type="checkbox" name="${f.name}" value="${esc(o2.value)}" ${
                selected.has(String(o2.value)) ? 'checked' : ''
              }> ${esc(o2.label)}</label>`
          )
          .join('')
      : '<span class="muted">Belum ada data</span>';
  }

  // Barang: tambah dan hapus baris
  form.querySelectorAll<HTMLElement>('[data-barang]').forEach((wrap) => {
    wrap.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-add-barang]')) {
        const row = t.closest('[data-add-barang]')!;
        row.insertAdjacentHTML('beforebegin', barangRow());
        // Baris baru: pasang pemisah ribuan di harga dan biaya tambahan (keduanya)
        const rows = wrap.querySelectorAll<HTMLElement>('.barang-row');
        rows[rows.length - 1].querySelectorAll<HTMLInputElement>('.money-input').forEach(bindMoney);
      } else if (t.closest('[data-del-barang]')) {
        t.closest('.barang-row')!.remove();
      }
    });
    wrap.querySelectorAll<HTMLInputElement>('.money-input').forEach(bindMoney);
  });

  // Mengambil nilai form sebagai objek
  function collect(): Record<string, any> {
    const data: Record<string, any> = {};
    for (const f of o.fields) {
      const type = f.type ?? 'text';
      if (type === 'multiselect') {
        data[f.name] = Array.from(form.querySelectorAll<HTMLInputElement>(`input[name="${f.name}"]:checked`)).map((i) => i.value);
      } else if (type === 'checkbox') {
        data[f.name] = form.querySelector<HTMLInputElement>(`input[name="${f.name}"]`)?.checked ?? false;
      } else if (type === 'barang') {
        const wrap = form.querySelector<HTMLElement>(`[data-barang="${f.name}"]`);
        const rows = Array.from(wrap?.querySelectorAll<HTMLElement>('.barang-row') ?? []);
        const get = (row: HTMLElement, k: string) => row.querySelector<HTMLInputElement>(`[data-k="${k}"]`)?.value.trim() ?? '';
        data[f.name] = rows
          .map((row) => ({ nama: get(row, 'nama'), harga: parseMoney(get(row, 'harga')), biaya_tambahan: parseMoney(get(row, 'biaya_tambahan')) }))
          .filter((x) => x.nama);
      } else if (type === 'datehour') {
        const scope = `[data-dh="${f.name}"]`;
        const d = form.querySelector<HTMLInputElement>(`${scope} [data-dh-date]`)?.value ?? '';
        const h = form.querySelector<HTMLSelectElement>(`${scope} [data-dh-hour]`)?.value ?? '';
        data[f.name] = d && h !== '' ? `${d}T${String(h).padStart(2, '0')}:00` : '';
      } else if (type === 'money') {
        data[f.name] = parseMoney(form.querySelector<HTMLInputElement>(`[name="${f.name}"]`)?.value ?? '');
      } else {
        data[f.name] = form.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[name="${f.name}"]`)?.value ?? '';
      }
    }
    return data;
  }

  // Deteksi perubahan: dibandingkan dengan kondisi awal form
  const initial = JSON.stringify(collect());
  const dirty = () => JSON.stringify(collect()) !== initial;
  const confirmLeave = async () =>
    !dirty() || (await confirmDialog('Keluar tanpa menyimpan?', 'Data belum disimpan. Anda yakin ingin keluar?', 'Keluar', true));

  const foot = document.createElement('div');
  foot.innerHTML = `<button type="button" class="btn btn-ghost" data-close>← Kembali ke tabel</button>
    <button type="submit" form="${formId}" class="btn btn-primary">Simpan</button>`;
  const submitBtn = foot.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  if (o.onDelete) {
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-danger';
    del.textContent = 'Hapus';
    del.addEventListener('click', () => o.onDelete!());
    foot.insertBefore(del, submitBtn);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    // Validasi wajib isi
    const data = collect();
    const missing = o.fields.find((f) => {
      if (!f.required) return false;
      const val = data[f.name];
      if (Array.isArray(val)) return val.length === 0;
      return val === '' || val === null || val === undefined || (val === 0 && f.type === 'money');
    });
    if (missing) {
      err.textContent = `${missing.label} wajib diisi`;
      err.hidden = false;
      const el =
        form.querySelector<HTMLElement>(`[name="${missing.name}"]`) ??
        form.querySelector<HTMLElement>(`[data-combo="${missing.name}"] input`) ??
        form.querySelector<HTMLElement>(`[data-dh="${missing.name}"] input`);
      el?.focus();
      return;
    }
    if (!form.reportValidity()) return;
    submitBtn.disabled = true;
    try {
      await o.onSubmit(data);
      closeModal(true);
    } catch (ex) {
      err.textContent = (ex as Error).message;
      err.hidden = false;
    } finally {
      submitBtn.disabled = false;
    }
  });

  openModal(o.title, form, foot, confirmLeave, o.onCancel);
}

// ---------- Tabel (DataTables + Responsive) ----------
// Semua tabel memakai DataTables. Di layar kecil kolom yang tidak penting disembunyikan
// dan muncul sebagai daftar di bawah baris saat baris diklik.

// Ikon untuk tombol aksi (di layar kecil hanya ikon yang tampil)
const ICON: Record<string, string> = { Ubah: '✎', Hapus: '🗑' };

export function mountTable(opts: {
  root: HTMLElement;
  columns: Col[];
  rowActions: (row: any) => RowAction[];
  onDetail: (row: any) => void;
  // Jika diisi, baris bisa di-drag untuk mengatur urutan. Dipanggil dengan id sesuai urutan baru.
  onReorder?: (ids: any[]) => void;
}) {
  const { root, columns, rowActions, onDetail, onReorder } = opts;
  const hasPriority = columns.some((c) => c.mobile);
  let rows: any[] = [];
  let actionsByRow: RowAction[][] = [];

  root.innerHTML = `<table class="data-table"></table>`;
  const tableEl = root.querySelector<HTMLTableElement>('table')!;

  const dtColumns: any[] = columns.map((c, i) => ({
    title: c.label,
    data: null,
    orderable: false,
    className: c.cls ?? '',
    responsivePriority: c.prio ?? (c.mobile ? 100 + i : !hasPriority && i === 0 ? 2 : 10000),
    render: (row: any) => (c.render ? c.render(row) : esc(row[c.key] ?? '-')),
  }));
  dtColumns.push({
    title: 'Aksi',
    data: null,
    orderable: false,
    className: 'col-actions',
    responsivePriority: 1,
    render: (_row: any, _type: string, _r: any, meta: { row: number }) => {
      const acts = rowActions(_row);
      actionsByRow[meta.row] = acts;
      return `<div class="row-actions">${acts
        .map(
          (a, j) =>
            `<button type="button" class="btn btn-sm btn-compact ${a.cls ?? ''}" data-i="${meta.row}" data-act="${j}" aria-label="${esc(a.label)}" title="${esc(a.label)}">${ICON[a.label] ?? ''}<span class="lbl">${esc(a.label)}</span></button>`
        )
        .join('')}</div>`;
    },
  });

  const dt: any = new (DataTable as any)(tableEl, {
    data: [],
    columns: dtColumns,
    paging: false,
    searching: false,
    info: false,
    ordering: false,
    autoWidth: false,
    language: { emptyTable: 'Belum ada data', zeroRecords: 'Tidak ada data yang cocok' },
    createdRow: (tr: HTMLElement, _data: any, dataIndex: number) => {
      tr.dataset.i = String(dataIndex);
      if (onReorder) tr.draggable = true;
    },
    responsive: {
      details: { type: 'inline', target: 'tr' },
    },
  });

  // Tombol aksi ditangani di fase capture agar tidak ikut memicu klik baris
  root.addEventListener(
    'click',
    (e) => {
      const t = e.target as HTMLElement;
      const btn = t.closest<HTMLButtonElement>('button[data-act]');
      if (btn) {
        e.stopPropagation();
        e.preventDefault();
        actionsByRow[Number(btn.dataset.i)]?.[Number(btn.dataset.act)]?.onClick();
        return;
      }
      const tr = t.closest<HTMLElement>('tbody tr');
      if (!tr || tr.classList.contains('child') || tr.dataset.i === undefined) return;
      // Jika ada kolom yang disembunyikan, klik baris membuka daftarnya di baris bawah.
      // Jika tidak ada, buka detail lengkap di popup.
      if (dt.responsive?.hasHidden?.()) {
        if (t.closest('td.dtr-control, th.dtr-control')) return;
        tr.querySelector<HTMLElement>('td.dtr-control, th.dtr-control')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      } else {
        onDetail(rows[Number(tr.dataset.i)]);
      }
    },
    true
  );

  // Drag untuk mengatur urutan
  if (onReorder) {
    const tbody = tableEl.querySelector('tbody')!;
    let dragFrom: number | null = null;
    tbody.addEventListener('dragstart', (e) => {
      const tr = (e.target as HTMLElement).closest<HTMLElement>('tr[data-i]');
      if (!tr) return;
      dragFrom = Number(tr.dataset.i);
      e.dataTransfer?.setData('text/plain', '');
      tr.classList.add('dragging');
    });
    tbody.addEventListener('dragover', (e) => e.preventDefault());
    tbody.addEventListener('drop', (e) => {
      e.preventDefault();
      const tr = (e.target as HTMLElement).closest<HTMLElement>('tr[data-i]');
      if (dragFrom === null || !tr) return;
      const to = Number(tr.dataset.i);
      const from = dragFrom;
      dragFrom = null;
      if (to === from) return;
      const arr = [...rows];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      onReorder(arr.map((r) => r.id));
    });
    tbody.addEventListener('dragend', () => {
      dragFrom = null;
      tbody.querySelectorAll('.dragging').forEach((el) => el.classList.remove('dragging'));
    });
  }

  return {
    setRows(r: any[], emptyMsg = 'Belum ada data') {
      rows = r;
      dt.clear();
      dt.rows.add(r);
      dt.draw();
      dt.responsive?.recalc?.();
      // Pesan saat tabel kosong (misalnya hasil pencarian tidak ada)
      if (!r.length) {
        const cell = tableEl.querySelector('tbody td');
        if (cell) cell.textContent = emptyMsg;
      }
    },
  };
}

export type { RowActionRef };
