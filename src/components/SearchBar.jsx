/**
 * Controlled search input for filtering recipes by title.
 */
export function SearchBar({ value, onChange, disabled = false }) {
  return (
    <div className="search-toolbar">
      <label htmlFor="recipe-search" className="sr-only">
        Search recipes by title
      </label>
      <div className="search-box">
        <svg
          className="search-box__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          id="recipe-search"
          type="search"
          className="search-box__input"
          placeholder="Search recipes by title..."
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          aria-label="Search recipes by title"
        />
        {value && (
          <button
            type="button"
            className="search-box__clear"
            onClick={() => onChange('')}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>
    </div>
  )
}
