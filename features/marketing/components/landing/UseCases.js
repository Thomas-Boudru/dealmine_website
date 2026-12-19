import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import styles from "../../styles/landing/UseCases.module.css";
import { USE_CASE_NAVIGATION_EVENT } from "../../utils/useCaseNavigation";

const MOBILE_BREAKPOINT = "(max-width: 768px)";

const USE_CASES = [
  {
    id: "integrators",
    title: "Software & ERP integrators",
    image: "/illustrations/use-cases/erp.webp",
    description:
      "Discover implementation projects, understand your competitors and identify businesses ready for change.",
    prompts: [
      "Find industrial companies in Wallonia using Odoo.",
      "Identify delaware's customers in Brussels.",
      "Find companies preparing an ERP migration.",
    ],
  },
  {
    id: "consulting",
    title: "IT consulting & services",
    image: "/illustrations/use-cases/consulting.webp",
    description:
      "Find new projects, identify emerging needs and prepare your next commercial meeting.",
    prompts: [
      "Find companies recruiting data engineers in Belgium.",
      "Identify relevant public IT tenders for my business.",
      "Analyze this company before my sales meeting.",
    ],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity & infrastructure",
    image: "/illustrations/use-cases/cybersecurity.webp",
    description:
      "Anticipate infrastructure investments, security projects and upcoming contract renewals.",
    prompts: [
      "Find organizations planning a cloud migration.",
      "Which public cybersecurity contracts expire next year?",
      "Identify the IT infrastructure suppliers of BNP Paribas Fortis.",
    ],
  },
  {
    id: "software",
    title: "Software vendors & digital agencies",
    image: "/illustrations/use-cases/digital.webp",
    description:
      "Identify growing businesses and uncover new markets for your digital solutions.",
    prompts: [
      "Find Belgian retailers with revenue growth above 20%.",
      "Identify companies expanding their e-commerce operations.",
      "Build a list of 50 prospects matching my ideal customer profile.",
    ],
  },
];

/* ========================================
   USE CASE CARD
======================================== */

