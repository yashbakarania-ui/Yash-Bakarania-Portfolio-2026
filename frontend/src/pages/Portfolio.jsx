import React, { useEffect } from "react";
import CustomCursor from "../components/CustomCursor";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Marquee from "../components/Marquee";
import Showreel from "../components/Showreel";
import Works from "../components/Works";
import About from "../components/About";
import Skills from "../components/Skills";
import Services from "../components/Services";
import Testimonials from "../components/Testimonials";
import Contact from "../components/Contact";
import Footer from "../components/Footer";

const Portfolio = () => {
  // Reveal-on-scroll observer
  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .word, .bar-fill");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grain relative">
      <CustomCursor />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Showreel />
        <Works />
        <About />
        <Skills />
        <Services />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Portfolio;
