import { useEffect, useState } from 'react'

import {
  Link,
  useLocation,
  useNavigate
} from 'react-router-dom'

import type { Movie } from '../types/Movie'
import { getMovies } from '../services/movieService'
import StarRating from '../components/StarRating'

// ==================== REUSABLE MOVIE CARD ====================

function MovieCard({ movie }: { movie: Movie }) {

  return (

    <Link
      to={`/movies/${movie.id}`}
      className="movie-link"
    >

      <article className="movie-card discovery-card">

        {/* MOVIE POSTER */}
        <div className="movie-poster-wrapper">

          <img
            src={movie.imageUrl}
            alt={`${movie.title} poster`}
            className="movie-poster"
            loading="lazy"
          />

          <span className="poster-year">

            {movie.theaterReleaseDate.slice(0, 4)}

          </span>

        </div>

        {/* MOVIE INFORMATION */}
        <div className="movie-card-content">

          <h3>{movie.title}</h3>

          {movie.genreName && (

            <span className="movie-genre-label">
              {movie.genreName}
            </span>

          )}

          <p className="movie-runtime">

            {Math.floor(movie.runtimeMinutes / 60)}h{' '}
            {movie.runtimeMinutes % 60}m

          </p>

          <StarRating
            rating={movie.averageCriticScore}
          />

          <div className="movie-card-divider" />

          <span className="movie-details-link">
            Explore Movie →
          </span>

        </div>

      </article>

    </Link>

  )
}

// ==================== REUSABLE MOVIE GRID ====================

function MovieGrid({ movies }: { movies: Movie[] }) {

  return (

    <div className="discovery-grid">

      {movies.map((movie, index) => (

        <div
          className="movie-grid-item"
          key={movie.id}
          style={{
            animationDelay:
              `${Math.min(index, 7) * 75}ms`
          }}
        >

          <MovieCard movie={movie} />

        </div>

      ))}

    </div>

  )
}

// ==================== HOME COMPONENT ====================

