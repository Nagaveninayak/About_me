import React from "react";
// import { Education } from "./Education";
// import { Introduction } from "./Introduction";
// import { Projects } from "./Projects";
import { About_Me } from "./About_Me";
import { Projects_Gallery } from "./Projects_Gallery";
import { Skills } from "./Skills";
import { Contact } from "./Contact";

export function Overview({ aboutRef, projectRef, contactRef, skillRef }: any) {
  return (
    <div className="flex flex-col mt-8">
      {/*
      <Introduction />
      <div id="about" ref={aboutRef}>
        <Education />
      </div>
      <div id="projects" ref={projectRef}>
        <Projects />
      </div>
      */}
      <div id="about" ref={aboutRef}>
        <About_Me />
      </div>
      <div id="projects" ref={projectRef}>
        <Projects_Gallery />
      </div>
      <div id="skills" ref={skillRef}>
        <Skills />
      </div>
      <div id="contact" ref={contactRef}>
        <Contact />
      </div>
    </div>
  );
}
