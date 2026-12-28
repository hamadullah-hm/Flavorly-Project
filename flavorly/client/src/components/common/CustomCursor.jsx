import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../utils/animations';
import './CustomCursor.css';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], .recipe-card, .category-card, input[type="checkbox"], select';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) {
      return undefined;
    }

    const isFinePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;

    if (!isFinePointer || !dotRef.current || !ringRef.current) {
      return undefined;
    }

    const dot = dotRef.current;
    const ring = ringRef.current;
    let isVisible = false;

    document.body.classList.add('has-custom-cursor');

    const ctx = gsap.context(() => {
      gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });

      const moveDotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
      const moveDotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
      const moveRingX = gsap.quickTo(ring, 'x', { duration: 0.32, ease: 'power3.out' });
      const moveRingY = gsap.quickTo(ring, 'y', { duration: 0.32, ease: 'power3.out' });

      const handleMouseMove = (e) => {
        if (!isVisible) {
          isVisible = true;
          gsap.to([dot, ring], { opacity: 1, duration: 0.2, overwrite: 'auto' });
        }
        moveDotX(e.clientX);
        moveDotY(e.clientY);
        moveRingX(e.clientX);
        moveRingY(e.clientY);
      };

      const handleMouseOver = (e) => {
        if (e.target?.closest?.(INTERACTIVE_SELECTOR)) {
          ring.classList.add('is-hover');
          gsap.to(ring, { scale: 1.55, duration: 0.24, ease: 'power2.out', overwrite: 'auto' });
          gsap.to(dot, { scale: 0.65, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
        }
      };

      const handleMouseOut = (e) => {
        const leavingInteractive = e.target?.closest?.(INTERACTIVE_SELECTOR);
        const enteringInteractive = e.relatedTarget?.closest?.(INTERACTIVE_SELECTOR);
        if (leavingInteractive && !enteringInteractive) {
          ring.classList.remove('is-hover');
          gsap.to(ring, { scale: 1, duration: 0.24, ease: 'power2.out', overwrite: 'auto' });
          gsap.to(dot, { scale: 1, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
        }
      };

      const handleMouseLeaveWindow = () => {
        isVisible = false;
        gsap.to([dot, ring], { opacity: 0, duration: 0.2, overwrite: 'auto' });
      };

      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.addEventListener('mouseover', handleMouseOver, { passive: true });
      document.addEventListener('mouseout', handleMouseOut, { passive: true });
      document.addEventListener('mouseleave', handleMouseLeaveWindow);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseover', handleMouseOver);
        document.removeEventListener('mouseout', handleMouseOut);
        document.removeEventListener('mouseleave', handleMouseLeaveWindow);
      };
    });

    return () => {
      document.body.classList.remove('has-custom-cursor');
      ctx.revert();
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true" />
    </>
  );
}
