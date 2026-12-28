import { ArrowUpDown, ChefHat, Search, SlidersHorizontal, Soup } from 'lucide-react';
import { CATEGORIES } from '../../data/recipes';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

export default function RecipeFilters({
  searchQuery,
  onSearchChange,
  ingredientQuery,
  onIngredientChange,
  selectedCategories,
  onToggleCategory,
  onClearCategories,
  selectedDifficulty,
  onDifficultyChange,
  maxTime,
  onMaxTimeChange,
  sortBy,
  onSortChange,
}) {
  const isAllSelected = selectedCategories.length === 0;

  return (
    <div className="filters-panel">
      <div className="filters-top filters-top--5">
        <div className="form-group">
          <label htmlFor="recipe-search" className="form-label">
            Search by recipe name
          </label>
          <div className="input-with-icon">
            <Search size={17} />
            <input
              id="recipe-search"
              type="text"
              className="form-input"
              placeholder="e.g. Salmon, Risotto..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="ingredient-search" className="form-label">
            Available ingredients
          </label>
          <div className="input-with-icon">
            <Soup size={17} />
            <input
              id="ingredient-search"
              type="text"
              className="form-input"
              placeholder="e.g. garlic, lemon..."
              value={ingredientQuery}
              onChange={(e) => onIngredientChange(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="difficulty-filter" className="form-label">
            Difficulty
          </label>
          <div className="input-with-icon">
            <ChefHat size={16} />
            <select
              id="difficulty-filter"
              className="form-select"
              style={{ paddingLeft: '40px' }}
              value={selectedDifficulty}
              onChange={(e) => onDifficultyChange(e.target.value)}
            >
              {DIFFICULTIES.map((level) => (
                <option key={level} value={level}>
                  {level === 'All' ? 'Any difficulty' : level}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="time-filter" className="form-label">
            Cooking time
          </label>
          <div className="input-with-icon">
            <SlidersHorizontal size={16} />
            <select
              id="time-filter"
              className="form-select"
              style={{ paddingLeft: '40px' }}
              value={maxTime}
              onChange={(e) => onMaxTimeChange(e.target.value)}
            >
              <option value="all">Any duration</option>
              <option value="20">Under 20 mins</option>
              <option value="35">Under 35 mins</option>
              <option value="60">Under 60 mins</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="sort-filter" className="form-label">
            Sort by
          </label>
          <div className="input-with-icon">
            <ArrowUpDown size={16} />
            <select
              id="sort-filter"
              className="form-select"
              style={{ paddingLeft: '40px' }}
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
            >
              <option value="default">Recommended</option>
              <option value="prep-asc">Prep Time (Shortest)</option>
              <option value="prep-desc">Prep Time (Longest)</option>
              <option value="time-asc">Total Time (Shortest)</option>
              <option value="time-desc">Total Time (Longest)</option>
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="category-pills" role="group" aria-label="Category filters (multi-select)">
        <button
          type="button"
          className={`category-pill ${isAllSelected ? 'active' : ''}`}
          onClick={onClearCategories}
        >
          All
        </button>
        {CATEGORIES.filter((c) => c !== 'All').map((category) => {
          const active = selectedCategories.includes(category);
          return (
            <button
              key={category}
              type="button"
              className={`category-pill ${active ? 'active' : ''}`}
              aria-pressed={active}
              onClick={() => onToggleCategory(category)}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}
