import Image from "next/image";
import { TOOLS } from "@/data/portfolio";
import Reveal from "./Reveal";

export default function AboutSection() {
  return (
    <section id="about" className="about">
      <Reveal className="photo">
        <Image
          src="/my-photo.jpg"
          alt="Portrait of Maheshh K"
          width={800}
          height={1000}
          loading="lazy"
          sizes="(max-width: 900px) 100vw, 40vw"
          style={{ height: "auto" }}
        />
      </Reveal>
      <Reveal className="bio">
        <small className="mono">ABOUT ME</small>
        <h2 className="serif">
          Hi, I’m <i>Maheshh K.</i>
        </h2>
        <p>
          I&apos;m a full-time video editor and cinematographer. I help brands,
          event organisers and creators turn raw footage into films people watch
          till the very end.
        </p>
        <p>
          My whole workflow lives in Adobe Creative Cloud — editing in Premiere
          Pro, motion graphics in After Effects, colour in Lumetri, sound in
          Audition — so every project goes from timeline to final export with
          one consistent look.
        </p>
        <ul className="tools">
          {TOOLS.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

