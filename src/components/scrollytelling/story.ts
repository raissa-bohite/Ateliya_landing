import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);
const day = document.querySelector<HTMLElement>(".day")!;
const hours = day.querySelector<HTMLElement>(".hours")!;
const links = Array.from(hours.querySelectorAll("a"));
const preview = day.querySelector<HTMLDialogElement>(".preview")!;
const enlarged = preview.querySelector(".enlarged")!;
const motion = gsap.matchMedia();
let returnFocus: HTMLElement | null = null;
let previewImages: HTMLImageElement[] = [];
let previewIndex = 0;

function showPreview(index: number) {
  previewIndex = (index + previewImages.length) % previewImages.length;
  enlarged.replaceChildren(previewImages[previewIndex].cloneNode());
  preview.querySelector("span")!.textContent = `${previewIndex + 1} / ${previewImages.length}`;
}
preview.querySelectorAll(".pager button").forEach((button, i) => {
  button.addEventListener("click", () => showPreview(previewIndex + (i ? 1 : -1)));
});
preview.addEventListener("keydown", event => {
  if (event.key === "ArrowRight") showPreview(previewIndex + 1);
  if (event.key === "ArrowLeft") showPreview(previewIndex - 1);
});
preview.addEventListener("click", event => {
  if (event.target === preview) preview.close();
});
preview.addEventListener("close", () => returnFocus?.focus({ preventScroll: true }));

const chapters = Array.from(day.querySelectorAll<HTMLElement>(".chapter"), chapter => {
  const stage = chapter.querySelector<HTMLElement>(".chapter-stage")!;
  const actions = Array.from(chapter.querySelectorAll<HTMLElement>(".action"));
  const screens = Array.from(chapter.querySelectorAll<HTMLButtonElement>(".screen"));
  const pager = chapter.querySelector(".pager span")!;
  const zoom = chapter.querySelector<HTMLElement>(".zoom")!;
  let selected = -1;
  let scrollStep = -1;

  function select(index: number) {
    if (index === selected) return;
    selected = index;
    chapter.dataset.step = String(index);
    actions.forEach((action, i) => {
      const current = i === index;
      action.dataset.selected = String(current);
      action.querySelector("button")!.setAttribute("aria-pressed", String(current));
      const side = (i + actions.length - index) % actions.length;
      screens[i].dataset.place = current ? "center" : side === 1 ? "right" : "left";
      const alt = screens[i].querySelector("img")!.alt;
      screens[i].setAttribute("aria-label", `${current ? "Agrandir" : "Afficher"} · ${alt}`);
    });
    pager.textContent = actions[index].querySelector("strong")!.textContent;
  }
  function open(trigger: HTMLElement) {
    returnFocus = trigger;
    previewImages = screens.map(screen => screen.querySelector("img")!);
    showPreview(selected);
    preview.showModal();
  }
  actions.forEach((action, i) => action.querySelector("button")!.addEventListener("click", () => select(i)));
  screens.forEach((screen, i) => screen.addEventListener("click", () => {
    if (i === selected) open(screen);
    else select(i);
  }));
  zoom.addEventListener("click", () => open(zoom));
  chapter.querySelectorAll(".pager button").forEach((button, i) => {
    button.addEventListener("click", () => select((selected + (i ? 1 : -1) + screens.length) % screens.length));
  });
  select(0);
  return {
    chapter, stage,
    onScroll(offset: number, distance: number) {
      if (distance <= 0) return;
      const progress = gsap.utils.clamp(0, 1, offset / distance);
      const step = Math.round(progress * (screens.length - 1));
      // Garder le choix manuel jusqu’au passage de la prochaine étape.
      if (step !== scrollStep) select(step);
      scrollStep = step;
    },
  };
});
day.classList.add("ready");

// Le navigateur conserve la gestion du tactile et des ancres.
motion.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
  const lenis = new Lenis({ autoRaf: true, lerp: .15 });
  lenis.on("scroll", ScrollTrigger.update);
  return () => lenis.destroy();
});

