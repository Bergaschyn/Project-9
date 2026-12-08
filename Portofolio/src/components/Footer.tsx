import { Link } from 'react-router-dom';
import { Github, Mail, MapPin, Phone } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';

export default function Footer() {
  const { profile } = usePortfolio();

  return (
    <footer className="border-t border-line bg-ink-2">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-panel font-mono text-sm font-bold text-accent">
              {profile?.full_name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'BC'}
            </span>
            <span className="font-display text-base font-semibold tracking-tight">
              {profile?.full_name || 'Portofolio'}
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            {profile?.tagline ||
              'Mahasiswa Informatika yang berfokus pada pengembangan web, pengelolaan konten digital, dan dukungan teknis.'}
          </p>
        </div>

        <div>
          <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-fg">Navigasi</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>
              <Link to="/" className="transition-colors hover:text-accent">
                Beranda
              </Link>
            </li>
            <li>
              <Link to="/kontak" className="transition-colors hover:text-accent">
                Kontak
              </Link>
            </li>
            <li>
              <a
                href={profile?.cv_url || '/cv/bergas-cahyo-nuswantoro-cv.pdf'}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-accent"
              >
                Unduh CV (PDF)
              </a>
            </li>
            <li>
              <Link to="/admin" className="transition-colors hover:text-accent">
                Kelola Portofolio
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-fg">Kontak</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>{profile?.location || 'Belum tersedia'}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              {profile?.phone ? <a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`} className="hover:text-fg">{profile.phone}</a> : <span>Belum tersedia</span>}
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              {profile?.email ? <a href={`mailto:${profile.email}`} className="break-all hover:text-fg">{profile.email}</a> : <span>Belum tersedia</span>}
            </li>
            <li className="flex items-start gap-2.5">
              <Github className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              {profile?.github ? <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-fg"
              >
                {profile.github.replace('https://', '')}
              </a> : <span>Belum tersedia</span>}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-muted md:flex-row md:px-8">
          <p>
            © {new Date().getFullYear()} {profile?.full_name || 'Portofolio'}. Seluruh
            hak dilindungi.
          </p>
          <p className="font-mono">Dibangun dengan React · TypeScript · MySQL</p>
        </div>
      </div>
    </footer>
  );
}
