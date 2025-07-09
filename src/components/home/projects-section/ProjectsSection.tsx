"use client";

import React from "react";
import { IProject } from "@/types/portfolio";
import styles from "./ProjectsSection.module.css";

interface IProjectsSectionProps {
  projects: IProject[];
}

export const ProjectsSection: React.FC<IProjectsSectionProps> = ({
  projects,
}) => {
  const featuredProjects = projects.filter((project) => project.featured);
  const otherProjects = projects.filter((project) => !project.featured);

  const handleProjectClick = (url?: string) => {
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const ProjectCard: React.FC<{ project: IProject; featured?: boolean }> = ({
    project,
    featured = false,
  }) => (
    <div
      className={`${styles.projectCard} ${
        featured ? styles.projectCardFeatured : ""
      }`}
    >
      <div className={styles.projectImageContainer}>
        <img
          src={project.imageUrl}
          alt={project.title}
          className={styles.projectImage}
        />
        <div className={styles.projectImageOverlay}>
          <div className={styles.projectLinks}>
            {project.liveUrl && (
              <button
                onClick={() => handleProjectClick(project.liveUrl)}
                className={styles.projectOverlayButton}
                title="View Live Demo"
              >
                <svg
                  className={styles.projectLinkIcon}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </button>
            )}
            {project.githubUrl && (
              <button
                onClick={() => handleProjectClick(project.githubUrl)}
                className="project-link-btn-ps project-github-btn-ps"
                title="View Source Code"
              >
                <svg
                  className="project-link-icon-ps"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={styles.projectContent}>
        <h3 className={styles.projectName}>{project.title}</h3>
        <p className={styles.projectDescription}>{project.description}</p>

        <div className={styles.projectTechStack}>
          {project.technologies.map((tech, index) => (
            <span key={index} className={styles.projectTech}>
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <section className={styles.projectsContainer} id="projects">
      <div className={styles.projectsContent}>
        <div className={styles.projectsHeader}>
          <h2 className={styles.projectsTitle}>My Projects</h2>
          <div className={styles.projectsTitleUnderline}></div>
          <p className={styles.projectsSubtitle}>
            Here are some of my recent projects that showcase my skills and
            experience
          </p>
        </div>

        {/* Featured Projects */}
        {featuredProjects.length > 0 && (
          <div className={styles.projectsSection}>
            <h3 className={styles.projectsSectionTitle}>Featured Projects</h3>
            <div className={styles.projectsGrid}>
              {featuredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  featured={true}
                />
              ))}
            </div>
          </div>
        )}

        {/* Other Projects */}
        {otherProjects.length > 0 && (
          <div className={styles.projectsSection}>
            <h3 className={styles.projectsSectionTitle}>Other Projects</h3>
            <div className={styles.projectsGrid}>
              {otherProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        )}

        {projects.length === 0 && (
          <div className={styles.projectsEmpty}>
            <p className={styles.projectsEmptyText}>
              Projects will be showcased here soon!
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
