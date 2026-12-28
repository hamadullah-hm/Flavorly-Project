import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Heart,
  Minus,
  Plus,
  ShoppingBasket,
  Star,
  Users,
  X,
} from 'lucide-react';
import { DAYS_OF_WEEK, MEAL_TYPES, RECIPES } from '../data/recipes';
import { useFavorites } from '../context/FavoritesContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { useMealPlan } from '../context/MealPlanContext';
import {
  categorizeIngredient,
  extractIngredientParts,
  scaleIngredient,
} from '../utils/ingredients';
import fallbackFoodImg from '../assets/hero-table.jpg';

export default function RecipeDetail() {
  const { id } = useParams();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addItem, addIngredientsFromRecipe } = useShoppingList();
  const { setMeal, isRecipePlannedOnDay } = useMealPlan();

  const recipe = RECIPES.find((item) => item.id === id);
  const [servings, setServings] = useState(recipe ? recipe.servings : 4);
  const [imgSrc, setImgSrc] = useState(recipe?.image || fallbackFoodImg);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [addedFeedback, setAddedFeedback] = useState(null);
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState(DAYS_OF_WEEK[0]);
  const [selectedMealType, setSelectedMealType] = useState('Dinner');
  const [plannerFeedback, setPlannerFeedback] = useState(null);

  useEffect(() => {
    if (recipe) {
      setServings(recipe.servings);
      setImgSrc(recipe.image || fallbackFoodImg);
      setCheckedIngredients({});
      setAddedFeedback(null);
      setPlannerFeedback(null);
    }
  }, [recipe]);

  const scaledIngredients = useMemo(() => {
    if (!recipe) return [];
    return recipe.ingredients.map((item) =>
      scaleIngredient(item, recipe.servings, servings)
    );
  }, [recipe, servings]);

  if (!recipe) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <h3>Recipe not found</h3>
            <p>We couldn&apos;t find the recipe you were looking for.</p>
            <Link to="/recipes" className="btn btn-primary">
              Back to Recipes
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const favorited = isFavorite(recipe.id);
  const totalTime = recipe.prepTime + recipe.cookTime;

  const toggleIngredientCheck = (idx) => {
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleAddSingleIngredient = async (scaledText) => {
    const { name, quantity } = extractIngredientParts(scaledText);
    const result = await addItem({
      name,
      quantity,
      category: categorizeIngredient(name),
    });
    setAddedFeedback(
      result?.action === 'merged'
        ? `Combined "${name}" with your Shopping List.`
        : `Added "${name}" to your Shopping List.`
    );
    setTimeout(() => setAddedFeedback(null), 3500);
  };

  const handleAddAllIngredients = async () => {
    const count = await addIngredientsFromRecipe(recipe, servings);
    setAddedFeedback(
      count > 0
        ? `Added & combined ${count} ingredient${count === 1 ? '' : 's'} into your Shopping List.`
        : 'All ingredients from this recipe are already on your Shopping List.'
    );
    setTimeout(() => setAddedFeedback(null), 4000);
  };

  const handleScheduleMeal = async (e) => {
    e.preventDefault();
    const res = await setMeal(selectedDay, selectedMealType, recipe.id);
    if (!res?.ok && res?.reason === 'duplicate') {
      setPlannerFeedback({
        type: 'error',
        text: `${recipe.title} is already scheduled on ${selectedDay}. Choose another day or slot.`,
      });
      return;
    }
    setPlannerFeedback({
      type: 'success',
      text: `Scheduled for ${selectedDay} ${selectedMealType}!`,
    });
    setTimeout(() => {
      setPlannerOpen(false);
      setPlannerFeedback(null);
    }, 1100);
  };

  return (
    <div className="recipe-detail-page">
      <div className="container">
        <Link to="/recipes" className="back-link">
          <ArrowLeft size={16} />
          Back to Explore Recipes
        </Link>

        <div className="detail-hero">
          <div className="detail-image-wrap">
            <img
              src={imgSrc}
              alt={recipe.title}
              onError={() => {
                if (imgSrc !== fallbackFoodImg) setImgSrc(fallbackFoodImg);
              }}
            />
          </div>

          <div className="detail-info">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span className="badge badge-accent">{recipe.category}</span>
              <span className="badge badge-success">
                <ChefHat size={13} />
                {recipe.difficulty}
              </span>
              <span className="badge">
                <Star size={13} fill="#E6A75B" color="#E6A75B" />
                {recipe.rating} rating
              </span>
              <span className="badge">
                <Clock size={13} />
                {totalTime} min total
              </span>
            </div>

            <h1>{recipe.title}</h1>
            <p className="detail-desc">{recipe.description}</p>

            <div className="detail-stats">
              <div className="detail-stat-card">
                <Clock size={20} />
                <span>Prep Time</span>
                <strong>{recipe.prepTime} min</strong>
              </div>
              <div className="detail-stat-card">
                <Flame size={20} />
                <span>Cook Time</span>
                <strong>{recipe.cookTime} min</strong>
              </div>
              <div className="detail-stat-card">
                <Users size={20} />
                <span>Servings</span>
                <strong>{servings} people</strong>
              </div>
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className={`btn btn-lg ${favorited ? 'btn-accent' : 'btn-primary'}`}
                onClick={() => toggleFavorite(recipe.id)}
              >
                <Heart size={18} fill={favorited ? 'currentColor' : 'none'} />
                {favorited ? 'Saved to Favorites' : 'Add to Favorites'}
              </button>

              <button
                type="button"
                className="btn btn-outline btn-lg"
                onClick={() => setPlannerOpen(true)}
              >
                <CalendarPlus size={18} />
                Add to Meal Planner
              </button>
            </div>
          </div>
        </div>

        <div className="detail-content-grid">
          <div className="detail-card">
            <div className="ingredients-header">
              <h2>Ingredients Checklist</h2>

              <div className="serving-adjuster" aria-label="Adjust servings">
                <button
                  type="button"
                  className="serving-btn"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  aria-label="Decrease servings"
                >
                  <Minus size={14} />
                </button>
                <span className="serving-value">{servings} srv</span>
                <button
                  type="button"
                  className="serving-btn"
                  onClick={() => setServings((s) => Math.min(16, s + 1))}
                  aria-label="Increase servings"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {servings !== recipe.servings && (
              <div className="serving-note">
                Scaled from {recipe.servings} to {servings} servings.{' '}
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => setServings(recipe.servings)}
                >
                  Reset
                </button>
              </div>
            )}

            <ul className="ingredient-list">
              {scaledIngredients.map((item, idx) => {
                const checked = Boolean(checkedIngredients[idx]);
                return (
                  <li
                    key={idx}
                    className={`ingredient-item ingredient-item--check ${checked ? 'is-checked' : ''}`}
                  >
                    <label className="ingredient-check-label">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleIngredientCheck(idx)}
                      />
                      <span>{item}</span>
                    </label>
                    <button
                      type="button"
                      className="ingredient-add-btn"
                      onClick={() => handleAddSingleIngredient(item)}
                      title="Add this ingredient to Shopping List"
                      aria-label={`Add ${item} to shopping list`}
                    >
                      <Plus size={14} />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div style={{ marginTop: '20px' }}>
              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={handleAddAllIngredients}
              >
                <ShoppingBasket size={16} />
                Add All to Shopping List
              </button>

              {addedFeedback && (
                <div className="auth-success" style={{ marginTop: '12px', marginBottom: 0 }}>
                  <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
                  <span>{addedFeedback}</span>
                </div>
              )}
            </div>
          </div>

          <div className="detail-card">
            <h2>Cooking Instructions</h2>
            <ol className="instruction-list">
              {recipe.instructions.map((step, idx) => (
                <li key={idx} className="instruction-step">
                  <span className="instruction-num">{idx + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Nutrition Information */}
        {(recipe.calories != null ||
          recipe.protein != null ||
          recipe.carbs != null ||
          recipe.fat != null) && (
          <section className="detail-card" style={{ marginTop: '32px' }}>
            <div className="ingredients-header" style={{ marginBottom: '18px' }}>
              <h2>Nutrition Information</h2>
              <span className="badge">Per serving ({recipe.servings} base servings)</span>
            </div>

            <div className="nutrition-grid">
              {recipe.calories != null && (
                <div className="detail-stat-card">
                  <span>Calories</span>
                  <strong>{recipe.calories} kcal</strong>
                </div>
              )}
              {recipe.protein != null && (
                <div className="detail-stat-card">
                  <span>Protein</span>
                  <strong>{recipe.protein} g</strong>
                </div>
              )}
              {recipe.carbs != null && (
                <div className="detail-stat-card">
                  <span>Carbohydrates</span>
                  <strong>{recipe.carbs} g</strong>
                </div>
              )}
              {recipe.fat != null && (
                <div className="detail-stat-card">
                  <span>Fat</span>
                  <strong>{recipe.fat} g</strong>
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Quick Add to Meal Planner Modal */}
      {plannerOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setPlannerOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-card" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Add to Meal Planner</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                  {recipe.title}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setPlannerOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form className="modal-body" onSubmit={handleScheduleMeal}>
              {plannerFeedback && (
                <div
                  className={
                    plannerFeedback.type === 'error' ? 'auth-notice' : 'auth-success'
                  }
                  style={
                    plannerFeedback.type === 'error'
                      ? { backgroundColor: 'var(--color-danger-soft)', color: 'var(--color-danger)', marginBottom: 0 }
                      : { marginBottom: 0 }
                  }
                >
                  <span>{plannerFeedback.text}</span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="planner-day" className="form-label">
                  Day of the week
                </label>
                <select
                  id="planner-day"
                  className="form-select"
                  value={selectedDay}
                  onChange={(e) => {
                    setSelectedDay(e.target.value);
                    setPlannerFeedback(null);
                  }}
                >
                  {DAYS_OF_WEEK.map((day) => (
                    <option key={day} value={day}>
                      {day}
                      {isRecipePlannedOnDay(day, recipe.id, selectedMealType)
                        ? ' (already planned)'
                        : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="planner-meal" className="form-label">
                  Meal slot
                </label>
                <select
                  id="planner-meal"
                  className="form-select"
                  value={selectedMealType}
                  onChange={(e) => {
                    setSelectedMealType(e.target.value);
                    setPlannerFeedback(null);
                  }}
                >
                  {MEAL_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button type="submit" className="btn btn-primary btn-full">
                  Save to Meal Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
