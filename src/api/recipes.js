const BASE_URL = 'https://dummyjson.com/recipes'

/**
 * Fetch recipes from the DummyJSON public API.
 * @param {object} [options]
 * @param {number} [options.limit=20] - Number of recipes to load.
 * @param {AbortSignal} [options.signal] - Optional abort signal for cancellation.
 * @returns {Promise<{ recipes: Array<object>, total: number }>}
 */
export async function fetchRecipes({ limit = 20, signal } = {}) {
  const url = `${BASE_URL}?limit=${encodeURIComponent(limit)}`
  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new Error(`Failed to fetch recipes (HTTP ${response.status})`)
  }

  const data = await response.json()
  const recipes = Array.isArray(data?.recipes) ? data.recipes : []

  return {
    recipes,
    total: typeof data?.total === 'number' ? data.total : recipes.length,
  }
}
