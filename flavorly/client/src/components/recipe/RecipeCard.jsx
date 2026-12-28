import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, Star, Users } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';
import fallbackFoodImg from '../../assets/hero-table.jpg';

export default function RecipeCard({ recipe }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const [imgSrc, setImgSrc] = useState(recipe.image || fallbackFoodImg);
  const favorited = isFavorite(recipe.id);
  const totalTime = recipe.prepTime + recipe.cookTime;

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(recipe.id);
  };

  return (
    <article className="recipe-card">
      <Link to={`/recipes/${recipe.id}`} className="recipe-card-media">
        <img
          src={imgSrc}
          alt={recipe.title}
          loading="lazy"
          onError={() => {
            if (imgSrc !== fallbackFoodImg) setImgSrc(fallbackFoodImg);
          }}
        />
        <span className="recipe-card-category">{recipe.category}</span>
        <button
          type="button"
          className={`recipe-card-fav ${favorited ? 'is-active' : ''}`}
          onClick={handleFavoriteClick}
          aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart size={17} fill={favorited ? 'currentColor' : 'none'} />
        </button>
      </Link>

      <div className="recipe-card-body">
        <Link to={`/recipes/${recipe.id}`}>
          <h3 className="recipe-card-title">{recipe.title}</h3>
        </Link>
        <p className="recipe-card-desc">{recipe.description}</p>

        <div className="recipe-card-meta">
          <div className="recipe-card-meta-group">
            <span className="recipe-card-stat">
              <Clock size={14} />
              {totalTime} min
            </span>
            <span className="recipe-card-stat">
              <Users size={14} />
              {recipe.servings}
            </span>
          </div>
          <span className="recipe-card-rating">
            <Star size={14} fill="#E6A75B" color="#E6A75B" />
            {recipe.rating}
          </span>
        </div>
      </div>
    </article>
  );
}
