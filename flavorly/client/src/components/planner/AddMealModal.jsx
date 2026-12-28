import { useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { RECIPES } from '../../data/recipes';
import { useMealPlan } from '../../context/MealPlanContext';

export default function AddMealModal({ day, mealType, onSelect, onClose }) {
  const [query, setQuery] = useState('');
  const { isRecipePlannedOnDay } = useMealPlan();

  const filtered = RECIPES.filter(
    (recipe) =>
      recipe.title.toLowerCase().includes(query.trim().toLowerCase()) ||
      recipe.category.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>
              {day} — {mealType}
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
              Choose a recipe to schedule. Duplicate entries on the same day are prevented.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="input-with-icon">
            <Search size={17} />
            <input
              type="text"
              className="form-input"
              placeholder="Search recipes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>

          <div className="modal-recipe-list">
            {filtered.map((recipe) => {
              const isDuplicate = isRecipePlannedOnDay(day, recipe.id, mealType);

              return (
                <button
                  key={recipe.id}
                  type="button"
                  className="modal-recipe-item"
                  disabled={isDuplicate}
                  style={
                    isDuplicate
                      ? { opacity: 0.55, cursor: 'not-allowed' }
                      : undefined
                  }
                  onClick={() => {
                    if (isDuplicate) return;
                    onSelect(recipe.id);
                    onClose();
                  }}
                >
                  <img src={recipe.image} alt={recipe.title} />
                  <div style={{ flex: 1 }}>
                    <h4>{recipe.title}</h4>
                    <span>
                      {recipe.category} • {recipe.prepTime + recipe.cookTime} min •{' '}
                      {recipe.servings} servings
                    </span>
                  </div>
                  {isDuplicate && (
                    <span className="badge badge-accent" style={{ flexShrink: 0 }}>
                      <Check size={12} /> Already on {day}
                    </span>
                  )}
                </button>
              );
            })}

            {filtered.length === 0 && (
              <p
                style={{
                  textAlign: 'center',
                  color: 'var(--color-text-muted)',
                  padding: '24px 0',
                }}
              >
                No matching recipes found.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
