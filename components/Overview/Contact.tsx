import { CONTACT } from "@/constants/ContactConstants";

export function Contact() {
  return (
    <div className="glass-card my-5 p-5 max-w-xl">
      <h1 className="tod-heading font-extrabold text-2xl border-solid border-b-2 py-1 text-balance">
        Contact
      </h1>

      <div className="contact-card mt-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={`mailto:${CONTACT.email}`}
            className="contact-action-btn"
          >
            Email me
          </a>
          <a
            href={CONTACT.resumeHref}
            download
            className="contact-action-btn contact-action-btn--secondary"
          >
            Download resume
          </a>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {CONTACT.socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-social-chip"
            >
              {social.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
