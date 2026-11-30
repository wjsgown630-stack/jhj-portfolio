/* global jQuery, gsap, ScrollTrigger */
(function (window, document) {
  "use strict";

  // 콘텐츠는 기본적으로 보인다. CDN 로딩 실패 시에도 페이지를 읽을 수 있다.
  if (!window.jQuery) return;

  jQuery(function ($) {
    // 버튼 글자색 변경 실습
    $(".web-btn, .pro-btn, .pdf-btn").click(function () {
      $(this).addClass("active");
    });

    // 팝업 열기 실습
    $(".web-btn").click(function () {
      $(".popup").addClass("active");
    });

    $(".pro-btn").click(function () {
      $(".popup").addClass("active");
    });

    $(".pdf-btn").click(function () {
      $(".popup").addClass("active");
    });

    // 팝업 닫기 실습
    $(".popup-close").click(function () {
      $(".popup").removeClass("active");
    });

    if (!window.gsap || !window.ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    const heroImage = document.querySelector(".hero__image");

    media.add("(prefers-reduced-motion: no-preference)", function (context) {
      const projects = $(".projects")[0];
      const scroller = $(".projects__scroller")[0];
      const horizontalDistance = () => scroller.scrollWidth - scroller.clientWidth;

      // 고정되는 카드의 위치 대신 작업물 섹션 진입을 기준으로 순차 등장시킨다.
      ScrollTrigger.create({
        trigger: projects,
        start: "top 90%",
        once: true,
        onEnter: () => context.add(() => {
          gsap.from($(".project-card[data-reveal]").toArray(), {
            opacity: 0,
            y: 28,
            duration: 0.8,
            stagger: 0.12,
            ease: "power2.out",
            clearProps: "opacity,transform"
          });
        })
      });

      // 작업물 구간을 고정하고 세로 스크롤 거리만큼 목업을 가로로 넘긴다.
      $(projects).addClass("projects--scroll-driven");
      gsap.fromTo(scroller, { scrollLeft: 0 }, {
        scrollLeft: horizontalDistance,
        ease: "none",
        scrollTrigger: {
          trigger: projects,
          start: "top top",
          end: () => "+=" + horizontalDistance(),
          pin: true,
          scrub: true,
          invalidateOnRefresh: true
        }
      });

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

      // 프로필은 화면에 들어온 항목만 묶어 순차 등장시킨다.
      const revealItems = gsap.utils.toArray(".profile [data-reveal]");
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
        $(projects).removeClass("projects--scroll-driven");
        scroller.scrollLeft = 0;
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
