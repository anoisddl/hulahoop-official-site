const screens = [
  {
    title: "今天想看的，<br>从精选开始。",
    copy: "打开首页，浏览本周精选与推荐短剧，发现下一部心动故事。",
    meta: "推荐首页",
    code: "01",
    name: "HOME",
    src: "./assets/product-home.webp",
    alt: "呼拉圈推荐首页：精选短剧与内容推荐"
  },
  {
    title: "按喜欢的题材，<br>慢慢挑一部。",
    copy: "进入剧场浏览不同类型的短剧，找到此刻最想看的故事。",
    meta: "剧场发现",
    code: "02",
    name: "THEATER",
    src: "./assets/product-theater.webp",
    alt: "呼拉圈剧场发现页：题材分类与短剧推荐"
  },
  {
    title: "先了解这部剧，<br>再决定入戏。",
    copy: "查看剧目介绍与集数信息，选好故事就开始追。",
    meta: "剧目详情",
    code: "03",
    name: "DRAMA DETAIL",
    src: "./assets/product-detail.webp",
    alt: "呼拉圈剧目详情页：剧集介绍与选集信息"
  },
  {
    title: "竖屏展开，<br>剧情就在眼前。",
    copy: "进入沉浸播放，让每一段故事都在屏幕中继续发生。",
    meta: "沉浸播放",
    code: "04",
    name: "IMMERSIVE PLAYER",
    src: "./assets/product-player.webp",
    alt: "呼拉圈沉浸播放页：竖屏短剧观看界面"
  }
];

const tabs = Array.from(document.querySelectorAll(".screen-tab"));
const image = document.getElementById("screen-image");
const imageWrap = document.querySelector(".screen-image-wrap");
const title = document.getElementById("screen-title");
const copy = document.getElementById("screen-copy");
const meta = document.getElementById("screen-meta");
const index = document.querySelector(".screen-index");
const panel = document.getElementById("screen-panel");
let activeScreen = 0;
let imageTimer;

function selectScreen(nextIndex) {
  const screen = screens[nextIndex];
  if (!screen || nextIndex === activeScreen) return;

  activeScreen = nextIndex;
  tabs.forEach((tab, position) => {
    const active = position === nextIndex;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  panel.setAttribute("aria-labelledby", "screen-tab-" + nextIndex);
  imageWrap.classList.add("is-changing");
  window.clearTimeout(imageTimer);
  imageTimer = window.setTimeout(() => {
    image.src = screen.src;
    image.alt = screen.alt;
    title.innerHTML = screen.title;
    copy.textContent = screen.copy;
    meta.textContent = screen.meta;
    index.innerHTML = "SCREEN " + screen.code + " <span>·</span> " + screen.name;
    imageWrap.classList.remove("is-changing");
  }, 130);
}

tabs.forEach((tab, position) => {
  tab.id = "screen-tab-" + position;
  tab.addEventListener("click", () => selectScreen(position));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const offset = event.key === "ArrowRight" ? 1 : -1;
    const next = (position + offset + tabs.length) % tabs.length;
    tabs[next].focus();
    selectScreen(next);
  });
});

const screenPreview = document.getElementById("screen-preview");
const previewTitle = document.getElementById("screen-preview-title");
const previewImage = document.getElementById("screen-preview-image");
const previewPosition = document.getElementById("screen-preview-position");
const previewButtons = Array.from(document.querySelectorAll("[data-preview-screen]"));
const previewScreens = previewButtons.map((button) => screens[Number(button.dataset.previewScreen)]);
let previewIndex = 0;

function showPreviewScreen(nextIndex) {
  previewIndex = (nextIndex + previewScreens.length) % previewScreens.length;
  const screen = previewScreens[previewIndex];
  previewTitle.textContent = screen.meta;
  previewImage.src = screen.src;
  previewImage.alt = screen.alt;
  previewPosition.textContent = `${previewIndex + 1} / ${previewScreens.length} · ${screen.meta}`;
}

previewButtons.forEach((button, position) => {
  button.addEventListener("click", () => {
    showPreviewScreen(position);
    screenPreview.showModal();
  });
});

screenPreview.querySelectorAll("[data-preview-step]").forEach((button) => {
  button.addEventListener("click", () => showPreviewScreen(previewIndex + Number(button.dataset.previewStep)));
});

screenPreview.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showPreviewScreen(previewIndex + (event.key === "ArrowRight" ? 1 : -1));
});

const dialog = document.getElementById("download-dialog");
const dialogTitle = document.getElementById("dialog-title");
const dialogCopy = document.getElementById("dialog-copy");

document.querySelectorAll("[data-platform]").forEach((button) => {
  button.addEventListener("click", () => {
    const platform = button.dataset.platform;
    dialogTitle.textContent = platform + " 下载入口即将开放";
    dialogCopy.textContent = "呼拉圈 " + platform + " 客户端的官方安装链接尚未接入。开放后，我们会在这里提供安全的下载入口。";
    dialog.showModal();
  });
});

document.querySelector("[data-close-dialog]").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

