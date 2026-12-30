import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Marquee from "@/components/Marquee";
import PortfolioInteractive from "@/components/PortfolioInteractive";
import ProcessSection from "@/components/ProcessSection";
import Stats from "@/components/Stats";

export default function HomePage() {
  return (
    <PortfolioInteractive
      marquee={<Marquee />}
      stats={<Stats />}
      afterContent={
        <>
          <AboutSection />
          <ProcessSection />
          <ContactSection />
          <Footer />
        </>
      }
    />
  );
}

