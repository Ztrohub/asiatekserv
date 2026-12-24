/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    user: {
      id: number;
      nama: string;
      username: string;
      jabatan_nama: string;
      is_admin: boolean;
    } | null;
  }
}
