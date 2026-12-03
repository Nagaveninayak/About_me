export type ProjectCard = {
  id: string;
  title: string;
  description: string;
  link?: string;
  cta?: string;
  size: "sm" | "md" | "lg" | "tall";
  highlights?: string[];
};

export const PROJECT_CARDS: ProjectCard[] = [
  {
    id: "portfolio",
    title: "Time-of-Day Portfolio",
    description:
      "A personal portfolio shaped by the passage of time. Dynamic skies, evolving colors and interactive sections create an experience that feels different throughout the day.",
    highlights: [
      "Time-based dynamic theming",
      "Interactive visual storytelling",
      "Responsive experience",
    ],
    link: "https://about-me-nav.vercel.app/",
    cta: "Explore",
    size: "sm",
  },
  {
    id: "warehouse",
    title: "Warehouse Listing Platform",
    description:
      "A warehouse discovery platform connecting businesses with industrial spaces across India. Built the listing experience, backend integrations and data-driven features, focusing on search visibility and performance.",
    highlights: [
      "SEO-friendly architecture",
      "MongoDB query optimization",
      "Google Analytics & BigQuery integration",
    ],
    link: "https://listings.warehousenow.in/",
    cta: "Explore",
    size: "md",
  },
  {
    id: "workforce",
    title: "Workforce Management System",
    description:
      "An end-to-end workforce management platform bringing attendance, leave, payroll and learning into one ecosystem. Built from the ground up to support thousands of users across multi-site operations, with a focus on reliable APIs and database performance.",
    highlights: [
      "~5,000 registered users",
      "~2,000 peak users during attendance rush",
      "Query optimization & frontend caching",
    ],
    link: "https://worknow.warehousenow.in/",
    cta: "Explore",
    size: "lg",
  },
  {
    id: "qiskit",
    title: "Quantum Computing Experiments",
    description:
      "An exploration of quantum computation through programmable circuits. Experimented with quantum gates, reversible logic, adders, multipliers and circuit compositions using Qiskit.",
    highlights: [
      "Reversible logic gates",
      "Quantum adders & multipliers",
      "Multi-stage circuit designs",
    ],
    link: "https://github.com/Nagaveninayak/Qiskit_project",
    cta: "Explore",
    size: "tall",
  },
  {
    id: "taekwondo",
    title: "Taekwondo Academy Website",
    description:
      "A digital presence for a martial arts academy, bringing its training programs, identity and community online through a responsive experience built with Next.js, Tailwind CSS and MongoDB.",
    highlights: [
      "Next.js application",
      "MongoDB integration",
      "Responsive design",
    ],
    link: "https://warriorstaekwondoacademy.vercel.app/",
    cta: "Explore",
    size: "md",
  },
];

/* Legacy project shapes kept commented for reference
import codingImage from "../public/images/codingImage.jpeg";

export const TodoProject = { ... }
export const TicketManagementProject = { ... }
export const PROJECT_INFORMATION = [ ... ]
*/
