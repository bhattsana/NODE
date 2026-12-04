
"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

import Navbar from "@/components/navigation/Navbar";
import NetworkHeroVisual from "@/components/three/NetworkHeroVisual";
import StoryNetworkVisual from "@/components/three/StoryNetworkVisual";

gsap.registerPlugin(ScrollTrigger, SplitText);

export default function HomeExperience() {
  const pageRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
const splitInstances: SplitText[] = [];
  const context = gsap.context(() => {
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: ".cinematic-hero",
        start: "top top",
        end: "+=200%",
        scrub: 1,
        pin: true,
        anticipatePin: 1,
      },
    });

   
    // PHASE 1 — The sphere gradually moves upward and scales down.
    timeline.to(
      ".hero-sphere-wrap .network-visual",
      {
        scale: 0.5,
        y: -180,
        duration: 1.35,
        ease: "none",
      },
      0
    );

    // Editorial labels enter.
    timeline.fromTo(
      ".hero-bottomline",
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.3,
      },
      0.12
    );

    // Opening headline enters.
    timeline.fromTo(
      ".hero-intro",
      { opacity: 0, y: 90 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
      },
      0.2
    );

    // Opening headline exits.
    timeline.to(
      ".hero-intro",
      {
        opacity: 0,
        y: -70,
        duration: 0.35,
      },
      0.85
    );

    // PHASE 2 — Manifesto enters after the sphere has moved.
    timeline.fromTo(
      ".hero-manifesto",
      {
        opacity: 0,
        y: 120,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: "power2.out",
      },
      1.4
    );



    // Animate each story section as it enters the viewport.
    gsap.utils.toArray<HTMLElement>(".story-section").forEach((section) => {
      const elements = section.querySelectorAll(
        ".story-index, .story-description, .story-coordinate, .story-content > .eyebrow, .story-content > .hero-cta"
      );

      gsap.fromTo(
        elements,
        {
          autoAlpha: 0,
          y: 55,
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.16,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: section,
            start: "top 50%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    // Split story headings into independently animated lines.
gsap.utils.toArray<HTMLElement>(".story-heading").forEach((heading) => {
  const split = SplitText.create(heading, {
    type: "lines",
    mask: "lines",
    autoSplit: true,

    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 110,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power4.out",
        scrollTrigger: {
          trigger: heading,
          start: "top 70%",
          toggleActions: "play none none reverse",
        },
      });
    },
  });

  splitInstances.push(split);
});

  }, pageRef);

return () => {
  context.revert();
  splitInstances.forEach((split) => split.revert());
};
}, []);

  return (
    <>
      <Navbar />

      <main ref={pageRef}>
        <section className="cinematic-hero">
          <div className="hero-sphere-wrap">
            <NetworkHeroVisual />
          </div>

          <div className="hero-intro">
            <p className="eyebrow">A NETWORK OF DOERS.</p>

            <h1 className="hero-heading">
              IDEAS DON'T
              <br />
              BUILD THEMSELVES<span className="orange">.</span>
            </h1>

            <p className="hero-description">
              NODE brings people with ideas together with people
              who can turn them into reality.
            </p>

            <a href="/join" className="hero-cta">
              BECOME PART OF NODE <span>↗</span>
            </a>
          </div>

          <div className="hero-manifesto">
            <p className="eyebrow">ONE NETWORK. INFINITE POSSIBILITIES.</p>

            <h2 className="hero-manifesto-heading"> 
              CONNECTION
              <br />
              CREATES <span className="orange">MOMENTUM.</span>
            </h2>

            <p>
              Ideas are only the beginning. The right people make
              them move.
            </p>
          </div>

          <div className="hero-bottomline container">
            <span className="eyebrow">CONNECT. BUILD. LAUNCH.</span>
            <span className="eyebrow">SCROLL TO EXPLORE ↓</span>
          </div>
        </section>

        <section className="story-section story-introduction">
          <div className="story-index eyebrow">01 / THE IDEA</div>

          <div className="story-content">
            <p className="eyebrow">NOT ANOTHER COMMUNITY.</p>

            <h2 className="story-heading">
              A PLACE WHERE
              <br />
              IDEAS FIND THEIR
              <br />
              <span className="silver-text">PEOPLE.</span>
            </h2>

            <p className="story-description">
              NODE connects thinkers, makers and problem-solvers.
              Different skills, different perspectives, one shared
              ambition: making things happen.
            </p>
          </div>

          <span className="story-coordinate eyebrow">
            01 — 03 / CONNECTION
          </span>
        </section>

        <section className="story-section story-network">
          <div className="story-index eyebrow">02 / THE NETWORK</div>

          <div className="story-content">
            <p className="eyebrow">BETTER TOGETHER.</p>

            <h2 className="story-heading">
              DIFFERENT
              <br />
              MINDS. ONE
              <br />
              <span className="orange">DIRECTION.</span>
            </h2>

            <p className="story-description">
              Whether you have an idea to explore or the skills to
              build one, there's a place for you in the network.
            </p>
          </div>

          <span className="story-coordinate eyebrow">
            02 — 03 / COLLABORATION
          </span>
        </section>

        <section className="story-section story-join">
          <div className="story-index eyebrow">03 / YOUR MOVE</div>

          <div className="story-content">
            <p className="eyebrow">THE NEXT CONNECTION STARTS HERE.</p>

            <h2 className="story-heading">
              MAKE
              <br />
              SOMETHING
              <br />
              <span className="orange">HAPPEN.</span>
            </h2>

            <a href="/join" className="hero-cta">
              JOIN NODE <span>↗</span>
            </a>
          </div>

          <span className="story-coordinate eyebrow">
            NODE / INDIA
          </span>
        </section>
      </main>
    </>
  );
}
