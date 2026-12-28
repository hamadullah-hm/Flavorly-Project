import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Flame, Pencil, Plus, Trash2 } from 'lucide-react';
import { DAYS_OF_WEEK, MEAL_TYPES, RECIPES } from '../data/recipes';
import { useMealPlan } from '../context/MealPlanContext';
import AddMealModal from '../components/planner/AddMealModal';
import { gsap, prefersReducedMotion } from '../utils/animations';

export default function MealPlanner({ embedded = false }) {
  const { mealPlan, setMeal, removeMeal, totalPlannedMeals } = useMealPlan();
  const [activeSlot, setActiveSlot] = useState(null);
  const gridRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !gridRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.day-card', {
        y: 18,
        opacity: 0,
        duration: 0.48,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, gridRef);

    return () => ctx.revert();
  }, []);

  const getRecipeById = (recipeId) => RECIPES.find((r) => r.id === recipeId);

  const weeklyStats = useMemo(() => {
    let totalCalories = 0;
    let mealsWithCalories = 0;
    let emptyDays = 0;

    DAYS_OF_WEEK.forEach((day) => {
      const dayPlan = mealPlan[day] || {};
      let dayCount = 0;
      MEAL_TYPES.forEach((mealType) => {
        const recipe = dayPlan[mealType] ? getRecipeById(dayPlan[mealType]) : null;
        if (recipe) {
          dayCount += 1;
          if (recipe.calories != null) {
            totalCalories += recipe.calories;
            mealsWithCalories += 1;
          }
        }
      });
      if (dayCount === 0) emptyDays += 1;
    });

    const totalSlots = DAYS_OF_WEEK.length * MEAL_TYPES.length;
    return {
      totalCalories,
      mealsWithCalories,
      emptyDays,
      openSlots: totalSlots - totalPlannedMeals,
    };
  }, [mealPlan, totalPlannedMeals]);

  const gridContent = (
    <>
      {/* Weekly Nutrition & Meal Summary */}
      <div className="planner-summary-strip">
        <div className="planner-summary-card">
          <span>Meals Planned</span>
          <strong>{totalPlannedMeals} / 21</strong>
        </div>
        <div className="planner-summary-card">
          <span>Open Slots</span>
          <strong>{weeklyStats.openSlots}</strong>
        </div>
        <div className="planner-summary-card">
          <span>Empty Days</span>
          <strong>{weeklyStats.emptyDays}</strong>
        </div>
        {weeklyStats.mealsWithCalories > 0 && (
          <div className="planner-summary-card">
            <span>Weekly Calories (known)</span>
            <strong>{weeklyStats.totalCalories.toLocaleString()} kcal</strong>
          </div>
        )}
      </div>

      <div ref={gridRef} className="planner-week-grid">
        {DAYS_OF_WEEK.map((day) => {
          const dayPlan = mealPlan[day] || {};
          const dayRecipes = MEAL_TYPES.map((m) =>
            dayPlan[m] ? getRecipeById(dayPlan[m]) : null
          ).filter(Boolean);
          const dayCount = dayRecipes.length;
          const dayCalories = dayRecipes.reduce(
            (sum, r) => sum + (r.calories != null ? r.calories : 0),
            0
          );

          return (
            <div key={day} className="day-card">
              <div className="day-card-header">
                <div>
                  <h3>{day}</h3>
                  {dayCount > 0 && dayCalories > 0 && (
                    <span className="day-card-cal">
                      <Flame size={12} /> {dayCalories.toLocaleString()} kcal
                    </span>
                  )}
                </div>
                <span
                  className="badge"
                  style={{ backgroundColor: 'rgba(255,255,255,0.16)', color: '#fff' }}
                >
                  {dayCount === 0 ? 'Empty day' : `${dayCount} / 3 meals`}
                </span>
              </div>

              <div className="day-card-body">
                {dayCount === 0 && (
                  <p className="day-empty-note">
                    No meals scheduled yet — click &quot;Add Meal&quot; below to plan {day}.
                  </p>
                )}

                {MEAL_TYPES.map((mealType) => {
                  const recipe = dayPlan[mealType]
                    ? getRecipeById(dayPlan[mealType])
                    : null;

                  return (
                    <div key={mealType} className="meal-slot">
                      <div className="meal-slot-header">
                        <span className="meal-slot-label">{mealType}</span>
                        {recipe && (
                          <div className="meal-slot-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => setActiveSlot({ day, mealType })}
                              aria-label={`Change ${day} ${mealType}`}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn--danger"
                              onClick={() => removeMeal(day, mealType)}
                              aria-label={`Remove ${day} ${mealType}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>

                      {recipe ? (
                        <Link
                          to={`/recipes/${recipe.id}`}
                          className="meal-slot-filled"
                        >
                          <img
                            src={recipe.image}
                            alt={recipe.title}
                            className="meal-slot-thumb"
                          />
                          <div className="meal-slot-info">
                            <div className="meal-slot-title">{recipe.title}</div>
                            <div className="meal-slot-time">
                              {recipe.prepTime + recipe.cookTime} min
                              {recipe.calories != null ? ` • ${recipe.calories} kcal` : ''}
                            </div>
                          </div>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="meal-slot-empty-btn"
                          onClick={() => setActiveSlot({ day, mealType })}
                        >
                          <Plus size={15} />
                          Add Meal
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {activeSlot && (
        <AddMealModal
          day={activeSlot.day}
          mealType={activeSlot.mealType}
          onSelect={(recipeId) =>
            setMeal(activeSlot.day, activeSlot.mealType, recipeId)
          }
          onClose={() => setActiveSlot(null)}
        />
      )}
    </>
  );

  if (embedded) {
    return gridContent;
  }

  return (
    <div>
      <section className="planner-header">
        <div className="container planner-header-inner">
          <div>
            <span className="section-eyebrow">Weekly Schedule</span>
            <h1>Meal Planner</h1>
            <p>
              Organize breakfast, lunch, and dinner from Monday to Sunday with
              daily and weekly summaries saved in localStorage.
            </p>
          </div>
          <div className="planner-summary">
            <span className="badge badge-success">
              <CalendarDays size={14} />
              {totalPlannedMeals} meals planned
            </span>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '36px' }}>
        <div className="container">{gridContent}</div>
      </section>
    </div>
  );
}
