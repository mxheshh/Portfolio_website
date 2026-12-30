import { Fragment } from "react";
import { SERVICES } from "@/data/portfolio";

export default function Marquee() {
  const items = [...SERVICES, ...SERVICES];

  return (
    <div className="marquee serif">
      <div id="mq">
        {items.map((service, index) => (
          <Fragment key={`${service}-${index}`}>
            <span>{service}</span>
            <span className="dot">✦</span>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

