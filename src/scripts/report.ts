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
  const periode = rangeLabel(data.dari ?? '', data.sampai ?? '');
  const head = `
    <header class="rp-head">
      <h2>Laporan Pekerjaan</h2>
      <div><strong>${esc(data.pekerja.nama)}</strong></div>
      <div class="muted">Periode ${esc(periode)}</div>
    </header>`;
  if (!data.baris.length) return head + `<p class="report-empty">Tidak ada pekerjaan pada rentang tanggal ini.</p>`;

  // Satu tabel selebar layar. Header hanya sekali di atas. Tiap transaksi: nama customer,
  // deskripsi, baris tanggal · status · bayar, rincian menjorok, subtotal.
  const groups = data.baris.map((b: any, i: number) => {
    const lunas = b.status_pembayaran !== 'belum_bayar';
    const bayar = lunas
      ? `<span class="rp-bayar rp-lunas">${esc(BAYAR_LABEL[b.status_pembayaran] ?? b.status_pembayaran)}</span>`
      : `<span class="rp-bayar rp-belum">Belum Bayar</span>`;
    const detail: string[] = [
      `<tr class="rp-detail"><td>Biaya service</td><td class="num"></td><td class="num">${num(b.biaya_service)}</td></tr>`,
    ];
    for (const x of b.barang) {
      detail.push(`<tr class="rp-detail"><td>${esc(x.nama)}</td><td class="num">${num(x.pokok)}</td><td class="num">${num(x.pendapatan)}</td></tr>`);
    }
    return `
    <tbody class="rp-group${i % 2 ? ' rp-alt' : ''}">
      <tr class="rp-cust"><td colspan="3"><div class="rp-cust-line"><span>${esc(fmtTgl(b.tanggal))} - ${esc(b.customer_nama)}</span><span class="rp-meta"><span class="rp-st rp-st-${esc(b.status)}">${esc(STATUS_LABEL[b.status] ?? b.status)}</span> - ${bayar}</span></div></td></tr>
      <tr class="rp-desc"><td colspan="3">${esc(b.deskripsi ?? '')}</td></tr>
      ${detail.join('')}
      <tr class="rp-sub"><td>Total nilai <strong>${num(b.pokok + b.pendapatan)}</strong></td><td class="num">${num(b.pokok)}</td><td class="num">${num(b.pendapatan)}</td></tr>
    </tbody>`;
  });
  const t = data.total;
  return head + `
    <table class="rp-table">
      <thead><tr><th>Keterangan</th><th class="num">Harga pokok</th><th class="num">Pendapatan</th></tr></thead>
      ${groups.join('')}
      <tfoot><tr class="rp-total"><td>TOTAL</td><td class="num">${num(t.pokok)}</td><td class="num">${num(t.pendapatan)}</td></tr></tfoot>
    </table>`;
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
      (document.getElementById('rp-nilai') as HTMLElement).textContent = rupiah(data.ringkasan.total_pendapatan);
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
