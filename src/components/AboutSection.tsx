import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { AboutContent } from "@/types/cms";
import FallbackImage from "./FallbackImage";
import Reveal from "./Reveal";

interface AboutSectionProps {
  content?: AboutContent;
}

export default function AboutSection({
  content = DEFAULT_SITE_CONTENT.about,
}: AboutSectionProps) {
  return (
    <section id="about" className="about">
      <Reveal className="photo">
        <FallbackImage
          src={content.photoUrl || "/my-photo.jpg"}
          fallbackSrc="/my-photo.jpg"
          alt="Portrait of Maheshh K"
          width={800}
          height={1000}
          loading="lazy"
          sizes="(max-width: 900px) 100vw, 40vw"
          style={{ height: "auto" }}
        />
      </Reveal>
      <Reveal className="bio">
        <small className="mono">{content.eyebrow}</small>
        <h2 className="serif">
          {content.headingPrefix} <i>{content.headingHighlight}</i>
        </h2>
        <p>{content.paragraph1}</p>
        <p>{content.paragraph2}</p>
        <ul className="tools">
          {content.tools.map((tool, idx) => (
            <li key={`${tool}-${idx}`}>{tool}</li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
