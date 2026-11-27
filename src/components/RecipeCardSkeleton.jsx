/**
 * Placeholder skeleton card rendered while recipes are loading.
 */
export function RecipeCardSkeleton() {
  return (
    <div className="recipe-card recipe-card--skeleton" aria-hidden="true">
      <div className="skeleton skeleton--media" />
      <div className="recipe-card__body">
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--meta" />
        <div className="recipe-card__tags">
          <div className="skeleton skeleton--pill" />
          <div className="skeleton skeleton--pill" />
        </div>
      </div>
    </div>
  )
}
