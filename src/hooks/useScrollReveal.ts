import { useEffect } from 'react';

/**
 * Scroll-reveal for elements marked with `data-reveal` or children of `data-reveal-group`.
 * Uses IntersectionObserver (no scroll listeners) and only toggles a class, so the
 * animation itself runs on the compositor (transform + opacity).
 * Reduced motion: CSS shortens it to an opacity fade (tier 2), never hides content.
 */
export function useScrollReveal(): void {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('reveal-ready');

    const targets: Element[] = [];
    document.querySelectorAll('[data-reveal]').forEach((el) => targets.push(el));
    document.querySelectorAll('[data-reveal-group]').forEach((group) => {
      Array.from(group.children).forEach((child, index) => {
        (child as HTMLElement).style.setProperty('--reveal-delay', `${Math.min(index, 6) * 70}ms`);
        child.setAttribute('data-reveal-item', '');
        targets.push(child);
      });
    });

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      root.classList.remove('reveal-ready');
    };
  }, []);
}
