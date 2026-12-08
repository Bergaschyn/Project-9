import { ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import Reveal from '../Reveal';
import { usePortfolio } from '../../contexts/PortfolioContext';

export default function ContactCta() {
  const { profile } = usePortfolio();
  return (
    <section className="relative overflow-hidden py-20 md:py-28">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />
      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-panel p-8 md:p-14">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/15 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-teal/12 blur-[100px]" />

            <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_0.6fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
                  Mari bekerja sama
                </p>
                <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-fg md:text-5xl">
                  Punya website yang perlu dibangun
                  <br className="hidden md:block" /> atau tim yang butuh bantuan teknis?
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
                  Saya terbuka untuk magang, proyek kolaboratif, maupun peluang IT support. Mari
                  diskusikan kebutuhan Anda.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Link
                  to="/kontak"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5"
                >
                  Kirim Pesan
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {profile?.email && <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-line px-6 py-3.5 text-sm font-semibold text-fg transition-colors hover:border-accent/60"
                >
                  <Mail className="h-4 w-4" />
                  Email Langsung
                </a>}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