let activeHour = -1;
function markHour() {
  const top = hours.getBoundingClientRect().bottom;
  const middle = innerHeight * .5;
  const positions = chapters.map(({chapter}) => chapter.getBoundingClientRect());
  const current = positions.findIndex(rect => rect.bottom > middle);
  if (day.classList.contains("animated")) {
    // La barre et les captures suivent la position réelle des chapitres sticky.
    const height = chapters[0].stage.offsetHeight;
    positions.forEach((rect, i) => chapters[i].onScroll(top - rect.top, rect.height - height));
  }
  if (current === activeHour) return;
  activeHour = current;
  links.forEach((link, i) => {
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
markHour();
window.addEventListener("scroll", markHour, {passive: true});
window.addEventListener("resize", markHour);

motion.add({
  desktop: "(min-width: 901px) and (min-height: 650px)",
  mobile: "(max-width: 900px) and (min-height: 775px)",
  reduce: "(prefers-reduced-motion: reduce)",
}, context => {
  if (context.conditions?.reduce) return;
  day.classList.add("animated");
  const top = () => hours.offsetHeight + document.getElementById("site-header")!.offsetHeight;

  markHour();
  for (const {chapter, stage} of chapters) {
    const start = () => `top ${top()}px`;
    const end = () => `bottom ${top() + stage.offsetHeight}px`;
    const entrance = gsap.timeline({
      scrollTrigger: { trigger: chapter, start: "top 95%", end: start, scrub: true },
    });
    entrance.from(stage.querySelector(".thread path"), {strokeDashoffset: 1, duration: 1}, 0);
    entrance.from(stage.querySelector(".dial"), { rotate: -38, scale: .8, duration: 1 }, 0);
    entrance.from(stage.querySelector(".chapter-copy"), { y: 38, duration: 1 }, 0);
    if (chapter.id !== "mesures" || !context.conditions?.desktop) {
      entrance.from(stage.querySelector(".phones"), { scale: .83, y: 52, rotate: -4, duration: 1 }, 0);
    }
    if (chapter.id === "vitrine") {
      entrance.from(stage.querySelector(".demo"), {"--fan": 0, duration: .7}, .3);
    }
    const details = stage.querySelectorAll(".garments div, .conversation p, .voice");
    if (details.length) {
      entrance.fromTo(details, {y: 40, opacity: 0}, {
        y: 0, opacity: 1, duration: .25, stagger: .14,
      }, .61);
    }
    gsap.to(stage.querySelector(".dial"), {
      rotate: 37, ease: "none",
      scrollTrigger: {trigger: chapter, start, end, scrub: true},
    });
  }

  if (context.conditions?.desktop) {
    const intro = document.querySelector<HTMLElement>(".intro")!;
    const device = intro.querySelector<HTMLElement>(".device")!;
    const {chapter, stage} = chapters[0];
    const target = stage.querySelector<HTMLElement>(".phones")!;
    // Les centres sont mesurés dans le document, même après un retour en arrière.
    const distance = () => {
      const source = device.offsetParent!.getBoundingClientRect();
      const dest = target.getBoundingClientRect();
      return {
        x: dest.left + dest.width / 2 - source.left - device.offsetLeft,
        y: chapter.getBoundingClientRect().top + dest.top - stage.getBoundingClientRect().top
          + dest.height / 2 - source.top - device.offsetTop,
      };
    };
    const travel = gsap.timeline({
      defaults: {ease: "none"},
      scrollTrigger: {trigger: intro, start: "top top", endTrigger: chapter,
        end: () => `top ${top()}px`, scrub: true, invalidateOnRefresh: true},
    });
    travel.from(hours, {opacity: 0, duration: .12}, .83)
      .to(intro.querySelector(".portrait"), {opacity: 0, duration: .7}, 0)
      .to(device, {
        y: () => distance().y,
        scale: () => target.offsetWidth / device.offsetWidth,
        rotation: 0, duration: 1,
      }, 0)
      .to(device, {x: () => intro.clientWidth * .5 - device.offsetParent!.getBoundingClientRect().left - device.offsetLeft,
        ease: "power1.out", duration: .32}, 0)
      .to(device, {x: () => distance().x, ease: "power1.inOut", duration: .68}, .32)
      .to(device, {autoAlpha: 0, duration: .15}, .85)
      .from(target, {autoAlpha: 0, duration: .15}, .85);
  }
  return () => day.classList.remove("animated");
});
