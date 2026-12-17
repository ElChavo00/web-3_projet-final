import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";

gsap.registerPlugin(ScrollTrigger, TextPlugin);

const pageContexts = new WeakMap();

export function animatePage(container) {
  if (!container) {
    return;
  }

  pageContexts.get(container)?.revert();

  const context = gsap.context(() => {
    const namespace = container.dataset.barbaNamespace;

    if (namespace === "home") {
      const hero = container.querySelector(".hero-content");
      if (hero) {
        gsap.from(hero, {
          y: 30,
          duration: 0.8,
        });
      }

      const title = container.querySelector("[data-gsap-text]");
      if (title) {
        const text = title.textContent.trim();
        title.textContent = "";
        gsap.to(title, {
          text,
          duration: 1.4,
          ease: "none",
          delay: 0.2,
        });
      }

      const timeline = container.querySelector(".timeline");
      if (timeline) {
        gsap.from(timeline, {
          y: 24,
          duration: 0.6,
        });
      }
    } else if (namespace === "jeu") {
      const regionSection = container.querySelector("#carte");
      if (regionSection) {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: regionSection,
            start: "top 30%",
            once: true,
          },
        });

        timeline.from(regionSection, {
          opacity: 0,
          y: 30,
          duration: 0.7,
        });

        const triforce = regionSection.querySelector("[data-triforce-mark]");
        if (triforce) {
          timeline.from(
            triforce,
            {
              opacity: 0,
              scale: 0.65,
              rotation: -18,
              duration: 0.5,
              ease: "back.out(1.7)",
            },
            "-=0.25",
          );
        }
      }

      const regionCards = container.querySelectorAll("[data-region-card]");
      if (regionCards.length > 0) {
        gsap.from(regionCards, {
          opacity: 0,
          y: 24,
          duration: 0.5,
          stagger: 0.1,
          scrollTrigger: {
            trigger: regionCards[0],
            start: "top 30%",
            once: true,
          },
        });
      }

      const controls = container.querySelector("#mannette");
      if (controls) {
        gsap.from(controls, {
          opacity: 0,
          y: 28,
          duration: 0.7,
          scrollTrigger: {
            trigger: controls,
            start: "top 82%",
            once: true,
          },
        });
      }
    } else if (namespace === "contact") {
      const form = container.querySelector("#formulaire-contact");
      if (form) {
        gsap.from(form, {
          opacity: 0,
          y: 30,
          duration: 0.8,
        });
      }
    }
  }, container);

  pageContexts.set(container, context);
  ScrollTrigger.refresh();
}

export function revertPageAnimations(container) {
  const context = pageContexts.get(container);
  if (context) {
    context.revert();
    pageContexts.delete(container);
  }
}

export function fadePageOut(container, done) {
  gsap.to(container, {
    opacity: 0,
    duration: 0.25,
    onComplete: done,
  });
}

export function fadePageIn(container, done) {
  gsap.fromTo(
    container,
    { opacity: 0 },
    {
      opacity: 1,
      duration: 0.25,
      onComplete: done,
    },
  );
}
