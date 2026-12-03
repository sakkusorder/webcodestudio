import React, { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { HeroSection } from '../components/HeroSection';
import { ProjectsShowcase } from '../components/ProjectsShowcase';
import { ContactCtaBanner } from '../components/ContactCtaBanner';
import { Footer } from '../components/Footer';
import { ProjectActionModal } from '../components/ProjectActionModal';
import { DirectTalkModal } from '../components/DirectTalkModal';
import { SearchModal } from '../components/SearchModal';
import {
  ShowcaseProject,
  SiteSettings,
  getCachedProjects,
  getCachedSettings,
  fetchProjectsData
} from '../data/projectsStore';

export function Home() {
  const [projects, setProjects] = useState<ShowcaseProject[]>(() => getCachedProjects());
  const [settings, setSettings] = useState<SiteSettings>(() => getCachedSettings());
  const [selectedProject, setSelectedProject] = useState<ShowcaseProject | null>(null);
  const [directTalkOpen, setDirectTalkOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const data = await fetchProjectsData();
      if (!mounted) return;
      setProjects(data.projects);
      setSettings(data.settings);
    };

    load();

    const handleSync = () => {
      setProjects(getCachedProjects());
      setSettings(getCachedSettings());
    };

    window.addEventListener('wcs_projects_updated', handleSync);
    window.addEventListener('storage', handleSync);
    const interval = setInterval(load, 10000);

    return () => {
      mounted = false;
      window.removeEventListener('wcs_projects_updated', handleSync);
      window.removeEventListener('storage', handleSync);
      clearInterval(interval);
    };
  }, []);

  const scrollToProjects = () => {
    const el = document.getElementById('projects-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#061B59] flex flex-col justify-between overflow-x-hidden">
      <div className="w-full flex-1">
        {/* Top Floating Header inside Hero Sky */}
        <div className="bg-gradient-to-b from-[#EDF5FF] to-[#F6FAFF] pt-2">
          <Header
            settings={settings}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenDirectTalk={() => setDirectTalkOpen(true)}
            onScrollToProjects={scrollToProjects}
          />
        </div>

        {/* Hero Section */}
        <HeroSection onOpenDirectTalk={() => setDirectTalkOpen(true)} />

        {/* Our Projects Logo Carousel */}
        <ProjectsShowcase
          projects={projects}
          onSelectProject={(project) => setSelectedProject(project)}
        />

        {/* Bottom WhatsApp Contact CTA Banner */}
        <ContactCtaBanner settings={settings} />
      </div>

      {/* Deep Navy Footer */}
      <Footer settings={settings} />

      {/* Clicking any project logo opens Open Website / Order / Direct Talk modal */}
      <ProjectActionModal
        project={selectedProject}
        settings={settings}
        onClose={() => setSelectedProject(null)}
      />

      {/* Clicking "কথা বলুন আমাদের সাথে" opens Direct Talk modal */}
      <DirectTalkModal
        isOpen={directTalkOpen}
        settings={settings}
        onClose={() => setDirectTalkOpen(false)}
      />

      {/* Search modal for finding projects */}
      <SearchModal
        isOpen={searchOpen}
        projects={projects}
        onClose={() => setSearchOpen(false)}
        onSelectProject={(project) => setSelectedProject(project)}
        onOpenDirectTalk={() => setDirectTalkOpen(true)}
      />
    </div>
  );
}
