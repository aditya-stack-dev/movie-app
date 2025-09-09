import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  overview: string;
  backdrop_path: string | null;
}

export interface MovieDetails extends Movie {
  genres: { id: number; name: string }[];
  runtime: number;
  tagline: string;
  videos: { results: { key: string; type: string; site: string }[] };
  credits: { cast: CastMember[] };
  similar: { results: Movie[] };
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class TmdbService {
  private http = inject(HttpClient);
  private apiKey = 'bf4d6ff08be61de9f8aabe12a8f2976e'; // Replace with your TMDB API key
  private baseUrl = 'https://api.themoviedb.org/3';
  private imageBaseUrl = 'https://image.tmdb.org/t/p/w500';

  getMoviesByCategory(category: string): Observable<Movie[]> {
    const paramsMap: { [key: string]: any } = {
      'feel-good': { with_genres: '35,10751', sort_by: 'popularity.desc' },
      'action': { with_genres: '28', sort_by: 'popularity.desc' },
      'mind-benders': { with_genres: '9648,878', sort_by: 'vote_average.desc' }
    };

    let params = new HttpParams()
      .set('api_key', this.apiKey);

    for (const key in paramsMap[category]) {
      params = params.set(key, paramsMap[category][key]);
    }

    return this.http.get<{ results: Movie[] }>(
      `${this.baseUrl}/discover/movie`,
      { params }
    ).pipe(map(response => response.results));
  }

  searchMovies(query: string): Observable<Movie[]> {
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('query', query);

    return this.http.get<{ results: Movie[] }>(
      `${this.baseUrl}/search/movie`,
      { params }
    ).pipe(map(response => response.results));
  }

  searchActors(query: string): Observable<any[]> {
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('query', query);

    return this.http.get<{ results: any[] }>(
      `${this.baseUrl}/search/person`,
      { params }
    ).pipe(map(response => response.results));
  }

  getMovieDetails(movieId: number): Observable<MovieDetails> {
    const params = new HttpParams()
      .set('api_key', this.apiKey)
      .set('append_to_response', 'credits,videos,similar');

    return this.http.get<MovieDetails>(
      `${this.baseUrl}/movie/${movieId}`,
      { params }
    );
  }

  getImageUrl(path: string | null): string {
    return path ? `${this.imageBaseUrl}${path}` : '/assets/no-image.jpg';
  }
}
