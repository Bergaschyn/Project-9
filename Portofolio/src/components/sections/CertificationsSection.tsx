import { Award, BadgeCheck, Ruler } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';
import { SkeletonRows } from '../Loading';
import { usePortfolio } from '../../contexts/PortfolioContext';

const ICONS = [Ruler, BadgeCheck];

export default function CertificationsSection() {
  const { certifications, loading } = usePortfolio();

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
    <section id="sertifikasi" className="relative scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="07"
          eyebrow="Sertifikasi"
          title="Sertifikasi teknis yang melengkapi dasar kehlian saya."
        />

        <div className="grid gap-5 md:grid-cols-2">
          {certifications.map((cert, index) => {
            const Icon = ICONS[index % ICONS.length];
            return (
              <Reveal key={cert.id} delay={index * 0.1}>
                <article className="flex h-full gap-5 rounded-2xl border border-line bg-panel p-6 transition-colors hover:border-accent/40 md:p-7">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-display text-lg font-semibold tracking-tight text-fg">
                        {cert.title}
                      </h3>
                      <span className="rounded-full border border-line bg-ink-2 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
                        {cert.issue_date}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-accent">{cert.issuer}</p>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{cert.description}</p>
                    {cert.credential_id && (
                      <p className="mt-3 font-mono text-[11px] text-muted/70">
                        ID: {cert.credential_id}
                      </p>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-dashed border-line bg-panel/60 px-6 py-5">
            <Award className="h-5 w-5 shrink-0 text-teal" />
            <p className="text-sm leading-relaxed text-muted">
              Sertifikasi AutoCAD &amp; SOLIDWORKS melengkapi {' '}
              <span className="text-fg">Jurusan Teknik Komputer dan Jaringan</span> yang saya tempuh
              selama masa SMK.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
