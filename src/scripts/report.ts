// Halaman Report pekerja (admin). Filter pekerja dan tanggal sama dengan dashboard:
// pekerja dipilih lewat combobox yang bisa dicari, tanggal lewat popup (Hari ini, Semua tanggal, Terapkan).
import { api, esc, rupiah, fmtMoney, bindCombo, openModal, closeModal, toast, todayIso, monthRange, BAYAR_LABEL, STATUS_LABEL, type Opt } from './ui';

type State = { pekerja: string; from: string; to: string };

// "2026-12-26" -> "26/12/2026"
const fmtTgl = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

// Label rentang seperti di dashboard
function rangeLabel(from: string, to: string): string {
  if (!from && !to) return 'Semua tanggal';
  if (from === to) return fmtTgl(from);
  return `${from ? fmtTgl(from) : '…'} – ${to ? fmtTgl(to) : '…'}`;
}

// Angka tanpa desimal (ribuan dipisah titik). Kosong jika null.
const num = (n: number | null) => (n === null ? '' : fmtMoney(n));

function renderReport(data: any): string {
  const groups: string[] = [];
  if (!data.baris.length) {
    groups.push(`<tbody><tr><td colspan="7" class="report-empty">Tidak ada pekerjaan pada rentang tanggal ini.</td></tr></tbody>`);
  }
  // Satu tbody per transaksi: garis tebal memisahkan transaksi, garis tipis untuk tiap detail.
  // Transaksi selang-seling diberi latar berbeda agar mudah dibaca.
  data.baris.forEach((b: any, i: number) => {
    const rows: string[] = [];
    rows.push(`
      <tr class="rp-job">
        <td>${esc(fmtTgl(b.tanggal))}</td>
        <td>${esc(b.customer_nama)}</td>
        <td>${esc(b.deskripsi ?? '')}</td>
        <td>${esc(STATUS_LABEL[b.status] ?? b.status)}</td>
        <td>${esc(BAYAR_LABEL[b.status_pembayaran] ?? b.status_pembayaran)}</td>
        <td colspan="2"></td>
      </tr>`);
    rows.push(`
      <tr class="rp-detail">
        <td colspan="5">Biaya service</td>
        <td class="num"></td>
        <td class="num">${num(b.biaya_service)}</td>
      </tr>`);
    for (const x of b.barang) {
      rows.push(`
      <tr class="rp-detail">
        <td colspan="5">${esc(x.nama)}</td>
        <td class="num">${num(x.pokok)}</td>
        <td class="num">${num(x.pendapatan)}</td>
      </tr>`);
    }
    groups.push(`<tbody class="rp-group${i % 2 ? ' rp-alt' : ''}">${rows.join('')}</tbody>`);
  });
  const t = data.total;
  const periode = rangeLabel(data.dari ?? '', data.sampai ?? '');
  return `
    <header class="rp-head">
      <h2>Laporan Pekerjaan</h2>
      <div><strong>${esc(data.pekerja.nama)}</strong></div>
      <div class="muted">Periode ${esc(periode)}</div>
    </header>
    <div class="table-wrap">
      <table class="report-table">
        <thead>
          <tr>
            <th>Tanggal</th><th>Customer</th><th>Deskripsi pekerjaan</th><th>Status</th><th>Bayar</th>
            <th class="num">Harga pokok</th><th class="num">Pendapatan</th>
          </tr>
        </thead>
        ${groups.join('')}
        <tfoot>
          <tr>
            <td colspan="5">Total</td>
            <td class="num">${num(t.pokok)}</td>
            <td class="num">${num(t.pendapatan)}</td>
          </tr>
        </tfoot>
      </table>
    </div>`;
}

export function mountReport() {
  const root = document.getElementById('rp-card')!;
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const hint = document.getElementById('rp-hint') as HTMLElement;
  const ringkasan = document.getElementById('rp-ringkasan') as HTMLElement;
  const errEl = document.getElementById('rp-error') as HTMLElement;
  const report = document.getElementById('rp-report') as HTMLElement;
  const rangeBtn = $<HTMLButtonElement>('[data-range]');

  // Default: bulan ini
  const state: State = { pekerja: '', from: monthRange(0).from, to: monthRange(0).to };

  const hideResult = () => {
    ringkasan.hidden = true;
    report.hidden = true;
    errEl.hidden = true;
  };

  async function load() {
    rangeBtn.textContent = rangeLabel(state.from, state.to);
    if (!state.pekerja) {
      hideResult();
      hint.hidden = false;
      return;
    }
    hint.hidden = true;
    try {
      const q = new URLSearchParams({ pekerja_id: state.pekerja });
      if (state.from) q.set('dari', state.from);
      if (state.to) q.set('sampai', state.to);
      const data = await api<any>('GET', `/api/report?${q}`);
      errEl.hidden = true;
      (document.getElementById('rp-jumlah') as HTMLElement).textContent = String(data.ringkasan.jumlah_pekerjaan);
      (document.getElementById('rp-nilai') as HTMLElement).textContent = rupiah(data.ringkasan.total_nilai);
      (document.getElementById('rp-belum') as HTMLElement).textContent = rupiah(data.ringkasan.total_belum_bayar);
      ringkasan.hidden = false;
      report.innerHTML = renderReport(data);
      report.hidden = false;
    } catch (e) {
      hideResult();
      errEl.textContent = (e as Error).message;
      errEl.hidden = false;
      toast((e as Error).message, false);
    }
  }

  // Popup rentang tanggal, sama seperti dashboard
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
      if (fromI.value && toI.value && fromI.value > toI.value) {
        toast('Tanggal awal tidak boleh setelah tanggal akhir', false);
        return;
      }
      state.from = fromI.value;
      state.to = toI.value;
      closeModal(true);
      load();
    });
    openModal('Tanggal dijadwalkan', body, foot);
  }

  rangeBtn.addEventListener('click', openRange);
  $('#rp-cetak').addEventListener('click', () => window.print());

  // Isi pilihan pekerja (non-admin), dengan combobox yang bisa dicari seperti di dashboard
  api<any[]>('GET', '/api/pekerja?non_admin=1')
    .then((rows) => {
      const opts: Opt[] = rows.map((r) => ({ value: r.id, label: r.nama }));
      const combo = $<HTMLElement>('[data-combo-pekerja]');
      bindCombo(combo, opts, null, (opt) => {
        state.pekerja = opt ? String(opt.value) : '';
        load();
      });
      load();
    })
    .catch((e) => {
      hideResult();
      errEl.textContent = (e as Error).message;
      errEl.hidden = false;
    });
}
