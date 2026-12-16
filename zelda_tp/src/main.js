import "@google/model-viewer";
import { gsapAnimations } from "./gsap.js";
import barba from "@barba/core";
import gsap from "gsap";
import "./contact.js";

const media = document.querySelector("#background-music");
if (!(media instanceof HTMLAudioElement)) {
  throw new Error("L'élément audio de fond est introuvable.");
}

media.loop = true;
media.muted = true;
media.preload = "none";

function syncAudioControls(root = document) {
  root.querySelectorAll(".audio-toggle").forEach((control) => {
    control.checked = !media.muted;
  });
}

document.addEventListener("change", (event) => {
  const control = event.target;
  if (
    !(control instanceof HTMLInputElement) ||
    !control.matches(".audio-toggle")
  ) {
    return;
  }

  media.muted = !control.checked;
  if (control.checked && media.paused) {
    media.play().catch((error) => {
      media.muted = true;
      syncAudioControls();
      console.error("Impossible de démarrer la musique.", error);
    });
  }
});

media.addEventListener("volumechange", () => syncAudioControls());
syncAudioControls();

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
        syncAudioControls(data.next.container);
      },
    },
  ],
});

gsapAnimations();
