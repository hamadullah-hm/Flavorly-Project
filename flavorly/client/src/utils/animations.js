import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isSmallScreen(breakpoint = 768) {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < breakpoint;
}

export function animateFadeUp(targets, trigger, options = {}) {
  const {
    y = 26,
    duration = 0.7,
    stagger = 0.08,
    start = 'top 86%',
    delay = 0,
  } = options;

  return gsap.from(targets, {
    y,
    opacity: 0,
    duration,
    delay,
    stagger,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: trigger
      ? {
          trigger,
          start,
          once: true,
        }
      : undefined,
  });
}

export function animateClipReveal(target, trigger, options = {}) {
  const { duration = 0.9, start = 'top 85%', delay = 0 } = options;

  return gsap.fromTo(
    target,
    {
      clipPath: 'inset(6% 0% 6% 0% round 20px)',
      scale: 1.04,
      opacity: 0.85,
    },
    {
      clipPath: 'inset(0% 0% 0% 0% round 20px)',
      scale: 1,
      opacity: 1,
      duration,
      delay,
      ease: 'power3.out',
      clearProps: 'clipPath,transform,opacity',
      scrollTrigger: trigger
        ? {
            trigger,
            start,
            once: true,
          }
        : undefined,
    }
  );
}

export function animateParallax(target, trigger, yPercent = 7) {
  if (isSmallScreen()) return null;

  return gsap.fromTo(
    target,
    { yPercent: -yPercent, scale: 1.12 },
    {
      yPercent,
      scale: 1.12,
      ease: 'none',
      scrollTrigger: {
        trigger,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.7,
      },
    }
  );
}

export function animatePageTransition(target) {
  return gsap.fromTo(
    target,
    { opacity: 0, y: 12 },
    {
      opacity: 1,
      y: 0,
      duration: 0.42,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    }
  );
}
