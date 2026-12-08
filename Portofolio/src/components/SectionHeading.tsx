import Reveal from './Reveal';

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}

export default function SectionHeading({ index, eyebrow, title, description }: SectionHeadingProps) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs tracking-[0.3em] text-accent">{index}</span>
        <span className="h-px w-8 bg-line" />
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-muted">{eyebrow}</span>
      </div>
      <h2 className="mt-5 max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight text-fg sm:text-4xl md:text-5xl">
        {title}
      </h2>
      {description && (
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg">{description}</p>
      )}
    </Reveal>
  );
}
