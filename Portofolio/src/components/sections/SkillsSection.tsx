import { Wrench, Users } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';
import { SkeletonRows } from '../Loading';
import { usePortfolio } from '../../contexts/PortfolioContext';

export default function SkillsSection() {
  const { skills, loading } = usePortfolio();

  if (loading) {
    return (
      <section className="border-y border-line bg-ink-2 py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <SkeletonRows count={3} />
        </div>
      </section>
    );
  }
  const technical = skills.filter((s) => s.category === 'technical');
  const professional = skills.filter((s) => s.category === 'professional');

  return (
    <section id="keahlian" className="relative scroll-mt-24 border-y border-line bg-ink-2 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="02"
          eyebrow="Keahlian"
          title="Keahlian teknis dan profesional yang saling melengkapi."
          description="Kemampuan teknis yang sudah teruji lewat pembuatan website, serta kemampuan softer yang terlihat dari pengalaman memimpin dalam organisasi kampus."
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal className="rounded-2xl border border-line bg-panel p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/12 text-accent">
                <Wrench className="h-5 w-5" />
              </span>
              <h3 className="font-display text-xl font-semibold tracking-tight">Keahlian Teknis</h3>
            </div>

            <div className="mt-7 space-y-5">
              {technical.map((skill) => (
                <div key={skill.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-sm font-medium text-fg">{skill.name}</p>
                    <p className="font-mono text-[11px] tracking-[0.15em] text-accent">
                      {skill.level}%
                    </p>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2 transition-[width] duration-1000"
                      style={{ width: `${Math.min(100, Math.max(0, skill.level))}%` }}
                    />
                  </div>
                  {skill.note && (
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{skill.note}</p>
                  )}
                </div>
              ))}
              {technical.length === 0 && (
                <p className="text-sm text-muted">Belum ada data keahlian teknis.</p>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="rounded-2xl border border-line bg-panel p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal/12 text-teal">
                <Users className="h-5 w-5" />
              </span>
              <h3 className="font-display text-xl font-semibold tracking-tight">
                Keahlian Profesional
              </h3>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {professional.map((skill) => (
                <div
                  key={skill.id}
                  className="rounded-xl border border-line bg-ink-2 p-4 transition-colors hover:border-teal/50"
                >
                  <p className="text-sm font-medium text-fg">{skill.name}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{skill.note}</p>
                </div>
              ))}
              {professional.length === 0 && (
                <p className="text-sm text-muted">Belum ada data keahlian profesional.</p>
              )}
            </div>

            <div className="mt-7 rounded-xl border border-dashed border-line bg-ink-2/60 p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal">
                Portofolio teknis
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                TypeScript · GitHub · Vercel — seluruh desain website pada portofolio dibangun dengan
                alur kerja version control dan dipublish melalui Vercel.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
