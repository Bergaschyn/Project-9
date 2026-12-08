import { Users } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';
import { SkeletonRows } from '../Loading';
import { usePortfolio } from '../../contexts/PortfolioContext';

export default function OrganizationsSection() {
  const { organizations, loading } = usePortfolio();

  if (loading) {
    return (
      <section className="border-y border-line bg-ink-2 py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <SkeletonRows count={4} />
        </div>
      </section>
    );
  }

  return (
    <section id="organisasi" className="relative scroll-mt-24 border-y border-line bg-ink-2 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="06"
          eyebrow="Pengalaman Organisasi"
          title="Delapan pengalaman memimpin dan mengoordinasikan kegiatan."
          description="Dari OUT Study hingga kepanitiaan event kampus — gaya kepemimpinan yang teruji melalui kegiatan nyata."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {organizations.map((org, index) => (
            <Reveal key={org.id} delay={index * 0.05}>
              <article className="group h-full rounded-2xl border border-line bg-panel p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/50">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-ink-2 text-teal transition-colors group-hover:border-accent/50 group-hover:text-accent">
                    <Users className="h-4 w-4" />
                  </span>
                  {org.period && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
                      {org.period}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-base font-semibold leading-snug tracking-tight text-fg">
                  {org.name}
                </h3>
                <p className="mt-2 inline-block rounded-md border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                  {org.role}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{org.description}</p>
                {org.focus && (
                  <p className="mt-3 border-t border-line pt-3 font-mono text-[11px] text-muted/80">
                    Fokus: {org.focus}
                  </p>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
