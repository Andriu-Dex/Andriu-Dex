export interface IProject {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
}

export interface ISkill {
  id: string;
  name: string;
  category: "frontend" | "backend" | "tools" | "design";
  level: "beginner" | "intermediate" | "advanced" | "expert";
  iconUrl?: string;
}

export interface IExperience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  description: string;
  technologies: string[];
}

export interface IEducation {
  id: string;
  institution: string;
  degree: string;
  startDate: string;
  endDate?: string;
  description?: string;
}

export interface IContactInfo {
  email: string;
  phone?: string;
  location: string;
  linkedIn?: string;
  github?: string;
  portfolio?: string;
}

export interface IPersonalInfo {
  name: string;
  title: string;
  description: string;
  avatarUrl: string;
  contact: IContactInfo;
}
