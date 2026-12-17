import barba from "@barba/core";
import triforceModelUrl from "./assets/model_3d/triforce.glb?url";
import {
  animatePage,
  fadePageIn,
  fadePageOut,
  revertPageAnimations,
} from "./gsap.js";

const THEME_STORAGE_KEY = "zelda-theme";
const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
let themePreference = storedTheme === "light" ? "light" : "dark";
const initialContainer = document.querySelector('[data-barba="container"]');
if (!initialContainer) {
  throw new Error("Le conteneur de page initial est introuvable.");
}

function themeForPage(container) {
  const pageTheme = container.dataset.barbaTheme;
  if (!pageTheme) {
    throw new Error("Le thème DaisyUI de cette page est introuvable.");
  }
  return themePreference === "light" ? "light" : pageTheme;
}

document.documentElement.dataset.theme = themeForPage(initialContainer);

const modelViewers = document.querySelectorAll("model-viewer");
modelViewers.forEach((viewer) => {
  viewer.setAttribute("src", triforceModelUrl);
});
if (modelViewers.length > 0) {
  import("@google/model-viewer").catch((error) => {
    console.error("Impossible de charger le visualiseur 3D.", error);
  });
}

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

function syncThemeControls(root = document) {
  root.querySelectorAll(".theme-controller").forEach((control) => {
    control.checked = themePreference === "dark";
  });
}

function setupRegionCarousels(container) {
  if (!container) {
    return;
  }

  container.querySelectorAll("[data-region-card]").forEach((card) => {
    const carousel = card.querySelector(".region-carousel");
    const slides = carousel?.querySelectorAll(".carousel-item");
    const count = card.querySelector("[data-carousel-count]");
    const previous = card.querySelector("[data-carousel-prev]");
    const next = card.querySelector("[data-carousel-next]");

    if (
      !carousel ||
      !slides ||
      slides.length === 0 ||
      !count ||
      !previous ||
      !next
    ) {
      return;
    }

    if (slides.length === 1) {
      previous.hidden = true;
      next.hidden = true;
      return;
    }

    let currentSlide = 0;
    const showSlide = (index) => {
      currentSlide = (index + slides.length) % slides.length;
      carousel.scrollTo({
        left: currentSlide * carousel.clientWidth,
        behavior: "smooth",
      });
      count.textContent = `${currentSlide + 1} / ${slides.length}`;
    };

    previous.addEventListener("click", () => showSlide(currentSlide - 1));
    next.addEventListener("click", () => showSlide(currentSlide + 1));
  });
}

function setupContactForm(container) {
  const form = container?.querySelector("#formulaire-contact");
  if (!form) {
    return;
  }

  import("./contact.js")
    .then(({ initContactForm }) => initContactForm(form))
    .catch((error) => {
      console.error("Impossible de charger le formulaire de contact.", error);
    });
}

document.addEventListener("change", (event) => {
  const control = event.target;
  if (!(control instanceof HTMLInputElement)) {
    return;
  }

  if (control.matches(".theme-controller")) {
    const activeContainer = document.querySelector('[data-barba="container"]');
    if (!activeContainer) {
      throw new Error("Le conteneur de page actif est introuvable.");
    }

    themePreference = control.checked ? "dark" : "light";
    document.documentElement.dataset.theme = themeForPage(activeContainer);
    localStorage.setItem(THEME_STORAGE_KEY, themePreference);
    syncThemeControls();
    return;
  }

  if (!control.matches(".audio-toggle")) {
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
syncThemeControls();

barba.init({
  transitions: [
    {
      name: "opacity-transition",
      leave(data, done) {
        fadePageOut(data.current.container, done);
      },
      enter(data, done) {
        fadePageIn(data.next.container, done);
      },
      after(data) {
        revertPageAnimations(data.current.container);
        data.current.container.remove();
        const nextTitle = data.next.container.dataset.barbaTitle;
        if (!nextTitle) {
          throw new Error("Le titre de la page suivante est introuvable.");
        }
        document.title = nextTitle;
        document.documentElement.dataset.theme = themeForPage(
          data.next.container,
        );
        document.body.classList.toggle(
          "home-background",
          data.next.container.dataset.barbaNamespace === "home",
        );
        syncAudioControls(data.next.container);
        syncThemeControls(data.next.container);
        setupRegionCarousels(data.next.container);
        setupContactForm(data.next.container);
        animatePage(data.next.container);
      },
    },
  ],
});

setupRegionCarousels(initialContainer);
setupContactForm(initialContainer);
animatePage(initialContainer);
