import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  animateClipReveal,
  animateFadeUp,
  animateParallax,
  gsap,
  prefersReducedMotion,
} from '../utils/animations';
import {
  ArrowRight,
  BookmarkCheck,
  CalendarCheck2,
  ChefHat,
  Clock,
  Coffee,
  Cookie,
  Leaf,
  Salad,
  Search,
  Sparkles,
  Utensils,
} from 'lucide-react';
import heroTableImg from '../assets/hero-table.jpg';
import { RECIPES } from '../data/recipes';
import RecipeCard from '../components/recipe/RecipeCard';
import SectionHeading from '../components/common/SectionHeading';
import Marquee from '../components/common/Marquee';

const CATEGORY_CARDS = [
  { name: 'Breakfast', icon: Coffee, count: '3 recipes' },
  { name: 'Lunch', icon: Salad, count: '2 recipes' },
  { name: 'Dinner', icon: Utensils, count: '2 recipes' },
  { name: 'Healthy', icon: Sparkles, count: '2 recipes' },
  { name: 'Vegetarian', icon: Leaf, count: '2 recipes' },
  { name: 'Dessert', icon: Cookie, count: '1 recipe' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Search,
    title: 'Discover Curated Recipes',
    description:
      'Search by dish name, cooking time, category, or the ingredients already waiting in your kitchen.',
  },
  {
    step: '02',
    icon: CalendarCheck2,
    title: 'Plan Your Entire Week',
    description:
      'Assign breakfast, lunch, and dinner across Monday to Sunday in a clean, flexible visual schedule.',
  },
  {
    step: '03',
    icon: BookmarkCheck,
    title: 'Shop & Cook Effortlessly',
    description:
      'Save your favorite dishes and track every grocery item in your dashboard shopping list.',
  },
];

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const navigate = useNavigate();
  const pageRef = useRef(null);

  const featuredRecipe = RECIPES.find((r) => r.featured) || RECIPES[0];
  const popularRecipes = RECIPES.filter((r) => r.popular).slice(0, 6);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      // Choreographed Hero Entrance Timeline
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.hero-badge', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        clearProps: 'transform,opacity',
      })
        .from(
          '.hero-line',
          {
            yPercent: 110,
            opacity: 0,
            duration: 0.72,
            stagger: 0.1,
            clearProps: 'transform,opacity',
          },
          '-=0.3'
        )
        .from(
          '.hero-subtitle',
          {
            y: 18,
            opacity: 0,
            duration: 0.55,
            clearProps: 'transform,opacity',
          },
          '-=0.45'
        )
        .from(
          '.hero-search',
          {
            y: 20,
            opacity: 0,
            scale: 0.98,
            duration: 0.58,
            clearProps: 'transform,opacity',
          },
          '-=0.35'
        )
        .from(
          '.hero-stat',
          {
            y: 14,
            opacity: 0,
            duration: 0.45,
            stagger: 0.08,
            clearProps: 'transform,opacity',
          },
          '-=0.3'
        )
        .fromTo(
          '.hero-image-frame',
          {
            clipPath: 'inset(8% 0% 8% 0% round 28px)',
            scale: 1.04,
            opacity: 0.85,
          },
          {
            clipPath: 'inset(0% 0% 0% 0% round 28px)',
            scale: 1,
            opacity: 1,
            duration: 0.95,
            ease: 'power3.out',
            clearProps: 'clipPath,transform,opacity',
          },
          0.1
        )
        .from(
          '.hero-float-card',
          {
            y: 20,
            opacity: 0,
            duration: 0.55,
            clearProps: 'transform,opacity',
          },
          '-=0.45'
        );

      // Subtle scroll parallax on hero and featured images (desktop)
      animateParallax('.hero-parallax-img', '.hero', 6);
      animateParallax('.featured-parallax-img', '.featured-banner', 5);

      // Section Reveal Animations
      animateFadeUp('.categories-grid .category-card', '.categories-grid', {
        y: 24,
        stagger: 0.06,
      });

      animateClipReveal('.featured-banner-media', '.featured-banner', {
        duration: 0.85,
      });
      animateFadeUp('.featured-banner-body > *', '.featured-banner', {
        y: 20,
        stagger: 0.07,
        duration: 0.6,
      });

      animateFadeUp('.popular-recipes-grid .recipe-card', '.popular-recipes-grid', {
        y: 26,
        stagger: 0.08,
      });

      animateFadeUp('.steps-grid .step-card', '.steps-grid', {
        y: 24,
        stagger: 0.1,
      });

      animateFadeUp('.newsletter-box', '.newsletter-box', {
        y: 24,
        duration: 0.72,
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/recipes?q=${encodeURIComponent(query)}` : '/recipes');
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div ref={pageRef}>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">
              <ChefHat size={15} />
              Curated home cooking &amp; weekly meal planning
            </span>
            <h1 className="hero-title">
              <span className="hero-line-mask">
                <span className="hero-line">Cook with joy,</span>
              </span>
              <span className="hero-line-mask">
                <span className="hero-line">
                  plan your week <em>effortlessly.</em>
                </span>
              </span>
            </h1>
            <p className="hero-subtitle">
              Discover seasonal recipes tailored to your pantry, map out balanced
              weekly meals, and bring calm back to your kitchen routine.
            </p>

            <form className="hero-search" onSubmit={handleHeroSearch}>
              <Search size={18} className="hero-search-icon" />
              <input
                type="text"
                placeholder="Search recipes, ingredients, or cuisines..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search recipes"
              />
              <button type="submit" className="btn btn-primary">
                Find Recipes
              </button>
            </form>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>12+</strong>
                <span>Curated sample recipes</span>
              </div>
              <div className="hero-stat">
                <strong>7 Days</strong>
                <span>Interactive meal schedule</span>
              </div>
              <div className="hero-stat">
                <strong>4.8★</strong>
                <span>Average dish rating</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                className="hero-parallax-img"
                src={heroTableImg}
                alt="Editorial table spread with herb-roasted chicken skillet, heirloom tomato salad, and crusty sourdough bread"
              />
            </div>

            <div className="hero-float-card">
              <span className="hero-float-icon">
                <Clock size={20} />
              </span>
              <div>
                <strong>Tonight&apos;s Pick</strong>
                <span>Herb-Roasted Chicken • 50 min</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Infinite Marquee Strip */}
      <Marquee />

      {/* Popular Categories */}
      <section className="section section-alt">
        <div className="container">
          <SectionHeading
            eyebrow="Browse Categories"
            title="Find a dish for every craving"
            subtitle="Jump straight into your favorite meal type or dietary style."
            action={
              <Link to="/recipes" className="btn btn-outline btn-sm">
                View All Recipes <ArrowRight size={15} />
              </Link>
            }
          />

          <div className="categories-grid">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  to={`/recipes?category=${encodeURIComponent(cat.name)}`}
                  className="category-card reveal-on-scroll"
                >
                  <span className="category-icon-wrap">
                    <Icon size={24} />
                  </span>
                  <span className="category-name">{cat.name}</span>
                  <span className="category-count">{cat.count}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Recipe Banner */}
      <section className="section">
        <div className="container">
          <div className="featured-banner">
            <div className="featured-banner-media">
              <img
                className="featured-parallax-img"
                src={featuredRecipe.image}
                alt={featuredRecipe.title}
              />
            </div>
            <div className="featured-banner-body">
              <span className="section-eyebrow">Featured Recipe</span>
              <h2>{featuredRecipe.title}</h2>
              <p>{featuredRecipe.description}</p>
              <div className="featured-meta-row">
                <span className="featured-meta-item">
                  <Clock size={16} />
                  {featuredRecipe.prepTime + featuredRecipe.cookTime} mins total
                </span>
                <span className="featured-meta-item">
                  <Utensils size={16} />
                  {featuredRecipe.servings} servings
                </span>
                <span className="featured-meta-item">
                  <Sparkles size={16} />
                  {featuredRecipe.calories} kcal
                </span>
              </div>
              <div>
                <Link
                  to={`/recipes/${featuredRecipe.id}`}
                  className="btn btn-accent btn-lg"
                >
                  View Full Recipe <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Recipes Grid */}
      <section className="section section-alt">
        <div className="container">
          <SectionHeading
            eyebrow="Community Favorites"
            title="Popular recipes this week"
            subtitle="Reliable, flavor-forward dishes loved for both busy weeknights and slow weekends."
            action={
              <Link to="/recipes" className="btn btn-primary btn-sm">
                Explore All <ArrowRight size={15} />
              </Link>
            }
          />

          <div className="grid-3 popular-recipes-grid">
            {popularRecipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </div>
      </section>

      {/* How Flavorly Works */}
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Simple Workflow"
            title="How Flavorly works"
            subtitle="From inspiration to dinner on the table in three calm, thoughtful steps."
            center
          />

          <div className="steps-grid">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="step-card">
                  <span className="step-number">{item.step}</span>
                  <span className="step-icon">
                    <Icon size={24} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="newsletter-box">
            <div className="newsletter-copy">
              <h2>Fresh recipes, straight to your inbox.</h2>
              <p>
                Join home cooks receiving one curated seasonal meal plan every
                Sunday morning.
              </p>
            </div>

            {subscribed ? (
              <div className="newsletter-success">
                <Sparkles size={18} />
                <span>You&apos;re subscribed! (Preview mode — no email stored)</span>
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleNewsletter}>
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address"
                />
                <button type="submit" className="btn btn-accent">
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
