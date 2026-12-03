import Image from "next/image";
import type { ReactElement } from "react";
import { CONTACT } from "@/constants/ContactConstants";
import contactFigure from "../../public/images/contact/contact_folio.png";

/*
export function Contact() {
  return (
    <div className="glass-card my-5 p-5 max-w-xl">
      ...legacy contact...
    </div>
  );
}
*/

const MailIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="contact-me__inline-icon">
    <path
      fill="currentColor"
      d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5L4 8V6l8 5 8-5v2z"
    />
  </svg>
);

const DownloadIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="contact-me__inline-icon">
    <path
      fill="currentColor"
      d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"
    />
  </svg>
);

const SOCIAL_ICONS: Record<string, ReactElement> = {
  GitHub: (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="contact-me__icon">
      <path
        fill="currentColor"
        d="M12 2C6.48 2 2 6.58 2 12.26c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85.01 1.71.12 2.51.34 1.9-1.32 2.74-1.05 2.74-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.03 10.03 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z"
      />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="contact-me__icon">
      <path
        fill="currentColor"
        d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.5h4V23h-4V8.5zM8.5 8.5h3.8v2h.05c.53-1 1.84-2.05 3.79-2.05 4.05 0 4.8 2.67 4.8 6.14V23h-4v-6.6c0-1.57-.03-3.6-2.2-3.6-2.2 0-2.54 1.72-2.54 3.5V23h-4V8.5z"
      />
    </svg>
  ),
  WordPress: (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="contact-me__icon">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 1 0 .001 20.001A10 10 0 0 0 12 2zm-1.1 17.4c-1.84-.28-3.4-1.14-4.5-2.4l4.5-13.05v15.45zm2.2 0V4.9l2.55 7.4c.2-.05.4-.08.62-.08.86 0 1.63.35 2.2.92l-5.37 6.26zm6.4-2.05a7.9 7.9 0 0 1-2.55 2.05l2.1-5.25c.5.95.7 1.98.45 3.2zM7.4 5.55A7.95 7.95 0 0 1 12 4.05c1.1 0 2.14.23 3.08.64L12.7 12.1 7.4 5.55z"
      />
    </svg>
  ),
};

export function Contact() {
  return (
    <section className="contact-me glass-card my-5" aria-label="Contact">
      <div className="contact-me__panel">
        <figure
          className="contact-me__float"
          style={{
            ["--contact-mask" as string]: `url(${contactFigure.src})`,
          }}
        >
          <span className="contact-me__float-tone" aria-hidden="true" />
          <Image
            src={contactFigure}
            alt="Creation of Adam digital art"
            className="contact-me__float-img"
            sizes="(max-width: 768px) 70vw, 360px"
            priority={false}
          />
        </figure>

        <div className="contact-me__copy contact-content">
          <div className="contact-meta">
            <span className="availability">
              <span className="availability-dot" aria-hidden="true" />
              {CONTACT.availability}
            </span>
            <span className="contact-location">{CONTACT.location}</span>
          </div>

          <h2 className="about-me__title tod-heading contact-me__headline">
            {CONTACT.headline}
          </h2>

          <p className="contact-description tod-muted">
            {CONTACT.description}
          </p>

          <a href={`mailto:${CONTACT.email}`} className="contact-me__email">
            {MailIcon}
            <span>{CONTACT.email}</span>
          </a>

          <a
            href={CONTACT.resumeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-me__resume"
          >
            {DownloadIcon}
            <span>{CONTACT.resumeLabel}</span>
          </a>

          <div className="contact-me__socials">
            {CONTACT.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-me__social"
                aria-label={social.label}
                title={social.label}
              >
                {SOCIAL_ICONS[social.label] ?? (
                  <span className="contact-me__social-fallback">
                    {social.label.slice(0, 1)}
                  </span>
                )}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
