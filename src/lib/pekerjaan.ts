// Handler Pekerjaan. Admin: penuh. Pekerja non-admin: hanya pekerjaan yang ditugaskan,
// dan hanya bisa mengubah status, waktu selesai, dan keterangan pekerja.
import type { APIContext } from 'astro';
import type { PoolClient } from 'pg';
import { pool } from './db';
import { json, errJson, readBody, str, nullIfEmpty, toId, handleError, HttpError } from './http';

const STATUS = ['draft', 'dijadwalkan', 'dibatalkan', 'selesai', 'problem'];
const BAYAR = ['belum_bayar', 'transfer', 'tunai'];

type Barang = { nama: string; harga: number; biaya_tambahan: number; jumlah: number };
type Job = {
  customer_id: number;
  tipe_pekerjaan_id: number;
  deskripsi: string | null;
  status: string;
  ref_pekerjaan_id: number | null;
  jadwal_at: string | null;
  selesai_at: string | null;
  keterangan_pekerja: string | null;
  biaya_service: number;
  status_pembayaran: string;
  pekerja_ids: number[];
  barang: Barang[];
};

function parseBarang(v: unknown): Barang[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((x: any) => ({
      nama: str(x?.nama),
      harga: Math.max(0, Number(x?.harga) || 0),
      // Biaya tambahan opsional: ikut dikenakan ke pelanggan
      biaya_tambahan: Math.max(0, Number(x?.biaya_tambahan) || 0),
      // Qty tidak ditampilkan lagi di form; selalu 1
      jumlah: 1,
    }))
    .filter((x) => x.nama);
}

function parseFull(b: any): { error: string } | { data: Job } {
  const customerId = toId(b.customer_id);
  const tipeId = toId(b.tipe_pekerjaan_id);
  if (!customerId || !tipeId) return { error: 'Customer dan jenis pekerjaan wajib dipilih' };
  const inputStatus = str(b.status);
  if (!STATUS.includes(inputStatus)) return { error: 'Status pekerjaan tidak valid' };
  const bayar = str(b.status_pembayaran);
  if (!BAYAR.includes(bayar)) return { error: 'Status pembayaran tidak valid' };
  if (!str(b.deskripsi)) return { error: 'Deskripsi pekerjaan wajib diisi' };
  const pekerjaIds = Array.isArray(b.pekerja_ids)
    ? [...new Set(b.pekerja_ids.map(toId).filter((x: number | null): x is number => x !== null))]
    : [];
  const jadwal = str(b.jadwal_at);
  // Selesai dan problem wajib punya pekerja dan tanggal jadwal
  if ((inputStatus === 'selesai' || inputStatus === 'problem') && (!pekerjaIds.length || !jadwal))
    return { error: 'Pekerjaan berstatus selesai atau problem harus memiliki pekerja dan tanggal dijadwalkan' };
  // Tanpa pekerja atau tanggal, status otomatis draft. Dengan keduanya, draft menjadi dijadwalkan.
  // Dibatalkan tidak diubah.
  let status = inputStatus;
  if (inputStatus === 'dijadwalkan' || inputStatus === 'draft') {
    status = pekerjaIds.length && jadwal ? 'dijadwalkan' : 'draft';
  }
  return {
    data: {
      customer_id: customerId,
      tipe_pekerjaan_id: tipeId,
      deskripsi: nullIfEmpty(b.deskripsi),
      status,
      ref_pekerjaan_id: toId(b.ref_pekerjaan_id),
      jadwal_at: jadwal || null,
      selesai_at: nullIfEmpty(b.selesai_at),
      keterangan_pekerja: nullIfEmpty(b.keterangan_pekerja),
      biaya_service: Math.max(0, Number(b.biaya_service) || 0),
      status_pembayaran: bayar,
      pekerja_ids: pekerjaIds,
      barang: parseBarang(b.barang),
    },
  };
}

// Pekerja non-admin: boleh ubah status, pembayaran, biaya service, barang, waktu selesai, dan keterangan
function parseWorker(b: any): { error: string } | { data: { status: string; status_pembayaran: string; biaya_service: number; barang: Barang[]; selesai_at: string | null; keterangan_pekerja: string | null } } {
  const status = str(b.status);
  if (!STATUS.includes(status) || status === 'draft') return { error: 'Status pekerjaan tidak valid' };
  const bayar = str(b.status_pembayaran);
  if (!BAYAR.includes(bayar)) return { error: 'Status pembayaran tidak valid' };
  return {
    data: {
      status,
      status_pembayaran: bayar,
      biaya_service: Math.max(0, Number(b.biaya_service) || 0),
      barang: parseBarang(b.barang),
      selesai_at: nullIfEmpty(b.selesai_at),
      keterangan_pekerja: nullIfEmpty(b.keterangan_pekerja),
    },
  };
}

