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
      const intro = $(".intro")[0];
      const hero = $(".hero__image")[0];

      // Figma의 일곱 장면을 한 화면에서 차례로 합성한다.
      gsap.set("[data-stage]", { autoAlpha: 0 });
      gsap.set(hero, { y: 28, autoAlpha: 0 });
      intro.hidden = false;

      const sequence = gsap.timeline({
        onComplete() {
          intro.hidden = true;
        }
      });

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

      sequence
        .to(intro, { autoAlpha: 0, duration: 0.7, ease: "power2.inOut" }, 2.05)
        .to(hero, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power2.out", clearProps: "all" }, 2);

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

      return () => { intro.hidden = true; };
    });

    if (window.ScrollTrigger) {
      $(window).one("load", () => ScrollTrigger.refresh());
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    }
  });
})();