const posterStage = document.querySelector(".hero");
const heroPosters = posterStage ? Array.from(posterStage.querySelectorAll(".hero-poster")) : [];
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupProductCards() {
  const track = document.getElementById("moment-track");
  const scene = track.closest(".moments");
  const slides = Array.from(track.children);
  const captions = Array.from(scene.querySelectorAll(".moment-copy"));
  const links = Array.from(document.querySelectorAll(".moment-nav a"));
  let active = -1;
  let visibleCaption = 0;
  let captionTimer;
  let scrollFrame;
  let lastCardWheel = -Infinity;

  function centeredOffset(slide) {
    return slide.offsetLeft + (slide.offsetWidth - track.clientWidth) / 2;
  }

  function syncCaption() {
    if (captionTimer !== undefined || visibleCaption === active) return;
    const outgoing = captions[visibleCaption];
    outgoing.classList.remove("is-current");
    outgoing.setAttribute("aria-hidden", "true");

    function showCurrentCaption() {
      captionTimer = undefined;
      visibleCaption = active;
      captions[visibleCaption].classList.add("is-current");
      captions[visibleCaption].removeAttribute("aria-hidden");
    }

    if (reducedMotionQuery.matches) showCurrentCaption();
    else captionTimer = window.setTimeout(showCurrentCaption, 240);
  }

  function syncPosition() {
    const left = track.scrollLeft;
    const next = slides.reduce((nearest, slide, index) => {
      return Math.abs(centeredOffset(slide) - left) < Math.abs(centeredOffset(slides[nearest]) - left) ? index : nearest;
    }, 0);
    if (next === active) return;
    active = next;
    scene.dataset.current = String(active);
    slides.forEach((slide, index) => {
      const selected = index === active;
      slide.classList.toggle("is-current", selected);
      slide.classList.toggle("is-distant", Math.abs(index - active) > 1);
      const preview = slide.querySelector(".moment-screen");
      if (preview) preview.tabIndex = selected ? 0 : -1;
    });
    links.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    syncCaption();
  }

  function scrollToSlide(index) {
    const slide = slides[index];
    if (!slide) return;
    track.scrollTo({ left: centeredOffset(slide), behavior: reducedMotionQuery.matches ? "instant" : "smooth" });
  }

  track.addEventListener("click", (event) => {
    const index = slides.indexOf(event.target.closest(".moment-feature"));
    if (index !== -1 && index !== active) scrollToSlide(index);
  });
  links.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      scrollToSlide(index);
    });
  });
  track.addEventListener("keydown", (event) => {
    if (event.target !== track) return;
    const next = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: slides.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    scrollToSlide(next);
  });
  track.addEventListener("wheel", (event) => {
    if (event.ctrlKey || event.shiftKey || !event.cancelable || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    const now = performance.now();
    if (now - lastCardWheel < 360) {
      event.preventDefault();
      return;
    }

    const next = active + Math.sign(event.deltaY);
    if (!slides[next]) return;
    event.preventDefault();
    lastCardWheel = now;
    scrollToSlide(next);
  }, { passive: false });
  track.addEventListener("scroll", () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = undefined;
      syncPosition();
    });
  }, { passive: true });
  syncPosition();
}

setupProductCards();

let posterAnimations = [];
let heroOnScreen = true;
let posterResizeTimer;
let pointerFrame;
let lastPointerEvent;

function watchProductCopy() {
  if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;

  const reveal = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      reveal.unobserve(target);
      if (reducedMotionQuery.matches) return;

      const lines = target.querySelectorAll(".section-kicker, .moment-label, h2, h3, p:not(.section-kicker)");
      lines.forEach((line, index) => {
        const isTitle = line.matches("h2, h3");
        line.animate([
          { opacity: .18, translate: `0 ${isTitle ? 17 : 9}px` },
          { opacity: 1, translate: "0 0" }
        ], {
          duration: isTitle ? 660 : 500,
          delay: index * 95,
          easing: isTitle ? "cubic-bezier(.19,1,.31,1)" : "cubic-bezier(.25,.75,.35,1)",
          fill: "backwards"
        });
      });
    });
  }, { threshold: .16, rootMargin: "0px 0px -24px" });

  document.querySelectorAll(".experience .section-heading, .moments-heading, .brand-positioning-copy, .download-copy")
    .forEach((block) => reveal.observe(block));
}

watchProductCopy();

function startHeroCopyMotion() {
  if (reducedMotionQuery.matches || !Element.prototype.animate) return;

  const introParts = [
    { element: document.querySelector(".hero .eyebrow"), duration: 460, delay: 0, easing: "cubic-bezier(.22,.72,.28,1)", y: 9 },
    { element: document.querySelector(".hero h1"), duration: 650, delay: 30, easing: "cubic-bezier(.18,.9,.24,1)", y: 18, scale: .98 },
    { element: document.querySelector(".hero-lede"), duration: 580, delay: 110, easing: "cubic-bezier(.3,.66,.34,1)", y: 12 },
    { element: document.querySelector(".hero-actions"), duration: 490, delay: 170, easing: "cubic-bezier(.28,.7,.3,1)", y: 8 }
  ];

  introParts.forEach(({ element, duration, delay, easing, y, scale = 1 }) => {
    if (!element) return;
    element.animate([
      { opacity: .5, transform: `translate3d(0, ${y}px, 0) scale(${scale})` },
      { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }
    ], { duration, delay, easing, fill: "backwards" });
  });
}