const SELECT_SQL = `
  SELECT p.id, p.customer_id, p.tipe_pekerjaan_id, p.deskripsi, p.status, p.ref_pekerjaan_id,
    to_char(p.jadwal_at, 'YYYY-MM-DD"T"HH24:MI') AS jadwal_at,
    to_char(p.selesai_at, 'YYYY-MM-DD"T"HH24:MI') AS selesai_at,
    p.keterangan_pekerja, p.biaya_service, p.status_pembayaran,
    c.nama AS customer_nama, c.alamat AS customer_alamat, c.no_telp AS customer_telp,
    t.nama AS tipe_nama,
    COALESCE((SELECT json_agg(json_build_object('id', pk.id, 'nama', pk.nama, 'warna', jb.warna) ORDER BY jb.urutan, pk.nama)
      FROM pekerjaan_pekerja pp JOIN pekerja pk ON pk.id = pp.pekerja_id JOIN jabatan jb ON jb.id = pk.jabatan_id
      WHERE pp.pekerjaan_id = p.id), '[]'::json) AS pekerja,
    COALESCE((SELECT json_agg(json_build_object('nama', b.nama, 'harga', b.harga, 'biaya_tambahan', b.biaya_tambahan, 'jumlah', b.jumlah) ORDER BY b.id)
      FROM pekerjaan_barang b WHERE b.pekerjaan_id = p.id), '[]'::json) AS barang
  FROM pekerjaan p
  JOIN customer c ON c.id = p.customer_id
  JOIN tipe_pekerjaan t ON t.id = p.tipe_pekerjaan_id
`;

function toRow(r: any) {
  const pekerja: { id: number; nama: string }[] = r.pekerja;
  const barang: Barang[] = r.barang;
  // Yang dikenakan ke pelanggan = harga + biaya tambahan, dikali jumlah
  const biayaBarang = barang.reduce((s, b) => s + (Number(b.harga) + Number(b.biaya_tambahan ?? 0)) * Number(b.jumlah), 0);
  const biayaService = Number(r.biaya_service);
  return {
    ...r,
    biaya_service: biayaService,
    pekerja_ids: pekerja.map((p) => p.id),
    pekerja_nama: pekerja.map((p) => p.nama).join(', '),
    biaya_barang: biayaBarang,
    total: biayaService + biayaBarang,
  };
}

async function saveRelations(client: PoolClient, id: number, j: Job) {
  await client.query('DELETE FROM pekerjaan_pekerja WHERE pekerjaan_id = $1', [id]);
  for (const pid of j.pekerja_ids) {
    await client.query('INSERT INTO pekerjaan_pekerja (pekerjaan_id, pekerja_id) VALUES ($1, $2)', [id, pid]);
  }
  await client.query('DELETE FROM pekerjaan_barang WHERE pekerjaan_id = $1', [id]);
  for (const b of j.barang) {
    await client.query(
      'INSERT INTO pekerjaan_barang (pekerjaan_id, nama, harga, biaya_tambahan, jumlah) VALUES ($1, $2, $3, $4, $5)',
      [id, b.nama, b.harga, b.biaya_tambahan, b.jumlah]
    );
  }
}

export async function listPekerjaan(ctx: APIContext) {
  const user = ctx.locals.user!;
  const params: unknown[] = [];
  let where = '';
  if (!user.is_admin) {
    params.push(user.id);
    // Pekerja hanya melihat pekerjaan yang ditugaskan dan tidak berstatus draft
    where = `WHERE p.status NOT IN ('draft', 'dihapus') AND EXISTS (SELECT 1 FROM pekerjaan_pekerja x WHERE x.pekerjaan_id = p.id AND x.pekerja_id = $1)`;
  }
  try {
    const r = await pool.query(`${SELECT_SQL} ${where} ORDER BY p.id DESC`, params);
    return json(r.rows.map(toRow));
  } catch (e) {
    return handleError(e);
  }
}

