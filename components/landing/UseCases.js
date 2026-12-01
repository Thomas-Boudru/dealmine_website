import { useState, useRef } from "react";
import Image from "next/image";
import { useTranslation } from "react-i18next";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import styles from "../../styles/landing/UseCases.module.css";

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

function UseCaseCard({ item, position, onSelect, isActive }) {
  const { t } = useTranslation();
  const [imageError, setImageError] = useState(false);

  return (
    <article
      className={`${styles.card} ${styles[position]}`}
      aria-hidden={!isActive}
      onClick={isActive ? undefined : onSelect}
    >
      <div className={styles.cardImage}>
        {!imageError && (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(max-width: 768px) 90vw, 560px"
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

export default function UseCases() {
  const { t } = useTranslation();

  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef(null);

  const total = USE_CASES.length;

  const navigate = (direction) => {
    setActiveIndex((previous) => (previous + direction + total) % total);
  };

  const getPosition = (index) => {
    const distance = (index - activeIndex + total) % total;

    if (distance === 0) return "active";
    if (distance === 1) return "next";
    if (distance === total - 1) return "previous";

    return "hidden";
  };

  const handleTouchStart = (event) => {
    touchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  };

  const handleTouchEnd = (event) => {
    if (!touchStart.current) return;

    const deltaX = touchStart.current.x - event.changedTouches[0].clientX;

    const deltaY = touchStart.current.y - event.changedTouches[0].clientY;

    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      navigate(deltaX > 0 ? 1 : -1);
    }

    touchStart.current = null;
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigate(-1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      navigate(1);
    }
  };

  return (
    <section id="use-cases" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>{t("Use cases")}</span>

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
          <div
            className={styles.stage}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={() => {
              touchStart.current = null;
            }}
          >
            {USE_CASES.map((item, index) => (
              <UseCaseCard
                key={item.id}
                item={item}
                position={getPosition(index)}
                isActive={index === activeIndex}
                onSelect={() => setActiveIndex(index)}
              />
            ))}
          </div>

          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowPrevious}`}
            onClick={() => navigate(-1)}
            aria-label={t("Previous use case")}
          >
            <ChevronLeft size={24} strokeWidth={1.8} />
          </button>

          <button
            type="button"
            className={`${styles.arrow} ${styles.arrowNext}`}
            onClick={() => navigate(1)}
            aria-label={t("Next use case")}
          >
            <ChevronRight size={24} strokeWidth={1.8} />
          </button>

          <div className={styles.pagination}>
            {USE_CASES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.dot} ${
                  activeIndex === index ? styles.dotActive : ""
                }`}
                onClick={() => setActiveIndex(index)}
                aria-label={t(item.title)}
                aria-current={activeIndex === index ? "true" : undefined}
              />
            ))}
          </div>

          <span className={styles.srOnly} aria-live="polite">
            {t(USE_CASES[activeIndex].title)}
          </span>
        </div>
      </div>
    </section>
  );
}
