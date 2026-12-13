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

  // Use the first movie as the featured movie.
  const featuredMovie = movies[0]

  // Filter movies by title.
  const filteredMovies = movies.filter(movie =>
    movie.title.toLowerCase()
      .includes(search.toLowerCase())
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
    <>
      {/* CINEMATIC HERO */}
      <section className="movie-hero">

        <div className="container">
          <div className="row align-items-center g-5">

            <div className="col-md-8">

              <p className="hero-label">
                EXPLORE THE WORLD OF CINEMA
              </p>

              <h1 className="display-4 fw-bold">
                Great movies.
                <br />
                Real opinions.
              </h1>

              <p className="lead">
                Discover your next favourite movie
                and explore authentic critic reviews.
              </p>

              <a
                href="#movies"
                className="btn btn-danger btn-lg"
              >
                Explore Movies
              </a>

            </div>

            {/* FEATURED MOVIE */}
            {featuredMovie && (
              <div className="col-md-4">

                <Link
                  to={`/movies/${featuredMovie.id}`}
                  className="featured-movie"
                >

                  <img
                    src={featuredMovie.imageUrl}
                    alt={`${featuredMovie.title} poster`}
                    className="featured-poster"
                  />

                  <div className="featured-caption">

                    <small>FEATURED MOVIE</small>

                    <h4>{featuredMovie.title}</h4>

                    <StarRating
                      rating={
                        featuredMovie.averageCriticScore
                      }
                    />

                  </div>

                </Link>

              </div>
            )}

          </div>
        </div>

      </section>

      {/* MOVIE COLLECTION */}
      <section id="movies" className="container py-5">

        <p className="section-eyebrow">
          THE MOVIE COLLECTION
        </p>

        <h2 className="fw-bold display-6">
          Discover Movies
        </h2>

        <p className="text-muted">
          Find your next favourite movie.
        </p>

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

        <p className="text-muted">
          Showing {sortedMovies.length} of {movies.length} movies
        </p>

        {loading && <p>Loading movies...</p>}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {!loading && !error &&
          sortedMovies.length === 0 && (
            <p>No movies found.</p>
        )}

        <div className="row g-4">

          {/* DISPLAY MOVIES USING A LOOP */}
          {sortedMovies.map(movie => (

            <div
              className="col-6 col-md-4 col-lg-3"
              key={movie.id}
            >

              <Link
                to={`/movies/${movie.id}`}
                className="movie-link"
              >

                <article className="movie-card">

                  <img
                    src={movie.imageUrl}
                    alt={`${movie.title} poster`}
                    className="movie-poster"
                    loading="lazy"
                  />

                  <div className="movie-card-content">

                    <h5 className="fw-bold">
                      {movie.title}
                    </h5>

                    <p className="text-muted small mb-2">

                      {movie.theaterReleaseDate.slice(0, 4)}

                      {' · '}

                      {Math.floor(movie.runtimeMinutes / 60)}h{' '}
                      {movie.runtimeMinutes % 60}m

                    </p>

                    <StarRating
                      rating={movie.averageCriticScore}
                    />

                    <hr />

                    <span className="movie-details-link">
                      View Movie Details →
                    </span>

                  </div>

                </article>

              </Link>

            </div>

          ))}

        </div>

      </section>
    </>
  )
}

export default Home