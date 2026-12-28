import { Link } from 'react-router-dom';
import { BookHeart } from 'lucide-react';
import { RECIPES } from '../data/recipes';
import { useFavorites } from '../context/FavoritesContext';
import RecipeCard from '../components/recipe/RecipeCard';

export default function MyRecipes() {
  const { favoriteIds } = useFavorites();
  const savedRecipes = RECIPES.filter((recipe) => favoriteIds.includes(recipe.id));

  return (
    <div>
      <div className="panel-card-header" style={{ marginBottom: '24px' }}>
        <div>
          <h2>Saved Favorite Recipes</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem' }}>
            {savedRecipes.length} recipe{savedRecipes.length === 1 ? '' : 's'} currently saved in your temporary session.
          </p>
        </div>
        <Link to="/recipes" className="btn btn-primary btn-sm">
          Discover More
        </Link>
      </div>

      {savedRecipes.length > 0 ? (
        <div className="grid-3">
          {savedRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">
            <BookHeart size={26} />
          </div>
          <h3>No favorite recipes yet</h3>
          <p>
            Click the heart icon on any recipe to save it here for quick access.
          </p>
          <Link to="/recipes" className="btn btn-primary">
            Explore Recipes
          </Link>
        </div>
      )}
    </div>
  );
}
