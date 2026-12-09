import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Movie } from '../types/Movie'
import { getMovies } from '../services/movieService'

function Home() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Retrieve movies when the Home page loads.
  useEffect(() => {
    getMovies()
      .then(data => setMovies(data))
      .catch(() => setError('Unable to load movies.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      {/* HERO SECTION */}
      <section className="movie-hero">
        <div className="container py-5">

          <p className="hero-label">
            EXPLORE THE WORLD OF CINEMA
          </p>

          <h1 className="display-4 fw-bold">
            Great movies. Real opinions.
          </h1>

          <p className="lead">
            Discover your next favourite movie and
            explore authentic critic reviews.
          </p>

          <a href="#movies" className="btn btn-danger btn-lg">
            Explore Movies
          </a>

        </div>
      </section>

      {/* MOVIE COLLECTION */}
      <section id="movies" className="container py-5">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold">Discover Movies</h2>

          <span className="text-muted">
            {movies.length} movies
          </span>
        </div>

        {loading && <p>Loading movies...</p>}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {!loading && !error && movies.length === 0 && (
          <p>No movies available.</p>
        )}

        <div className="row g-4">

          {/* Loop through all movies returned by the API. */}
          {movies.map(movie => (
            <div
              className="col-6 col-md-4 col-lg-3"
              key={movie.id}
            >
              <Link
                to={`/movies/${movie.id}`}
                className="movie-link"
              >
                <div className="movie-card">

                  <img
                    src={movie.imageUrl}
                    alt={`${movie.title} poster`}
                    className="movie-poster"
                  />

                  <div className="movie-card-content">

                    <h5 className="fw-bold">
                      {movie.title}
                    </h5>

                    <p className="text-muted mb-2">
                      {Math.floor(movie.runtimeMinutes / 60)}h{' '}
                      {movie.runtimeMinutes % 60}m
                    </p>

                    <span className="movie-details-link">
                      View Details →
                    </span>

                  </div>
                </div>
              </Link>
            </div>
          ))}

        </div>
      </section>
    </>
  )
}

export default Home