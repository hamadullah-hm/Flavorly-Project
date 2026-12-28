import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DAYS_OF_WEEK, INITIAL_MEAL_PLAN, MEAL_TYPES, RECIPES } from '../data/recipes';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import { useActivity } from './ActivityContext';

const STORAGE_KEY = 'flavorly_meal_plan';
const MealPlanContext = createContext(null);

export function MealPlanProvider({ children }) {
  const { logActivity } = useActivity();
  const [mealPlan, setMealPlan] = useState(() =>
    loadFromStorage(STORAGE_KEY, INITIAL_MEAL_PLAN)
  );

  useEffect(() => {
    saveToStorage(STORAGE_KEY, mealPlan);
  }, [mealPlan]);

  const isRecipePlannedOnDay = (day, recipeId, excludeMealType = null) => {
    const dayPlan = mealPlan[day] || {};
    return MEAL_TYPES.some(
      (type) => type !== excludeMealType && dayPlan[type] === recipeId
    );
  };

  const setMeal = (day, mealType, recipeId) => {
    if (isRecipePlannedOnDay(day, recipeId, mealType)) {
      return { ok: false, reason: 'duplicate' };
    }

    const recipe = RECIPES.find((r) => r.id === recipeId);
    const hadPrevious = Boolean(mealPlan[day]?.[mealType]);

    setMealPlan((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [mealType]: recipeId,
      },
    }));

    if (recipe) {
      logActivity(
        hadPrevious
          ? `Updated ${day} ${mealType} to ${recipe.title}`
          : `Added ${recipe.title} to ${day} ${mealType}`
      );
    }

    return { ok: true };
  };

  const removeMeal = (day, mealType) => {
    const currentId = mealPlan[day]?.[mealType];
    const recipe = RECIPES.find((r) => r.id === currentId);

    setMealPlan((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [mealType]: null,
      },
    }));

    if (recipe) {
      logActivity(`Removed ${recipe.title} from ${day} ${mealType}`);
    }
  };

  const totalPlannedMeals = useMemo(() => {
    return DAYS_OF_WEEK.reduce((total, day) => {
      const dayPlan = mealPlan[day] || {};
      return total + MEAL_TYPES.filter((type) => Boolean(dayPlan[type])).length;
    }, 0);
  }, [mealPlan]);

  return (
    <MealPlanContext.Provider
      value={{
        mealPlan,
        setMeal,
        removeMeal,
        isRecipePlannedOnDay,
        totalPlannedMeals,
      }}
    >
      {children}
    </MealPlanContext.Provider>
  );
}

export function useMealPlan() {
  const context = useContext(MealPlanContext);
  if (!context) {
    throw new Error('useMealPlan must be used inside MealPlanProvider');
  }
  return context;
}
