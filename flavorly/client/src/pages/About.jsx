import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CalendarHeart, Compass, Leaf } from 'lucide-react';
import heroTableImg from '../assets/hero-table.jpg';
import {
  animateClipReveal,
  animateFadeUp,
  animateParallax,
  gsap,
  prefersReducedMotion,
} from '../utils/animations';

const VALUES = [
  {
    icon: Compass,
    title: 'Clarity Over Clutter',
    description:
      'Clean recipe layouts with clear prep times, ingredient lists, and focused instructions so cooking stays relaxing.',
  },
  {
    icon: CalendarHeart,
    title: 'Intentional Planning',
    description:
      'A calm Monday–Sunday meal planner helps reduce midweek guesswork and keeps your grocery trips purposeful.',
  },
  {
    icon: Leaf,
    title: 'Thoughtful Ingredients',
    description:
      'Inspired by seasonal produce, balanced nutrition, and everyday pantry staples that minimize food waste.',
  },
];

export default function About() {
  const pageRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !pageRef.current) return undefined;

    const ctx = gsap.context(() => {
      animateFadeUp('.about-hero .container > *', '.about-hero', {
        y: 20,
        stagger: 0.08,
        start: 'top 95%',
      });
      animateClipReveal('.about-image', '.about-split', { duration: 0.85 });
      animateParallax('.about-parallax-img', '.about-split', 5);
      animateFadeUp('.about-values .value-card', '.about-values', {
        y: 22,
        stagger: 0.09,
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef}>
      <section className="about-hero">
        <div className="container">
          <span className="section-eyebrow">Our Story</span>
          <h1>Making everyday cooking feel calm and rewarding.</h1>
          <p>
            Flavorly brings recipe discovery, weekly meal planning, and grocery
            organization into one cohesive, beautifully crafted kitchen companion.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container about-split">
          <div className="about-image">
            <img
              className="about-parallax-img"
              src={heroTableImg}
              alt="Flavorly kitchen table spread"
            />
          </div>
          <div>
            <span className="section-eyebrow">Built for Home Cooks</span>
            <h2 className="section-title" style={{ marginBottom: '16px' }}>
              Phase 1 UI Preview &amp; Architecture
            </h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '16px' }}>
              This Phase 1 build establishes the complete responsive frontend
              experience for Flavorly alongside a clean Node.js and Express server
              scaffold ready for future API development.
            </p>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '26px' }}>
              Supabase authentication and database persistence are intentionally
              deferred to Phase 2 so every page, filter, and planner flow can be
              polished first with realistic sample data.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/recipes" className="btn btn-primary">
                Explore Recipes
              </Link>
              <Link to="/dashboard" className="btn btn-outline">
                Open Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="about-values">
            {VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="value-card">
                  <span className="value-icon">
                    <Icon size={22} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
