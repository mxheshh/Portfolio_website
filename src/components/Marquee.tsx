import { Fragment } from "react";
import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { MarqueeContent } from "@/types/cms";

interface MarqueeProps {
  content?: MarqueeContent;
}

export default function Marquee({
  content = DEFAULT_SITE_CONTENT.marquee,
}: MarqueeProps) {
  const items = [...content.services, ...content.services];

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
