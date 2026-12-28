import React from 'react';
import { Link } from 'react-router-dom';
import {
  BRAND,
  IMAGES,
  LANDING_COPY,
  TICKER_ITEMS,
  SERVICE_PROGRAMS,
  WHY_CHOOSE_TOP_FEATURES,
  WHY_CHOOSE_BOTTOM_FEATURES,
  SKILL_METRICS,
  ACHIEVEMENT_STATS,
} from '../data/mockData';
import { useHeroSlider } from '../hooks/useHeroSlider';
import { LandingHeader } from '../components/LandingHeader';
import { MaterialIcon } from '../components/MaterialIcon';
import { ServiceCard } from '../components/ServiceCard';
import { FeatureCard } from '../components/FeatureCard';
import { VideoProfileModal } from '../components/VideoProfileModal';

export interface LandingPageProps {
  readonly className?: string;
}

export const LandingPage: React.FC<LandingPageProps> = ({ className = '' }) => {
  const {
    activeIndex,
    activeSlide,
    slides,
    selectSlide,
    mobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    videoModalOpen,
    openVideoModal,
    closeVideoModal,
  } = useHeroSlider();

  return (
    <div
      className={`min-h-screen flex flex-col bg-surface dark:bg-surface text-on-surface dark:text-on-surface ${className}`.trim()}
    >
      <LandingHeader
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={toggleMobileMenu}
        onCloseMobileMenu={closeMobileMenu}
      />

      <main className="flex-1 flex flex-col">
        <section id="hero" className="relative overflow-hidden bg-surface dark:bg-surface">
          <div className="absolute inset-0">
            <img
              src={IMAGES.heroAthlete}
              alt={IMAGES.heroAthleteAlt}
              className="w-full h-full object-cover object-center opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/85 to-surface/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-surface/60" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-gutter-lg pt-gutter-xl pb-section-md flex flex-col gap-gutter-xl">
            <div className="select-none pointer-events-none flex flex-col leading-none" aria-hidden="true">
              <span className="font-display text-display-xl-mobile md:text-display-xl uppercase tracking-tight text-outline-hero">
                {BRAND.name}
              </span>
              <span className="font-display text-display-xl-mobile md:text-display-xl uppercase tracking-tight text-outline-echo -mt-gutter-md">
                {BRAND.name}
              </span>
            </div>

            <div className="max-w-xl flex flex-col gap-gutter-lg">
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface dark:text-on-surface text-balance">
                {activeSlide.headline}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant dark:text-on-surface-variant text-pretty max-w-prose">
                {activeSlide.subcopy}
              </p>

              <div className="flex flex-wrap items-center gap-gutter-lg pt-gutter-sm">
                <Link
                  to="/dashboard/booking"
                  className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-lg px-gutter-lg py-gutter-md rounded transition-colors duration-state-change ease-state-change hover:bg-on-primary-container dark:hover:bg-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>{LANDING_COPY.primaryCta}</span>
                </Link>

                <button
                  type="button"
                  onClick={openVideoModal}
                  className="inline-flex items-center gap-gutter-sm text-on-surface dark:text-on-surface font-label text-label-lg px-gutter-md py-gutter-sm rounded transition-colors duration-state-change ease-state-change hover:text-primary dark:hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary dark:bg-primary text-on-primary dark:text-on-primary"
                    aria-hidden="true"
                  >
                    <MaterialIcon name="play_arrow" filled className="text-body-lg" />
                  </span>
                  <span>{LANDING_COPY.secondaryCta}</span>
                </button>
              </div>
            </div>

            <div
              className="flex items-center justify-center gap-gutter-md pt-gutter-lg"
              role="tablist"
              aria-label="Hero highlights"
            >
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectSlide(idx)}
                    className={
                      isActive
                        ? 'inline-flex items-center justify-center w-7 h-7 rounded-full border border-primary dark:border-primary bg-surface-container dark:bg-surface-container text-primary dark:text-primary font-mono text-mono-md tabular-nums'
                        : 'inline-flex items-center justify-center w-7 h-7 rounded-full border border-outline-variant dark:border-outline-variant text-on-surface-variant dark:text-on-surface-variant hover:border-primary dark:hover:border-primary hover:text-primary dark:hover:text-primary font-mono text-mono-md tabular-nums transition-colors duration-state-change'
                    }
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section
          aria-label="Club highlights"
          className="bg-primary dark:bg-primary text-on-primary dark:text-on-primary py-gutter-md border-y border-primary dark:border-primary"
        >
          <div className="max-w-7xl mx-auto px-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
            {TICKER_ITEMS.map((item) => (
              <div key={item.id} className="inline-flex items-center gap-gutter-sm">
                <MaterialIcon name="diamond" filled className="text-body-md" />
                <span
                  className={`font-headline text-label-lg uppercase tracking-wider ${
                    item.tabular ? 'tabular-nums' : ''
                  }`.trim()}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="bg-surface dark:bg-surface py-section-lg">
          <div className="max-w-7xl mx-auto px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7">
              <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface dark:text-on-surface text-balance">
                {LANDING_COPY.aboutHeadingPrefix}
                <span className="text-primary dark:text-primary">
                  {LANDING_COPY.aboutHeadingHighlight1}
                </span>
                {LANDING_COPY.aboutHeadingMiddle}
                <span className="text-primary dark:text-primary">
                  {LANDING_COPY.aboutHeadingHighlight2}
                </span>
              </h2>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant text-pretty max-w-prose">
                {LANDING_COPY.aboutBody}
              </p>
              <div>
                <a
                  href="#why-us"
                  className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface dark:text-on-surface uppercase tracking-wider hover:text-primary dark:hover:text-primary transition-colors duration-state-change"
                >
                  <span>{LANDING_COPY.aboutCta}</span>
                  <MaterialIcon name="north_east" className="text-body-md" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="bg-surface dark:bg-surface py-section-md">
          <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col gap-gutter-xl">
            <div className="text-center flex flex-col items-center gap-gutter-sm">
              <div className="inline-flex items-center gap-gutter-xs text-primary dark:text-primary">
                <MaterialIcon name="diamond" filled className="text-body-sm" />
                <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant dark:text-on-surface-variant">
                  {LANDING_COPY.servicesEyebrow}
                </span>
              </div>
              <h2 className="font-display text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface dark:text-on-surface">
                {LANDING_COPY.servicesHeading}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {SERVICE_PROGRAMS.map((program) => (
                <ServiceCard key={program.id} program={program} />
              ))}
            </div>

            <div className="flex justify-center pt-gutter-sm">
              <Link
                to="/dashboard/booking"
                className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-lg px-gutter-lg py-gutter-md rounded transition-colors duration-state-change ease-state-change hover:bg-on-primary-container dark:hover:bg-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>{LANDING_COPY.seeAllServicesCta}</span>
              </Link>
            </div>
          </div>
        </section>

        <section
          id="why-us"
          className="bg-surface-container dark:bg-surface-container py-section-lg border-y border-outline-variant dark:border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col gap-gutter-xl">
            <div className="text-center flex flex-col items-center gap-gutter-md max-w-2xl mx-auto">
              <h2 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-on-surface dark:text-on-surface">
                {LANDING_COPY.whyUsHeadingPrefix}
                <span className="text-primary dark:text-primary">
                  {LANDING_COPY.whyUsHeadingHighlight}
                </span>
              </h2>
              <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant text-pretty">
                {LANDING_COPY.whyUsBody}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-6">
                <img
                  src={IMAGES.whyChooseTrainers}
                  alt={IMAGES.whyChooseTrainersAlt}
                  className="w-full h-80 object-cover rounded-sm border border-outline-variant dark:border-outline-variant"
                />
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 gap-gutter-lg">
                {WHY_CHOOSE_TOP_FEATURES.map((feature) => (
                  <FeatureCard key={feature.id} feature={feature} />
                ))}
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 gap-gutter-lg order-2 lg:order-1">
                {WHY_CHOOSE_BOTTOM_FEATURES.map((feature) => (
                  <FeatureCard key={feature.id} feature={feature} />
                ))}
              </div>

              <div className="lg:col-span-6 order-1 lg:order-2">
                <img
                  src={IMAGES.whyChooseEquipment}
                  alt={IMAGES.whyChooseEquipmentAlt}
                  className="w-full h-80 object-cover rounded-sm border border-outline-variant dark:border-outline-variant"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="achievements" className="bg-surface dark:bg-surface py-section-lg">
          <div className="max-w-7xl mx-auto px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-xs text-primary dark:text-primary">
                <MaterialIcon name="diamond" filled className="text-body-sm" />
                <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant dark:text-on-surface-variant">
                  {LANDING_COPY.achievementsEyebrow}
                </span>
              </div>

              <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface dark:text-on-surface text-balance">
                {LANDING_COPY.achievementsHeading}
              </h2>

              <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant text-pretty max-w-prose">
                {LANDING_COPY.achievementsBody}
              </p>

              <div className="flex flex-col gap-gutter-md pt-gutter-sm max-w-lg">
                {SKILL_METRICS.map((skill) => (
                  <div key={skill.id} className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-on-surface dark:text-on-surface">
                        {skill.label}
                      </span>
                      <span className="font-mono text-mono-md text-primary dark:text-primary tabular-nums">
                        {skill.percentage}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-surface-container-highest dark:bg-surface-container-highest rounded-full overflow-hidden">
                      <div className={`h-full bg-primary dark:bg-primary ${skill.widthClass}`} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-gutter-sm">
                <Link
                  to="/dashboard/booking"
                  className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-lg px-gutter-lg py-gutter-md rounded transition-colors duration-state-change ease-state-change hover:bg-on-primary-container dark:hover:bg-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>{LANDING_COPY.primaryCta}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-gutter-lg lg:pl-gutter-xl lg:border-l lg:border-outline-variant dark:lg:border-outline-variant">
              {ACHIEVEMENT_STATS.map((stat) => (
                <div key={stat.id} className="flex flex-col gap-gutter-xs">
                  <span
                    className={`font-display text-display-lg-mobile md:text-display-lg tabular-nums ${
                      stat.outlined
                        ? 'text-outline-stat'
                        : 'text-on-surface dark:text-on-surface'
                    }`}
                  >
                    {stat.value}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer
        id="footer"
        className="bg-surface-container dark:bg-surface-container border-t border-outline-variant dark:border-outline-variant py-gutter-xl"
      >
        <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col md:flex-row items-center justify-between gap-gutter-md">
          <Link
            to="/"
            className="font-display text-headline-sm italic font-black tracking-tight text-primary dark:text-primary uppercase"
          >
            {BRAND.name}
          </Link>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {BRAND.footerSchedule}
          </span>
          <div className="flex items-center gap-gutter-lg">
            <Link
              to="/dashboard"
              className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary transition-colors duration-state-change"
            >
              Admin Dashboard
            </Link>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              {BRAND.copyright}
            </span>
          </div>
        </div>
      </footer>

      <VideoProfileModal isOpen={videoModalOpen} onClose={closeVideoModal} />
    </div>
  );
};

export default LandingPage;
