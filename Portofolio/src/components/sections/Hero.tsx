import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Download, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../contexts/PortfolioContext';

export default function Hero() {
  const { profile, projects, experiences, organizations, certifications, skills, loading } =
    usePortfolio();

  const fullName = profile?.full_name || 'Portofolio';
  const nameParts = fullName.trim().split(/\s+/);
  const lastName = nameParts.length > 1 ? nameParts.pop() : '';
  const status = profile ? (profile.status_label || (profile.availability ? 'Tersedia untuk peluang baru' : 'Belum tersedia')) : 'Status belum tersedia';
  const CODE_LINES = [
    { text: 'const profil = {', cls: 'text-muted' },
    { text: `  nama: ${JSON.stringify(fullName)},`, cls: 'text-teal' },
    { text: `  fokus: ${JSON.stringify(profile?.focus_areas ?? [])},`, cls: 'text-accent-2' },
    { text: `  status: ${JSON.stringify(status)},`, cls: 'text-teal' },
    { text: '};', cls: 'text-muted' },
  ];

  const ticker = Array.from(
    new Set([...skills.map((s) => s.name), ...(profile?.focus_areas ?? [])])
  );

  const stats = [
    { value: projects.length, label: 'Proyek Portofolio' },
    { value: experiences.length, label: 'Pengalaman Kerja' },
    { value: organizations.length, label: 'Pengalaman Organisasi' },
    { value: certifications.length, label: 'Sertifikasi' },
  ];

  return (
    <section className="relative overflow-hidden pt-28 md:pt-36">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-70" />
      <div className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-accent/12 blur-[120px]" />
      <div className="pointer-events-none absolute right-0 top-40 h-[380px] w-[380px] rounded-full bg-teal/10 blur-[130px]" />

      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 px-3.5 py-1.5 backdrop-blur"
            >
              <span className={`relative flex h-2 w-2 ${profile?.availability ? 'text-teal' : 'text-muted'}`}>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                {status}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="mt-7 font-display text-[2.6rem] font-bold leading-[1.03] tracking-tight sm:text-6xl lg:text-[4.25rem]"
            >
              {nameParts.join(' ')}
              {lastName && <><br /><span className="text-gradient">{lastName}</span></>}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16 }}
              className="mt-5 font-mono text-sm uppercase tracking-[0.22em] text-accent"
            >
              {profile?.roles || 'Web Development / Informatika / IT Support'}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.22 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg"
            >
              {profile?.summary ||
                'Mahasiswa Informatika semester 7 yang sedang menyelesaikan skripsi, dengan pengalaman mengembangkan website sekolah, mengelola konten digital, serta mengajar Informatika.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.28 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <a
                href="#proyek"
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5"
              >
                Lihat Proyek
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/kontak"
                className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-3 text-sm font-semibold text-fg transition-colors hover:border-accent/60"
              >
                Hubungi Saya
              </Link>
              <a
                href={profile?.cv_url || '/cv/bergas-cahyo-nuswantoro-cv.pdf'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl px-2 py-3 font-mono text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
              >
                <Download className="h-4 w-4" />
                Unduh CV
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.36 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-muted"
            >
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                {profile?.location || 'Rawalumbu, Kota Bekasi, Jawa Barat'}
              </span>
              <span>{profile?.email}</span>
              <span>{profile?.phone}</span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-black/50">
              <div className="flex items-center gap-2 border-b border-line bg-ink-2 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-teal/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-line" />
                <span className="ml-3 font-mono text-[11px] text-muted">profil.ts</span>
              </div>
              <div className="p-5 font-mono text-[12.5px] leading-relaxed sm:text-[13px]">
                {CODE_LINES.map((line, i) => (
                  <p key={i} className={line.cls}>
                    {line.text}
                  </p>
                ))}
                <p className="text-muted">
                  <span className="caret inline-block h-4 w-2 translate-y-0.5 bg-accent" />
                </p>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-3 -top-5 rounded-xl border border-line bg-panel px-4 py-3 shadow-xl sm:-right-6"
            >
              <p className="font-display text-2xl font-bold text-accent">{projects.length}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Proyek selesai
              </p>
            </motion.div>

            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              className="absolute -bottom-6 -left-2 rounded-xl border border-line bg-panel px-4 py-3 shadow-xl sm:-left-6"
            >
              <p className="font-display text-2xl font-bold text-teal">{organizations.length}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Organisasi
              </p>
            </motion.div>
          </motion.div>
        </div>

        <div className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:mt-28 md:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              className="bg-panel px-5 py-7"
            >
              <p className="font-display text-3xl font-bold text-fg md:text-4xl">
                {loading ? '—' : String(stat.value).padStart(2, '0')}
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-muted">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        {ticker.length > 0 && (
          <div className="mask-fade-x mt-16 overflow-hidden border-y border-line py-5">
            <div className="marquee-track gap-10">
              {[...ticker, ...ticker].map((item, i) => (
                <span
                  key={`${item}-${i}`}
                  className="flex shrink-0 items-center gap-10 font-mono text-xs uppercase tracking-[0.2em] text-muted"
                >
                  {item}
                  <span className="h-1 w-1 rounded-full bg-accent" />
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="hidden justify-center py-10 lg:flex">
          <ArrowDown className="h-5 w-5 animate-bounce text-line" />
        </div>
      </div>
    </section>
  );
}
