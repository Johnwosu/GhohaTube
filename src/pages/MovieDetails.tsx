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

  // Control the order of published critic reviews.
  const [sortReviews, setSortReviews] = useState('latest')

  // Retrieve the selected movie from the API.
  useEffect(() => {

    if (!id) return

    let active = true

    window.scrollTo(0, 0)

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

  // Display an error when the movie cannot be retrieved.
  if (!id || error) {

    return (

      <div className="container py-5">

        <div className="details-error" role="alert">

          <h2>Unable to load movie</h2>

          <p>{error || 'Movie not found.'}</p>

          <Link
            to="/#movies"
            className="aurora-button"
          >
            Back to Movies
          </Link>

        </div>

      </div>

    )
  }

  // Display animated placeholders while retrieving data.
  if (!movie) {

    return (

      <div
        className="container py-5"
        role="status"
        aria-label="Loading movie details"
      >

        <div className="row g-4" aria-hidden="true">

          <div className="col-md-4">

            <div className="details-poster-skeleton movie-skeleton" />

          </div>

          <div className="col-md-8">

            <div className="details-content-skeleton movie-skeleton" />

          </div>

        </div>

      </div>

    )
  }

  // The API returns only published reviews.
  const reviews = movie.reviews ?? []

  // Calculate the average of all published reviews.
  const averageScore = reviews.length > 0
    ? reviews.reduce(
        (total, review) => total + review.rating,
        0
      ) / reviews.length
    : null

  // Calculate how many critics awarded each rating.
  const ratingDistribution = [5, 4, 3, 2, 1, 0].map(rating => {

    const count = reviews.filter(
      review => review.rating === rating
    ).length

    return {
      rating,
      count,
      percentage: reviews.length > 0
        ? (count / reviews.length) * 100
        : 0
    }

  })

  // Sort reviews without changing the original API data.
  const sortedReviews = [...reviews].sort((a, b) => {

    if (sortReviews === 'highest') {
      return b.rating - a.rating
    }

    if (sortReviews === 'lowest') {
      return a.rating - b.rating
    }

    return new Date(b.createdDate).getTime() -
           new Date(a.createdDate).getTime()

  })

  return (

    <div className="ghoha-details">

      {/* CINEMATIC MOVIE DETAILS HERO */}
      <section className="details-hero premium-details-hero">

        {/* Decorative movie poster background. */}
        {movie.imageUrl && (

          <img
            src={movie.imageUrl}
            alt=""
            aria-hidden="true"
            className="details-backdrop"
          />

        )}

        <div
          className="details-backdrop-overlay"
          aria-hidden="true"
        />

        <div className="container py-5 details-container">

          {/* BACK TO MOVIE COLLECTION */}
          <Link
            to="/#movies"
            className="back-link"
          >
            ← Back to Movies
          </Link>

          <div className="row align-items-center g-5 mt-3">

            {/* LARGE CINEMATIC MOVIE POSTER */}
            <div className="col-md-5 col-lg-4">

              <div className="details-poster-frame">

                <img
                  src={movie.imageUrl}
                  alt={`${movie.title} poster`}
                  className="details-poster"
                />

              </div>

            </div>

            {/* MOVIE INFORMATION */}
            <div className="col-md-7 col-lg-8 details-information">

              <h1 className="details-movie-title">
                {movie.title}
              </h1>

              {/* RELEASE YEAR AND RUNTIME */}
              <div className="movie-meta">

                <span>
                  {movie.theaterReleaseDate.slice(0, 4)}
                </span>

                <span>
                  {Math.floor(movie.runtimeMinutes / 60)}h{' '}
                  {movie.runtimeMinutes % 60}m
                </span>

              </div>

              {/* GHOHATUBE CRITIC SCORE */}
              <div className="premium-score-panel">

                <p className="score-heading">
                  GhohaTube Critic Score
                </p>

                {averageScore !== null ? (

                  <>

                    <div className="large-score">

                      {averageScore.toFixed(1)}

                      <span> / 5</span>

                    </div>

                    <StarRating rating={averageScore} />

                  </>

                ) : (

                  <p className="unrated-score">
                    Not Yet Rated
                  </p>

                )}

                <p className="score-review-count">

                  {reviews.length}{' '}

                  {reviews.length === 1
                    ? 'published review'
                    : 'published reviews'}

                </p>

              </div>

              {/* MOVIE SYNOPSIS */}
              <div className="details-synopsis-section">

                <h2>Synopsis</h2>

                <p className="movie-synopsis">
                  {movie.synopsis}
                </p>

              </div>

              {/* RELEASE DATE */}
              <p className="details-release-date">

                <strong>Release date:</strong>{' '}

                {new Date(
                  movie.theaterReleaseDate
                ).toLocaleDateString('en-CA', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  timeZone: 'UTC'
                })}

              </p>

              {/* SCROLL TO CRITIC REVIEWS */}
              <a
                href="#critic-reviews"
                className="aurora-button"
              >
                Read Critic Reviews ↓
              </a>

            </div>

          </div>

        </div>

      </section>

      {/* CRITIC RATING BREAKDOWN */}
      {reviews.length > 0 && (

        <section className="container pt-5">

          <div className="rating-breakdown-panel">

            <div className="row align-items-center g-4">

              <div className="col-lg-4">

                <h2>Rating Breakdown</h2>

                <div className="breakdown-average">

                  {averageScore?.toFixed(1)}

                  <span> / 5</span>

                </div>

                <p>
                  Based on {reviews.length}{' '}
                  {reviews.length === 1
                    ? 'published critic review'
                    : 'published critic reviews'}
                </p>

              </div>

              {/* RATING DISTRIBUTION BARS */}
              <div className="col-lg-8">

                {ratingDistribution.map(item => (

                  <div
                    className="rating-breakdown-row"
                    key={item.rating}
                  >

                    <span className="breakdown-label">
                      {item.rating} ★
                    </span>

                    <div
                      className="rating-track"
                      role="meter"
                      aria-label={`${item.rating} out of 5 ratings`}
                      aria-valuemin={0}
                      aria-valuemax={reviews.length}
                      aria-valuenow={item.count}
                    >

                      <div
                        className="rating-fill"
                        style={{
                          width: `${item.percentage}%`
                        }}
                      />

                    </div>

                    <span className="breakdown-count">
                      {item.count}
                    </span>

                  </div>

                ))}

              </div>

            </div>

          </div>

        </section>

      )}

      {/* PUBLISHED CRITIC REVIEWS */}
      <section
        id="critic-reviews"
        className="container py-5"
      >

        <div className="reviews-toolbar">

          <div>

            <h2>Critic Reviews</h2>

            <p className="text-muted">

              {reviews.length}{' '}

              {reviews.length === 1
                ? 'published review'
                : 'published reviews'}

            </p>

          </div>

          {/* SORT PUBLISHED REVIEWS */}
          {reviews.length > 1 && (

            <select
              className="form-select review-sort"
              aria-label="Sort critic reviews"
              value={sortReviews}
              onChange={event =>
                setSortReviews(event.target.value)
              }
            >

              <option value="latest">
                Most Recent
              </option>

              <option value="highest">
                Highest Rating
              </option>

              <option value="lowest">
                Lowest Rating
              </option>

            </select>

          )}

        </div>

        {/* EMPTY REVIEWS STATE */}
        {reviews.length === 0 && (

          <div className="empty-state">

            <h3>No reviews yet</h3>

            <p>
              Published critic reviews will appear here
              when they become available.
            </p>

          </div>

        )}

        {/* DISPLAY PUBLISHED REVIEWS */}
        {sortedReviews.map((review, index) => {

          const criticName =
            review.creatorName?.trim() ||
            review.reviewerName?.trim() ||
            'Unknown critic'

          // Generate up to two initials from the critic's name.
          const criticInitials = criticName
            .split(/\s+/)
            .slice(0, 2)
            .map(name => name.charAt(0).toUpperCase())
            .join('')

          return (

            <article
              className="review-card premium-review-card mb-4"
              key={review.id ?? index}
              style={{
                animationDelay:
                  `${Math.min(index, 6) * 100}ms`
              }}
            >

              <div className="review-header">

                {/* CRITIC PROFILE INITIALS */}
                <div
                  className="critic-avatar"
                  aria-hidden="true"
                >

                  {criticInitials}

                </div>

                <div className="flex-grow-1">

                  <h3 className="reviewer-name">
                    {criticName}
                  </h3>

                  <span className="critic-role-label">
                    Movie Critic
                  </span>

                </div>

                {/* INDIVIDUAL CRITIC SCORE */}
                <div className="individual-critic-score">

                  <StarRating rating={review.rating} />

                </div>

              </div>

              {/* REVIEW CONTENT */}
              <p className="review-description">
                {review.description}
              </p>

              {/* PUBLICATION DATE */}
              <div className="review-footer">

                <small className="text-muted">

                  Published{' '}

                  {new Date(
                    review.createdDate
                  ).toLocaleDateString('en-CA', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}

                </small>

              </div>

            </article>

          )

        })}

        <Link
          to="/#movies"
          className="outline-button"
        >
          ← Discover More Movies
        </Link>

      </section>

    </div>

  )
}

export default MovieDetails