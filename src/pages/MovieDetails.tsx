import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import type { MovieDetailsData } from '../types/Movie'
import { getMovieById } from '../services/movieService'
import StarRating from '../components/StarRating'

function MovieDetails() {

  const { id } = useParams()

  const [result, setResult] = useState<{
    id: string
    movie?: MovieDetailsData
    error?: string
  } | null>(null)

  // Retrieve the selected movie from the API.
  useEffect(() => {

    if (!id) return

    let active = true

    getMovieById(id)
      .then(data => {
        if (active) {
          setResult({ id, movie: data })
        }
      })
      .catch((error: Error) => {
        if (active) {
          setResult({ id, error: error.message })
        }
      })

    return () => {
      active = false
    }

  }, [id])

  const movie = result?.id === id
    ? result?.movie
    : undefined

  const error = result?.id === id
    ? result?.error
    : undefined

  if (!id || error) {
    return (
      <div className="container py-5">

        <div className="alert alert-danger">
          {error || 'Movie not found.'}
        </div>

        <Link to="/" className="btn btn-dark">
          Back to Movies
        </Link>

      </div>
    )
  }

  if (!movie) {
    return (
      <div className="container py-5">
        <p>Loading movie details...</p>
      </div>
    )
  }

  const reviews = movie.reviews ?? []

  // Calculate the average of all published reviews.
  const averageScore = reviews.length > 0
    ? reviews.reduce(
        (total, review) => total + review.rating,
        0
      ) / reviews.length
    : null

  return (
    <>

      {/* MOVIE DETAILS HERO */}
      <section className="details-hero">

        <div className="container py-5">

          <Link to="/" className="back-link">
            ← Back to Movies
          </Link>

          <div className="row align-items-center g-5 mt-3">

            {/* LARGE MOVIE POSTER */}
            <div className="col-md-4 col-lg-3">

              <img
                src={movie.imageUrl}
                alt={`${movie.title} poster`}
                className="details-poster"
              />

            </div>

            {/* MOVIE INFORMATION */}
            <div className="col-md-8 col-lg-9">

              <p className="hero-label">
                MOVIE DETAILS
              </p>

              <h1 className="display-3 fw-bold">
                {movie.title}
              </h1>

              <div className="movie-meta">

                <span>
                  {movie.theaterReleaseDate.slice(0, 4)}
                </span>

                <span>
                  {Math.floor(movie.runtimeMinutes / 60)}h{' '}
                  {movie.runtimeMinutes % 60}m
                </span>

              </div>

              <div className="score-panel">

                <small>AVERAGE CRITIC SCORE</small>

                <StarRating rating={averageScore} />

                <p className="mb-0 mt-2">
                  {reviews.length} published reviews
                </p>

              </div>

              <h4 className="mt-4">Synopsis</h4>

              <p className="movie-synopsis">
                {movie.synopsis}
              </p>

              <p>
                <strong>Release date:</strong>{' '}

                {new Date(
                  movie.theaterReleaseDate
                ).toLocaleDateString('en-CA', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* CRITIC REVIEWS */}
      <section className="container py-5">

        <p className="section-eyebrow">
          WHAT THE CRITICS SAY
        </p>

        <h2 className="fw-bold mb-4">
          Critic Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 && (
          <div className="review-card">
            No published reviews yet.
          </div>
        )}

        {/* DISPLAY PUBLISHED REVIEWS */}
        {reviews.map((review, index) => {

          const criticName =
            review.creatorName?.trim() ||
            review.reviewerName?.trim() ||
            'Unknown critic'

          return (

            <article
              className="review-card mb-4"
              key={review.id ?? index}
            >

              <div className="review-header">

                <div className="critic-avatar">
                  {criticName.charAt(0).toUpperCase()}
                </div>

                <div className="flex-grow-1">

                  <h5 className="fw-bold mb-1">
                    {criticName}
                  </h5>

                  <small className="text-muted">
                    Movie Critic
                  </small>

                </div>

                <StarRating rating={review.rating} />

              </div>

              <p className="review-description">
                {review.description}
              </p>

              <small className="text-muted">
                {new Date(
                  review.createdDate
                ).toLocaleDateString()}
              </small>

            </article>

          )
        })}

      </section>

    </>
  )
}

export default MovieDetails