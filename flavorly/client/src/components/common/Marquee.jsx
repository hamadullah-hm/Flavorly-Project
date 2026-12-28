import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  CalendarDays,
  ChefHat,
  Leaf,
  Sparkles,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import './Marquee.css';

const DEFAULT_ITEMS = [
  { text: 'FRESH RECIPES', icon: Sparkles },
  { text: 'HEALTHY MEALS', icon: Leaf },
  { text: 'EASY COOKING', icon: UtensilsCrossed },
  { text: 'PLAN YOUR WEEK', icon: CalendarDays },
  { text: 'DELICIOUS IDEAS', icon: Star },
  { text: 'COOK SOMETHING AMAZING', icon: ChefHat },
];

export default function Marquee({ items = DEFAULT_ITEMS, duration = 26 }) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const tweenRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !trackRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.set(trackRef.current, { xPercent: 0 });
      tweenRef.current = gsap.to(trackRef.current, {
        xPercent: -50,
        duration,
        ease: 'none',
        repeat: -1,
        force3D: true,
      });
    }, containerRef);

    return () => {
      tweenRef.current = null;
      ctx.revert();
    };
  }, [duration, items]);

  const handleMouseEnter = () => {
    tweenRef.current?.pause();
  };

  const handleMouseLeave = () => {
    tweenRef.current?.play();
  };

  const renderGroup = (isDuplicate = false) => (
    <div
      className="marquee-group"
      aria-hidden={isDuplicate ? 'true' : undefined}
    >
      {items.map((item, index) => {
        const Icon = item.icon || Star;
        return (
          <span className="marquee-item" key={`${isDuplicate ? 'dup' : 'main'}-${index}`}>
            <span className="marquee-text">{item.text}</span>
            <span className="marquee-icon" aria-hidden="true">
              <Icon size={15} strokeWidth={2} />
            </span>
          </span>
        );
      })}
    </div>
  );

  return (
    <div
      ref={containerRef}
      className="marquee"
      role="region"
      aria-label="Flavorly highlights"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={trackRef} className="marquee-track">
        {renderGroup(false)}
        {renderGroup(true)}
      </div>
    </div>
  );
}
