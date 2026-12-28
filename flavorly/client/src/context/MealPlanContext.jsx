import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DAYS_OF_WEEK, INITIAL_MEAL_PLAN, MEAL_TYPES, RECIPES } from '../data/recipes';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import { supabase } from '../services/supabase';
import { useAuth } from './AuthContext';
import { useActivity } from './ActivityContext';

const STORAGE_KEY = 'flavorly_meal_plan';
const MealPlanContext = createContext(null);

function createEmptyPlan() {
  const empty = {};
  DAYS_OF_WEEK.forEach((day) => {
    empty[day] = { Breakfast: null, Lunch: null, Dinner: null };
  });
  return empty;
}

export function MealPlanProvider({ children }) {
  const { user } = useAuth();
  const { logActivity } = useActivity();
  const [mealPlan, setMealPlan] = useState(() =>
    loadFromStorage(STORAGE_KEY, INITIAL_MEAL_PLAN)
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !supabase) {
      setMealPlan(loadFromStorage(STORAGE_KEY, INITIAL_MEAL_PLAN));
      return undefined;
    }

    let active = true;
    setLoading(true);
    supabase
      .from('meal_plans')
      .select('day_of_week, meal_type, recipe_id')
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) {
          const next = createEmptyPlan();
          data.forEach((row) => {
            if (next[row.day_of_week]) {
              next[row.day_of_week][row.meal_type] = row.recipe_id;
            }
          });
          setMealPlan(next);
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      saveToStorage(STORAGE_KEY, mealPlan);
    }
  }, [mealPlan, user]);

  const isRecipePlannedOnDay = (day, recipeId, excludeMealType = null) => {
    const dayPlan = mealPlan[day] || {};
    return MEAL_TYPES.some(
      (type) => type !== excludeMealType && dayPlan[type] === recipeId
    );
  };

  const setMeal = async (day, mealType, recipeId) => {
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

    if (user && supabase) {
      await supabase.from('meal_plans').upsert(
        {
          user_id: user.id,
          day_of_week: day,
          meal_type: mealType,
          recipe_id: recipeId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,day_of_week,meal_type' }
      );
    }

    if (recipe) {
      logActivity(
        hadPrevious
          ? `Updated ${day} ${mealType} to ${recipe.title}`
          : `Added ${recipe.title} to ${day} ${mealType}`
      );
    }

    return { ok: true };
  };

  const removeMeal = async (day, mealType) => {
    const currentId = mealPlan[day]?.[mealType];
    const recipe = RECIPES.find((r) => r.id === currentId);

    setMealPlan((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [mealType]: null,
      },
    }));

    if (user && supabase) {
      await supabase
        .from('meal_plans')
        .delete()
        .eq('user_id', user.id)
        .eq('day_of_week', day)
        .eq('meal_type', mealType);
    }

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
        loading,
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
