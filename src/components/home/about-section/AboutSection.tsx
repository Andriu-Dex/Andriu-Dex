import React from "react";
import { IPersonalInfo, ISkill } from "@/types/portfolio";
import "./AboutSection.css";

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

  const getSkillLevelWidth = (level: string): string => {
    switch (level) {
      case "expert":
        return "w-full";
      case "advanced":
        return "w-4/5";
      case "intermediate":
        return "w-3/5";
      case "beginner":
        return "w-2/5";
      default:
        return "w-1/2";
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
    <section className="about-container-as" id="about">
      <div className="about-content-as">
        <div className="about-header-as">
          <h2 className="about-title-as">About Me</h2>
          <div className="about-title-underline-as"></div>
        </div>

        <div className="about-grid-as">
          {/* Personal Info */}
          <div className="about-info-card-as">
            <div className="about-info-header-as">
              <h3 className="about-info-title-as">Get to know me!</h3>
            </div>

            <div className="about-description-as">
              <p className="about-text-as">{personalInfo.description}</p>

              <p className="about-text-as">
                I'm passionate about creating efficient, scalable, and
                user-friendly applications. I enjoy working with modern
                technologies and constantly learning new skills to stay
                up-to-date with industry trends.
              </p>

              <p className="about-text-as">
                When I'm not coding, you can find me exploring new technologies,
                contributing to open-source projects, or sharing knowledge with
                the developer community.
              </p>
            </div>

            <div className="about-contact-info-as">
              <div className="about-contact-item-as">
                <span className="about-contact-label-as">Location:</span>
                <span className="about-contact-value-as">
                  {personalInfo.contact.location}
                </span>
              </div>

              <div className="about-contact-item-as">
                <span className="about-contact-label-as">Email:</span>
                <a
                  href={`mailto:${personalInfo.contact.email}`}
                  className="about-contact-link-as"
                >
                  {personalInfo.contact.email}
                </a>
              </div>

              {personalInfo.contact.phone && (
                <div className="about-contact-item-as">
                  <span className="about-contact-label-as">Phone:</span>
                  <a
                    href={`tel:${personalInfo.contact.phone}`}
                    className="about-contact-link-as"
                  >
                    {personalInfo.contact.phone}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Skills */}
          <div className="about-skills-card-as">
            <div className="about-skills-header-as">
              <h3 className="about-skills-title-as">My Skills</h3>
            </div>

            <div className="about-skills-content-as">
              {Object.entries(skillsByCategory).map(
                ([category, categorySkills]) => (
                  <div key={category} className="about-skill-category-as">
                    <h4 className="about-category-title-as">
                      {getCategoryTitle(category)}
                    </h4>

                    <div className="about-skills-list-as">
                      {categorySkills.map((skill) => (
                        <div key={skill.id} className="about-skill-item-as">
                          <div className="about-skill-header-as">
                            <span className="about-skill-name-as">
                              {skill.name}
                            </span>
                            <span className="about-skill-level-as">
                              {skill.level}
                            </span>
                          </div>

                          <div className="about-skill-progress-as">
                            <div className="about-skill-progress-bg-as">
                              <div
                                className={`about-skill-progress-fill-as ${getSkillLevelWidth(
                                  skill.level
                                )}`}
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
