import { Injectable } from '@angular/core';
import { updatePreset, updateSurfacePalette, updatePrimaryPalette } from '@primeng/themes';
import { ThemeConfig } from '../models/theme-config.interface';
import { ThemeApiService } from './theme-api.service';

@Injectable({
  providedIn: 'root'
})
export class ThemeCustomizationService {

  constructor(private themeApiService: ThemeApiService) {}

  // Apply complete theme configuration from database
  async applyThemeConfig(config: ThemeConfig): Promise<void> {
    try {
      // Update all color palettes
      updatePrimaryPalette(config.primary);
      updateSurfacePalette(config.surface);
      
      // Update semantic color palettes
      this.updateSemanticColors(config);
      
      // Update component styles
      this.updateComponentStyles(config.components);
      
      // Apply dark mode selector
      this.updateDarkModeSelector(config.settings.darkModeSelector);
      
      // Update global settings
      this.applyGlobalSettings(config.settings);
      
      console.log('Theme configuration applied successfully:', config.name);
    } catch (error) {
      console.error('Error applying theme configuration:', error);
      throw error;
    }
  }

  // Initialize theme from API on app startup
  async initializeTheme(): Promise<void> {
    try {
      // First try to get stored theme
      const storedTheme = this.themeApiService.getStoredTheme();
      if (storedTheme) {
        await this.applyThemeConfig(storedTheme);
      }
      
      // Then load fresh theme from API
      this.themeApiService.loadThemeConfig().subscribe({
        next: async (theme) => {
          await this.applyThemeConfig(theme);
        },
        error: (error) => {
          console.warn('Failed to load theme from API:', error);
          // Fallback to stored theme or default
          if (!storedTheme) {
            this.themeApiService.resetToDefault().subscribe(defaultTheme => {
              this.applyThemeConfig(defaultTheme);
            });
          }
        }
      });
    } catch (error) {
      console.error('Error initializing theme:', error);
    }
  }

  // Update semantic color palettes
  private updateSemanticColors(config: ThemeConfig): void {
    updatePreset({
      semantic: {
        primary: config.primary,
        success: config.success,
        warning: config.warning,
        danger: config.danger,
        info: config.info,
        secondary: config.secondary
      }
    });
  }

  // Update component styles using modern Design Token API
  private updateComponentStyles(components: ThemeConfig['components']): void {
    const componentUpdates = {
      button: {
        root: {
          borderRadius: components.button.borderRadius,
          paddingX: components.button.paddingX,
          paddingY: components.button.paddingY,
          fontSize: components.button.fontSize,
          fontWeight: components.button.fontWeight
        }
      },
      card: {
        root: {
          borderRadius: components.card.borderRadius,
          padding: components.card.padding,
          shadow: components.card.shadow
        }
      },
      inputtext: {
        root: {
          borderRadius: components.inputtext.borderRadius,
          paddingX: components.inputtext.paddingX,
          paddingY: components.inputtext.paddingY
        }
      },
      datatable: {
        header: {
          background: components.datatable.headerBackground
        },
        bodyRow: {
          hoverBackground: components.datatable.rowHoverBackground
        },
        bodyCell: {
          borderColor: components.datatable.borderColor
        }
      }
    };

    updatePreset({
      components: componentUpdates
    });
  }

  // Update dark mode selector
  private updateDarkModeSelector(selector: string): void {
    updatePreset({
      options: {
        darkModeSelector: selector
      }
    });
  }

  // Apply global settings
  private applyGlobalSettings(settings: ThemeConfig['settings']): void {
    // Apply dark mode class if needed
    const isDarkMode = document.documentElement.classList.contains(settings.darkModeSelector.replace('.', ''));
    
    // Update ripple effect
    updatePreset({
      ripple: settings.ripple
    });
    
    // Update input style
    updatePreset({
      inputStyle: settings.inputStyle
    });
  }

