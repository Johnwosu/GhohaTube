import type { Movie } from '../types/Movie'

// Address of the MoviesApi backend.
const API_URL = 'http://localhost:5099/api/movies'

// Retrieve all movies from the API.
export async function getMovies(): Promise<Movie[]> {
  const response = await fetch(API_URL)

  if (!response.ok) {
    throw new Error('Unable to retrieve movies.')
  }

  return response.json()
}