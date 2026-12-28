import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_SHOPPING_LIST } from '../data/recipes';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import {
  categorizeIngredient,
  extractIngredientParts,
  mergeQuantities,
  scaleIngredient,
} from '../utils/ingredients';
import { supabase } from '../services/supabase';
import { useAuth } from './AuthContext';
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
  const { user } = useAuth();
  const { logActivity } = useActivity();
  const [items, setItems] = useState(() => {
    const stored = loadFromStorage(STORAGE_KEY, INITIAL_SHOPPING_LIST);
    return stored.map((item) => ({
      ...item,
      category: normalizeCategory(item.category, item.name),
    }));
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !supabase) {
      const stored = loadFromStorage(STORAGE_KEY, INITIAL_SHOPPING_LIST);
      setItems(
        stored.map((item) => ({
          ...item,
          category: normalizeCategory(item.category, item.name),
        }))
      );
      return undefined;
    }

    let active = true;
    setLoading(true);
    supabase
      .from('shopping_list_items')
      .select('id, name, quantity, category, checked')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) {
          setItems(
            data.map((item) => ({
              ...item,
              category: normalizeCategory(item.category, item.name),
            }))
          );
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      saveToStorage(STORAGE_KEY, items);
    }
  }, [items, user]);

  const addItem = async ({ name, quantity, category }) => {
    const trimmedName = name.trim();
    if (!trimmedName) return { action: 'ignored' };

    const incomingQty = (quantity || '').trim() || '1';
    const resolvedCategory = normalizeCategory(category, trimmedName);
    const normalizedName = trimmedName.toLowerCase();

    const existing = items.find((i) => i.name.toLowerCase() === normalizedName);
    if (existing) {
      const mergedQty = mergeQuantities(existing.quantity, incomingQty);
      setItems((prev) =>
        prev.map((item) =>
          item.id === existing.id
            ? { ...item, quantity: mergedQty, checked: false }
            : item
        )
      );

      if (user && supabase) {
        await supabase
          .from('shopping_list_items')
          .update({ quantity: mergedQty, checked: false })
          .eq('id', existing.id)
          .eq('user_id', user.id);
      }

      logActivity(`Updated quantity for ${trimmedName} on Shopping List`);
      return { action: 'merged' };
    }

    const tempId = `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newItem = {
      id: tempId,
      name: trimmedName,
      quantity: incomingQty,
      category: resolvedCategory,
      checked: false,
    };
    setItems((prev) => [newItem, ...prev]);

    if (user && supabase) {
      const { data } = await supabase
        .from('shopping_list_items')
        .insert({
          user_id: user.id,
          name: trimmedName,
          quantity: incomingQty,
          category: resolvedCategory,
          checked: false,
        })
        .select('id, name, quantity, category, checked')
        .single();

      if (data) {
        setItems((prev) => prev.map((i) => (i.id === tempId ? data : i)));
      }
    }

    logActivity(`Added ${trimmedName} to Shopping List`);
    return { action: 'added' };
  };

  const addIngredientsFromRecipe = async (recipe, targetServings = recipe.servings) => {
    const next = items.map((item) => ({ ...item }));
    const toInsert = [];
    const toUpdate = [];

    recipe.ingredients.forEach((rawIngredient, index) => {
      const scaled = scaleIngredient(rawIngredient, recipe.servings, targetServings);
      const { name, quantity } = extractIngredientParts(scaled);
      const normalized = name.toLowerCase();

      const existingIndex = next.findIndex(
        (entry) => entry.name.toLowerCase() === normalized
      );

      if (existingIndex >= 0) {
        const mergedQty = mergeQuantities(next[existingIndex].quantity, quantity);
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: mergedQty,
          checked: false,
        };
        toUpdate.push({ id: next[existingIndex].id, quantity: mergedQty });
      } else {
        const created = {
          id: `rec-${recipe.id}-${Date.now()}-${index}`,
          name,
          quantity,
          category: categorizeIngredient(name),
          checked: false,
        };
        next.unshift(created);
        toInsert.push(created);
      }
    });

    setItems(next);

    if (user && supabase) {
      for (const upd of toUpdate) {
        await supabase
          .from('shopping_list_items')
          .update({ quantity: upd.quantity, checked: false })
          .eq('id', upd.id)
          .eq('user_id', user.id);
      }

      if (toInsert.length > 0) {
        const { data } = await supabase
          .from('shopping_list_items')
          .insert(
            toInsert.map((entry) => ({
              user_id: user.id,
              name: entry.name,
              quantity: entry.quantity,
              category: entry.category,
              checked: false,
            }))
          )
          .select('id, name, quantity, category, checked');

        if (data) {
          const tempIds = new Set(toInsert.map((i) => i.id));
          setItems((prev) => [
            ...data,
            ...prev.filter((item) => !tempIds.has(item.id)),
          ]);
        }
      }
    }

    const totalTouched = toInsert.length + toUpdate.length;
    if (totalTouched > 0) {
      logActivity(
        `Imported ${toInsert.length} new & combined ${toUpdate.length} ingredient${toUpdate.length === 1 ? '' : 's'} from ${recipe.title}`
      );
    }

    return totalTouched;
  };

  const updateItemQuantity = async (id, newQuantity) => {
    const trimmed = String(newQuantity || '').trim();
    if (!trimmed) return;
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: trimmed } : item))
    );

    if (user && supabase) {
      await supabase
        .from('shopping_list_items')
        .update({ quantity: trimmed })
        .eq('id', id)
        .eq('user_id', user.id);
    }
  };

  const toggleItem = async (id) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const nextChecked = !target.checked;

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: nextChecked } : item))
    );

    if (user && supabase) {
      await supabase
        .from('shopping_list_items')
        .update({ checked: nextChecked })
        .eq('id', id)
        .eq('user_id', user.id);
    }
  };

  const removeItem = async (id) => {
    const removed = items.find((item) => item.id === id);
    setItems((prev) => prev.filter((item) => item.id !== id));

    if (user && supabase) {
      await supabase
        .from('shopping_list_items')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);
    }

    if (removed) {
      logActivity(`Removed ${removed.name} from Shopping List`);
    }
  };

  const clearChecked = async () => {
    const checkedIds = items.filter((item) => item.checked).map((item) => item.id);
    if (checkedIds.length === 0) return;

    setItems((prev) => prev.filter((item) => !item.checked));

    if (user && supabase) {
      await supabase
        .from('shopping_list_items')
        .delete()
        .in('id', checkedIds)
        .eq('user_id', user.id);
    }

    logActivity(
      `Cleared ${checkedIds.length} completed item${checkedIds.length === 1 ? '' : 's'} from Shopping List`
    );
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
        loading,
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
