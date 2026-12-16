import "@google/model-viewer";
import { gsapAnimations } from "./gsap.js";
import barba from "@barba/core";
import gsap from "gsap";

barba.init({
  transitions: [
    {
      name: "opacity-transition",
      leave(data, done) {
        gsap.to(data.current.container, {
          opacity: 0,
          onComplete: done,
        });
      },
      enter(data, done) {
        gsap.from(data.next.container, {
          opacity: 0,
          onComplete: done,
        });
      },
      after(data) {
        data.current.container.remove();
        document.documentElement.dataset.theme =
          data.next.container.dataset.barbaTheme;
        document.body.classList.toggle(
          "home-background",
          data.next.container.dataset.barbaNamespace === "home",
        );
      },
    },
  ],
});

gsapAnimations();
