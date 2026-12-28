import { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { RECIPES } from '../data/recipes';
import { useFavorites } from '../context/FavoritesContext';
import { useShoppingList } from '../context/ShoppingListContext';
import { scaleIngredient } from '../utils/ingredients';

export default function RecipeDetail() {
  const { id } = useParams();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addIngredientsFromRecipe } = useShoppingList();

  const recipe = RECIPES.find((item) => item.id === id);
  const [servings, setServings] = useState(recipe ? recipe.servings : 4);
  const [addedFeedback, setAddedFeedback] = useState(null);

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

  const handleAddIngredients = () => {
    const count = addIngredientsFromRecipe(recipe, servings);
    setAddedFeedback(
      count > 0
        ? `Added ${count} ingredient${count === 1 ? '' : 's'} to your Shopping List.`
        : 'All ingredients from this recipe are already on your Shopping List.'
    );
    setTimeout(() => setAddedFeedback(null), 4000);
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
            <img src={recipe.image} alt={recipe.title} />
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
                <Flame size={13} />
                {recipe.calories} kcal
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

              <Link to="/meal-planner" className="btn btn-outline btn-lg">
                <CalendarPlus size={18} />
                Plan This Meal
              </Link>
            </div>
          </div>
        </div>

        <div className="detail-content-grid">
          <div className="detail-card">
            <div className="ingredients-header">
              <h2>Ingredients</h2>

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
              {scaledIngredients.map((item, idx) => (
                <li key={idx} className="ingredient-item">
                  <span className="ingredient-dot" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div style={{ marginTop: '20px' }}>
              <button
                type="button"
                className="btn btn-outline btn-full"
                onClick={handleAddIngredients}
              >
                <ShoppingBasket size={16} />
                Add Ingredients to Shopping List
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

        {/* Nutrition Information — only renders fields present in recipe data */}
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

            {(recipe.protein == null || recipe.carbs == null || recipe.fat == null) && (
              <p className="nutrition-note">
                Only verified values available in the current recipe dataset are displayed. Macronutrient details (protein, carbs, fat) will appear here once supplied by the database.
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
