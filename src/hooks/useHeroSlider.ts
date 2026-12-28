import { useState, useCallback } from 'react';
import { HERO_SLIDES, type HeroSlide } from '../data/mockData';

export interface UseHeroSliderResult {
  readonly activeIndex: number;
  readonly activeSlide: HeroSlide;
  readonly slides: readonly HeroSlide[];
  readonly selectSlide: (index: number) => void;
  readonly mobileMenuOpen: boolean;
  readonly toggleMobileMenu: () => void;
  readonly closeMobileMenu: () => void;
  readonly videoModalOpen: boolean;
  readonly openVideoModal: () => void;
  readonly closeVideoModal: () => void;
}

export function useHeroSlider(): UseHeroSliderResult {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [videoModalOpen, setVideoModalOpen] = useState<boolean>(false);

  const selectSlide = useCallback((index: number) => {
    if (index >= 0 && index < HERO_SLIDES.length) {
      setActiveIndex(index);
    }
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const openVideoModal = useCallback(() => {
    setVideoModalOpen(true);
  }, []);

  const closeVideoModal = useCallback(() => {
    setVideoModalOpen(false);
  }, []);

  return {
    activeIndex,
    activeSlide: HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0],
    slides: HERO_SLIDES,
    selectSlide,
    mobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    videoModalOpen,
    openVideoModal,
    closeVideoModal,
  };
}
