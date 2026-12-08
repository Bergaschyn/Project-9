import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-5 py-32 text-center md:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">Error 404</p>
      <h1 className="mt-5 font-display text-4xl font-bold tracking-tight md:text-6xl">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
        Alamat yang Anda buka tidak tersedia. Kembali ke beranda untuk melihat profil, proyek, dan
        pengalaman saya.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Beranda
        </Link>
        <Link
          to="/kontak"
          className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-fg transition-colors hover:border-accent/60"
        >
          Hubungi Saya
        </Link>
      </div>
    </div>
  );
}
