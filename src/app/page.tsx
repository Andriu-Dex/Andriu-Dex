import React from "react";
import { Layout } from "@/components/common/Layout/Layout";
import { HeroSection } from "@/components/home/hero-section/HeroSection";
import { AboutSection } from "@/components/home/about-section/AboutSection";
import { ProjectsSection } from "@/components/home/projects-section/ProjectsSection";
import { ContactSection } from "@/components/home/contact-section/ContactSection";
import { personalInfo, skills, projects } from "@/data/portfolio-data";

export default function Home() {
  return (
    <Layout contactInfo={personalInfo.contact}>
      <HeroSection personalInfo={personalInfo} />
      <AboutSection personalInfo={personalInfo} skills={skills} />
      <ProjectsSection projects={projects} />
      <ContactSection contactInfo={personalInfo.contact} />
    </Layout>
  );
}
