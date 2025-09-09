import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TmdbService, Movie } from '../../services/tmdb.service';
import { MovieCardComponent } from '../movie-card/movie-card.component';
import { delay, exhaustMap, Subject, switchMap } from 'rxjs';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, MovieCardComponent],
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss']
})
export class LandingPageComponent {
  buttonSubject$ =new Subject<string>()
  private tmdbService = inject(TmdbService);
  
  categories = [
    { id: 'feel-good', name: '😊 Feel Good' },
    { id: 'action', name: '💥 Action Fix' },
    { id: 'mind-benders', name: '🧠 Mind Benders' }
  ];
  
  selectedCategory: string | null = null;
  movies: Movie[] = [];
  loading = false;
  error: string | null = null;

  constructor() {
    this.buttonSubject$.pipe(
      switchMap(category => {
        return this.tmdbService.getMoviesByCategory(category)
      })
    ).subscribe({
      next: (movies) => {
        this.movies = movies;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load movies. Please check your internet connection and try again.';
        this.loading = false;
        console.error('Error loading movies:', err);
      }
    });
  }
  getButtonClass(categoryId: string): string {
    const baseClasses = 'px-8 py-4 rounded-xl text-white font-bold text-lg transition-all duration-300 transform hover:scale-105';
    
    if (this.selectedCategory === categoryId) {
      return `${baseClasses} bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg shadow-blue-500/25`;
    }
    
    const colors = {
      'feel-good': 'from-green-600 to-teal-600 shadow-green-500/25',
      'action': 'from-red-600 to-orange-600 shadow-red-500/25',
      'mind-benders': 'from-purple-600 to-indigo-600 shadow-purple-500/25'
    };
    
    return `${baseClasses} bg-gradient-to-r ${colors[categoryId as keyof typeof colors]} shadow-lg opacity-90 hover:opacity-100`;
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name.replace(/[^a-zA-Z\s]/g, '') : 'Selected';
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
    this.loadMovies(category);
  }

  retryLoading() {
    if (this.selectedCategory) {
      this.loadMovies(this.selectedCategory);
    }
  }

  private loadMovies(category: string) {
    this.loading = true;
    this.error = null;
    this.movies = [];
    this.buttonSubject$.next(category);
  }
}