function UseCaseCard({ item, position, onSelect, isActive, isMobile }) {
  const { t } = useTranslation();

  const [imageError, setImageError] = useState(false);

  return (
    <article
      data-use-case-card
      data-use-case-id={item.id}
      className={`${styles.card} ${styles[position]}`}
      aria-hidden={!isMobile && !isActive}
      onClick={!isMobile && !isActive ? onSelect : undefined}
    >
      <div className={styles.cardImage}>
        {!imageError && (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(max-width: 420px) 88vw, (max-width: 768px) 440px, (max-width: 1200px) 460px, 560px"
            quality={92}
            className={styles.image}
            onError={() => setImageError(true)}
          />
        )}
      </div>

      <div className={styles.cardContent}>
        <h3 className={styles.cardTitle}>{t(item.title)}</h3>

        <p className={styles.cardDescription}>{t(item.description)}</p>

        <div className={styles.prompts}>
          <span className={styles.promptsLabel}>{t("What you could ask")}</span>

          {item.prompts.map((prompt, index) => (
            <div
              key={prompt}
              className={`${styles.prompt} ${styles[`prompt${index + 1}`]}`}
            >
              <Search
                size={17}
                strokeWidth={1.7}
                className={styles.promptIcon}
              />

              <span>“{t(prompt)}”</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

/* ========================================
   USE CASES SECTION
======================================== */

export default function UseCases() {
  const { t } = useTranslation();
  const router = useRouter();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const stageRef = useRef(null);
  const activeIndexRef = useRef(0);
  const programmaticTargetRef = useRef(null);

  const total = USE_CASES.length;

  /* ========================================
     ACTIVE CARD
  ======================================== */

  function updateActiveIndex(index) {
    activeIndexRef.current = index;
    setActiveIndex(index);
  }

  /* ========================================
     SCROLL TO MOBILE CARD
  ======================================== */

  function scrollToCard(index, behavior = "smooth") {
    const stage = stageRef.current;

    if (!stage) return;

    const cards = stage.querySelectorAll("[data-use-case-card]");

    const card = cards[index];

    if (!card) return;

    programmaticTargetRef.current = index;

    const stageRect = stage.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    const left =
      stage.scrollLeft +
      cardRect.left -
      stageRect.left -
      (stage.clientWidth - cardRect.width) / 2;

    stage.scrollTo({
      left,
      behavior,
    });
  }

  function activateUseCase(useCaseId) {
    const index = USE_CASES.findIndex((item) => item.id === useCaseId);

    if (index === -1) return;

    updateActiveIndex(index);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.requestAnimationFrame(() => {
      document.getElementById("use-cases")?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });

      if (window.matchMedia(MOBILE_BREAKPOINT).matches) {
        scrollToCard(index, reducedMotion ? "instant" : "smooth");
      }
    });
  }

  useEffect(() => {
    if (!router.isReady) return undefined;

    function activateHashUseCase() {
      const hash = window.location.hash.slice(1);
      const prefix = "use-cases-";

      if (hash.startsWith(prefix)) {
        activateUseCase(hash.slice(prefix.length));
      }
    }

    function handleNavigationRequest(event) {
      activateUseCase(event.detail?.useCaseId);
    }

    activateHashUseCase();
    window.addEventListener("hashchange", activateHashUseCase);
    window.addEventListener(
      USE_CASE_NAVIGATION_EVENT,
      handleNavigationRequest,
    );

    return () => {
      window.removeEventListener("hashchange", activateHashUseCase);
      window.removeEventListener(
        USE_CASE_NAVIGATION_EVENT,
        handleNavigationRequest,
      );
    };
  }, [router.isReady]);

  /* ========================================
     RESPONSIVE MODE
  ======================================== */

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_BREAKPOINT);

    let frameId = null;

    function updateMode() {
      const mobile = mediaQuery.matches;

      setIsMobile(mobile);

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }

      frameId = window.requestAnimationFrame(() => {
        frameId = null;

        const stage = stageRef.current;

        if (!stage) return;

        if (mobile) {
          scrollToCard(activeIndexRef.current, "instant");
        } else {
          stage.scrollLeft = 0;
        }
      });
    }

    updateMode();

    mediaQuery.addEventListener("change", updateMode);

    return () => {
      mediaQuery.removeEventListener("change", updateMode);

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  /* ========================================
     MOBILE SCROLL SYNCHRONIZATION
  ======================================== */

  useEffect(() => {
    if (!isMobile) return;

    const stage = stageRef.current;

    if (!stage) return;

    let frameId = null;

    function updateVisibleCard() {
      frameId = null;

      const cards = Array.from(stage.querySelectorAll("[data-use-case-card]"));

      const stageRect = stage.getBoundingClientRect();

      const stageCenter = stageRect.left + stageRect.width / 2;

      let closestIndex = 0;
      let closestDistance = Infinity;

      cards.forEach((card, index) => {
        const cardRect = card.getBoundingClientRect();

        const cardCenter = cardRect.left + cardRect.width / 2;

        const distance = Math.abs(cardCenter - stageCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      if (closestIndex !== activeIndexRef.current) {
        const programmaticTarget = programmaticTargetRef.current;

        if (
          programmaticTarget !== null &&
          closestIndex !== programmaticTarget
        ) {
          return;
        }

        programmaticTargetRef.current = null;
        updateActiveIndex(closestIndex);
      } else if (closestIndex === programmaticTargetRef.current) {
        programmaticTargetRef.current = null;
      }
    }

    function handleScroll() {
      if (frameId !== null) return;

      frameId = window.requestAnimationFrame(updateVisibleCard);
    }

    stage.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      stage.removeEventListener("scroll", handleScroll);

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [isMobile]);

  /* ========================================
     NAVIGATION
  ======================================== */

  function goToCard(index) {
    if (index < 0 || index >= total) return;

    if (window.matchMedia(MOBILE_BREAKPOINT).matches) {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      updateActiveIndex(index);
      scrollToCard(index, reducedMotion ? "instant" : "smooth");

      return;
    }

    updateActiveIndex(index);
  }

  function navigate(direction) {
    const currentIndex = activeIndexRef.current;

    if (isMobile) {
      const nextIndex = Math.max(
        0,
        Math.min(total - 1, currentIndex + direction),
      );

      goToCard(nextIndex);

      return;
    }

    const nextIndex = (currentIndex + direction + total) % total;

    goToCard(nextIndex);
  }

  /* ========================================
     DESKTOP CARD POSITION
  ======================================== */

  function getPosition(index) {
    const distance = (index - activeIndex + total) % total;

    if (distance === 0) return "active";

    if (distance === 1) return "next";

    if (distance === total - 1) return "previous";

    return "hidden";
  }

  /* ========================================
     KEYBOARD NAVIGATION
  ======================================== */

  function handleKeyDown(event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigate(-1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      navigate(1);
    }

    if (event.key === "Home") {
      event.preventDefault();
      goToCard(0);
    }

    if (event.key === "End") {
      event.preventDefault();
      goToCard(total - 1);
    }
  }

  /* ========================================
     RENDER
  ======================================== */

  return (
    <section id="use-cases" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <h2 className={styles.title}>
            {t("Your expertise. Real opportunities.")}
          </h2>

          <p className={styles.description}>
            {t(
              "Ask the right questions. Discover the opportunities that matter to your business.",
            )}
          </p>
        </div>

        <div
          className={styles.carousel}
          role="region"
          aria-roledescription="carousel"
          aria-label={t("Use cases")}
          onKeyDown={handleKeyDown}
        >
          {/* CARDS */}

          <div ref={stageRef} className={styles.stage}>
            {USE_CASES.map((item, index) => (
              <UseCaseCard
                key={item.id}
                item={item}
                position={getPosition(index)}
                isActive={index === activeIndex}
                isMobile={isMobile}
                onSelect={() => goToCard(index)}
              />
            ))}
          </div>

          {/* DESKTOP NAVIGATION */}

          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowLeft}`}
            onClick={() => navigate(-1)}
            aria-label={t("Previous use case")}
          >
            <ChevronLeft size={24} strokeWidth={1.8} />
          </button>

          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowRight}`}
            onClick={() => navigate(1)}
            aria-label={t("Next use case")}
          >
            <ChevronRight size={24} strokeWidth={1.8} />
          </button>

          {/* PAGINATION */}

          <div className={styles.pagination}>
            {USE_CASES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.dot} ${
                  activeIndex === index ? styles.dotActive : ""
                }`}
                onClick={() => goToCard(index)}
                aria-label={t(item.title)}
                aria-current={activeIndex === index ? "true" : undefined}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
