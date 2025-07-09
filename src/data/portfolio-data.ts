import {
  IPersonalInfo,
  IProject,
  ISkill,
  IExperience,
} from "@/types/portfolio";

export const personalInfo: IPersonalInfo = {
  name: "Andriu Developer",
  title: "Full Stack Developer",
  description:
    "Passionate developer with expertise in modern web technologies. I love creating innovative solutions and bringing ideas to life through code.",
  avatarUrl: "/images/avatar.jpg",
  contact: {
    email: "andriu@example.com",
    phone: "+1 (555) 123-4567",
    location: "Your City, Country",
    linkedIn: "https://linkedin.com/in/andriu",
    github: "https://github.com/andriu",
    portfolio: "https://andriu-portfolio.com",
  },
};

export const projects: IProject[] = [
  {
    id: "1",
    title: "E-Commerce Platform",
    description:
      "Modern e-commerce solution built with Next.js, TypeScript, and Stripe integration.",
    imageUrl: "/images/projects/ecommerce.jpg",
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Stripe",
      "PostgreSQL",
    ],
    githubUrl: "https://github.com/andriu/ecommerce",
    liveUrl: "https://ecommerce-demo.com",
    featured: true,
  },
  {
    id: "2",
    title: "Task Management App",
    description:
      "Collaborative task management application with real-time updates and team collaboration features.",
    imageUrl: "/images/projects/taskapp.jpg",
    technologies: ["React", "Node.js", "Socket.io", "MongoDB", "Express"],
    githubUrl: "https://github.com/andriu/taskapp",
    liveUrl: "https://taskapp-demo.com",
    featured: true,
  },
  {
    id: "3",
    title: "Weather Dashboard",
    description:
      "Beautiful weather dashboard with location-based forecasts and interactive charts.",
    imageUrl: "/images/projects/weather.jpg",
    technologies: ["React", "Chart.js", "OpenWeather API", "CSS Modules"],
    githubUrl: "https://github.com/andriu/weather-dashboard",
    liveUrl: "https://weather-dashboard-demo.com",
    featured: false,
  },
];

export const skills: ISkill[] = [
  // Frontend
  { id: "1", name: "React", category: "frontend", level: "expert" },
  { id: "2", name: "Next.js", category: "frontend", level: "advanced" },
  { id: "3", name: "TypeScript", category: "frontend", level: "advanced" },
  { id: "4", name: "Tailwind CSS", category: "frontend", level: "expert" },
  { id: "5", name: "JavaScript", category: "frontend", level: "expert" },

  // Backend
  { id: "6", name: "Node.js", category: "backend", level: "advanced" },
  { id: "7", name: "Express.js", category: "backend", level: "advanced" },
  { id: "8", name: "PostgreSQL", category: "backend", level: "intermediate" },
  { id: "9", name: "MongoDB", category: "backend", level: "intermediate" },

  // Tools
  { id: "10", name: "Git", category: "tools", level: "advanced" },
  { id: "11", name: "Docker", category: "tools", level: "intermediate" },
  { id: "12", name: "AWS", category: "tools", level: "intermediate" },
];

export const experiences: IExperience[] = [
  {
    id: "1",
    company: "Tech Innovations Inc.",
    position: "Senior Full Stack Developer",
    startDate: "2022-01",
    description:
      "Lead development of enterprise web applications using React, Node.js, and cloud technologies.",
    technologies: ["React", "Node.js", "TypeScript", "AWS", "PostgreSQL"],
  },
  {
    id: "2",
    company: "Digital Solutions Co.",
    position: "Frontend Developer",
    startDate: "2020-06",
    endDate: "2021-12",
    description:
      "Developed responsive web applications and improved user experience across multiple projects.",
    technologies: ["React", "JavaScript", "CSS3", "Redux", "REST APIs"],
  },
];
