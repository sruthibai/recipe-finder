import { useEffect, useState } from 'react'
import { fetchRecipes } from './api/recipes'
import { HeartIcon } from './components/HeartIcon'
import { RecipeCard } from './components/RecipeCard'
import { RecipeCardSkeleton } from './components/RecipeCardSkeleton'
import { SearchBar } from './components/SearchBar'
import './App.css'

const INITIAL_LIMIT = 20
const SKELETON_COUNT = 8
const FAVORITES_STORAGE_KEY = 'recipe-finder:favorites'

function loadFavoriteIds() {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return Array.from(new Set(parsed))
  } catch {
    return []
  }
}

function App() {
  const [recipes, setRecipes] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [favoriteIds, setFavoriteIds] = useState(loadFavoriteIds)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadInitialRecipes() {
      try {
        const { recipes: loadedRecipes } = await fetchRecipes({
          limit: INITIAL_LIMIT,
          signal: controller.signal,
        })
        setRecipes(loadedRecipes)
        setStatus('success')
      } catch (err) {
        if (err.name === 'AbortError') return
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to load recipes.',
        )
        setStatus('error')
      }
    }

    loadInitialRecipes()

    return () => {
      controller.abort()
    }
  }, [retryCount])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        FAVORITES_STORAGE_KEY,
        JSON.stringify(favoriteIds),
      )
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [favoriteIds])

  function handleRetry() {
    setErrorMessage('')
    setStatus('loading')
    setRetryCount((count) => count + 1)
  }

  function handleToggleFavorite(recipeId) {
    setFavoriteIds((prev) =>
      prev.includes(recipeId)
        ? prev.filter((id) => id !== recipeId)
        : [...prev, recipeId],
    )
  }

  const favoriteIdSet = new Set(favoriteIds)
  const savedCount = favoriteIds.length
  const normalizedQuery = searchQuery.trim().toLowerCase()
  const isFiltered = Boolean(normalizedQuery) || showFavoritesOnly

  const filteredRecipes = recipes.filter((recipe) => {
    if (showFavoritesOnly && !favoriteIdSet.has(recipe.id)) {
      return false
    }
    if (!normalizedQuery) return true
    return String(recipe.name ?? '')
      .toLowerCase()
      .includes(normalizedQuery)
  })

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__copy">
          <p className="app-header__eyebrow">Culinary Collection</p>
          <h1 className="app-header__title">Recipe Finder</h1>
          <p className="app-header__subtitle">
            Discover curated dishes from around the world, loaded fresh on
            arrival.
          </p>
        </div>

        <div className="app-header__status" aria-live="polite">
          <span
            className="status-pill status-pill--saved"
            aria-label={`${savedCount} saved ${savedCount === 1 ? 'recipe' : 'recipes'}`}
          >
            <HeartIcon filled={savedCount > 0} className="status-pill__icon" />
            Saved: {savedCount}
          </span>

          {status === 'loading' && (
            <span className="status-pill status-pill--loading">
              Loading {INITIAL_LIMIT} recipes…
            </span>
          )}
          {status === 'success' && (
            <span className="status-pill">
              {isFiltered
                ? `Showing ${filteredRecipes.length} of ${recipes.length} ${recipes.length === 1 ? 'recipe' : 'recipes'}`
                : `Showing ${recipes.length} ${recipes.length === 1 ? 'recipe' : 'recipes'}`}
            </span>
          )}
        </div>
      </header>

      <main className="app-main">
        {status !== 'error' && (
          <div className="controls-bar">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              disabled={status === 'loading'}
            />

            <div className="filter-tabs" role="group" aria-label="Recipe view">
              <button
                type="button"
                className={`filter-tab ${!showFavoritesOnly ? 'is-active' : ''}`}
                onClick={() => setShowFavoritesOnly(false)}
                aria-pressed={!showFavoritesOnly}
              >
                All ({recipes.length})
              </button>
              <button
                type="button"
                className={`filter-tab ${showFavoritesOnly ? 'is-active' : ''}`}
                onClick={() => setShowFavoritesOnly(true)}
                aria-pressed={showFavoritesOnly}
              >
                Favorites ({savedCount})
              </button>
            </div>
          </div>
        )}

        {status === 'error' && (
          <section className="state-panel" role="alert">
            <h2>Could not load recipes</h2>
            <p>{errorMessage || 'Please check your connection and retry.'}</p>
            <button
              type="button"
              className="retry-button"
              onClick={handleRetry}
            >
              Try again
            </button>
          </section>
        )}

        {status === 'loading' && (
          <section
            className="recipe-grid"
            aria-label="Loading recipes"
            aria-busy="true"
          >
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <RecipeCardSkeleton key={index} />
            ))}
          </section>
        )}

        {status === 'success' && recipes.length === 0 && (
          <section className="state-panel">
            <h2>No recipes found</h2>
            <p>The recipe service returned an empty list.</p>
            <button
              type="button"
              className="retry-button"
              onClick={handleRetry}
            >
              Reload
            </button>
          </section>
        )}

        {status === 'success' &&
          recipes.length > 0 &&
          filteredRecipes.length === 0 && (
            <section className="state-panel" role="status">
              {showFavoritesOnly && savedCount === 0 ? (
                <>
                  <h2>No saved recipes yet</h2>
                  <p>
                    Tap the heart icon on any recipe card to save it here.
                  </p>
                  <button
                    type="button"
                    className="retry-button"
                    onClick={() => setShowFavoritesOnly(false)}
                  >
                    Browse all recipes
                  </button>
                </>
              ) : (
                <>
                  <h2>No recipes match your search.</h2>
                  <p>
                    Try a different recipe title or clear your active filters.
                  </p>
                  <div className="state-panel__actions">
                    {searchQuery && (
                      <button
                        type="button"
                        className="retry-button"
                        onClick={() => setSearchQuery('')}
                      >
                        Clear search
                      </button>
                    )}
                    {showFavoritesOnly && (
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => setShowFavoritesOnly(false)}
                      >
                        Show all recipes
                      </button>
                    )}
                  </div>
                </>
              )}
            </section>
          )}

        {status === 'success' && filteredRecipes.length > 0 && (
          <section className="recipe-grid" aria-label="Recipes">
            {filteredRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={favoriteIdSet.has(recipe.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  )
}

export default App