function Home() {

  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Use a stable timestamp for release-date comparisons.
  const [today] = useState(() => Date.now())

  // Control the movie filters.
  const [sortBy, setSortBy] = useState('latest')
  const [selectedGenre, setSelectedGenre] = useState('')

  // Control the featured movie carousel.
  const [featuredIndex, setFeaturedIndex] = useState(0)

  const [isPaused, setIsPaused] = useState(() =>
    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
  )

  const location = useLocation()
  const navigate = useNavigate()

  // Retrieve the search term from the URL.
  const search =
    new URLSearchParams(location.search).get('q') ?? ''

  // Update the search without reloading the page.
  function updateSearch(value: string) {

    const params =
      new URLSearchParams(location.search)

    if (value) {
      params.set('q', value)
    } else {
      params.delete('q')
    }

    navigate({
      pathname: '/',
      search: params.toString(),
      hash: location.hash
    }, {
      replace: true
    })
  }

  // Retrieve all movies from the API.
  useEffect(() => {

    let active = true

    getMovies()
      .then(data => {
        if (active) {
          setMovies(data)
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to load movies.')
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }

  }, [])

  // Scroll to the selected homepage section.
  useEffect(() => {

    if (!location.hash) return

    const sectionId =
      location.hash.substring(1)

    document.getElementById(sectionId)
      ?.scrollIntoView({
        behavior: window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches ? 'auto' : 'smooth'
      })

  }, [location.hash, loading])

  // ==================== MOVIE COLLECTIONS ====================

  // Sort movies by their release dates.
  const moviesByDate = [...movies].sort((a, b) =>
    new Date(b.theaterReleaseDate).getTime() -
    new Date(a.theaterReleaseDate).getTime()
  )

  // Only include movies that have already been released.
  const releasedMovies = moviesByDate.filter(movie =>
    new Date(movie.theaterReleaseDate).getTime()
      <= today
  )

  // Select up to six recently released movies.
  const recentMovies =
    releasedMovies.slice(0, 6)

  // Select movies with future release dates.
  const upcomingMovies = moviesByDate
    .filter(movie =>
      new Date(movie.theaterReleaseDate).getTime()
        > today
    )
    .sort((a, b) =>
      new Date(a.theaterReleaseDate).getTime() -
      new Date(b.theaterReleaseDate).getTime()
    )
    .slice(0, 6)

  // Calculate the top-rated movie collection.
  // Unrated movies are excluded, but zero ratings are valid.
  const topRatedMovies = releasedMovies
    .filter(movie => movie.averageCriticScore != null)
    .sort((a, b) =>
      (b.averageCriticScore ?? 0) -
      (a.averageCriticScore ?? 0)
    )
    .slice(0, 6)

  // Retrieve the available genre names.
  const genres = [...new Set(
    movies
      .map(movie => movie.genreName?.trim())
      .filter((genre): genre is string =>
        Boolean(genre)
      )
  )].sort((a, b) => a.localeCompare(b))

  // ==================== FEATURED MOVIES ====================

  const featuredMovies = moviesByDate.slice(0, 5)

  const featuredCount = featuredMovies.length

  const currentFeaturedIndex = featuredCount > 0
    ? featuredIndex % featuredCount
    : 0

  const featuredMovie =
    featuredMovies[currentFeaturedIndex]

  // Automatically rotate featured movies.
  useEffect(() => {

    if (isPaused || featuredCount <= 1) return

    const timer = window.setInterval(() => {

      setFeaturedIndex(previous =>
        (previous + 1) % featuredCount
      )

    }, 7000)

    return () => window.clearInterval(timer)

  }, [featuredCount, isPaused])

  // Manually navigate to a featured movie.
  function changeFeatured(direction: number) {

    if (featuredCount === 0) return

    setFeaturedIndex(previous =>
      (previous + direction + featuredCount)
        % featuredCount
    )

    setIsPaused(true)
  }

  // ==================== SEARCH AND FILTERING ====================

  const filteredMovies = movies.filter(movie => {

    const matchesSearch =
      movie.title.toLowerCase()
        .includes(search.trim().toLowerCase())

    const matchesGenre =
      selectedGenre === '' ||
      movie.genreName?.trim() === selectedGenre

    return matchesSearch && matchesGenre

  })

  // Sort the filtered movie collection.
  const sortedMovies = [...filteredMovies].sort((a, b) => {

    if (sortBy === 'title') {
      return a.title.localeCompare(b.title)
    }

    if (sortBy === 'rating') {

      return (b.averageCriticScore ?? -1) -
             (a.averageCriticScore ?? -1)

    }

    return new Date(b.theaterReleaseDate).getTime() -
           new Date(a.theaterReleaseDate).getTime()

  })

  // Open a particular genre in the full movie collection.
  function browseGenre(genre: string) {

    setSelectedGenre(genre)

    // Clear the previous search and open the full genre collection.
    navigate({
      pathname: '/',
      search: '',
      hash: '#movies'
    })

    document.getElementById('movies')
      ?.scrollIntoView({
        behavior: window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches ? 'auto' : 'smooth'
      })

  }

  // Reset search and genre filters.
  function clearFilters() {

    updateSearch('')
    setSelectedGenre('')
    setSortBy('latest')

  }

  return (

    <div className="ghoha-home platform-home">

      {/* ==================== CINEMATIC SPOTLIGHT ==================== */}

      <section className="platform-container spotlight-section">

        {featuredMovie ? (

          <div className="cinema-spotlight">

            <img
              key={`background-${featuredMovie.id}`}
              src={featuredMovie.imageUrl}
              alt=""
              aria-hidden="true"
              className="spotlight-backdrop"
            />

            <div
              className="spotlight-overlay"
              aria-hidden="true"
            />

            <div
              className="spotlight-layout"
              key={featuredMovie.id}
            >

              {/* FEATURED MOVIE INFORMATION */}
              <div className="spotlight-information">

                <p className="spotlight-label">
                  In the Spotlight
                </p>

                <h1>{featuredMovie.title}</h1>

                <div className="spotlight-meta">

                  {featuredMovie.genreName && (

                    <span>
                      {featuredMovie.genreName}
                    </span>

                  )}

                  <span>
                    {featuredMovie.theaterReleaseDate.slice(0, 4)}
                  </span>

                  <span>

                    {Math.floor(
                      featuredMovie.runtimeMinutes / 60
                    )}h{' '}

                    {featuredMovie.runtimeMinutes % 60}m

                  </span>

                </div>

                <StarRating
                  rating={featuredMovie.averageCriticScore}
                />

                <p className="spotlight-synopsis">

                  {featuredMovie.synopsis ||
                    'Explore movie details and discover what the critics say.'}

                </p>

                <Link
                  to={`/movies/${featuredMovie.id}`}
                  className="aurora-button"
                >
                  Explore Movie →
                </Link>

              </div>

              {/* FEATURED MOVIE POSTER */}
              <Link
                to={`/movies/${featuredMovie.id}`}
                className="spotlight-poster-link"
              >

                <img
                  src={featuredMovie.imageUrl}
                  alt={`${featuredMovie.title} poster`}
                  className="spotlight-poster"
                />

              </Link>

            </div>

            {/* CAROUSEL NAVIGATION */}
            {featuredCount > 1 && (

              <div className="spotlight-controls">

                <button
                  type="button"
                  className="spotlight-arrow"
                  aria-label="Previous featured movie"
                  onClick={() => changeFeatured(-1)}
                >
                  ←
                </button>

                <div className="slideshow-controls">

                  {featuredMovies.map((movie, index) => (

                    <button
                      type="button"
                      key={movie.id}
                      className={
                        index === currentFeaturedIndex
                          ? 'slide-dot active'
                          : 'slide-dot'
                      }
                      aria-label={`Show ${movie.title}`}
                      aria-pressed={
                        index === currentFeaturedIndex
                      }
                      onClick={() => {
                        setFeaturedIndex(index)
                        setIsPaused(true)
                      }}
                    />

                  ))}

                  <button
                    type="button"
                    className="slideshow-pause"
                    onClick={() =>
                      setIsPaused(previous => !previous)
                    }
                  >
                    {isPaused ? 'Play' : 'Pause'}
                  </button>

                </div>

                <button
                  type="button"
                  className="spotlight-arrow"
                  aria-label="Next featured movie"
                  onClick={() => changeFeatured(1)}
                >
                  →
                </button>

              </div>

            )}

          </div>

        ) : (

          <div className="spotlight-empty">

            <h1>Discover cinema differently.</h1>

            <p>
              Explore movies and authentic critic reviews.
            </p>

          </div>

        )}

      </section>

      {/* ==================== API STATUS ==================== */}

      {loading && (

        <section
          className="platform-container discovery-section"
          role="status"
          aria-label="Loading movies"
        >

          <div className="discovery-grid">

            {Array.from({ length: 6 }, (_, index) => (

              <div
                key={index}
                className="movie-skeleton"
                aria-hidden="true"
              />

            ))}

          </div>

        </section>

      )}

      {error && (

        <div className="platform-container">

          <div className="alert alert-danger mt-4">

            {error}

          </div>

        </div>

      )}

      {/* ==================== TOP-RATED MOVIES ==================== */}

      <section
        id="top-rated"
        className="platform-container discovery-section"
      >

        <div className="discovery-heading">

          <h2>Top Rated by Critics</h2>

          <Link
            to="/#movies"
            className="section-link"
            onClick={() => {
              setSelectedGenre('')
              setSortBy('rating')
            }}
          >
            View All →
          </Link>

        </div>

        {topRatedMovies.length > 0 ? (

          <MovieGrid movies={topRatedMovies} />

        ) : !loading && !error ? (

          <p className="text-muted">
            No rated movies available yet.
          </p>

        ) : null}

      </section>

      {/* ==================== GENRE DISCOVERY ==================== */}

      <section
        id="genres"
        className="platform-container discovery-section"
      >

        <div className="discovery-heading">
          <h2>Explore by Genre</h2>
        </div>

        {genres.length > 0 ? (

          <div className="genre-discovery-grid">

            {genres.map((genre, index) => (

              <button
                type="button"
                className={`genre-discovery-card genre-tone-${index % 4}`}
                key={genre}
                onClick={() => browseGenre(genre)}
              >

                <span className="genre-card-title">
                  {genre}
                </span>

                <span className="genre-card-count">

                  {movies.filter(movie =>
                    movie.genreName?.trim() === genre
                  ).length} movies

                </span>

                <span
                  className="genre-card-arrow"
                  aria-hidden="true"
                >
                  →
                </span>

              </button>

            ))}

          </div>

        ) : !loading && !error ? (

          <p className="text-muted">
            No movie genres available yet.
          </p>

        ) : null}

      </section>

      {/* ==================== LATEST RELEASES ==================== */}

      <section
        id="new-releases"
        className="platform-container discovery-section"
      >

        <div className="discovery-heading">

          <h2>Latest Releases</h2>

          <Link
            to="/#movies"
            className="section-link"
            onClick={() => {
              setSelectedGenre('')
              setSortBy('latest')
            }}
          >
            View All →
          </Link>

        </div>

        {recentMovies.length > 0 ? (

          <MovieGrid movies={recentMovies} />

        ) : !loading && !error ? (

          <p className="text-muted">
            No released movies available yet.
          </p>

        ) : null}

      </section>

      {/* ==================== UPCOMING MOVIES ==================== */}

      {upcomingMovies.length > 0 && (

        <section
          className="platform-container discovery-section"
        >

          <div className="discovery-heading">
            <h2>Coming Soon</h2>
          </div>

          <MovieGrid movies={upcomingMovies} />

        </section>

      )}

      {/* ==================== COMPLETE MOVIE COLLECTION ==================== */}

      <section
        id="movies"
        className="platform-container discovery-section movie-collection"
      >

        <div className="collection-heading">

          <div>

            <h2>Discover All Movies</h2>

            {!loading && !error && (

              <p className="collection-results">

                Showing {sortedMovies.length}
                {' '}of {movies.length} movies

              </p>

            )}

          </div>

          <span className="collection-count">
            {movies.length} Movies
          </span>

        </div>

        {/* SEARCH AND SORT */}
        <div className="movie-toolbar mb-4">

          <input
            type="search"
            className="form-control"
            placeholder="Search movie titles..."
            aria-label="Search movie collection"
            value={search}
            onChange={event =>
              updateSearch(event.target.value)
            }
          />

          <select
            className="form-select"
            aria-label="Sort movies"
            value={sortBy}
            onChange={event =>
              setSortBy(event.target.value)
            }
          >

            <option value="latest">
              Latest releases
            </option>

            <option value="title">
              Title A–Z
            </option>

            <option value="rating">
              Highest critic score
            </option>

          </select>

        </div>

        {/* GENRE FILTERS */}
        <div
          className="genre-navigation mb-4"
          role="group"
          aria-label="Filter movies by genre"
        >

          <button
            type="button"
            className={
              selectedGenre === ''
                ? 'genre-button active'
                : 'genre-button'
            }
            aria-pressed={selectedGenre === ''}
            onClick={() => setSelectedGenre('')}
          >
            All Movies
          </button>

          {genres.map(genre => (

            <button
              type="button"
              key={genre}
              className={
                selectedGenre === genre
                  ? 'genre-button active'
                  : 'genre-button'
              }
              aria-pressed={selectedGenre === genre}
              onClick={() => setSelectedGenre(genre)}
            >

              {genre}

            </button>

          ))}

        </div>

        {/* EMPTY RESULTS */}
        {!loading && !error &&
          sortedMovies.length === 0 && (

            <div className="empty-state">

              <h3>No movies found</h3>

              <p>
                Try another search or genre.
              </p>

              <button
                type="button"
                className="outline-button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            </div>

        )}

        {/* DISPLAY THE COMPLETE MOVIE COLLECTION */}
        <MovieGrid movies={sortedMovies} />

      </section>

    </div>

  )
}

export default Home
