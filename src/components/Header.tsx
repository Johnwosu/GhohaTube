import type { FormEvent } from 'react'

import {
  Link,
  useLocation,
  useNavigate
} from 'react-router-dom'

function Header() {

  const location = useLocation()
  const navigate = useNavigate()

  // Retrieve the current search term from the URL.
  const searchTerm =
    new URLSearchParams(location.search).get('q') ?? ''

  // Search movies from any page in the application.
  function handleSearch(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    const query =
      String(formData.get('search') ?? '').trim()

    const params = new URLSearchParams()

    if (query) {
      params.set('q', query)
    }

    navigate({
      pathname: '/',
      search: params.toString(),
      hash: '#movies'
    })

    document.getElementById('movies')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  return (

    <header className="site-header">

      <div className="platform-container">

        <div className="platform-header">

          {/* GHOHATUBE BRAND */}
          <Link
            to="/"
            className="brand"
            aria-label="GhohaTube home"
          >

            <div
              className="ghoha-logo"
              aria-hidden="true"
            >
              <span>G</span>
            </div>

            <div className="brand-identity">

              <span className="brand-name">
                Ghoha<span className="brand-accent">Tube</span>
              </span>

              <span className="brand-tagline">
                Discover cinema differently.
              </span>

            </div>

          </Link>

          {/* GLOBAL MOVIE SEARCH */}
          <form
            className="global-search"
            onSubmit={handleSearch}
            role="search"
          >

            <input
              key={location.search}
              type="search"
              name="search"
              defaultValue={searchTerm}
              placeholder="Search movies..."
              aria-label="Search all movies"
            />

            <button type="submit">
              Search
            </button>

          </form>

          {/* MAIN NAVIGATION */}
          <nav
            className="site-navigation platform-navigation"
            aria-label="Main navigation"
          >

            <Link
              to="/"
              className={
                location.pathname === '/' &&
                !location.hash
                  ? 'active'
                  : ''
              }
            >
              Home
            </Link>

            <Link
              to="/#genres"
              className={
                location.hash === '#genres'
                  ? 'active'
                  : ''
              }
            >
              Genres
            </Link>

            <Link
              to="/#top-rated"
              className={
                location.hash === '#top-rated'
                  ? 'active'
                  : ''
              }
            >
              Top Rated
            </Link>

            <Link
              to="/#new-releases"
              className={
                location.hash === '#new-releases'
                  ? 'active'
                  : ''
              }
            >
              New Releases
            </Link>

            <Link
              to="/#movies"
              className={
                location.hash === '#movies'
                  ? 'active'
                  : ''
              }
            >
              All Movies
            </Link>

          </nav>

        </div>

      </div>

    </header>

  )
}

export default Header