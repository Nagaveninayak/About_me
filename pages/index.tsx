import React, { useRef } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Overview } from "@/components/Overview/Overview";
import { Nav as LeftBarNav } from "@/components/leftBar/Nav";
import { TimeSky } from "@/components/TimeSky";

function HomePage() {
  const aboutRef = useRef<HTMLDivElement>(null);
  const projectRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const skillRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative page-shell">
      <TimeSky />
      <div className="content">
        {/* <Navbar
          aboutRef={aboutRef}
          projectRef={projectRef}
          contactRef={contactRef}
          skillRef={skillRef}
        /> */}
        <div className="flex flex-row mb-5 page-layout">
          <nav className="lg:basis-2/12 text-center lg:inline hidden left-col">
            <LeftBarNav />
          </nav>
          <section className="lg:basis-8/12 lg:inline px-5 lg:px-0 main-col">
            <Overview
              aboutRef={aboutRef}
              projectRef={projectRef}
              contactRef={contactRef}
              skillRef={skillRef}
            />
            <TimeSky simulatorOnly />
          </section>
        </div>
        <Footer />
      </div>
    </div>
  );
}

export default HomePage;
