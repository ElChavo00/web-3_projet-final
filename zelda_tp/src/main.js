import barba from "@barba/core";
import triforceModelUrl from "./assets/model_3d/triforce.glb?url";
import teleportSoundUrl from "./assets/audios/Teleportation.mp3?url";
import {
  animatePage,
  fadePageIn,
  fadePageOut,
  revertPageAnimations,
} from "./gsap.js";

// Restaure le choix clair/sombre tout en gardant le thème sombre propre à chaque page.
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

// Réattribue le modèle aux nouveaux éléments insérés par les transitions Barba.
function setupModelViewers(container) {
  const modelViewers = container.querySelectorAll("model-viewer");
  if (modelViewers.length === 0) {
    return;
  }

  modelViewers.forEach((viewer) => {
    viewer.setAttribute("src", triforceModelUrl);
  });

  import("@google/model-viewer").catch((error) => {
    console.error("Impossible de charger le visualiseur 3D.", error);
  });
}

setupModelViewers(initialContainer);

// La musique et le son de navigation sont distincts et ne sont pas préchargés.
const media = document.querySelector("#background-music");
if (!(media instanceof HTMLAudioElement)) {
  throw new Error("L'élément audio de fond est introuvable.");
}

media.loop = true;
media.muted = true;
media.preload = "none";

const navigationSound = new Audio(teleportSoundUrl);
navigationSound.preload = "none";
navigationSound.volume = 0.5;

// La délégation de clic continue de fonctionner après le remplacement d'une page.
document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) {
    return;
  }

  const navigationLink = target.closest(
    'header a[href="./index.html"], header a[href="./jeu.html"], header a[href="./contact.html"]',
  );
  if (!navigationLink) {
    return;
  }

  navigationSound.currentTime = 0;
  navigationSound.play().catch((error) => {
    console.error("Impossible de jouer le son de navigation.", error);
  });
});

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

// Branche les commandes de chaque carrousel présent dans le conteneur courant.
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

// EmailJS n'est chargé que si le conteneur contient le formulaire de contact.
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

// Les contrôles du thème et du son restent actifs après les transitions Barba.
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

// Réinitialise les composants après chaque transition, sans recharger le document.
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
        setupModelViewers(data.next.container);
        setupRegionCarousels(data.next.container);
        setupContactForm(data.next.container);
        animatePage(data.next.container);
      },
    },
  ],
});

// Initialise les comportements de la page ouverte au premier chargement.
setupRegionCarousels(initialContainer);
setupContactForm(initialContainer);
animatePage(initialContainer);
