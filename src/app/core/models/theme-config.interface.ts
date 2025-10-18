// Theme configuration interface for database storage
export interface ThemeConfig {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  
  // Design tokens configuration
  primary: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string; // Main brand color
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
  };
  
  surface: {
    0: string;
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
  };
  
  // Semantic color palettes
  success: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string; // Main success color
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
  };
  
  warning: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string; // Main warning color
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
  };
  
  danger: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string; // Main danger/error color
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
  };
  
  info: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string; // Main info color
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
  };
  
  secondary: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string; // Main secondary color
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
  };
  
  // Component configurations
  components: {
    button: {
      borderRadius: string;
      paddingX: string;
      paddingY: string;
      fontSize: string;
      fontWeight: string;
    };
    
    card: {
      borderRadius: string;
      padding: string;
      shadow: string;
    };
    
    inputtext: {
      borderRadius: string;
      paddingX: string;
      paddingY: string;
    };
    
    datatable: {
      headerBackground: string;
      rowHoverBackground: string;
      borderColor: string;
    };
  };
  
  // Global settings
  settings: {
    darkModeSelector: string;
    ripple: boolean;
    inputStyle: 'outlined' | 'filled';
    cssLayer: boolean;
  };
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

// Default theme configuration template
export const DEFAULT_THEME_CONFIG: Omit<ThemeConfig, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'> = {
  name: 'Default Aura Theme',
  description: 'Default PrimeNG Aura theme configuration',
  isActive: true,
  
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
    950: '#172554'
  },
  
  surface: {
    0: '#ffffff',
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617'
  },
  
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
    950: '#052e16'
  },
  
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
    950: '#451a03'
  },
  
  danger: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
    950: '#450a0a'
  },
  
  info: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
    950: '#172554'
  },
  
  secondary: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617'
  },
  
  components: {
    button: {
      borderRadius: '8px',
      paddingX: '1.25rem',
      paddingY: '0.75rem',
      fontSize: '0.875rem',
      fontWeight: '500'
    },
    
    card: {
      borderRadius: '12px',
      padding: '1.5rem',
      shadow: '0 2px 8px 0 rgba(0, 0, 0, 0.08)'
    },
    
    inputtext: {
      borderRadius: '6px',
      paddingX: '0.875rem',
      paddingY: '0.625rem'
    },
    
    datatable: {
      headerBackground: '{surface.50}',
      rowHoverBackground: '{surface.50}',
      borderColor: '{surface.200}'
    }
  },
  
  settings: {
    darkModeSelector: '.app-dark',
    ripple: true,
    inputStyle: 'outlined',
    cssLayer: false
  }
};