import { Link, useParams } from 'react-router-dom'

function MovieDetails() {
  const { id } = useParams()

  return (
    <div className="container py-5">
      <Link to="/" className="btn btn-outline-secondary mb-4">
        Back to Movies
      </Link>

      <h1>Movie Details</h1>

      <p>Movie ID: {id}</p>
    </div>
  )
}

export default MovieDetails
