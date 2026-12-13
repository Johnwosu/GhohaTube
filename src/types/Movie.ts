export interface Movie {
  id: number
  genreId: number
  audienceRatingId: number
  title: string
  synopsis: string
  runtimeMinutes: number
  theaterReleaseDate: string
  imageUrl: string
  averageCriticScore: number | null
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