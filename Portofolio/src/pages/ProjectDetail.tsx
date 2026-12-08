import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Github, Layers } from 'lucide-react';
import { motion } from 'framer-motion';
import Reveal from '../components/Reveal';
import { Spinner } from '../components/Loading';
import { usePortfolio } from '../contexts/PortfolioContext';

export default function ProjectDetail() {
  const { slug } = useParams();
  const { projects, loading, failed, refresh } = usePortfolio();

  if (loading) return <Spinner label="Memuat detail proyek" />;

  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];

  if (!project && failed.includes('projects')) return <div className="px-5 py-32 text-center">Data proyek gagal dimuat. <button className="underline text-accent" onClick={()=>void refresh()}>Coba lagi</button></div>;

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-32 text-center md:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">404</p>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-4xl">
          Proyek tidak ditemukan
        </h1>
        <p className="mt-4 text-muted">
          Proyek yang Anda cari mungkin sudah dipindahkan atau tidak tersedia.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const meta = [
    { label: 'Klien / Institusi', value: project.client },
    { label: 'Peran', value: project.role },
    { label: 'Tahun', value: project.year },
    { label: 'Kategori', value: project.category },
  ].filter((m) => m.value);

  return (
    <article className="pb-24 pt-28 md:pt-32">
      <div className="mx-auto max-w-5xl px-5 md:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          Semua proyek
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mt-7"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              {project.category}
            </span>
            {project.featured && (
              <span className="rounded-full border border-teal/40 bg-teal/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-teal">
                Proyek pilihan
              </span>
            )}
          </div>

          <h1 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight md:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
            {project.subtitle}
          </p>
        </motion.div>

        <Reveal className="mt-10">
          <div className="overflow-hidden rounded-2xl border border-line bg-panel">
            <img
              src={project.image_url}
              alt={project.title}
              className="w-full object-cover"
            />
          </div>
        </Reveal>

        {meta.length > 0 && (
          <Reveal delay={0.05}>
            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
              {meta.map((item) => (
                <div key={item.label} className="bg-panel px-5 py-6">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                    {item.label}
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-fg">{item.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
          <Reveal>
            <h2 className="font-display text-2xl font-semibold tracking-tight">Tentang proyek</h2>
            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted">
              {project.description}
            </p>

            {project.features.length > 0 && (
              <>
                <h3 className="mt-10 font-display text-xl font-semibold tracking-tight">
                  Fitur & ruang lingkup
                </h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {project.features.map((feature, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 rounded-xl border border-line bg-panel px-4 py-3 text-sm leading-relaxed text-muted"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Reveal>

          <Reveal delay={0.1}>
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-panel p-6">
                <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-fg">
                  <Layers className="h-4 w-4 text-accent" />
                  Stack teknologi
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-line bg-ink-2 px-3 py-1.5 font-mono text-xs text-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-panel p-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-fg">Tautan</h3>
                <div className="mt-4 space-y-2.5">
                  {project.demo_url && (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-line bg-ink-2 px-4 py-3 text-sm text-fg transition-colors hover:border-accent/60"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ExternalLink className="h-4 w-4 text-accent" />
                        Demo Vercel
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted" />
                    </a>
                  )}
                  {project.repo_url && (
                    <a
                      href={project.repo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-line bg-ink-2 px-4 py-3 text-sm text-fg transition-colors hover:border-accent/60"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Github className="h-4 w-4 text-accent" />
                        Repositori GitHub
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted" />
                    </a>
                  )}
                  {!project.demo_url && !project.repo_url && (
                    <p className="text-sm text-muted">Tautan proyek belum dipublikasikan.</p>
                  )}
                </div>
              </div>

              <Link
                to="/kontak"
                className="block rounded-2xl border border-accent/40 bg-accent/10 p-6 transition-colors hover:bg-accent/15"
              >
                <p className="font-display text-lg font-semibold tracking-tight text-fg">
                  Tertarik dengan proyek ini?
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Kirim pesan untuk membahas proyek ini atau meminta tautan demo.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-accent">
                  Hubungi saya
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-2">
          <Link
            to={`/proyek/${prev.slug}`}
            className="group rounded-2xl border border-line bg-panel p-6 transition-colors hover:border-accent/50"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              < ArrowLeft className="mr-1 inline h-3.5 w-3.5" /> Proyek sebelumnya
            </p>
            <p className="mt-2 font-display text-lg font-semibold tracking-tight text-fg">
              {prev.title}
            </p>
          </Link>
          <Link
            to={`/proyek/${next.slug}`}
            className="group rounded-2xl border border-line bg-panel p-6 text-right transition-colors hover:border-accent/50"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              Proyek berikutnya <ArrowRight className="ml-1 inline h-3.5 w-3.5" />
            </p>
            <p className="mt-2 font-display text-lg font-semibold tracking-tight text-fg">
              {next.title}
            </p>
          </Link>
        </div>
      </div>
    </article>
  );
}
