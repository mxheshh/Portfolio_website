import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { ContactContent } from "@/types/cms";
import Reveal from "./Reveal";

interface ContactSectionProps {
  content?: ContactContent;
}

export default function ContactSection({
  content = DEFAULT_SITE_CONTENT.contact,
}: ContactSectionProps) {
  return (
    <section id="contact" className="contact">
      <Reveal>
        <small>{content.eyebrow}</small>
        <h2 className="serif">
          {content.headingLine1}
          <br />
          {content.headingLine2Prefix} <i>{content.headingHighlight}</i>
        </h2>
        <a className="mail" href={`mailto:${content.email}`}>
          {content.email}
        </a>
        <div className="social">
          <a
            href={content.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {content.instagramLabel}
          </a>
          <a
            href={content.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {content.whatsappLabel}
          </a>
          <a href={`mailto:${content.email}`}>Email</a>
        </div>
      </Reveal>
    </section>
  );
}