export async function createPekerjaan(ctx: APIContext) {
  if (!ctx.locals.user!.is_admin) return errJson('Hanya admin yang dapat menambah pekerjaan', 403);
  const p = parseFull((await readBody(ctx.request)) ?? {});
  if ('error' in p) return errJson(p.error);
  const j = p.data;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const r = await client.query(
      `INSERT INTO pekerjaan (customer_id, tipe_pekerjaan_id, deskripsi, status, ref_pekerjaan_id, jadwal_at,
         selesai_at, keterangan_pekerja, biaya_service, status_pembayaran)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [
        j.customer_id,
        j.tipe_pekerjaan_id,
        j.deskripsi,
        j.status,
        j.ref_pekerjaan_id,
        j.jadwal_at,
        j.selesai_at,
        j.keterangan_pekerja,
        j.biaya_service,
        j.status_pembayaran,
      ]
    );
    const id = r.rows[0].id as number;
    await saveRelations(client, id, j);
    await client.query('COMMIT');
    return json({ id }, 201);
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    return handleError(e);
  } finally {
    client.release();
  }
}

export async function updatePekerjaan(ctx: APIContext) {
  const id = toId(ctx.params.id);
  if (!id) return errJson('ID tidak valid');
  const user = ctx.locals.user!;
  const b = (await readBody(ctx.request)) ?? {};
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const cur = await client.query('SELECT status, jadwal_at FROM pekerjaan WHERE id = $1', [id]);
    if (cur.rowCount === 0) throw new HttpError(404, 'Pekerjaan tidak ditemukan');
    // Pekerjaan yang sudah dihapus hanya bisa dilihat
    if (cur.rows[0].status === 'dihapus') throw new HttpError(400, 'Pekerjaan yang sudah dihapus tidak bisa diubah');
    if (user.is_admin) {
      const p = parseFull(b);
      if ('error' in p) throw new HttpError(400, p.error);
      const j = p.data;
      const r = await client.query(
        `UPDATE pekerjaan SET customer_id = $1, tipe_pekerjaan_id = $2, deskripsi = $3, status = $4,
           ref_pekerjaan_id = $5, jadwal_at = $6, selesai_at = $7, keterangan_pekerja = $8,
           biaya_service = $9, status_pembayaran = $10
         WHERE id = $11`,
        [
          j.customer_id,
          j.tipe_pekerjaan_id,
          j.deskripsi,
          j.status,
          j.ref_pekerjaan_id,
          j.jadwal_at,
          j.selesai_at,
          j.keterangan_pekerja,
          j.biaya_service,
          j.status_pembayaran,
          id,
        ]
      );
      if (r.rowCount === 0) throw new HttpError(404, 'Pekerjaan tidak ditemukan');
      await saveRelations(client, id, j);
    } else {
      const own = await client.query(
        `SELECT 1 FROM pekerjaan p JOIN pekerjaan_pekerja x ON x.pekerjaan_id = p.id
         WHERE p.id = $1 AND x.pekerja_id = $2 AND p.status NOT IN ('draft', 'dihapus')`,
        [id, user.id]
      );
      if (own.rowCount === 0) throw new HttpError(404, 'Pekerjaan tidak ditemukan');
      const w = parseWorker(b);
      if ('error' in w) throw new HttpError(400, w.error);
      const d = w.data;
      if ((d.status === 'selesai' || d.status === 'problem') && !cur.rows[0].jadwal_at)
        throw new HttpError(400, 'Pekerjaan yang belum dijadwalkan tidak bisa diselesaikan');
      await client.query(
        `UPDATE pekerjaan SET status = $1, status_pembayaran = $2, biaya_service = $3,
           selesai_at = $4, keterangan_pekerja = $5 WHERE id = $6`,
        [d.status, d.status_pembayaran, d.biaya_service, d.selesai_at, d.keterangan_pekerja, id]
      );
      await client.query('DELETE FROM pekerjaan_barang WHERE pekerjaan_id = $1', [id]);
      for (const bar of d.barang) {
        await client.query(
          'INSERT INTO pekerjaan_barang (pekerjaan_id, nama, harga, biaya_tambahan, jumlah) VALUES ($1, $2, $3, $4, $5)',
          [id, bar.nama, bar.harga, bar.biaya_tambahan, bar.jumlah]
        );
      }
    }
    await client.query('COMMIT');
    return json({ ok: true });
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    return handleError(e);
  } finally {
    client.release();
  }
}

export async function removePekerjaan(ctx: APIContext) {
  if (!ctx.locals.user!.is_admin) return errJson('Hanya admin yang dapat menghapus pekerjaan', 403);
  const id = toId(ctx.params.id);
  if (!id) return errJson('ID tidak valid');
  try {
    // Hapus lunak: status menjadi dihapus dan pekerjaan hanya bisa dilihat
    const r = await pool.query("UPDATE pekerjaan SET status = 'dihapus' WHERE id = $1 AND status <> 'dihapus'", [id]);
    if (r.rowCount === 0) return errJson('Data tidak ditemukan', 404);
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
