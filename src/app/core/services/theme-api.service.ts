import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ThemeConfig, DEFAULT_THEME_CONFIG } from '../models/theme-config.interface';

@Injectable({
  providedIn: 'root'
})
export class ThemeApiService {
  private currentThemeSubject = new BehaviorSubject<ThemeConfig | null>(null);
  public currentTheme$ = this.currentThemeSubject.asObservable();
  
  // For demo purposes, we'll use a simple endpoint. Replace with your actual API endpoint.
  private readonly API_BASE_URL = '/api/v1';

  constructor(private http: HttpClient) {}

  // Load theme configuration from API
  loadThemeConfig(): Observable<ThemeConfig> {
    const endpoint = `${this.API_BASE_URL}/theme-config`;
    
    return this.http.get<ThemeConfig>(endpoint).pipe(
      catchError(error => {
        console.warn('Failed to load theme from API, using default:', error);
        // Return default theme if API fails
        return of({
          ...DEFAULT_THEME_CONFIG,
          id: 'default',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: 'system'
        } as ThemeConfig);
      }),
      tap(theme => {
        this.currentThemeSubject.next(theme);
        // Store in localStorage as backup
        localStorage.setItem('app-theme-config', JSON.stringify(theme));
      })
    );
  }

  // Save theme configuration to API
  saveThemeConfig(theme: Partial<ThemeConfig>): Observable<ThemeConfig> {
    const endpoint = `${this.API_BASE_URL}/theme-config`;
    
    return this.http.post<ThemeConfig>(endpoint, theme).pipe(
      tap(savedTheme => {
        this.currentThemeSubject.next(savedTheme);
        localStorage.setItem('app-theme-config', JSON.stringify(savedTheme));
      })
    );
  }

  // Update theme configuration
  updateThemeConfig(id: string, updates: Partial<ThemeConfig>): Observable<ThemeConfig> {
    const endpoint = `${this.API_BASE_URL}/theme-config/${id}`;
    
    return this.http.put<ThemeConfig>(endpoint, updates).pipe(
      tap(updatedTheme => {
        this.currentThemeSubject.next(updatedTheme);
        localStorage.setItem('app-theme-config', JSON.stringify(updatedTheme));
      })
    );
  }

  // Get all available themes
  getAvailableThemes(): Observable<ThemeConfig[]> {
    const endpoint = `${this.API_BASE_URL}/theme-configs`;
    return this.http.get<ThemeConfig[]>(endpoint);
  }

  // Get theme from localStorage (fallback)
  getStoredTheme(): ThemeConfig | null {
    try {
      const stored = localStorage.getItem('app-theme-config');
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Error parsing stored theme:', error);
      return null;
    }
  }

  // Get current theme synchronously
  getCurrentTheme(): ThemeConfig | null {
    return this.currentThemeSubject.value;
  }

  // Set current theme
  setCurrentTheme(theme: ThemeConfig): void {
    this.currentThemeSubject.next(theme);
    localStorage.setItem('app-theme-config', JSON.stringify(theme));
  }

  // Reset to default theme
  resetToDefault(): Observable<ThemeConfig> {
    const defaultTheme: ThemeConfig = {
      ...DEFAULT_THEME_CONFIG,
      id: 'default',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'system'
    };
    
    this.setCurrentTheme(defaultTheme);
    return of(defaultTheme);
  }
}