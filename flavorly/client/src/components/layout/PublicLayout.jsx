import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import AIChefWidget from '../chat/AIChefWidget';
import {
  animatePageTransition,
  gsap,
  prefersReducedMotion,
} from '../../utils/animations';

export default function PublicLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !mainRef.current) return undefined;

    const ctx = gsap.context(() => {
      animatePageTransition(mainRef.current);
    }, mainRef);

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div className="public-shell">
      <Navbar />
      <main ref={mainRef}>
        <Outlet />
      </main>
      <Footer />
      <AIChefWidget />
    </div>
  );
}
