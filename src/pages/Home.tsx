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

    const handleVisibility = () => {
      if (!document.hidden) {
        load();
      }
    };

    window.addEventListener('wcs_projects_updated', handleSync);
    window.addEventListener('storage', handleSync);
    document.addEventListener('visibilitychange', handleVisibility);
    const interval = setInterval(() => {
      if (!document.hidden) load();
    }, 60000);

    return () => {
      mounted = false;
      window.removeEventListener('wcs_projects_updated', handleSync);
      window.removeEventListener('storage', handleSync);
      document.removeEventListener('visibilitychange', handleVisibility);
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
    <div className="min-h-screen bg-[#061B59] text-[#061B59] flex flex-col overflow-x-hidden">
      <div className="w-full bg-white pb-5 sm:pb-7">
        {/* Top Floating Header */}
        <div className="bg-gradient-to-b from-[#EDF5FF] to-[#F4F9FF] pt-1.5">
          <Header
            settings={settings}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenDirectTalk={() => setDirectTalkOpen(true)}
            onScrollToProjects={scrollToProjects}
          />
        </div>

        {/* Fixed Hero Section with Video Showcase */}
        <HeroSection onOpenDirectTalk={() => setDirectTalkOpen(true)} />

        {/* Selected Client Portfolio Carousel */}
        <ProjectsShowcase
          projects={projects}
          onSelectProject={(project) => setSelectedProject(project)}
        />

        {/* Bottom WhatsApp Consultation Banner */}
        <ContactCtaBanner settings={settings} />
      </div>

      {/* Deep Navy Footer */}
      <Footer settings={settings} />

      {/* Clicking any project logo opens Live Visit / Custom Order / WhatsApp modal */}
      <ProjectActionModal
        project={selectedProject}
        settings={settings}
        onClose={() => setSelectedProject(null)}
      />

      {/* Clicking consultation CTA opens Direct Consultation modal */}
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
