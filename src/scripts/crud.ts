// Halaman master generik: tabel + cari + tambah/ubah/hapus lewat popup
import { api, esc, toast, openForm, openDetail, mountTable, confirmDialog, type Col, type Field, type RowAction } from './ui';

export type Helpers = {
  create: (values: Record<string, any>) => void;
  reload: () => Promise<void>;
};

export type CrudConfig = {
  root: HTMLElement;
  endpoint: string;
  title: string;
  columns: Col[];
  fields: Field[];
  // 'admin' (default): tambah, ubah, hapus. 'worker': hanya ubah field workerEdit.
  mode?: 'admin' | 'worker';
  detail?: (row: any) => { label: string; value: string }[];
  rowActions?: (row: any, h: Helpers) => RowAction[];
  searchPlaceholder?: string;
  // Jika diisi, baris bisa di-drag untuk mengatur urutan lewat endpoint `${endpoint}/reorder`
  sortable?: boolean;
};

const searchText = (r: any) =>
  Object.values(r)
    .map((v) => (typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v ?? '')))
    .join(' ')
    .toLowerCase();

export function mountCrud(cfg: CrudConfig) {
  const admin = (cfg.mode ?? 'admin') === 'admin';
  cfg.root.innerHTML = `
    <div class="toolbar">
      <input class="input search" type="search" placeholder="${esc(cfg.searchPlaceholder ?? 'Cari...')}" aria-label="Cari">
      ${admin ? `<button class="btn btn-primary" type="button" data-add>+ Tambah ${esc(cfg.title)}</button>` : ''}
    </div>
    ${cfg.sortable ? '<p class="muted hint">Geser baris untuk mengatur urutan.</p>' : ''}
    <div data-table></div>
    <p class="muted count" data-count></p>`;

  const tableRoot = cfg.root.querySelector<HTMLElement>('[data-table]')!;
  const countEl = cfg.root.querySelector<HTMLElement>('[data-count]')!;
  let all: any[] = [];
  let query = '';

  const detailRows =
    cfg.detail ??
    ((row: any) =>
      cfg.columns.map((c) => ({
        label: c.label,
        value: c.render ? c.render(row) : esc(row[c.key] ?? '-'),
      })));

  async function openEditor(row: any | null, preset?: Record<string, any>) {
    const isEdit = !!row;
    let fields = cfg.fields.filter((f) => admin || f.workerEdit);
    if (isEdit) fields = fields.map((f) => (f.type === 'password' ? { ...f, required: false } : f));
    const values = row ? { ...row } : { ...(preset ?? {}) };
    await openForm({
      title: `${isEdit ? 'Ubah' : 'Tambah'} ${cfg.title}`,
      fields,
      values,
      isEdit,
      onSubmit: async (data) => {
        if (isEdit) await api('PUT', `${cfg.endpoint}/${row.id}`, data);
        else await api('POST', cfg.endpoint, data);
        toast(isEdit ? 'Perubahan disimpan' : `${cfg.title} ditambahkan`);
        await load();
      },
    });
  }

  async function removeRow(row: any) {
    const ok = await confirmDialog(`Hapus ${cfg.title}?`, 'Data yang dihapus tidak bisa dikembalikan.', 'Hapus', true);
    if (!ok) return;
    try {
      await api('DELETE', `${cfg.endpoint}/${row.id}`);
      toast(`${cfg.title} dihapus`);
      await load();
    } catch (e) {
      toast((e as Error).message, false);
    }
  }

  async function reorder(ids: any[]) {
    // Urutan hanya bisa diatur saat semua data tampil (tanpa pencarian)
    if (query.trim()) return toast('Hapus pencarian dulu untuk mengatur urutan', false);
    try {
      await api('POST', `${cfg.endpoint}/reorder`, { ids });
      toast('Urutan disimpan');
      await load();
    } catch (e) {
      toast((e as Error).message, false);
    }
  }

  const helpers: Helpers = {
    create: (values) => openEditor(null, values),
    reload: load,
  };

  function actionsFor(row: any): RowAction[] {
    const list: RowAction[] = [];
    if (cfg.rowActions) list.push(...cfg.rowActions(row, helpers));
    list.push({ label: 'Ubah', onClick: () => openEditor(row) });
    if (admin) list.push({ label: 'Hapus', cls: 'btn-danger', onClick: () => removeRow(row) });
    return list;
  }

  const table = mountTable({
    root: tableRoot,
    columns: cfg.columns,
    rowActions: actionsFor,
    onDetail: (row) => openDetail(`Detail ${cfg.title}`, detailRows(row), actionsFor(row)),
    onReorder: cfg.sortable && admin ? reorder : undefined,
  });

  function render() {
    const q = query.trim().toLowerCase();
    const rows = q ? all.filter((r) => searchText(r).includes(q)) : all;
    table.setRows(rows, query.trim() ? 'Tidak ada data yang cocok' : 'Belum ada data');
    countEl.textContent = `${rows.length} data`;
  }

  async function load() {
    all = await api<any[]>('GET', cfg.endpoint);
    render();
  }

  cfg.root.querySelector<HTMLInputElement>('.search')!.addEventListener('input', (e) => {
    query = (e.target as HTMLInputElement).value;
    render();
  });
  cfg.root.querySelector<HTMLButtonElement>('[data-add]')?.addEventListener('click', () => openEditor(null));

  load().catch((e) => toast((e as Error).message, false));
}
