import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';
import ProjectCard from '../ProjectCard';
import { SkeletonCards } from '../Loading';
import { usePortfolio } from '../../contexts/PortfolioContext';

export default function ProjectsSection() {
  const { projects, loading } = usePortfolio();
  const [filter, setFilter] = useState('Semua');

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category).filter(Boolean));
    return ['Semua', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(
    () => (filter === 'Semua' ? projects : projects.filter((p) => p.category === filter)),
    [projects, filter]
  );

  return (
    <section id="proyek" className="relative scroll-mt-24 border-y border-line bg-ink-2 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          index="04"
          eyebrow="Portofolio Proyek"
          title={`${projects.length} proyek website yang saya bangun dan publikasikan.`}
          description="Jelajahi proyek portofolio dan detail teknologi yang digunakan."
        />

        <Reveal className="mb-10 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`rounded-lg border px-4 py-2 text-sm transition-colors ${
                filter === category
                  ? 'border-accent bg-accent/12 text-accent'
                  : 'border-line bg-panel text-muted hover:border-accent/40 hover:text-fg'
              }`}
            >
              {category}
            </button>
          ))}
        </Reveal>

        {loading ? (
          <SkeletonCards count={4} />
        ) : (
          <motion.div layout className="grid gap-5 sm:grid-cols-2">
            {filtered.map((project, i) => (
              <Reveal key={project.id} delay={i * 0.05}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </motion.div>
        )}

        {!loading && filtered.length === 0 && (
          <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
            Belum ada proyek pada kategori ini.
          </p>
        )}
      </div>
    </section>
  );
}
