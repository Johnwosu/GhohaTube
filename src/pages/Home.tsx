import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import type { Movie } from '../types/Movie'
import { getMovies } from '../services/movieService'
import StarRating from '../components/StarRating'

function Home() {

  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('latest')

  // Control the featured movie slideshow.
  const [featuredIndex, setFeaturedIndex] = useState(0)

  const [isPaused, setIsPaused] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const location = useLocation()

  // Retrieve movie information from the API.
  useEffect(() => {
    getMovies()
      .then(data => setMovies(data))
      .catch(() => setError('Unable to load movies.'))
      .finally(() => setLoading(false))
  }, [])

  // Scroll to the movie collection when selected.
  useEffect(() => {
    if (location.hash === '#movies') {
      document.getElementById('movies')
        ?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location])

  // Select up to five movies for the featured slideshow.
  const featuredMovies = movies.slice(0, 5)
  const featuredCount = featuredMovies.length

  const featuredMovie =
    featuredMovies[featuredIndex % featuredCount]

  // Automatically change the featured movie every six seconds.
  useEffect(() => {

    if (isPaused || featuredCount <= 1) {
      return
    }

    const timer = window.setInterval(() => {
      setFeaturedIndex(previous =>
        (previous + 1) % featuredCount
      )
    }, 6000)

    // Stop the timer when the component is removed.
    return () => window.clearInterval(timer)

  }, [featuredCount, isPaused])

  // Filter movies by title.
  const filteredMovies = movies.filter(movie =>
    movie.title.toLowerCase()
      .includes(search.trim().toLowerCase())
  )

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

  return (
    <div className="ghoha-home">

      {/* ANIMATED CINEMATIC HERO */}
      <section className="movie-hero">

        {/* Decorative animated background lights. */}
        <div className="aurora-light aurora-one" />
        <div className="aurora-light aurora-two" />
        <div className="aurora-light aurora-three" />

        <div className="container hero-container">

          <div className="row align-items-center g-5">

            <div className="col-lg-7 hero-intro">

              <h1 className="hero-title">
                Discover cinema
                <span> differently.</span>
              </h1>

              <p className="hero-description">
                Explore extraordinary stories,
                discover your next favourite movie
                and experience cinema through
                authentic critic reviews.
              </p>

              <div className="hero-actions">

                <a
                  href="#movies"
                  className="aurora-button"
                >
                  Explore Movies →
                </a>

                <button
                  type="button"
                  className="outline-button"
                  onClick={() => {

                    setSortBy('rating')

                    document
                      .getElementById('movies')
                      ?.scrollIntoView({
                        behavior: 'smooth'
                      })
                  }}
                >
                  Top Rated
                </button>

              </div>

            </div>

            {/* FEATURED MOVIE SLIDESHOW */}
            {featuredMovie && (
              <div className="col-lg-5">

                <div className="featured-showcase">

                  <Link
                    key={featuredMovie.id}
                    to={`/movies/${featuredMovie.id}`}
                    className="featured-movie"
                  >

                    <img
                      src={featuredMovie.imageUrl}
                      alt={`${featuredMovie.title} poster`}
                      className="featured-poster"
                    />

                    <div className="featured-caption">

                      <small>IN THE SPOTLIGHT</small>

                      <h2>{featuredMovie.title}</h2>

                      <StarRating
                        rating={
                          featuredMovie.averageCriticScore
                        }
                      />

                    </div>

                  </Link>

                  {/* Slideshow navigation buttons. */}
                  {featuredCount > 1 && (

                    <div className="slideshow-controls">

                      {featuredMovies.map((movie, index) => (

                        <button
                          key={movie.id}
                          type="button"
                          className={
                            index === featuredIndex % featuredCount
                              ? 'slide-dot active'
                              : 'slide-dot'
                          }
                          aria-label={`Show ${movie.title}`}
                          aria-pressed={
                            index === featuredIndex % featuredCount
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

                  )}

                </div>

              </div>
            )}

          </div>

        </div>

      </section>

      {/* MOVIE COLLECTION */}
      <section
        id="movies"
        className="container movie-collection py-5"
      >

        <div className="collection-heading">

          <div>
            <h2>Discover Movies</h2>

            <p>
              Find your next favourite story.
            </p>
          </div>

          {!loading && !error && (
            <span className="collection-count">
              {movies.length} Movies
            </span>
          )}

        </div>

        {/* SEARCH AND SORT */}
        <div className="movie-toolbar mb-4">

          <input
            type="search"
            className="form-control"
            placeholder="Search movie titles..."
            aria-label="Search movies"
            value={search}
            onChange={event =>
              setSearch(event.target.value)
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

        {!loading && !error && (

          <p className="collection-results">
            Showing {sortedMovies.length} of {movies.length} movies
          </p>

        )}

        {/* ANIMATED LOADING PLACEHOLDERS */}
        {loading && (

          <div
            className="movie-grid"
            role="status"
            aria-label="Loading movies"
          >

            {Array.from({ length: 4 }, (_, index) => (

              <div
                key={index}
                className="movie-skeleton"
                aria-hidden="true"
              />

            ))}

          </div>

        )}

        {/* API ERROR MESSAGE */}
        {error && (

          <div className="alert alert-danger">
            {error}
          </div>

        )}

        {/* EMPTY SEARCH RESULTS */}
        {!loading && !error &&
          sortedMovies.length === 0 && (

            <div className="empty-state">

              <h3>No movies found</h3>

              <p>
                {search
                  ? 'Try searching for another movie title.'
                  : 'No movies have been added yet.'}
              </p>

              {search && (
                <button
                  type="button"
                  className="outline-button"
                  onClick={() => setSearch('')}
                >
                  Clear Search
                </button>
              )}

            </div>

        )}

        {/* DISPLAY MOVIES USING A LOOP */}
        <div className="movie-grid">

          {sortedMovies.map((movie, index) => (

            <div
              className="movie-grid-item"
              key={movie.id}
              style={{
                animationDelay:
                  `${Math.min(index, 7) * 75}ms`
              }}
            >

              <Link
                to={`/movies/${movie.id}`}
                className="movie-link"
              >

                <article className="movie-card">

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

            </div>

          ))}

        </div>

      </section>

    </div>
  )
}

export default Home