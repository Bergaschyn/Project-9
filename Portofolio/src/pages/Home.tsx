import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import SkillsSection from '../components/sections/SkillsSection';
import ExperienceSection from '../components/sections/ExperienceSection';
import ProjectsSection from '../components/sections/ProjectsSection';
import EducationSection from '../components/sections/EducationSection';
import OrganizationsSection from '../components/sections/OrganizationsSection';
import CertificationsSection from '../components/sections/CertificationsSection';
import ContactCta from '../components/sections/ContactCta';
import { usePortfolio } from '../contexts/PortfolioContext';
import { AlertTriangle } from 'lucide-react';

export default function Home() {
  const { error, refresh } = usePortfolio();

  return (
    <>
      {error && (
        <div className="mx-auto max-w-6xl px-5 pt-24 md:px-8">
          <div className="flex items-start gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error} <button className="underline" onClick={() => void refresh()}>Coba lagi</button></p>
          </div>
        </div>
      )}
      <Hero />
      <About />
      <SkillsSection />
      <ExperienceSection />
      <ProjectsSection />
      <EducationSection />
      <OrganizationsSection />
      <CertificationsSection />
      <ContactCta />
    </>
  );
}
