import { createContext, useContext, useEffect, useState } from 'react';
import { RECIPES } from '../data/recipes';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import { supabase } from '../services/supabase';
import { useAuth } from './AuthContext';
import { useActivity } from './ActivityContext';

const STORAGE_KEY = 'flavorly_favorites';
const DEFAULT_FAVORITES = [
  'herb-roasted-chicken-skillet',
  'creamy-tuscan-salmon',
  'avocado-poached-egg-toast',
];

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const { logActivity } = useActivity();
  const [favoriteIds, setFavoriteIds] = useState(() =>
    loadFromStorage(STORAGE_KEY, DEFAULT_FAVORITES)
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !supabase) {
      setFavoriteIds(loadFromStorage(STORAGE_KEY, DEFAULT_FAVORITES));
      return undefined;
    }

    let active = true;
    setLoading(true);
    supabase
      .from('favorites')
      .select('recipe_id')
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) {
          setFavoriteIds(data.map((row) => row.recipe_id));
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      saveToStorage(STORAGE_KEY, favoriteIds);
    }
  }, [favoriteIds, user]);

  const toggleFavorite = async (recipeId) => {
    const recipe = RECIPES.find((item) => item.id === recipeId);
    const exists = favoriteIds.includes(recipeId);

    setFavoriteIds((prev) =>
      exists ? prev.filter((id) => id !== recipeId) : [...prev, recipeId]
    );

    if (user && supabase) {
      if (exists) {
        await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('recipe_id', recipeId);
      } else {
        await supabase
          .from('favorites')
          .upsert(
            { user_id: user.id, recipe_id: recipeId },
            { onConflict: 'user_id,recipe_id' }
          );
      }
    }

    if (recipe) {
      logActivity(
        exists
          ? `Removed ${recipe.title} from Favorites`
          : `Saved ${recipe.title} to Favorites`
      );
    }
  };

  const isFavorite = (recipeId) => favoriteIds.includes(recipeId);

  return (
    <FavoritesContext.Provider
      value={{ favoriteIds, loading, toggleFavorite, isFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used inside FavoritesProvider');
  }
  return context;
}
