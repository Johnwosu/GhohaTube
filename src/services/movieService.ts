import type {
  Movie,
  MovieDetailsData
} from '../types/Movie'

// Address of the MoviesApi backend.
const API_URL = 'http://localhost:5099/api/movies'

// Retrieve all movies.
export async function getMovies(): Promise<Movie[]> {
  const response = await fetch(API_URL)

  if (!response.ok) {
    throw new Error('Unable to retrieve movies.')
  }

  return response.json()
}

// Retrieve an individual movie and its published reviews.
export async function getMovieById(
  id: string
): Promise<MovieDetailsData> {

  const response = await fetch(`${API_URL}/${id}`)

  if (response.status === 404) {
    throw new Error('Movie not found.')
  }

  if (!response.ok) {
    throw new Error('Unable to retrieve movie details.')
  }

  return response.json()
}