import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { TmdbService, Movie } from '../../services/tmdb.service';
import { MovieCardComponent } from '../movie-card/movie-card.component';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, MovieCardComponent],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent {
  private tmdbService = inject(TmdbService);
  private searchSubject = new Subject<string>();
  
  searchQuery = '';
  searchResults: { movies: Movie[]; actors: any[] } = { movies: [], actors: [] };
  loading = false;
  error: string | null = null;

  constructor() {
    this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      switchMap(query => {
        this.loading = true;
        return this.tmdbService.searchMovies(query);
      })
    ).subscribe({
      next: (movies) => {
        this.searchResults.movies = movies;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Search failed. Please try again.';
        this.loading = false;
        console.error('Search error:', err);
      }
    });
  }

  onSearchInput() {
    if (this.searchQuery.trim().length > 2) {
      this.searchSubject.next(this.searchQuery.trim());
    } else {
      this.searchResults = { movies: [], actors: [] };
    }
  }
}