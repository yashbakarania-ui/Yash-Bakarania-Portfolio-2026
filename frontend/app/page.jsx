import { listContent, getSingleton } from "@/lib/contentService";
import { SEED_SHOWREEL } from "@/lib/seed";
import CustomCursor from "@/components/CustomCursor";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Showreel from "@/components/Showreel";
import Works from "@/components/Works";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import Services from "@/components/Services";
import Testimonials from "@/components/Testimonials";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [works, testimonials, services, skills, showreel, experience] = await Promise.all([
    listContent("works"),
    listContent("testimonials"),
    listContent("services"),
    listContent("skills"),
    getSingleton("showreel"),
    listContent("experience")
  ]);
  return (
    <div className="grain relative">
      <CustomCursor />
      <SmoothScroll />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Showreel data={showreel || SEED_SHOWREEL} />
        <Works list={works} />
        <About />
        <Experience list={experience} />
        <Skills list={skills} />
        <Services list={services} />
        <Testimonials list={testimonials} />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
