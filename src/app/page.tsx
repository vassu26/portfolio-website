"use client";

import { useCallback, useState } from "react";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import HorizontalProjects from "@/components/HorizontalProjects";
import CreativeGallery from "@/components/CreativeGallery";
import About from "@/components/About";
import Observatory from "@/components/Observatory";
import Footer from "@/components/Footer";
import ProjectModal from "@/components/ProjectModal";
import { aiProjects, creativeWorks, skills, type Project } from "@/data/content";

export default function Home() {
  const [active, setActive] = useState<Project | null>(null);
  const close = useCallback(() => setActive(null), []);

  // relative/z-10 keeps content above the fixed ambient background layer
  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      <Nav />
      <main className="flex-1">
        <Hero />

        <Marquee items={skills} duration={38} />

        <HorizontalProjects
          id="work"
          kicker="Selected Work"
          title="AI Projects"
          projects={aiProjects}
          onOpen={setActive}
        />

        <CreativeGallery
          id="creative"
          kicker="Outside of Work"
          title="Creative"
          projects={creativeWorks}
          onOpen={setActive}
        />

        <About />

        <Observatory />
      </main>
      <Footer />

      <ProjectModal project={active} onClose={close} />
    </div>
  );
}
