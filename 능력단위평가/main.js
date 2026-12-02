/* global jQuery, gsap, ScrollTrigger */
(function () {
  "use strict";

  if (!window.jQuery) return;

  jQuery(function ($) {
    const popup = $(".popup")[0];

    $(".project-card__actions button").on("click", function () {
      $("#popup-title").text($(this).text());
      popup.showModal();
    });

    $(".popup-close").on("click", () => popup.close());

    if (!window.gsap) return;

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      // 첫 섹션에서 별과 연결선을 완성한 뒤 그대로 두는 타임라인.
      gsap.set("[data-stage]", { autoAlpha: 0 });
      const sequence = gsap.timeline();

      for (let stage = 1; stage <= 6; stage += 1) {
        const time = 0.2 + (stage - 1) * 0.24;
        const pieces = '.intro__piece[data-stage="' + stage + '"]';
        const connection = '.intro__connection[data-stage="' + stage + '"]';

        if (stage > 1) {
          sequence.to(connection, {
            autoAlpha: 1, duration: 0.24, ease: "power1.inOut"
          }, time);
        }

        sequence.fromTo(pieces, { scale: 0.86 }, {
          autoAlpha: 1, scale: 1, duration: 0.3, ease: "power2.out"
        }, time + 0.09);
      }

      if (window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);

        gsap.utils.toArray("[data-reveal-group]").forEach((group) => {
          gsap.from(group.querySelectorAll("[data-reveal]"), {
            y: 24,
            autoAlpha: 0,
            duration: 0.65,
            stagger: 0.1,
            ease: "power2.out",
            clearProps: "opacity,visibility,transform",
            scrollTrigger: { trigger: group, start: "top 87%", once: true }
          });
        });

        gsap.from("[data-fade-up]", {
          y: 40,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power2.out",
          clearProps: "opacity,visibility,transform",
          scrollTrigger: { trigger: ".statement", start: "top 85%", once: true }
        });
      }
    });

    if (window.ScrollTrigger) {
      $(window).one("load", () => ScrollTrigger.refresh());
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    }
  });
})();

