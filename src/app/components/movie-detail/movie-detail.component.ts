import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TmdbService, MovieDetails, CastMember } from '../../services/tmdb.service';
import { MovieCardComponent } from '../movie-card/movie-card.component';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MovieCardComponent],
  templateUrl: './movie-detail.component.html',
  styleUrls: ['./movie-detail.component.scss'],
})
export class MovieDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private tmdbService = inject(TmdbService);
  
  movie: MovieDetails | null = null;
  loading = false;
  error: string | null = null;

  ngOnInit() {
    this.route.params.subscribe(params => {
      const movieId = +params['id'];
      this.loadMovieDetails(movieId);
    });
  }

  getImageUrl(path: string | null): string {
    return this.tmdbService.getImageUrl(path);
  }

  getGenresList(): string {
    if (!this.movie?.genres) return '';
    return this.movie.genres.map(genre => genre.name).join(', ');
  }

  getReleaseYear(): string {
    if (!this.movie?.release_date) return '';
    return new Date(this.movie.release_date).getFullYear().toString();
  }

  getFormattedRating(): string {
    if (!this.movie?.vote_average) return '0.0';
    return this.movie.vote_average.toFixed(1);
  }

  getCastMembers(): CastMember[] {
    if (!this.movie?.credits?.cast) return [];
    return this.movie.credits.cast.slice(0, 8);
  }

  getSimilarMovies(): any[] {
    if (!this.movie?.similar?.results) return [];
    return this.movie.similar.results.slice(0, 4);
  }

  hasSimilarMovies(): boolean {
    return this.getSimilarMovies().length > 0;
  }

  private loadMovieDetails(movieId: number) {
    this.loading = true;
    this.error = null;
    
    this.tmdbService.getMovieDetails(movieId).subscribe({
      next: (movie) => {
        this.movie = movie;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load movie details. Please try again.';
        this.loading = false;
        console.error('Error loading movie details:', err);
      }
    });
  }
}