import frontFolio from "../public/images/about/front_folio.png";
import sideFolio from "../public/images/about/side_folio.png";

export type AboutSection = {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  /** Swap this path to change the portrait for a section */
  image: typeof frontFolio;
  imageAlt: string;
  /** float side so text wraps around the portrait */
  float: "left" | "right";
};

/**
 * Two-panel About card content.
 * Add/remove entries to grow or shrink the scroll + switcher set.
 */
export const ABOUT_SECTIONS: AboutSection[] = [
  {
    id: "intro",
    label: "INTRO",
    eyebrow: "Engineer by profession. Explorer by curiosity.",
    title: "Nagaveni Nayak",
    paragraphs: [
      "I build products, explore systems and enjoy understanding how things work beneath the surface.",
      "Unboxing and Understanding as I travel through tech verse",
    ],
    image: frontFolio,
    imageAlt: "Portrait render",
    float: "right",
  },
  {
    id: "path",
    label: "PATH",
    eyebrow: "Software Engineer",
    title: "Building systems",
    paragraphs: [
      "A software engineer with 5+ years of experience building web applications and production-grade SaaS products. From designing APIs and data models to optimizing performance and delivering complete features, I enjoy working across the entire engineering lifecycle.",
      "My curiosity extends beyond writing code, exploring system design, distributed systems, emerging technologies and the engineering decisions that make products reliable at scale.",
      "I hold a Bachelor's degree in Electronics and Communication Engineering from Dr. Ambedkar Institute of Technology, Bengaluru.",
    ],
    // paragraphs: [
    //   "Software engineer with a passion for building web applications and mobile applications. Loves to architecture system while exploring new technologies.",
    //   "Has Bachelor Degree in Electronics and Communication Engineering from Dr. AIT, banglore",
    // ],
    image: sideFolio,
    imageAlt: "Side portrait render",
    float: "right",
  },
];
