import { useState } from 'react'
import { HeartIcon } from './HeartIcon'

/**
 * Displays a single recipe summary inside the responsive grid.
 */
export function RecipeCard({ recipe, isFavorite = false, onToggleFavorite }) {
  const [imgFailed, setImgFailed] = useState(false)

  const totalMinutes =
    (Number(recipe.prepTimeMinutes) || 0) + (Number(recipe.cookTimeMinutes) || 0)
  const mealTypes = Array.isArray(recipe.mealType) ? recipe.mealType : []
  const tags = Array.isArray(recipe.tags) ? recipe.tags.slice(0, 3) : []
  const rating =
    typeof recipe.rating === 'number' ? recipe.rating.toFixed(1) : null
  const recipeTitle = recipe.name || 'recipe'

  return (
    <article className="recipe-card">
      <div className="recipe-card__media">
        {recipe.image && !imgFailed ? (
          <img
            src={recipe.image}
            alt={recipe.name || 'Recipe photo'}
            className="recipe-card__image"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="recipe-card__image-fallback" aria-hidden="true">
            No image available
          </div>
        )}

        <div className="recipe-card__badges">
          <div className="recipe-card__badge-group">
            {recipe.cuisine && (
              <span className="badge badge--cuisine">{recipe.cuisine}</span>
            )}
            {recipe.difficulty && (
              <span
                className={`badge badge--difficulty badge--${recipe.difficulty.toLowerCase()}`}
              >
                {recipe.difficulty}
              </span>
            )}
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`}
              onClick={() => onToggleFavorite(recipe.id)}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Remove ${recipeTitle} from favorites`
                  : `Save ${recipeTitle} to favorites`
              }
              title={isFavorite ? 'Remove from favorites' : 'Save recipe'}
            >
              <HeartIcon filled={isFavorite} className="favorite-button__icon" />
            </button>
          )}
        </div>
      </div>

      <div className="recipe-card__body">
        <div className="recipe-card__header">
          <h2 className="recipe-card__title">{recipe.name}</h2>
          {rating && (
            <span
              className="recipe-card__rating"
              aria-label={`Rated ${rating} out of 5`}
            >
              ★ {rating}
              {typeof recipe.reviewCount === 'number' && (
                <span className="recipe-card__reviews">
                  ({recipe.reviewCount})
                </span>
              )}
            </span>
          )}
        </div>

        <dl className="recipe-card__meta">
          {totalMinutes > 0 && (
            <div className="recipe-card__meta-item">
              <dt>Time</dt>
              <dd>{totalMinutes} min</dd>
            </div>
          )}
          {typeof recipe.servings === 'number' && (
            <div className="recipe-card__meta-item">
              <dt>Servings</dt>
              <dd>{recipe.servings}</dd>
            </div>
          )}
          {typeof recipe.caloriesPerServing === 'number' && (
            <div className="recipe-card__meta-item">
              <dt>Calories</dt>
              <dd>{recipe.caloriesPerServing} kcal</dd>
            </div>
          )}
        </dl>

        {(mealTypes.length > 0 || tags.length > 0) && (
          <div className="recipe-card__tags">
            {mealTypes.map((meal) => (
              <span key={`meal-${meal}`} className="tag tag--meal">
                {meal}
              </span>
            ))}
            {tags.map((tag) => (
              <span key={`tag-${tag}`} className="tag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
