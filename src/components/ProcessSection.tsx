import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { ProcessContent } from "@/types/cms";
import Reveal from "./Reveal";

interface ProcessSectionProps {
  content?: ProcessContent;
}

export default function ProcessSection({
  content = DEFAULT_SITE_CONTENT.process,
}: ProcessSectionProps) {
  return (
    <section className="process">
      <Reveal className="head">
        <div>
          <div className="num mono">{content.eyebrow}</div>
          <h2 className="serif">{content.heading}</h2>
        </div>
      </Reveal>
      <Reveal className="steps">
        {content.steps.map((step, idx) => (
          <div key={`${step.num}-${idx}`} className="step">
            <span className="mono">{step.num}</span>
            <h3 className="serif">{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
