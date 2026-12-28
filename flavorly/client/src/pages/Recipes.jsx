import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, SearchX } from 'lucide-react';
import { CATEGORIES, RECIPES } from '../data/recipes';
import RecipeCard from '../components/recipe/RecipeCard';
import RecipeFilters from '../components/recipe/RecipeFilters';
import { animateFadeUp, gsap, prefersReducedMotion } from '../utils/animations';

export default function Recipes() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const paramCategory = searchParams.get('category') || '';
  const normalizedCategory = paramCategory === 'Desserts' ? 'Dessert' : paramCategory;
  const initialCategories =
    normalizedCategory &&
    normalizedCategory !== 'All' &&
    CATEGORIES.includes(normalizedCategory)
      ? [normalizedCategory]
      : [];

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [ingredientQuery, setIngredientQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(initialCategories);
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [maxTime, setMaxTime] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const gridRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !gridRef.current) return undefined;

    const ctx = gsap.context(() => {
      animateFadeUp('.recipe-card', gridRef.current, {
        y: 24,
        stagger: 0.06,
        duration: 0.58,
        start: 'top 92%',
      });
    }, gridRef);

    return () => ctx.revert();
  }, []);

  const toggleCategory = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category]
    );
  };

  const clearCategories = () => setSelectedCategories([]);

  const filteredRecipes = useMemo(() => {
    const trimmedSearch = searchQuery.trim().toLowerCase();
    const ingredientTokens = ingredientQuery
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const matches = RECIPES.filter((recipe) => {
      const totalTime = recipe.prepTime + recipe.cookTime;

      const matchesName =
        !trimmedSearch ||
        recipe.title.toLowerCase().includes(trimmedSearch) ||
        recipe.description.toLowerCase().includes(trimmedSearch);

      const matchesIngredients =
        ingredientTokens.length === 0 ||
        ingredientTokens.every((token) =>
          recipe.ingredients.some((ing) => ing.toLowerCase().includes(token))
        );

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(recipe.category);

      const matchesDifficulty =
        selectedDifficulty === 'All' || recipe.difficulty === selectedDifficulty;

      const matchesTime = maxTime === 'all' || totalTime <= Number(maxTime);

      return (
        matchesName &&
        matchesIngredients &&
        matchesCategory &&
        matchesDifficulty &&
        matchesTime
      );
    });

    const sorted = [...matches];
    if (sortBy === 'prep-asc') {
      sorted.sort((a, b) => a.prepTime - b.prepTime);
    } else if (sortBy === 'prep-desc') {
      sorted.sort((a, b) => b.prepTime - a.prepTime);
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'name-desc') {
      sorted.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortBy === 'time-asc') {
      sorted.sort((a, b) => a.prepTime + a.cookTime - (b.prepTime + b.cookTime));
    } else if (sortBy === 'time-desc') {
      sorted.sort((a, b) => b.prepTime + b.cookTime - (a.prepTime + a.cookTime));
    }

    return sorted;
  }, [
    searchQuery,
    ingredientQuery,
    selectedCategories,
    selectedDifficulty,
    maxTime,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setIngredientQuery('');
    setSelectedCategories([]);
    setSelectedDifficulty('All');
    setMaxTime('all');
    setSortBy('default');
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    Boolean(ingredientQuery.trim()) ||
    selectedCategories.length > 0 ||
    selectedDifficulty !== 'All' ||
    maxTime !== 'all' ||
    sortBy !== 'default';

  return (
    <div>
      <section className="recipes-header">
        <div className="container">
          <span className="section-eyebrow">Recipe Finder</span>
          <h1>Explore curated recipes</h1>
          <p>
            Search by dish name or comma-separated ingredients, select multiple
            categories, filter by difficulty or cooking time, and sort results.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '36px' }}>
        <div className="container">
          <RecipeFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            ingredientQuery={ingredientQuery}
            onIngredientChange={setIngredientQuery}
            selectedCategories={selectedCategories}
            onToggleCategory={toggleCategory}
            onClearCategories={clearCategories}
            selectedDifficulty={selectedDifficulty}
            onDifficultyChange={setSelectedDifficulty}
            maxTime={maxTime}
            onMaxTimeChange={setMaxTime}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          <div className="results-bar">
            <span>
              Showing <strong>{filteredRecipes.length}</strong> of{' '}
              <strong>{RECIPES.length}</strong> recipes
              {selectedCategories.length > 1 && (
                <> ({selectedCategories.join(', ')})</>
              )}
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={resetFilters}
              >
                <RotateCcw size={15} />
                Clear all filters
              </button>
            )}
          </div>

          {filteredRecipes.length > 0 ? (
            <div ref={gridRef} className="grid-3">
              {filteredRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <SearchX size={26} />
              </div>
              <h3>No recipes match those filters</h3>
              <p>
                Try removing an ingredient term, selecting fewer categories,
                lowering difficulty requirements, or increasing the cooking time.
              </p>
              <button type="button" className="btn btn-primary" onClick={resetFilters}>
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
