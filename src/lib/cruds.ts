// CRUD sederhana untuk master Customer, Tipe Pekerjaan, dan Jabatan
import type { APIContext } from 'astro';
import { pool } from './db';
import { json, errJson, readBody, str, nullIfEmpty, toId, handleError } from './http';

type FieldDef = { name: string; label: string; kind?: 'text' | 'bool'; required?: boolean };

function makeCrud(table: string, fields: FieldDef[], orderBy: string) {
  const names = fields.map((f) => f.name);

  const valuesOf = (b: Record<string, any>) =>
    fields.map((f) => {
      if (f.kind === 'bool') return b[f.name] === true || b[f.name] === 'true' || b[f.name] === 'on';
      return nullIfEmpty(b[f.name]);
    });

  const missingField = (b: Record<string, any>) => fields.find((f) => f.required && !str(b[f.name]));

  return {
    async list() {
      const r = await pool.query(`SELECT id, ${names.join(', ')} FROM ${table} ORDER BY ${orderBy}`);
      return json(r.rows);
    },

    async create(ctx: APIContext) {
      const b = (await readBody(ctx.request)) ?? {};
      const m = missingField(b);
      if (m) return errJson(`${m.label} wajib diisi`);
      try {
        const placeholders = names.map((_, i) => `$${i + 1}`).join(', ');
        const r = await pool.query(
          `INSERT INTO ${table} (${names.join(', ')}) VALUES (${placeholders}) RETURNING id`,
          valuesOf(b)
        );
        return json({ id: r.rows[0].id }, 201);
      } catch (e) {
        return handleError(e);
      }
    },

    async update(ctx: APIContext) {
      const id = toId(ctx.params.id);
      if (!id) return errJson('ID tidak valid');
      const b = (await readBody(ctx.request)) ?? {};
      const m = missingField(b);
      if (m) return errJson(`${m.label} wajib diisi`);
      try {
        const sets = names.map((n, i) => `${n} = $${i + 1}`).join(', ');
        const r = await pool.query(`UPDATE ${table} SET ${sets} WHERE id = $${names.length + 1}`, [
          ...valuesOf(b),
          id,
        ]);
        if (r.rowCount === 0) return errJson('Data tidak ditemukan', 404);
        return json({ ok: true });
      } catch (e) {
        return handleError(e);
      }
    },

    async remove(ctx: APIContext) {
      const id = toId(ctx.params.id);
      if (!id) return errJson('ID tidak valid');
      try {
        const r = await pool.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
        if (r.rowCount === 0) return errJson('Data tidak ditemukan', 404);
        return json({ ok: true });
      } catch (e) {
        return handleError(e);
      }
    },
  };
}

export const customerCrud = makeCrud(
  'customer',
  [
    { name: 'nama', label: 'Nama', required: true },
    { name: 'alamat', label: 'Alamat' },
    { name: 'no_telp', label: 'No telp' },
  ],
  'nama'
);

export const tipeCrud = makeCrud('tipe_pekerjaan', [{ name: 'nama', label: 'Nama tipe', required: true }], 'nama');
