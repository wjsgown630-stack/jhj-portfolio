/* global jQuery, gsap, ScrollTrigger */
(function (window, document) {
  "use strict";

  // 콘텐츠는 기본적으로 보인다. CDN 로딩 실패 시에도 페이지를 읽을 수 있다.
  if (!window.jQuery || !window.gsap || !window.ScrollTrigger) return;

  jQuery(function ($) {
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    const heroImage = document.querySelector(".hero__image");

    media.add("(prefers-reduced-motion: no-preference)", function (context) {
      const heroTween = gsap.from(heroImage, {
        autoAlpha: 0,
        y: 48,
        duration: 1.2,
        ease: "power2.out",
        paused: true,
        clearProps: "opacity,visibility,transform"
      });

      // 이미지 다운로드가 끝난 뒤 페이드 업을 시작한다.
      function showHero() {
        heroTween.play();
      }

      if (heroImage.complete) {
        showHero();
      } else {
        $(heroImage).one("load.hero error.hero", showHero);
      }

      // 실제 화면에 들어온 항목만 묶어 순차 등장시킨다.
      // 모바일에서 아래쪽 카드가 미리 재생되는 것을 방지한다.
      const revealItems = gsap.utils.toArray("[data-reveal]");
      gsap.set(revealItems, { autoAlpha: 0, y: 28 });
      ScrollTrigger.batch(revealItems, {
        start: "top 90%",
        once: true,
        interval: 0.1,
        onEnter: function (items) {
          context.add(function () {
            gsap.to(items, {
              autoAlpha: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.12,
              ease: "power2.out",
              clearProps: "opacity,visibility,transform"
            });
          });
        }
      });

      $("[data-fade-up]").each(function () {
        gsap.from(this, {
          autoAlpha: 0,
          y: 40,
          duration: 1.2,
          ease: "power2.out",
          clearProps: "opacity,visibility,transform",
          scrollTrigger: { trigger: this, start: "top 90%", once: true }
        });
      });

      return function () {
        $(heroImage).off(".hero");
      };
    });

    // 웹폰트와 이미지가 로드된 최종 레이아웃으로 트리거 위치를 갱신한다.
    $(window).on("load.profile", function () {
      ScrollTrigger.refresh();
    });

    if (document.fonts) {
      document.fonts.ready.then(function () {
        ScrollTrigger.refresh();
      });
    }
  });
})(window, document);
