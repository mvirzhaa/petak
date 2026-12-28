CREATE TABLE twibbon (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kode text NOT NULL UNIQUE, judul text NOT NULL, caption text NOT NULL DEFAULT '',
  berkas text NOT NULL, lebar int NOT NULL, tinggi int NOT NULL,
  area jsonb NOT NULL, -- kotak lubang foto, 0..1 terhadap ukuran bingkai: {x,y,w,h}
  tampil boolean NOT NULL DEFAULT true, dipakai int NOT NULL DEFAULT 0,
  dibuat timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX twibbon_urut ON twibbon (tampil, dibuat DESC);
