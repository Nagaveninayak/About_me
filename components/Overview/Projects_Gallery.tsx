import { PROJECT_CARDS, type ProjectCard } from "@/constants/ProjectConstants";

function ProjectCardLink({
  project,
  index,
}: {
  project: ProjectCard;
  index: number;
}) {
  const hasLink = Boolean(project.link);
  const className = `projects-bento__card projects-bento__card--${project.size}`;
  const style = { ["--i" as string]: index };
  const highlights = project.highlights ?? [];

  const inner = (
    <>
      <h2 className="projects-bento__title">{project.title}</h2>
      <p className="projects-bento__desc">{project.description}</p>
      {highlights.length > 0 ? (
        <ul className="projects-bento__highlights">
          {highlights.map((item) => (
            <li key={item} className="projects-bento__highlight">
              <span className="projects-bento__highlight-key">{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {hasLink ? (
        <span className="projects-bento__cta">{project.cta ?? "Explore"}</span>
      ) : null}
    </>
  );

  if (hasLink) {
    return (
      <a
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        style={style}
      >
        {inner}
      </a>
    );
  }

  return (
    <article className={`${className} is-static`} style={style}>
      {inner}
    </article>
  );
}

export function Projects_Gallery() {
  const projects = PROJECT_CARDS;

  if (projects.length === 0) {
    return null;
  }

  return (
    <section className="projects-bento glass-card my-5" aria-label="Projects">
      <header className="projects-bento__header">
        <h1 className="tod-heading font-extrabold text-2xl text-balance">
          Projects
        </h1>
        <p className="tod-muted text-sm">
          Selected builds across product, web, and quantum exploration.
        </p>
      </header>

      <div className="projects-bento__grid" role="list">
        {projects.map((project, index) => (
          <div key={project.id} role="listitem" className="projects-bento__cell">
            <ProjectCardLink project={project} index={index} />
          </div>
        ))}
      </div>
    </section>
  );
}
