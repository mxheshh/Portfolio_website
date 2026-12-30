import { DEFAULT_SITE_CONTENT } from "@/data/portfolio";
import type { FooterContent } from "@/types/cms";

interface FooterProps {
  content?: FooterContent;
}

export default function Footer({
  content = DEFAULT_SITE_CONTENT.footer,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer>
      <span>
        © <span id="yr">{year}</span> {content.copyrightName}
      </span>
      <span className="mono">{content.rightsText}</span>
      <a href="#" aria-label="Back to top">
        ↑
      </a>
    </footer>
  );
}
