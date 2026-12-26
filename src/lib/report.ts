// Report pekerja (hanya admin, dicek di middleware dan di sini).
// Berisi pekerjaan seorang pekerja dalam rentang tanggal jadwal, plus ringkasan dan rincian pembayaran.
// Pendapatan = biaya service + biaya tambahan per barang. Pokok = harga barang.
import type { APIContext } from 'astro';
import { pool } from './db';
import { json, errJson, toId, handleError } from './http';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type BarangRow = { nama: string; harga: number; biaya_tambahan: number; jumlah: number };

export async function listReport(ctx: APIContext) {
  if (!ctx.locals.user!.is_admin) return errJson('Hanya admin yang dapat membuka report', 403);
  const sp = ctx.url.searchParams;
  const pekerjaId = toId(sp.get('pekerja_id'));
  // Tanggal kosong berarti tanpa batas (sama seperti "Semua tanggal" di dashboard)
  const dari = sp.get('dari') || null;
  const sampai = sp.get('sampai') || null;
  if (!pekerjaId) return errJson('Pekerja wajib dipilih');
  if ((dari && !DATE_RE.test(dari)) || (sampai && !DATE_RE.test(sampai))) return errJson('Tanggal tidak valid');
  if (dari && sampai && dari > sampai) return errJson('Tanggal awal tidak boleh setelah tanggal akhir');

  try {
    const pk = await pool.query('SELECT id, nama FROM pekerja WHERE id = $1', [pekerjaId]);
    if (pk.rowCount === 0) return errJson('Pekerja tidak ditemukan', 404);

    const params: unknown[] = [pekerjaId];
    let dateSql = '';
    if (dari) {
      params.push(dari);
      dateSql += ` AND p.jadwal_at >= $${params.length}::date`;
    }
    if (sampai) {
      params.push(sampai);
      dateSql += ` AND p.jadwal_at < ($${params.length}::date + 1)`;
    }

    // Draft, dihapus, dan dibatalkan tidak dihitung dalam report
    const r = await pool.query(
      `SELECT p.id, to_char(p.jadwal_at, 'YYYY-MM-DD') AS tanggal, c.nama AS customer_nama,
         p.deskripsi, p.status, p.status_pembayaran, p.biaya_service,
         COALESCE((SELECT json_agg(json_build_object('nama', b.nama, 'harga', b.harga,
             'biaya_tambahan', b.biaya_tambahan, 'jumlah', b.jumlah) ORDER BY b.id)
           FROM pekerjaan_barang b WHERE b.pekerjaan_id = p.id), '[]'::json) AS barang
       FROM pekerjaan p
       JOIN customer c ON c.id = p.customer_id
       WHERE EXISTS (SELECT 1 FROM pekerjaan_pekerja x WHERE x.pekerjaan_id = p.id AND x.pekerja_id = $1)
         AND p.status NOT IN ('draft', 'dihapus', 'dibatalkan')
         ${dateSql}
       ORDER BY p.jadwal_at, p.id`,
      params
    );

    let totalPokok = 0;
    let totalPendapatan = 0;
    let totalNilai = 0;
    let totalBelumBayar = 0;

    const baris = r.rows.map((row: any) => {
      const service = Number(row.biaya_service);
      const barang: (BarangRow & { pokok: number; pendapatan: number })[] = (row.barang as BarangRow[]).map((b) => {
        const jumlah = Number(b.jumlah) || 1;
        const harga = Number(b.harga);
        const tambahan = Number(b.biaya_tambahan ?? 0);
        return {
          nama: b.nama,
          harga,
          biaya_tambahan: tambahan,
          jumlah,
          pokok: harga * jumlah,
          pendapatan: tambahan * jumlah,
        };
      });
      const pokok = barang.reduce((s, b) => s + b.pokok, 0);
      const pendapatan = service + barang.reduce((s, b) => s + b.pendapatan, 0);
      const nilai = service + barang.reduce((s, b) => s + (b.harga + b.biaya_tambahan) * b.jumlah, 0);

      totalPokok += pokok;
      totalPendapatan += pendapatan;
      totalNilai += nilai;
      if (row.status_pembayaran === 'belum_bayar') totalBelumBayar += nilai;

      return {
        id: row.id,
        tanggal: row.tanggal,
        customer_nama: row.customer_nama,
        deskripsi: row.deskripsi,
        status: row.status,
        status_pembayaran: row.status_pembayaran,
        biaya_service: service,
        barang,
        pokok,
        pendapatan,
        nilai,
      };
    });

    return json({
      pekerja: pk.rows[0],
      dari,
      sampai,
      ringkasan: {
        jumlah_pekerjaan: baris.length,
        total_nilai: totalNilai,
        total_pendapatan: totalPendapatan,
        total_belum_bayar: totalBelumBayar,
      },
      baris,
      total: { pokok: totalPokok, pendapatan: totalPendapatan },
    });
  } catch (e) {
    return handleError(e);
  }
}