function startHeroPosterMotion() {
  posterAnimations.forEach((animation) => animation.cancel());
  posterAnimations = [];

  if (!posterStage || !heroPosters.length || reducedMotionQuery.matches || !Element.prototype.animate) return;

  const stageRect = posterStage.getBoundingClientRect();
  const centerX = stageRect.left + stageRect.width / 2;
  const centerY = stageRect.top + stageRect.height * .47;
  const finalScale = window.matchMedia("(max-width: 650px)").matches ? 1.38 : 1.58;
  const duration = 11200;
  // Alternate left and right routes and start each poster at a different point in its loop.
  const phaseOrder = [0, 4, 3, 1, 2, 6, 5];

  heroPosters.forEach((poster, position) => {
    const rect = poster.getBoundingClientRect();
    const posterX = rect.left + rect.width / 2;
    const posterY = rect.top + rect.height / 2;
    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
    const insetX = rect.width * finalScale / 2 + 12;
    const insetY = rect.height * finalScale / 2 + 12;
    const endX = clamp(centerX + (posterX - centerX) * 1.37, stageRect.left + insetX, stageRect.right - insetX);
    const endY = clamp(centerY + (posterY - centerY) * 1.37, stageRect.top + insetY, stageRect.bottom - insetY);
    const keyframes = [
      { offset: 0, opacity: 0 },
      { offset: .19, opacity: .58 },
      { offset: .51, opacity: .98 },
      { offset: .8, opacity: .8 },
      { offset: 1, opacity: 0 }
    ].map(({ offset, opacity }) => {
      const scale = .08 + (finalScale - .08) * offset;
      const x = centerX + (endX - centerX) * offset - posterX;
      const y = centerY + (endY - centerY) * offset - posterY;
      return {
        offset,
        opacity,
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`
      };
    });

    posterAnimations.push(poster.animate(keyframes, {
      duration,
      iterations: Infinity,
      delay: -duration * phaseOrder[position] / heroPosters.length,
      easing: "cubic-bezier(.33,.36,.67,.69)",
      fill: "both"
    }));
  });
  if (!heroOnScreen) posterAnimations.forEach((animation) => animation.pause());
}

function resetHeroPointer() {
  if (!posterStage) return;
  posterStage.style.setProperty("--hero-pointer-x", "0px");
  posterStage.style.setProperty("--hero-pointer-y", "0px");
  heroPosters.forEach((poster) => {
    poster.style.setProperty("--poster-parallax-x", "0px");
    poster.style.setProperty("--poster-parallax-y", "0px");
  });
}

function moveHeroWithPointer(event) {
  if (!posterStage || reducedMotionQuery.matches || event.pointerType !== "mouse") return;
  lastPointerEvent = event;
  if (pointerFrame) return;

  pointerFrame = window.requestAnimationFrame(() => {
    const bounds = posterStage.getBoundingClientRect();
    const pointerX = (lastPointerEvent.clientX - bounds.left) / bounds.width - .5;
    const pointerY = (lastPointerEvent.clientY - bounds.top) / bounds.height - .5;
    posterStage.style.setProperty("--hero-pointer-x", `${pointerX * 14}px`);
    posterStage.style.setProperty("--hero-pointer-y", `${pointerY * 14}px`);

    heroPosters.forEach((poster, position) => {
      const depth = 4 + position % 4 * 2;
      poster.style.setProperty("--poster-parallax-x", `${pointerX * depth}px`);
      poster.style.setProperty("--poster-parallax-y", `${pointerY * depth}px`);
    });
    pointerFrame = undefined;
  });
}

function scheduleHeroPosterMotion() {
  window.clearTimeout(posterResizeTimer);
  posterResizeTimer = window.setTimeout(() => window.requestAnimationFrame(startHeroPosterMotion), 160);
}

if (posterStage && heroPosters.length) {
  startHeroCopyMotion();
  window.requestAnimationFrame(startHeroPosterMotion);
  posterStage.addEventListener("pointermove", moveHeroWithPointer, { passive: true });
  posterStage.addEventListener("pointerleave", resetHeroPointer, { passive: true });
  window.addEventListener("resize", scheduleHeroPosterMotion, { passive: true });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      heroOnScreen = entry.isIntersecting;
      posterAnimations.forEach((animation) => heroOnScreen ? animation.play() : animation.pause());
    }).observe(posterStage);
  }
  reducedMotionQuery.addEventListener("change", () => {
    if (reducedMotionQuery.matches) resetHeroPointer();
    scheduleHeroPosterMotion();
  });
}
