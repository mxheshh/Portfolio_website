import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Marquee from "@/components/Marquee";
import PortfolioInteractive from "@/components/PortfolioInteractive";
import ProcessSection from "@/components/ProcessSection";
import Stats from "@/components/Stats";
import { getSiteContent } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { content } = await getSiteContent();

  return (
    <PortfolioInteractive
      content={content}
      marquee={<Marquee content={content.marquee} />}
      stats={<Stats content={content.stats} />}
      afterContent={
        <>
          <AboutSection content={content.about} />
          <ProcessSection content={content.process} />
          <ContactSection content={content.contact} />
          <Footer content={content.footer} />
        </>
      }
    />
  );
}
