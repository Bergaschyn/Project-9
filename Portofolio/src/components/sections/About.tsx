import { GraduationCap, MapPin, Phone, Sparkles, User } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';
import { SkeletonRows } from '../Loading';
import { usePortfolio } from '../../contexts/PortfolioContext';

export default function About() {
  const { profile, education, loading } = usePortfolio();

  if (loading) {
    return (
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <SkeletonRows count={4} />
        </div>
      </section>
    );
  }

  const facts = [
    { icon: MapPin, label: 'Lokasi', value: profile?.location || 'Rawalumbu, Kota Bekasi' },
    { icon: Phone, label: 'Telepon', value: profile?.phone || 'Belum tersedia' },
    { icon: User, label: 'Status', value: profile?.status_label || (profile?.availability ? 'Tersedia untuk peluang baru' : 'Belum tersedia') },
    {
      icon: GraduationCap,
      label: 'Pendidikan',
      value: education[0]?.degree || 'S1 Informatika · Semester 7',
    },
  ];

  return (
    <section id="profil" className="relative scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="01"
          eyebrow="Profil"
          title="Mahasiswa Informatika yang sedang menyelesaikan skripsi dengan latar belakang teknis yang kuat."
          description="Kombinasi unik antara pengembangan web, dukungan perangkat keras & jaringan, serta pengalaman memimpin tim organisasi."
        />

        <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <Reveal className="space-y-6">
            <p className="text-lg leading-relaxed text-fg/90 md:text-xl">
              {profile?.summary}
            </p>
            <p className="text-base leading-relaxed text-muted">
              Sepanjang masa kuliah di Universitas Singaperbangsa Karawang, saya membangun dasar
              teknis melalui praktik langsung: membangun dan memelihara website sekolah, mengelola
              konten digital, serta mengajar mata pelajaran Informatika. Di sisi lain, saya aktif
              terlibat dalam berbagai kepanitiaan kampus yang membentuk kemampuan memimpin,
              mengatur, serta bekerja sama tim.
            </p>

            <div className="space-y-4 pt-2">
              {(profile?.strengths || []).map((strength, i) => (
                <div key={i} className="flex gap-4 rounded-xl border border-line bg-panel p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/12 font-mono text-xs font-bold text-accent">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm leading-relaxed text-muted md:text-base">{strength}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="space-y-4">
            <div className="rounded-2xl border border-line bg-panel p-6">
              <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-fg">Fakta cepat</h3>
              <dl className="mt-5 space-y-4">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-ink-2 text-accent">
                      <fact.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                        {fact.label}
                      </dt>
                      <dd className="mt-0.5 text-sm text-fg">{fact.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-line bg-panel p-6">
              <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-fg">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                Fokus bidang
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {(profile?.focus_areas || []).map((area) => (
                  <span
                    key={area}
                    className="rounded-lg border border-line bg-ink-2 px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent/50 hover:text-fg"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