  // Save current configuration to database
  async saveCurrentTheme(name: string, description?: string): Promise<ThemeConfig> {
    const currentTheme = this.themeApiService.getCurrentTheme();
    if (!currentTheme) {
      throw new Error('No current theme to save');
    }

    const themeToSave = {
      ...currentTheme,
      name,
      description,
      updatedAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      this.themeApiService.saveThemeConfig(themeToSave).subscribe({
        next: (savedTheme) => resolve(savedTheme),
        error: (error) => reject(error)
      });
    });
  }

  // Quick brand color updates
  async updateBrandColor(colorName: 'blue' | 'green' | 'purple' | 'red' | 'orange'): Promise<void> {
    const colorSchemes = {
      blue: {
        50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#60a5fa',
        500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8', 800: '#1e40af', 900: '#1e3a8a', 950: '#172554'
      },
      green: {
        50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac', 400: '#4ade80',
        500: '#22c55e', 600: '#16a34a', 700: '#15803d', 800: '#166534', 900: '#14532d', 950: '#052e16'
      },
      purple: {
        50: '#faf5ff', 100: '#f3e8ff', 200: '#e9d5ff', 300: '#d8b4fe', 400: '#c084fc',
        500: '#a855f7', 600: '#9333ea', 700: '#7c3aed', 800: '#6b21a8', 900: '#581c87', 950: '#3b0764'
      },
      red: {
        50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca', 300: '#fca5a5', 400: '#f87171',
        500: '#ef4444', 600: '#dc2626', 700: '#b91c1c', 800: '#991b1b', 900: '#7f1d1d', 950: '#450a0a'
      },
      orange: {
        50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74', 400: '#fb923c',
        500: '#f97316', 600: '#ea580c', 700: '#c2410c', 800: '#9a3412', 900: '#7c2d12', 950: '#431407'
      }
    };

    updatePrimaryPalette(colorSchemes[colorName]);

    // Update stored theme
    const currentTheme = this.themeApiService.getCurrentTheme();
    if (currentTheme) {
      const updatedTheme = {
        ...currentTheme,
        primary: colorSchemes[colorName],
        updatedAt: new Date().toISOString()
      };
      this.themeApiService.setCurrentTheme(updatedTheme);
    }
  }

  // Update surface colors (backgrounds, borders, text colors)
  async updateSurfaceColors(surfaceScheme: 'light' | 'dark' | 'slate' | 'gray' | 'zinc'): Promise<void> {
    const surfaceSchemes = {
      light: {
        0: '#ffffff', 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1',
        400: '#94a3b8', 500: '#64748b', 600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#0f172a', 950: '#020617'
      },
      dark: {
        0: '#020617', 50: '#0f172a', 100: '#1e293b', 200: '#334155', 300: '#475569',
        400: '#64748b', 500: '#94a3b8', 600: '#cbd5e1', 700: '#e2e8f0', 800: '#f1f5f9', 900: '#f8fafc', 950: '#ffffff'
      },
      slate: {
        0: '#ffffff', 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1',
        400: '#94a3b8', 500: '#64748b', 600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#0f172a', 950: '#020617'
      },
      gray: {
        0: '#ffffff', 50: '#f9fafb', 100: '#f3f4f6', 200: '#e5e7eb', 300: '#d1d5db',
        400: '#9ca3af', 500: '#6b7280', 600: '#4b5563', 700: '#374151', 800: '#1f2937', 900: '#111827', 950: '#030712'
      },
      zinc: {
        0: '#ffffff', 50: '#fafafa', 100: '#f4f4f5', 200: '#e4e4e7', 300: '#d4d4d8',
        400: '#a1a1aa', 500: '#71717a', 600: '#52525b', 700: '#3f3f46', 800: '#27272a', 900: '#18181b', 950: '#09090b'
      }
    };

    updateSurfacePalette(surfaceSchemes[surfaceScheme]);

    // Update stored theme
    const currentTheme = this.themeApiService.getCurrentTheme();
    if (currentTheme) {
      const updatedTheme = {
        ...currentTheme,
        surface: surfaceSchemes[surfaceScheme],
        updatedAt: new Date().toISOString()
      };
      this.themeApiService.setCurrentTheme(updatedTheme);
    }
  }

  // Update specific semantic colors
  async updateSemanticColor(
    colorType: 'success' | 'warning' | 'danger' | 'info' | 'secondary',
    colorPalette: Record<string, string>
  ): Promise<void> {
    updatePreset({
      semantic: {
        [colorType]: colorPalette
      }
    });

    // Update stored theme
    const currentTheme = this.themeApiService.getCurrentTheme();
    if (currentTheme) {
      const updatedTheme = {
        ...currentTheme,
        [colorType]: colorPalette,
        updatedAt: new Date().toISOString()
      };
      this.themeApiService.setCurrentTheme(updatedTheme);
    }
  }

  // Quick semantic color updates
  async updateSuccessColor(colorName: 'green' | 'emerald' | 'teal'): Promise<void> {
    const colorSchemes = {
      green: {
        50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac', 400: '#4ade80',
        500: '#22c55e', 600: '#16a34a', 700: '#15803d', 800: '#166534', 900: '#14532d', 950: '#052e16'
      },
      emerald: {
        50: '#ecfdf5', 100: '#d1fae5', 200: '#a7f3d0', 300: '#6ee7b7', 400: '#34d399',
        500: '#10b981', 600: '#059669', 700: '#047857', 800: '#065f46', 900: '#064e3b', 950: '#022c22'
      },
      teal: {
        50: '#f0fdfa', 100: '#ccfbf1', 200: '#99f6e4', 300: '#5eead4', 400: '#2dd4bf',
        500: '#14b8a6', 600: '#0d9488', 700: '#0f766e', 800: '#115e59', 900: '#134e4a', 950: '#042f2e'
      }
    };
    await this.updateSemanticColor('success', colorSchemes[colorName]);
  }

  async updateWarningColor(colorName: 'yellow' | 'amber' | 'orange'): Promise<void> {
    const colorSchemes = {
      yellow: {
        50: '#fefce8', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d', 400: '#fbbf24',
        500: '#f59e0b', 600: '#d97706', 700: '#b45309', 800: '#92400e', 900: '#78350f', 950: '#451a03'
      },
      amber: {
        50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d', 400: '#fbbf24',
        500: '#f59e0b', 600: '#d97706', 700: '#b45309', 800: '#92400e', 900: '#78350f', 950: '#451a03'
      },
      orange: {
        50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74', 400: '#fb923c',
        500: '#f97316', 600: '#ea580c', 700: '#c2410c', 800: '#9a3412', 900: '#7c2d12', 950: '#431407'
      }
    };
    await this.updateSemanticColor('warning', colorSchemes[colorName]);
  }

  async updateDangerColor(colorName: 'red' | 'rose' | 'pink'): Promise<void> {
    const colorSchemes = {
      red: {
        50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca', 300: '#fca5a5', 400: '#f87171',
        500: '#ef4444', 600: '#dc2626', 700: '#b91c1c', 800: '#991b1b', 900: '#7f1d1d', 950: '#450a0a'
      },
      rose: {
        50: '#fff1f2', 100: '#ffe4e6', 200: '#fecdd3', 300: '#fda4af', 400: '#fb7185',
        500: '#f43f5e', 600: '#e11d48', 700: '#be123c', 800: '#9f1239', 900: '#881337', 950: '#4c0519'
      },
      pink: {
        50: '#fdf2f8', 100: '#fce7f3', 200: '#fbcfe8', 300: '#f9a8d4', 400: '#f472b6',
        500: '#ec4899', 600: '#db2777', 700: '#be185d', 800: '#9d174d', 900: '#831843', 950: '#500724'
      }
    };
    await this.updateSemanticColor('danger', colorSchemes[colorName]);
  }

  async updateInfoColor(colorName: 'blue' | 'sky' | 'cyan'): Promise<void> {
    const colorSchemes = {
      blue: {
        50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#60a5fa',
        500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8', 800: '#1e40af', 900: '#1e3a8a', 950: '#172554'
      },
      sky: {
        50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc', 400: '#38bdf8',
        500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1', 800: '#075985', 900: '#0c4a6e', 950: '#082f49'
      },
      cyan: {
        50: '#ecfeff', 100: '#cffafe', 200: '#a5f3fc', 300: '#67e8f9', 400: '#22d3ee',
        500: '#06b6d4', 600: '#0891b2', 700: '#0e7490', 800: '#155e75', 900: '#164e63', 950: '#083344'
      }
    };
    await this.updateSemanticColor('info', colorSchemes[colorName]);
  }

  // Toggle dark mode
  toggleDarkMode(): void {
    const currentTheme = this.themeApiService.getCurrentTheme();
    if (!currentTheme) return;

    const darkModeClass = currentTheme.settings.darkModeSelector.replace('.', '');
    const isDarkMode = document.documentElement.classList.contains(darkModeClass);
    
    if (isDarkMode) {
      document.documentElement.classList.remove(darkModeClass);
    } else {
      document.documentElement.classList.add(darkModeClass);
    }
  }
}