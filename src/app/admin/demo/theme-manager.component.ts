import { Component, OnInit } from '@angular/core';
import { ThemeCustomizationService } from '../../core/services/theme-customization.service';
import { ThemeApiService } from '../../core/services/theme-api.service';
import { ThemeConfig } from '../../core/models/theme-config.interface';

@Component({
  selector: 'app-theme-manager',
  template: `
    <div class="theme-manager p-4">
      <div class="p-card">
        <div class="p-card-header">
          <h3>Theme Management</h3>
          <p class="text-sm text-gray-600">
            Configure your application theme using modern PrimeNG v19 Design Tokens
          </p>
        </div>
        
        <div class="p-card-body">
          <!-- Current Theme Info -->
          <div class="mb-4" *ngIf="currentTheme">
            <h4>Current Theme: {{ currentTheme?.name }}</h4>
            <p class="text-sm text-gray-500">{{ currentTheme?.description }}</p>
          </div>

          <!-- Quick Brand Colors -->
          <div class="mb-4">
            <h5 class="mb-2">Quick Brand Colors (Primary)</h5>
            <div class="flex gap-2">
              <button 
                class="p-button p-button-sm"
                (click)="changeBrandColor('blue')"
                style="background-color: #3b82f6;">
                Blue
              </button>
              <button 
                class="p-button p-button-sm"
                (click)="changeBrandColor('green')"
                style="background-color: #22c55e;">
                Green
              </button>
              <button 
                class="p-button p-button-sm"
                (click)="changeBrandColor('purple')"
                style="background-color: #a855f7;">
                Purple
              </button>
              <button 
                class="p-button p-button-sm"
                (click)="changeBrandColor('red')"
                style="background-color: #ef4444;">
                Red
              </button>
              <button 
                class="p-button p-button-sm"
                (click)="changeBrandColor('orange')"
                style="background-color: #f97316;">
                Orange
              </button>
            </div>
          </div>

          <!-- Surface Colors (Backgrounds) -->
          <div class="mb-4">
            <h5 class="mb-2">Surface Colors (Backgrounds & Text)</h5>
            <div class="flex gap-2">
              <button 
                class="p-button p-button-sm p-button-outlined"
                (click)="changeSurfaceColors('light')">
                Light
              </button>
              <button 
                class="p-button p-button-sm p-button-outlined"
                (click)="changeSurfaceColors('slate')">
                Slate
              </button>
              <button 
                class="p-button p-button-sm p-button-outlined"
                (click)="changeSurfaceColors('gray')">
                Gray
              </button>
              <button 
                class="p-button p-button-sm p-button-outlined"
                (click)="changeSurfaceColors('zinc')">
                Zinc
              </button>
            </div>
          </div>

          <!-- Dark Mode Toggle -->
          <div class="mb-4">
            <button 
              class="p-button p-button-outlined"
              (click)="toggleDarkMode()">
              Toggle Dark Mode
            </button>
          </div>

          <!-- Save Theme -->
          <div class="mb-4">
            <h5 class="mb-2">Save Current Theme</h5>
            <div class="flex gap-2">
              <input 
                class="p-inputtext flex-1" 
                placeholder="Theme name"
                [value]="newThemeName"
                (input)="newThemeName = $any($event.target).value">
              <button 
                class="p-button"
                (click)="saveCurrentTheme()"
                [disabled]="!newThemeName">
                Save
              </button>
            </div>
          </div>

          <!-- Load from API -->
          <div class="mb-4">
            <button 
              class="p-button p-button-success"
              (click)="loadThemeFromApi()">
              Reload Theme from Database
            </button>
          </div>

          <!-- Demo Components -->
          <div class="demo-components">
            <h5 class="mb-3">Component Preview</h5>
            
            <div class="grid gap-4">
              <!-- Buttons -->
              <div>
                <h6>Buttons</h6>
                <div class="flex gap-2 mb-3">
                  <button class="p-button">Primary</button>
                  <button class="p-button p-button-secondary">Secondary</button>
                  <button class="p-button p-button-outlined">Outlined</button>
                </div>
              </div>

              <!-- Input -->
              <div>
                <h6>Input</h6>
                <input class="p-inputtext mb-3" placeholder="Sample input">
              </div>

              <!-- Card -->
              <div>
                <h6>Card</h6>
                <div class="p-card">
                  <div class="p-card-header">Card Title</div>
                  <div class="p-card-body">Card content goes here</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .theme-manager {
      max-width: 800px;
      margin: 0 auto;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    }

    .demo-components h6 {
      margin-bottom: 0.5rem;
      font-weight: 600;
    }
  `],
  standalone: false
})
export class ThemeManagerComponent implements OnInit {
  currentTheme: ThemeConfig | null = null;
  newThemeName: string = '';

  constructor(
    private themeService: ThemeCustomizationService,
    private themeApiService: ThemeApiService
  ) {}

  ngOnInit() {
    // Subscribe to theme changes
    this.themeApiService.currentTheme$.subscribe(theme => {
      this.currentTheme = theme;
    });
  }

  async changeBrandColor(color: 'blue' | 'green' | 'purple' | 'red' | 'orange') {
    try {
      await this.themeService.updateBrandColor(color);
      console.log(`Brand color changed to ${color}`);
    } catch (error) {
      console.error('Error changing brand color:', error);
    }
  }

  async changeSurfaceColors(surface: 'light' | 'dark' | 'slate' | 'gray' | 'zinc') {
    try {
      await this.themeService.updateSurfaceColors(surface);
      console.log(`Surface colors changed to ${surface}`);
    } catch (error) {
      console.error('Error changing surface colors:', error);
    }
  }

  toggleDarkMode() {
    this.themeService.toggleDarkMode();
  }

  async saveCurrentTheme() {
    if (!this.newThemeName.trim()) return;

    try {
      const savedTheme = await this.themeService.saveCurrentTheme(
        this.newThemeName,
        'Theme saved from UI'
      );
      console.log('Theme saved successfully:', savedTheme);
      this.newThemeName = '';
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  }

  loadThemeFromApi() {
    this.themeApiService.loadThemeConfig().subscribe({
      next: async (theme) => {
        await this.themeService.applyThemeConfig(theme);
        console.log('Theme loaded from API:', theme.name);
      },
      error: (error) => {
        console.error('Error loading theme from API:', error);
      }
    });
  }
}