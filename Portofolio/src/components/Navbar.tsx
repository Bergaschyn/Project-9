import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Github, Mail, Menu, X } from 'lucide-react';
import { usePortfolio } from '../contexts/PortfolioContext';

const SECTIONS = [
  { id: 'profil', label: 'Profil' },
  { id: 'keahlian', label: 'Keahlian' },
  { id: 'proyek', label: 'Proyek' },
  { id: 'pengalaman', label: 'Pengalaman' },
  { id: 'pendidikan', label: 'Pendidikan' },
  { id: 'organisasi', label: 'Organisasi' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { profile } = usePortfolio();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(false));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const goSection = (id: string) => {
    setOpen(false);
    if (pathname === '/' && window.location.hash === `#${id}`) {
      document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
    } else navigate({pathname:'/',hash:`#${id}`});
  };

  const github = profile?.github;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-line bg-ink/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:h-20 md:px-8">
        <Link to="/" className="group flex items-center gap-3" aria-label="Beranda">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-panel font-mono text-sm font-bold text-accent transition-colors group-hover:border-accent/60">
            BC
          </span>
          <span className="hidden font-display text-sm font-semibold tracking-tight text-fg sm:block">
            {profile?.full_name || 'Portofolio'}
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              onClick={() => goSection(section.id)}
              className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-fg"
            >
              {section.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {github && <a
            href={github}
            target="_blank"
            rel="noreferrer"
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-accent/60 hover:text-fg sm:flex"
            aria-label="GitHub"
          >
            <Github className="h-4 w-4" />
          </a>}
          <Link
            to="/kontak"
            className="hidden items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            <Mail className="h-4 w-4" />
            Hubungi Saya
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-fg lg:hidden"
            aria-label="Buka menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-line bg-ink shadow-2xl lg:hidden"
          >
            <div className="space-y-1 px-5 py-4">
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  onClick={() => goSection(section.id)}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-sm text-muted transition-colors hover:bg-panel hover:text-fg"
                >
                  {section.label}
                </button>
              ))}
              <Link
                to="/kontak"
                className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink"
              >
                <Mail className="h-4 w-4" />
                Hubungi Saya
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
