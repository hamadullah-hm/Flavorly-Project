import { createContext, useContext, useEffect, useState } from 'react';
import { RECIPES } from '../data/recipes';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import { useActivity } from './ActivityContext';

const STORAGE_KEY = 'flavorly_favorites';
const DEFAULT_FAVORITES = [
  'herb-roasted-chicken-skillet',
  'creamy-tuscan-salmon',
  'avocado-poached-egg-toast',
];

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { logActivity } = useActivity();
  const [favoriteIds, setFavoriteIds] = useState(() =>
    loadFromStorage(STORAGE_KEY, DEFAULT_FAVORITES)
  );

  useEffect(() => {
    saveToStorage(STORAGE_KEY, favoriteIds);
  }, [favoriteIds]);

  const toggleFavorite = (recipeId) => {
    const recipe = RECIPES.find((item) => item.id === recipeId);
    setFavoriteIds((prev) => {
      const exists = prev.includes(recipeId);
      if (recipe) {
        logActivity(
          exists
            ? `Removed ${recipe.title} from Favorites`
            : `Saved ${recipe.title} to Favorites`
        );
      }
      return exists ? prev.filter((id) => id !== recipeId) : [...prev, recipeId];
    });
  };

  const isFavorite = (recipeId) => favoriteIds.includes(recipeId);

  return (
    <FavoritesContext.Provider value={{ favoriteIds, toggleFavorite, isFavorite }}>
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
