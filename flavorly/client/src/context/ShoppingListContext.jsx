import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_SHOPPING_LIST } from '../data/recipes';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import {
  categorizeIngredient,
  extractIngredientParts,
  mergeQuantities,
  scaleIngredient,
} from '../utils/ingredients';
import { useActivity } from './ActivityContext';

const STORAGE_KEY = 'flavorly_shopping_list';
const ShoppingListContext = createContext(null);

function normalizeCategory(rawCategory, name) {
  if (rawCategory === 'Produce') return 'Vegetables & Produce';
  if (rawCategory === 'Seafood' || rawCategory === 'Meat') return 'Meat & Seafood';
  if (
    ['Vegetables & Produce', 'Dairy', 'Meat & Seafood', 'Bakery', 'Pantry', 'Others'].includes(
      rawCategory
    )
  ) {
    return rawCategory;
  }
  return categorizeIngredient(name);
}

export function ShoppingListProvider({ children }) {
  const { logActivity } = useActivity();
  const [items, setItems] = useState(() => {
    const stored = loadFromStorage(STORAGE_KEY, INITIAL_SHOPPING_LIST);
    return stored.map((item) => ({
      ...item,
      category: normalizeCategory(item.category, item.name),
    }));
  });

  useEffect(() => {
    saveToStorage(STORAGE_KEY, items);
  }, [items]);

  const addItem = ({ name, quantity, category }) => {
    const trimmedName = name.trim();
    if (!trimmedName) return { action: 'ignored' };

    const incomingQty = (quantity || '').trim() || '1';
    const resolvedCategory = normalizeCategory(category, trimmedName);
    const normalizedName = trimmedName.toLowerCase();

    const existing = items.find((i) => i.name.toLowerCase() === normalizedName);
    if (existing) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === existing.id
            ? {
                ...item,
                quantity: mergeQuantities(item.quantity, incomingQty),
                checked: false,
              }
            : item
        )
      );
      logActivity(`Updated quantity for ${trimmedName} on Shopping List`);
      return { action: 'merged' };
    }

    const newItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmedName,
      quantity: incomingQty,
      category: resolvedCategory,
      checked: false,
    };
    setItems((prev) => [newItem, ...prev]);
    logActivity(`Added ${trimmedName} to Shopping List`);
    return { action: 'added' };
  };

  const addIngredientsFromRecipe = (recipe, targetServings = recipe.servings) => {
    let addedCount = 0;
    let mergedCount = 0;

    setItems((prev) => {
      const next = prev.map((item) => ({ ...item }));

      recipe.ingredients.forEach((rawIngredient, index) => {
        const scaled = scaleIngredient(rawIngredient, recipe.servings, targetServings);
        const { name, quantity } = extractIngredientParts(scaled);
        const normalized = name.toLowerCase();

        const existingIndex = next.findIndex(
          (entry) => entry.name.toLowerCase() === normalized
        );

        if (existingIndex >= 0) {
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: mergeQuantities(next[existingIndex].quantity, quantity),
            checked: false,
          };
          mergedCount += 1;
        } else {
          next.unshift({
            id: `rec-${recipe.id}-${Date.now()}-${index}`,
            name,
            quantity,
            category: categorizeIngredient(name),
            checked: false,
          });
          addedCount += 1;
        }
      });

      return next;
    });

    const totalTouched = addedCount + mergedCount;
    if (totalTouched > 0) {
      logActivity(
        `Imported ${addedCount} new & combined ${mergedCount} ingredient${mergedCount === 1 ? '' : 's'} from ${recipe.title}`
      );
    }

    return addedCount + mergedCount;
  };

  const updateItemQuantity = (id, newQuantity) => {
    const trimmed = String(newQuantity || '').trim();
    if (!trimmed) return;
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: trimmed } : item))
    );
  };

  const toggleItem = (id) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const removeItem = (id) => {
    const removed = items.find((item) => item.id === id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (removed) {
      logActivity(`Removed ${removed.name} from Shopping List`);
    }
  };

  const clearChecked = () => {
    const removedCount = items.filter((item) => item.checked).length;
    setItems((prev) => prev.filter((item) => !item.checked));
    if (removedCount > 0) {
      logActivity(
        `Cleared ${removedCount} completed item${removedCount === 1 ? '' : 's'} from Shopping List`
      );
    }
  };

  const totalCount = items.length;
  const completedCount = useMemo(
    () => items.filter((item) => item.checked).length,
    [items]
  );
  const remainingCount = totalCount - completedCount;

  return (
    <ShoppingListContext.Provider
      value={{
        items,
        totalCount,
        completedCount,
        remainingCount,
        addItem,
        addIngredientsFromRecipe,
        updateItemQuantity,
        toggleItem,
        removeItem,
        clearChecked,
      }}
    >
      {children}
    </ShoppingListContext.Provider>
  );
}

export function useShoppingList() {
  const context = useContext(ShoppingListContext);
  if (!context) {
    throw new Error('useShoppingList must be used inside ShoppingListProvider');
  }
  return context;
}
