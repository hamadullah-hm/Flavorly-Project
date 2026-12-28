import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookHeart,
  CalendarDays,
  Compass,
  Plus,
  ShoppingBasket,
  SunMedium,
} from 'lucide-react';
import { DAYS_OF_WEEK, MEAL_TYPES, RECIPES } from '../data/recipes';
import { useFavorites } from '../context/FavoritesContext';
import { useMealPlan } from '../context/MealPlanContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { useActivity } from '../context/ActivityContext';
import { gsap, prefersReducedMotion } from '../utils/animations';

function getTodayName() {
  const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon...
  const index = jsDay === 0 ? 6 : jsDay - 1;
  return DAYS_OF_WEEK[index];
}

export default function Overview() {
  const { favoriteIds } = useFavorites();
  const { mealPlan, totalPlannedMeals } = useMealPlan();
  const { totalCount, completedCount, remainingCount } = useShoppingList();
  const { activities } = useActivity();
  const rootRef = useRef(null);
  const shoppingPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.stat-card', {
        y: 16,
        opacity: 0,
        duration: 0.48,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('.panel-card', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        delay: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const todayName = getTodayName();
  const todayPlan = mealPlan[todayName] || {};
  const todayMealsCount = MEAL_TYPES.filter((type) => Boolean(todayPlan[type])).length;

  const stats = [
    { label: 'Favorite Recipes', value: favoriteIds.length, icon: BookHeart },
    { label: 'Planned Meals', value: totalPlannedMeals, icon: CalendarDays },
    { label: `Today (${todayName})`, value: todayMealsCount, icon: SunMedium },
    { label: 'Shopping List Items', value: remainingCount, icon: ShoppingBasket },
  ];

  const getRecipeTitle = (id) => RECIPES.find((r) => r.id === id)?.title || 'Open Slot';

  return (
    <div ref={rootRef}>
      {/* Quick Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '22px',
        }}
      >
        <Link to="/recipes" className="btn btn-primary btn-sm">
          <Compass size={15} />
          Explore Recipes
        </Link>
        <Link to="/dashboard/meal-planner" className="btn btn-accent btn-sm">
          <Plus size={15} />
          Plan a Meal
        </Link>
        <Link to="/dashboard/shopping-list" className="btn btn-outline btn-sm">
          <ShoppingBasket size={15} />
          Shopping List
        </Link>
        <Link to="/dashboard/recipes" className="btn btn-outline btn-sm">
          <BookHeart size={15} />
          My Favorites
        </Link>
      </div>

      {/* Live Overview Cards */}
      <div className="dashboard-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="stat-card">
              <div>
                <span className="stat-card-label">{stat.label}</span>
                <div className="stat-card-value">{stat.value}</div>
              </div>
              <span className="stat-card-icon">
                <Icon size={21} />
              </span>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid-2">
        <section className="panel-card">
          <div className="panel-card-header">
            <h2>Weekly Meal Summary</h2>
            <Link to="/dashboard/meal-planner" className="btn btn-outline btn-sm">
              Manage <ArrowRight size={14} />
            </Link>
          </div>

          <div className="schedule-list">
            {DAYS_OF_WEEK.map((day) => {
              const plan = mealPlan[day] || {};
              const isToday = day === todayName;
              const count = MEAL_TYPES.filter((type) => Boolean(plan[type])).length;

              return (
                <div
                  key={day}
                  className="schedule-item"
                  style={
                    isToday
                      ? { border: '1.5px solid var(--color-accent)' }
                      : undefined
                  }
                >
                  <div>
                    <strong>
                      {day} {isToday && <span className="badge badge-accent" style={{ marginLeft: '6px' }}>Today</span>}
                    </strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                      Dinner: {getRecipeTitle(plan.Dinner)}
                    </div>
                  </div>
                  <span className="badge">{count} / 3 planned</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel-card">
          <div className="panel-card-header">
            <h2>Shopping Progress</h2>
            <Link to="/dashboard/shopping-list" className="btn btn-outline btn-sm">
              Open List
            </Link>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.86rem',
                color: 'var(--color-text-muted)',
                marginBottom: '8px',
              }}
            >
              <span>
                {completedCount} of {totalCount} completed
              </span>
              <strong>{shoppingPercent}%</strong>
            </div>
            <div className="progress-track" style={{ marginBottom: 0 }}>
              <div
                className="progress-fill"
                style={{ width: `${shoppingPercent}%` }}
              />
            </div>
          </div>

          <div className="panel-card-header" style={{ marginTop: '10px' }}>
            <h2>Recent Activity</h2>
          </div>

          <div className="activity-list">
            {activities.slice(0, 6).map((entry) => (
              <div key={entry.id} className="activity-item">
                <span className="activity-dot" aria-hidden="true" />
                <div>
                  <p>{entry.text}</p>
                  <span>{entry.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
