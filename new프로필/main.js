/* global jQuery, gsap, ScrollTrigger */
(function ($) {
  "use strict";

  const dialog = document.querySelector(".project-dialog");
  $(".project-actions").on("click", "button", function () {
    const documentType = this.dataset.document;
    $("#project-dialog-title").text("작업물 " + this.dataset.project + " · " + documentType);
    dialog.showModal();
  });
  $(dialog).on("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const scene = document.querySelector(".scene");
  const particles = document.querySelector(".particles");
  const nodes = [];
  const u = pixels => pixels / 19.2 + "cqw";
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 44; index++) {
    const particle = document.createElement("img");
    particle.className = "particle";
    particle.alt = "";
    particle.src = "assets/particle-" + (index + 1) + ".svg";
    const size = 1 + (index * 17 % 7) / 2;
    particle.style.left = 7 + (index * 43.73) % 86 + "%";
    particle.style.top = 6 + (index * 29.7) % 86 + "%";
    particle.style.width = u(size);
    particle.style.height = u(size);
    fragment.append(particle);
    nodes.push(particle);
  }
  particles.append(fragment);

  const motion = gsap.matchMedia();
  motion.add("(prefers-reduced-motion: no-preference)", () => {
    const duration = 8;
    const curve = "power1.inOut";
    const timeline = gsap.timeline({ paused: true, repeat: -1 });

    function animate(target, frames, ease = curve) {
      const [first, ...rest] = frames;
      timeline.set(target, first[1], first[0]);
      let previousTime = first[0];
      for (const [time, values] of rest) {
        timeline.to(target, { ...values, duration: time - previousTime, ease }, previousTime);
        previousTime = time;
      }
    }

    const laceUp = scene.querySelector(".lace-exit--up");
    const laceDown = scene.querySelector(".lace-exit--down");
    const title = scene.querySelector(".cover-title");
    const shade = scene.querySelector(".shade");
    gsap.set([laceUp, laceDown], { opacity: 1 });
    gsap.set([title, shade], { opacity: 0 });
    gsap.from(scene, { opacity: 0, y: 18, duration: .6, ease: "power2.out" });
    for (const [layer, direction] of [[laceUp, -1], [laceDown, 1]]) {
      animate(layer, [
        [0, { opacity: 1, y: u(0) }],
        [1.2, { opacity: 1, y: u(0) }],
        [4.4, { opacity: 0, y: u(direction * 614.4) }]
      ]);
    }

    const sway = (target, times, vertical, angle) => {
      animate(scene.querySelector(target), times.map((time, index) => [
        time, { y: u(vertical[index]), rotation: angle[index] }
      ]));
    };
    sway(".lace--first img", [0, 7 / 3, 14 / 3, 7, 8], [8, -8, 8, -8, -2], [-1.5, 1.5, -1.5, 1.5, 0]);
    sway(".lace--second img", [0, 1, 4, 7, 8], [0, 10, -10, 10, 5], [0, -2, 2, -2, -1]);
    animate(scene.querySelector(".sun"), [[0, { opacity: .1 }], [7 / 3, { opacity: .3 }],
      [14 / 3, { opacity: .1 }], [7, { opacity: .3 }], [8, { opacity: .22 }]]);
    animate(shade, [[0, { opacity: 0 }], [2.8, { opacity: 0 }], [6, { opacity: .19 }]]);
    animate(title, [
      [0, { opacity: 0, y: u(20), filter: "blur(4px)" }],
      [2.8, { opacity: 0, y: u(20), filter: "blur(4px)" }],
      [6, { opacity: 1, y: u(0), filter: "blur(0px)" }]
    ]);

    // Figma samples the 8-second particle tracks in 24 equal intervals.
    nodes.forEach((particle, index) => {
      const cycle = 7 + (index % 8) * .7;
      const alpha = .25 + (index % 6) * .09;
      const dx = (index % 2 ? 1 : -1) * (1.5 + index % 5) * 19.2;
      const dy = (index % 4 === 0 ? 1 : -1) * (2 + index % 6) * 19.2;
      const frames = Array.from({ length: 25 }, (_, tick) => {
        const time = tick * duration / 24;
        const phase = (.5 * tick + index * .61) % cycle / cycle;
        return [time, { opacity: alpha * Math.sin(Math.PI * phase), x: u(dx * phase), y: u(dy * phase) }];
      });
      animate(particle, frames, "none");
    });

    let cancelled = false;
    let visible = false;
    let ready = false;
    const syncCover = () => timeline.paused(!(ready && visible));
    const coverObserver = ScrollTrigger.create({
      trigger: scene,
      start: "top bottom",
      end: "bottom top",
      onToggle: ({ isActive }) => { visible = isActive; syncCover(); }
    });
    visible = coverObserver.isActive;
    Promise.allSettled([...scene.querySelectorAll("img:not(.particle)")].map(image => image.decode())).then(() => {
      if (cancelled) return;
      ready = true;
      timeline.render(0);
      syncCover();
    });

    function reveal(section, elements, stagger) {
      gsap.from(elements, {
        opacity: 0, y: 28, duration: .65, stagger, ease: "power2.out",
        scrollTrigger: { trigger: section, start: "top 85%", once: true }
      });
    }

    reveal(".profile-grid", $(".profile [data-reveal]").get(), .14);
    reveal(".projects-scroll", $(".projects [data-reveal]").get(), .16);
    reveal(".statement p", $(".statement p").get(), 0);

    requestAnimationFrame(() => { if (!cancelled) ScrollTrigger.refresh(); });
    return () => { cancelled = true; };
  });
})(jQuery);
