/*
import { useState } from "react";
import { PROJECT_INFORMATION } from "@/constants/ProjectConstants";

export function Projects() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const currentProject = PROJECT_INFORMATION[currentIndex];

  const handleSelect = (index: number) => {
    if (index === currentIndex) return;
    setIsAnimating(true);
    setCurrentIndex(index);
    window.setTimeout(() => setIsAnimating(false), 220);
  };

  return (
    <div className="glass-card my-5 p-5 relative h-full">
      <h1 className="tod-heading font-extrabold text-2xl border-solid border-b-2 py-1 text-balance">
        Project Gallery
      </h1>

      <section className="mt-4 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] gap-4 items-start">
        <div className="min-w-0 flex flex-col gap-3">
          <article
            key={currentProject.title}
            className={`project-info-card ${isAnimating ? "panel-enter" : ""}`}
          >
            <h2 className="tod-heading text-xl font-bold text-balance">
              {currentProject.project.title}
            </h2>
            <p className="tod-muted text-sm mt-2 text-pretty leading-relaxed">
              {currentProject.project.description}
            </p>
            <a
              href={currentProject.project.projectLink}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link-btn mt-4 inline-flex items-center justify-center"
            >
              Open project
            </a>
          </article>

          <div className="project-skills-card">
            <p className="tod-muted text-xs uppercase tracking-wide mb-2">
              Skills used
            </p>
            <div className="project-skills-scroll" role="list">
              {currentProject.project.tools.map((tool) => (
                <span
                  key={`${currentProject.title}-${tool.mainTitle}`}
                  role="listitem"
                  className="project-skill-chip"
                  title={tool.description}
                >
                  {tool.mainTitle}
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside className="project-nav-panel" aria-label="Project list">
          {PROJECT_INFORMATION.map((item, index) => {
            const isSelected = index === currentIndex;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => handleSelect(index)}
                className={`project-nav-item ${isSelected ? "is-active" : ""}`}
                aria-current={isSelected ? "true" : undefined}
              >
                {item.title}
              </button>
            );
          })}
        </aside>
      </section>
    </div>
  );
}
*/

/** Legacy gallery kept for reference — active UI lives in Projects_Gallery.tsx */
export function Projects() {
  return null;
}
