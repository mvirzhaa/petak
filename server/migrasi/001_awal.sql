CREATE TABLE pengguna (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL, email text NOT NULL, sandi text NOT NULL,
  peran text NOT NULL DEFAULT 'pengguna' CHECK (peran IN ('pengguna','admin')),
  aktif boolean NOT NULL DEFAULT true, versi_sesi int NOT NULL DEFAULT 1,
  dibuat timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX pengguna_email ON pengguna (lower(email));
CREATE TABLE aset (
  pengguna uuid NOT NULL REFERENCES pengguna ON DELETE CASCADE,
  id text NOT NULL, berkas text NOT NULL, tipe text NOT NULL, ukuran int NOT NULL,
  dibuat timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (pengguna, id)
);
CREATE TABLE proyek (
  pengguna uuid NOT NULL REFERENCES pengguna ON DELETE CASCADE,
  id text NOT NULL, judul text NOT NULL, mode text NOT NULL, doc jsonb NOT NULL,
  aset text[] NOT NULL DEFAULT '{}', thumb text NOT NULL DEFAULT '',
  dibuat timestamptz NOT NULL DEFAULT now(), diubah timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (pengguna, id)
);
CREATE INDEX proyek_urut ON proyek (pengguna, diubah DESC);
CREATE TABLE paket (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jenis text NOT NULL CHECK (jenis IN ('stiker','latar','font')), nama text NOT NULL,
  tampil boolean NOT NULL DEFAULT true, urutan int NOT NULL DEFAULT 0, dibuat timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE paket_item (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paket uuid NOT NULL REFERENCES paket ON DELETE CASCADE, nama text NOT NULL, berkas text NOT NULL, tipe text NOT NULL, urutan int NOT NULL DEFAULT 0
);
CREATE INDEX paket_item_paket ON paket_item (paket, urutan);
CREATE TABLE pemakaian (
  hari date NOT NULL DEFAULT current_date, jenis text NOT NULL, jumlah int NOT NULL DEFAULT 0, PRIMARY KEY (hari, jenis)
);
