export interface Movie {
  id: number
  genreId: number
  audienceRatingId: number
  title: string
  runtimeMinutes: number
  theaterReleaseDate: string
  imageUrl: string
  averageCriticScore: number | null
  genreName?: string | null
  synopsis?: string
}

export interface Review {
  id?: number
  rating: number
  description: string
  createdDate: string
  creatorName?: string
  reviewerName?: string
}

export interface MovieDetailsData
  extends Omit<Movie, 'averageCriticScore'> {
  averageCriticScore?: number | null
  reviews: Review[]
}