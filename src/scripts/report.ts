// Halaman Report pekerja (admin): pilih pekerja dan rentang tanggal, lalu tampilkan ringkasan dan laporan.
import { api, esc, rupiah, fmtMoney, BAYAR_LABEL, STATUS_LABEL, toast } from './ui';

type Opt = { id: number; nama: string };

const fmtTgl = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

const firstOfMonth = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-01`;
};
const todayIso = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

// Angka tanpa desimal (ribuan dipisah titik). Kosong jika null.
const num = (n: number | null) => (n === null ? '' : fmtMoney(n));

function renderReport(data: any): string {
  const rows: string[] = [];
  if (!data.baris.length) {
    rows.push(`<tr><td colspan="7" class="report-empty">Tidak ada pekerjaan pada rentang tanggal ini.</td></tr>`);
  }
  for (const b of data.baris) {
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
  }
  const t = data.total;
  return `
    <header class="rp-head">
      <h2>Laporan Pekerjaan</h2>
      <div><strong>${esc(data.pekerja.nama)}</strong></div>
      <div class="muted">Periode ${esc(fmtTgl(data.dari))} s/d ${esc(fmtTgl(data.sampai))}</div>
    </header>
    <div class="table-wrap">
      <table class="report-table">
        <thead>
          <tr>
            <th>Tanggal</th><th>Customer</th><th>Deskripsi pekerjaan</th><th>Status</th><th>Bayar</th>
            <th class="num">Harga pokok</th><th class="num">Pendapatan</th>
          </tr>
        </thead>
        <tbody>${rows.join('')}</tbody>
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
  const sel = document.getElementById('rp-pekerja') as HTMLSelectElement;
  const dari = document.getElementById('rp-dari') as HTMLInputElement;
  const sampai = document.getElementById('rp-sampai') as HTMLInputElement;
  const btn = document.getElementById('rp-tampil') as HTMLButtonElement;
  const errEl = document.getElementById('rp-error') as HTMLElement;
  const ringkasan = document.getElementById('rp-ringkasan') as HTMLElement;
  const report = document.getElementById('rp-report') as HTMLElement;

  dari.value = firstOfMonth();
  sampai.value = todayIso();

  const showError = (msg: string) => {
    errEl.textContent = msg;
    errEl.hidden = false;
    ringkasan.hidden = true;
    report.hidden = true;
  };

  async function load() {
    errEl.hidden = true;
    if (!sel.value) return showError('Pilih pekerja terlebih dahulu');
    if (!dari.value || !sampai.value) return showError('Isi tanggal awal dan tanggal akhir');
    if (dari.value > sampai.value) return showError('Tanggal awal tidak boleh setelah tanggal akhir');
    btn.disabled = true;
    try {
      const q = new URLSearchParams({ pekerja_id: sel.value, dari: dari.value, sampai: sampai.value });
      const data = await api<any>('GET', `/api/report?${q}`);
      (document.getElementById('rp-jumlah') as HTMLElement).textContent = String(data.ringkasan.jumlah_pekerjaan);
      (document.getElementById('rp-nilai') as HTMLElement).textContent = rupiah(data.ringkasan.total_nilai);
      (document.getElementById('rp-belum') as HTMLElement).textContent = rupiah(data.ringkasan.total_belum_bayar);
      ringkasan.hidden = false;
      report.innerHTML = renderReport(data);
      report.hidden = false;
    } catch (e) {
      showError((e as Error).message);
      toast((e as Error).message, false);
    } finally {
      btn.disabled = false;
    }
  }

  btn.addEventListener('click', load);
  document.getElementById('rp-cetak')!.addEventListener('click', () => window.print());

  // Isi pilihan pekerja (non-admin), lalu langsung tampilkan jika ada yang dipilih
  api<Opt[]>('GET', '/api/pekerja?non_admin=1')
    .then((rows) => {
      sel.innerHTML = `<option value="">Pilih pekerja</option>` + rows.map((r: any) => `<option value="${r.id}">${esc(r.nama)}</option>`).join('');
      if (rows.length) {
        sel.value = String(rows[0].id);
        load();
      }
    })
    .catch((e) => showError((e as Error).message));
}
