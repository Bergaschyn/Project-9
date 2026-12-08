import { GraduationCap, School } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';
import { SkeletonRows } from '../Loading';
import { usePortfolio } from '../../contexts/PortfolioContext';

export default function EducationSection() {
  const { education, loading } = usePortfolio();

  if (loading) {
    return (
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <SkeletonRows count={2} />
        </div>
      </section>
    );
  }

  return (
    <section id="pendidikan" className="relative scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="05"
          eyebrow="Pendidikan"
          title="Fondasi akademik yang menopang خلفية teknis saya."
        />

        <div className="grid gap-5 md:grid-cols-2">
          {education.map((edu, index) => (
            <Reveal key={edu.id} delay={index * 0.1}>
              <article className="group h-full rounded-2xl border border-line bg-panel p-6 transition-colors hover:border-accent/40 md:p-7">
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-ink-2 text-accent transition-colors group-hover:border-accent/50">
                    {edu.degree.includes('S1') || edu.institution.includes('Universitas') ? (
                      <GraduationCap className="h-5 w-5" />
                    ) : (
                      <School className="h-5 w-5" />
                    )}
                  </span>
                  {edu.is_current && (
                    <span className="rounded-full border border-teal/40 bg-teal/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-teal">
                      Berlangsung
                    </span>
                  )}
                </div>

                <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  {edu.start_date} — {edu.is_current ? 'Sekarang' : edu.end_date}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-fg">
                  {edu.institution}
                </h3>
                <p className="mt-1.5 text-sm text-accent">{edu.degree}</p>
                <p className="mt-4 text-sm leading-relaxed text-muted">{edu.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
