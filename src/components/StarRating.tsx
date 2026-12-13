interface StarRatingProps {
  rating: number | null
}

function StarRating({ rating }: StarRatingProps) {

  if (rating === null) {
    return (
      <span className="no-rating">
        Not yet rated
      </span>
    )
  }

  return (
    <div
      className="star-rating"
      aria-label={`${rating} out of 5 stars`}
    >
      <span className="rating-stars" aria-hidden="true">

        <span className="stars-empty">
          ★★★★★
        </span>

        <span
          className="stars-filled"
          style={{ width: `${rating / 5 * 100}%` }}
        >
          ★★★★★
        </span>

      </span>

      <span className="rating-number">
        {rating.toFixed(1)} / 5
      </span>
    </div>
  )
}

export default StarRating