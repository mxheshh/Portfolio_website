import { PROCESS_STEPS } from "@/data/portfolio";
import Reveal from "./Reveal";

export default function ProcessSection() {
  return (
    <section className="process">
      <Reveal className="head">
        <div>
          <div className="num mono">How I work</div>
          <h2 className="serif">The Process</h2>
        </div>
      </Reveal>
      <Reveal className="steps">
        {PROCESS_STEPS.map((step) => (
          <div key={step.num} className="step">
            <span className="mono">{step.num}</span>
            <h3 className="serif">{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

