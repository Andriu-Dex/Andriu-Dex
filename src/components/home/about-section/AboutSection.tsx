import React from "react";
import { IPersonalInfo, ISkill } from "@/types/portfolio";
import styles from "./AboutSection.module.css";

interface IAboutSectionProps {
  personalInfo: IPersonalInfo;
  skills: ISkill[];
}

export const AboutSection: React.FC<IAboutSectionProps> = ({
  personalInfo,
  skills,
}) => {
  const skillsByCategory = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, ISkill[]>);

  const getSkillLevelClass = (level: string): string => {
    switch (level) {
      case "expert":
        return styles.skillExpert;
      case "advanced":
        return styles.skillAdvanced;
      case "intermediate":
        return styles.skillIntermediate;
      case "beginner":
        return styles.skillBeginner;
      default:
        return styles.skillIntermediate;
    }
  };

  const getCategoryTitle = (category: string): string => {
    switch (category) {
      case "frontend":
        return "Frontend Development";
      case "backend":
        return "Backend Development";
      case "tools":
        return "Tools & Technologies";
      case "design":
        return "Design & UI/UX";
      default:
        return category;
    }
  };

  return (
    <section className={styles.aboutContainer} id="about">
      <div className={styles.aboutContent}>
        <div className={styles.aboutHeader}>
          <h2 className={styles.aboutTitle}>About Me</h2>
          <div className={styles.aboutTitleUnderline}></div>
        </div>

        <div className={styles.aboutGrid}>
          {/* Personal Info */}
          <div className={styles.aboutInfoCard}>
            <div className={styles.aboutInfoHeader}>
              <h3 className={styles.aboutInfoTitle}>Get to know me!</h3>
            </div>

            <div className={styles.aboutDescription}>
              <p className={styles.aboutText}>{personalInfo.description}</p>

              <p className={styles.aboutText}>
                I’m passionate about creating efficient, scalable, and
                user-friendly applications. I enjoy working with modern
                technologies and constantly learning new skills to stay
                up-to-date with industry trends.
              </p>

              <p className={styles.aboutText}>
                When I’m not coding, you can find me exploring new technologies,
                contributing to open-source projects, or sharing knowledge with
                the developer community.
              </p>
            </div>

            <div className={styles.aboutContactInfo}>
              <div className={styles.aboutContactItem}>
                <span className={styles.aboutContactLabel}>Location:</span>
                <span className={styles.aboutContactValue}>
                  {personalInfo.contact.location}
                </span>
              </div>

              <div className={styles.aboutContactItem}>
                <span className={styles.aboutContactLabel}>Email:</span>
                <a
                  href={`mailto:${personalInfo.contact.email}`}
                  className={styles.aboutContactLink}
                >
                  {personalInfo.contact.email}
                </a>
              </div>

              {personalInfo.contact.phone && (
                <div className={styles.aboutContactItem}>
                  <span className={styles.aboutContactLabel}>Phone:</span>
                  <a
                    href={`tel:${personalInfo.contact.phone}`}
                    className={styles.aboutContactLink}
                  >
                    {personalInfo.contact.phone}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Skills */}
          <div className={styles.aboutSkillsCard}>
            <div className={styles.aboutSkillsHeader}>
              <h3 className={styles.aboutSkillsTitle}>My Skills</h3>
            </div>

            <div className={styles.aboutSkillsContent}>
              {Object.entries(skillsByCategory).map(
                ([category, categorySkills]) => (
                  <div key={category} className={styles.aboutSkillCategory}>
                    <h4 className={styles.aboutCategoryTitle}>
                      {getCategoryTitle(category)}
                    </h4>

                    <div className={styles.aboutSkillsList}>
                      {categorySkills.map((skill) => (
                        <div key={skill.id} className={styles.aboutSkillItem}>
                          <div className={styles.aboutSkillHeader}>
                            <span className={styles.aboutSkillName}>
                              {skill.name}
                            </span>
                            <span className={styles.aboutSkillLevel}>
                              {skill.level}
                            </span>
                          </div>

                          <div className={styles.aboutSkillProgress}>
                            <div className={styles.aboutSkillProgressBg}>
                              <div
                                className={`${
                                  styles.aboutSkillProgressFill
                                } ${getSkillLevelClass(skill.level)}`}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
