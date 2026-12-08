import { Briefcase, CheckCircle2 } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';
import { SkeletonRows } from '../Loading';
import { usePortfolio } from '../../contexts/PortfolioContext';

export default function ExperienceSection() {
  const { experiences, loading } = usePortfolio();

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
    <section id="pengalaman" className="relative scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="03"
          eyebrow="Pengalaman Kerja"
          title="Pengalaman teruji di bidang web sekolah, pengajaran, dan produksi."
          description="Riwayat singkat yang menunjukkan kemampuan teknis, ketelitian kerja, dan kerja sama tim di lapangan."
        />

        <div className="relative">
          <div className="absolute left-[15px] top-2 hidden h-full w-px bg-line sm:block" />
          <div className="space-y-8">
            {experiences.map((exp, index) => (
              <Reveal key={exp.id} delay={index * 0.08}>
                <div className="relative sm:pl-14">
                  <span className="absolute left-0 top-2 hidden h-8 w-8 items-center justify-center rounded-full border border-accent/40 bg-ink text-accent sm:flex">
                    <Briefcase className="h-4 w-4" />
                  </span>

                  <div className="rounded-2xl border border-line bg-panel p-6 transition-colors hover:border-accent/40 md:p-7">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                        {exp.start_date} — {exp.is_current ? 'Sekarang' : exp.end_date}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                        {exp.employment_type}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-fg md:text-2xl">
                      {exp.role}
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      {exp.company}
                      {exp.location ? ` · ${exp.location}` : ''}
                    </p>

                    <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">
                      {exp.summary}
                    </p>

                    <ul className="mt-5 space-y-2.5">
                      {exp.highlights.map((item, i) => (
                        <li key={i} className="flex gap-3 text-sm leading-relaxed text-muted">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
