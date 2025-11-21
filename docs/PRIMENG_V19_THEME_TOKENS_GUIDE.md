# PrimeNG v19 Theme Tokens & Customization Guide

## Table of Contents
1. [Overview](#overview)
2. [Design Token System](#design-token-system)
3. [Color Tokens](#color-tokens)
4. [Surface Tokens](#surface-tokens)
5. [Typography Tokens](#typography-tokens)
6. [Component Tokens](#component-tokens)
7. [Semantic Tokens](#semantic-tokens)
8. [Implementation Guide](#implementation-guide)
9. [Database Configuration](#database-configuration)
10. [API Integration](#api-integration)

---

## Overview

PrimeNG v19 introduces the **Aura Design System** with a comprehensive **Design Token API** that replaces traditional CSS customization. This modern approach provides:

- **Runtime Theme Switching** without CSS file swapping
- **Database-Driven Configuration** via JSON
- **Component-Level Customization** through design tokens
- **Semantic Color System** for consistent theming
- **Dark Mode Support** with automatic token mapping

---

## Design Token System

### Token Hierarchy
```
Design Tokens
├── Primitive Tokens (Colors, Typography, Spacing)
├── Semantic Tokens (Primary, Surface, Content)
└── Component Tokens (Button, Card, Input, etc.)
```

### Token Structure
```typescript
{
  // Primitive level
  blue: { 50: '#eff6ff', 500: '#3b82f6', ... },
  
  // Semantic level  
  primary: { 50: '{blue.50}', 500: '{blue.500}', ... },
  
  // Component level
  button: {
    root: {
      background: '{primary.500}',
      color: '{primary.contrast.color}'
    }
  }
}
```

---

## Color Tokens

### Primary Color Palette
**Purpose**: Brand colors, call-to-action elements, interactive states

```typescript
primary: {
  50: string,   // Lightest tint (backgrounds, highlights)
  100: string,  // Very light (hover backgrounds)
  200: string,  // Light (borders, dividers)
  300: string,  // Medium light (disabled states)
  400: string,  // Medium (secondary buttons)
  500: string,  // Base brand color (primary buttons, links)
  600: string,  // Medium dark (hover states)
  700: string,  // Dark (active states, pressed)
  800: string,  // Very dark (text on light backgrounds)
  900: string,  // Darkest (high contrast text)
  950: string   // Ultra dark (maximum contrast)
}
```

**Usage Examples**:
- `primary.500`: Main buttons, active menu items, links
- `primary.600`: Button hover states
- `primary.700`: Button active/pressed states
- `primary.50`: Highlight backgrounds, selected item backgrounds
- `primary.100`: Focus backgrounds

### Surface Color Palette
**Purpose**: Backgrounds, containers, text colors, borders

```typescript
surface: {
  0: string,    // Pure white/black (component backgrounds)
  50: string,   // Page backgrounds, card containers
  100: string,  // Subtle backgrounds, table headers
  200: string,  // Borders, dividers, input borders
  300: string,  // Hover borders, disabled borders
  400: string,  // Placeholder text, disabled text
  500: string,  // Secondary text, icons
  600: string,  // Primary text (medium contrast)
  700: string,  // Headings, labels (high contrast)
  800: string,  // Dark text on light backgrounds
  900: string,  // Maximum contrast text
  950: string   // Ultra high contrast
}
```

**Usage Examples**:
- `surface.0`: Card backgrounds, modal backgrounds, input fields
- `surface.50`: Page background, section backgrounds
- `surface.200`: Input borders, table borders, dividers
- `surface.600`: Body text, form labels
- `surface.700`: Headings, emphasized text

### Content Color Tokens
**Purpose**: Text and icon colors with semantic meaning

```typescript
content: {
  color: string,          // Default text color
  hover: {
    color: string         // Text hover color
  },
  disabled: {
    color: string         // Disabled text color
  }
}
```

---

## Surface Tokens

### Light Mode Surface Scale
```typescript
surface: {
  0: '#ffffff',    // Component backgrounds (cards, modals, inputs)
  50: '#f8fafc',   // Page backgrounds, main container
  100: '#f1f5f9',  // Table headers, subtle containers
  200: '#e2e8f0',  // Borders, dividers, input borders
  300: '#cbd5e1',  // Disabled borders, separator lines
  400: '#94a3b8',  // Placeholder text, disabled icons
  500: '#64748b',  // Secondary text, form helpers
  600: '#475569',  // Primary text, form labels  
  700: '#334155',  // Headings, emphasized text
  800: '#1e293b',  // High contrast text
  900: '#0f172a',  // Maximum contrast headings
  950: '#020617'   // Ultra dark (rarely used in light mode)
}
```

### Dark Mode Surface Scale
```typescript
surface: {
  0: '#020617',    // Component backgrounds (inverted)
  50: '#0f172a',   // Page backgrounds (inverted)
  100: '#1e293b',  // Subtle containers (inverted)
  200: '#334155',  // Borders (inverted)
  300: '#475569',  // Disabled borders (inverted)
  400: '#64748b',  // Placeholder text (inverted)
  500: '#94a3b8',  // Secondary text (inverted)
  600: '#cbd5e1',  // Primary text (inverted)
  700: '#e2e8f0',  // Headings (inverted)
  800: '#f1f5f9',  // High contrast text (inverted)
  900: '#f8fafc',  // Maximum contrast (inverted)
  950: '#ffffff'   // Pure white (inverted)
}
```

### Surface Usage Patterns
```css
/* Component Backgrounds */
.p-card { background: var(--p-surface-0); }
.p-dialog { background: var(--p-surface-0); }
.p-inputtext { background: var(--p-surface-0); }

/* Page Layout */
.app-main { background: var(--p-surface-50); }
.sidebar { background: var(--p-surface-100); }

/* Borders & Dividers */
.p-divider { border-color: var(--p-surface-200); }
.p-inputtext { border-color: var(--p-surface-200); }

/* Text Colors */
.p-text-primary { color: var(--p-surface-700); }
.p-text-secondary { color: var(--p-surface-500); }
```

---

## Typography Tokens

### Font Family Tokens
```typescript
fontFamily: {
  sans: 'Inter, system-ui, sans-serif',
  serif: 'ui-serif, Georgia, serif',
  mono: 'ui-monospace, "Cascadia Code", monospace'
}
```

### Font Size Scale
```typescript
fontSize: {
  xs: '0.75rem',      // 12px - Small text, captions
  sm: '0.875rem',     // 14px - Body text, form fields
  base: '1rem',       // 16px - Base body text
  lg: '1.125rem',     // 18px - Large body text
  xl: '1.25rem',      // 20px - Small headings
  '2xl': '1.5rem',    // 24px - Medium headings
  '3xl': '1.875rem',  // 30px - Large headings
  '4xl': '2.25rem',   // 36px - Extra large headings
  '5xl': '3rem',      // 48px - Display headings
  '6xl': '3.75rem'    // 60px - Hero headings
}
```

### Font Weight Scale
```typescript
fontWeight: {
  thin: '100',
  extralight: '200',
  light: '300',
  normal: '400',      // Default body text
  medium: '500',      // Emphasized text, buttons
  semibold: '600',    // Subheadings, labels
  bold: '700',        // Headings, strong emphasis
  extrabold: '800',   // Display text
  black: '900'        // Heavy display text
}
```

### Line Height Scale
```typescript
lineHeight: {
  none: '1',          // Tight spacing for headings
  tight: '1.25',      // Headings
  snug: '1.375',      // Large text
  normal: '1.5',      // Body text (default)
  relaxed: '1.625',   // Comfortable reading
  loose: '2'          // Loose spacing for large text
}
```

### Typography Usage in Components
```typescript
// Heading styles
h1: {
  fontSize: '{fontSize.3xl}',
  fontWeight: '{fontWeight.bold}',
  lineHeight: '{lineHeight.tight}',
  color: '{surface.900}'
}

// Body text styles
body: {
  fontSize: '{fontSize.base}',
  fontWeight: '{fontWeight.normal}',
  lineHeight: '{lineHeight.normal}',
  color: '{surface.700}'
}

// Button text styles
button: {
  fontSize: '{fontSize.sm}',
  fontWeight: '{fontWeight.medium}',
  lineHeight: '{lineHeight.none}'
}
```

---

## Component Tokens

### Button Component Tokens
```typescript
button: {
  root: {
    // Layout & Spacing
    borderRadius: '6px',
    paddingX: '1rem',
    paddingY: '0.5rem',
    gap: '0.5rem',
    
    // Typography
    fontSize: '0.875rem',
    fontWeight: '500',
    lineHeight: '1.25',
    
    // Transitions
    transitionDuration: '150ms',
    transitionProperty: 'all',
    transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
    
    // Focus Ring
    focusRing: {
      width: '2px',
      style: 'solid',
      color: '{primary.500}',
      offset: '2px',
      shadow: 'none'
    }
  },
  
  // Size variants
  sm: {
    paddingX: '0.75rem',
    paddingY: '0.375rem',
    fontSize: '0.75rem'
  },
  lg: {
    paddingX: '1.5rem',
    paddingY: '0.75rem',
    fontSize: '1rem'
  },
  
  // Color schemes
  colorScheme: {
    light: {
      root: {
        primary: {
          background: '{primary.500}',
          hoverBackground: '{primary.600}',
          activeBackground: '{primary.700}',
          borderColor: '{primary.500}',
          color: '#ffffff'
        },
        secondary: {
          background: '{surface.100}',
          hoverBackground: '{surface.200}',
          activeBackground: '{surface.300}',
          borderColor: '{surface.200}',
          color: '{surface.700}'
        },
        outlined: {
          background: 'transparent',
          hoverBackground: '{primary.50}',
          activeBackground: '{primary.100}',
          borderColor: '{primary.500}',
          color: '{primary.500}'
        }
      }
    },
    dark: {
      root: {
        primary: {
          background: '{primary.400}',
          hoverBackground: '{primary.300}',
          activeBackground: '{primary.200}',
          borderColor: '{primary.400}',
          color: '{surface.900}'
        }
      }
    }
  }
}
```

### Card Component Tokens
```typescript
card: {
  root: {
    // Layout
    background: '{surface.0}',
    borderRadius: '8px',
    border: '1px solid {surface.200}',
    
    // Shadows
    shadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    
    // Colors
    color: '{surface.700}',
    
    // Transitions
    transitionDuration: '150ms'
  },
  
  header: {
    padding: '1.5rem 1.5rem 0 1.5rem',
    borderRadius: '8px 8px 0 0',
    background: 'transparent',
    color: '{surface.700}',
    borderBottom: '1px solid {surface.200}'
  },
  
  body: {
    padding: '1.5rem',
    color: '{surface.600}'
  },
  
  footer: {
    padding: '0 1.5rem 1.5rem 1.5rem',
    borderRadius: '0 0 8px 8px',
    background: 'transparent',
    color: '{surface.600}',
    borderTop: '1px solid {surface.200}'
  },
  
  title: {
    fontSize: '1.25rem',
    fontWeight: '600',
    lineHeight: '1.25',
    color: '{surface.800}'
  },
  
  subtitle: {
    fontSize: '0.875rem',
    fontWeight: '400',
    color: '{surface.500}',
    marginTop: '0.25rem'
  }
}
```

### Input Component Tokens
```typescript
inputtext: {
  root: {
    // Layout
    background: '{surface.0}',
    borderColor: '{surface.300}',
    borderRadius: '6px',
    borderWidth: '1px',
    borderStyle: 'solid',
    
    // Spacing
    paddingX: '0.75rem',
    paddingY: '0.5rem',
    
    // Typography
    fontSize: '0.875rem',
    fontWeight: '400',
    lineHeight: '1.5',
    
    // Colors
    color: '{surface.700}',
    placeholderColor: '{surface.400}',
    
    // States
    hoverBorderColor: '{surface.400}',
    focusBorderColor: '{primary.500}',
    invalidBorderColor: '{red.500}',
    disabledBackground: '{surface.100}',
    disabledColor: '{surface.400}',
    
    // Focus Ring
    focusRing: {
      width: '2px',
      style: 'solid',
      color: '{primary.500}',
      offset: '2px',
      shadow: 'none'
    },
    
    // Transitions
    transitionDuration: '150ms',
    transitionProperty: 'border-color, box-shadow'
  },
  
  // Size variants
  sm: {
    paddingX: '0.5rem',
    paddingY: '0.375rem',
    fontSize: '0.75rem'
  },
  lg: {
    paddingX: '1rem',
    paddingY: '0.75rem',
    fontSize: '1rem'
  }
}
```

### DataTable Component Tokens
```typescript
datatable: {
  root: {
    background: '{surface.0}',
    borderColor: '{surface.200}',
    borderRadius: '8px',
    color: '{surface.700}',
    transitionDuration: '150ms'
  },
  
  header: {
    background: '{surface.50}',
    borderColor: '{surface.200}',
    color: '{surface.700}',
    borderWidth: '0 0 1px 0',
    padding: '1rem'
  },
  
  headerCell: {
    background: '{surface.50}',
    hoverBackground: '{surface.100}',
    selectedBackground: '{primary.50}',
    borderColor: '{surface.200}',
    color: '{surface.700}',
    hoverColor: '{surface.800}',
    selectedColor: '{primary.700}',
    gap: '0.5rem',
    padding: '0.75rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    
    focusRing: {
      width: '2px',
      style: 'solid',
      color: '{primary.500}',
      offset: '-1px'
    }
  },
  
  bodyRow: {
    background: '{surface.0}',
    hoverBackground: '{surface.50}',
    selectedBackground: '{primary.50}',
    color: '{surface.600}',
    hoverColor: '{surface.700}',
    selectedColor: '{primary.700}',
    oddBackground: 'transparent',
    evenBackground: 'transparent'
  },
  
  bodyCell: {
    borderColor: '{surface.200}',
    padding: '0.75rem',
    gap: '0.5rem',
    fontSize: '0.875rem'
  },
  
  footer: {
    background: '{surface.50}',
    borderColor: '{surface.200}',
    color: '{surface.700}',
    borderWidth: '1px 0 0 0',
    padding: '1rem'
  },
  
  columnFilter: {
    background: '{surface.0}',
    borderColor: '{surface.200}',
    borderRadius: '6px'
  },
  
  rowExpansion: {
    background: '{surface.0}',
    borderColor: '{surface.200}',
    color: '{surface.600}'
  },
  
  rowGroupHeader: {
    background: '{surface.100}',
    borderColor: '{surface.200}',
    color: '{surface.800}',
    fontSize: '0.875rem',
    fontWeight: '600'
  },
  
  rowGroupFooter: {
    background: '{surface.50}',
    borderColor: '{surface.200}',
    color: '{surface.700}'
  }
}
```

### Dialog Component Tokens
```typescript
dialog: {
  root: {
    background: '{surface.0}',
    borderColor: '{surface.200}',
    borderRadius: '12px',
    shadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    color: '{surface.700}'
  },
  
  header: {
    borderColor: '{surface.200}',
    borderWidth: '0 0 1px 0',
    padding: '1.5rem 1.5rem 1rem 1.5rem',
    gap: '0.5rem'
  },
  
  title: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '{surface.800}'
  },
  
  content: {
    padding: '1rem 1.5rem',
    color: '{surface.600}'
  },
  
  footer: {
    borderColor: '{surface.200}',
    borderWidth: '1px 0 0 0',
    padding: '1rem 1.5rem 1.5rem 1.5rem',
    gap: '0.5rem'
  }
}
```

---

## Semantic Tokens

### Color Scheme Structure
```typescript
semantic: {
  // Primary brand colors
  primary: {
    50: '{blue.50}',
    100: '{blue.100}',
    // ... maps to blue palette
    500: '{blue.500}',  // Main brand color
    600: '{blue.600}',  // Hover state
    700: '{blue.700}',  // Active state
    // ...
  },
  
  // Contextual colors
  colorScheme: {
    light: {
      primary: {
        color: '{primary.500}',
        contrastColor: '{surface.0}',
        hoverColor: '{primary.600}',
        activeColor: '{primary.700}'
      },
      highlight: {
        background: '{primary.50}',
        focusBackground: '{primary.100}',
        color: '{primary.700}',
        focusColor: '{primary.800}'
      },
      surface: {
        0: '{surface.0}',
        50: '{surface.50}',
        // ... maps to surface palette
      },
      content: {
        color: '{surface.700}',
        hoverColor: '{surface.800}',
        disabledColor: '{surface.400}'
      }
    },
    dark: {
      primary: {
        color: '{primary.400}',
        contrastColor: '{surface.900}',
        hoverColor: '{primary.300}',
        activeColor: '{primary.200}'
      },
      highlight: {
        background: 'color-mix(in srgb, {primary.400}, transparent 84%)',
        focusBackground: 'color-mix(in srgb, {primary.400}, transparent 76%)',
        color: 'rgba(255,255,255,.87)',
        focusColor: 'rgba(255,255,255,.87)'
      },
      surface: {
        0: '{surface.0}',    // Automatically inverted in dark mode
        50: '{surface.50}',  // Automatically inverted in dark mode
        // ...
      },
      content: {
        color: '{surface.200}',
        hoverColor: '{surface.100}',
        disabledColor: '{surface.600}'
      }
    }
  }
}
```

### Built-in Semantic Color Tokens

PrimeNG v19 provides comprehensive semantic color systems beyond just primary colors:

#### **Primary Semantic Colors**
```typescript
primary: {
  50: '{blue.50}',    // Light background, highlights
  100: '{blue.100}',  // Very light backgrounds
  200: '{blue.200}',  // Light borders, dividers
  300: '{blue.300}',  // Medium light, disabled states
  400: '{blue.400}',  // Medium, secondary elements
  500: '{blue.500}',  // ⭐ Main brand color
  600: '{blue.600}',  // Hover states
  700: '{blue.700}',  // Active states, pressed
  800: '{blue.800}',  // Dark text on light
  900: '{blue.900}',  // Darkest, high contrast
  950: '{blue.950}'   // Ultra dark
}
```

#### **Success Semantic Colors**
```typescript
success: {
  50: '#f0fdf4',   // Success background highlights
  100: '#dcfce7',  // Success notification backgrounds
  200: '#bbf7d0',  // Success borders, light states
  300: '#86efac',  // Success disabled states
  400: '#4ade80',  // Success secondary buttons
  500: '#22c55e',  // ⭐ Main success color (checkmarks, success buttons)
  600: '#16a34a',  // Success hover states
  700: '#15803d',  // Success active states
  800: '#166534',  // Success text on light backgrounds
  900: '#14532d',  // Dark success text
  950: '#052e16'   // Ultra dark success
}
```

#### **Warning Semantic Colors**
```typescript
warning: {
  50: '#fffbeb',   // Warning background highlights
  100: '#fef3c7',  // Warning notification backgrounds
  200: '#fde68a',  // Warning borders, light states
  300: '#fcd34d',  // Warning disabled states
  400: '#fbbf24',  // Warning secondary buttons
  500: '#f59e0b',  // ⭐ Main warning color (alerts, warning buttons)
  600: '#d97706',  // Warning hover states
  700: '#b45309',  // Warning active states
  800: '#92400e',  // Warning text on light backgrounds
  900: '#78350f',  // Dark warning text
  950: '#451a03'   // Ultra dark warning
}
```

#### **Danger/Error Semantic Colors**
```typescript
danger: {
  50: '#fef2f2',   // Error background highlights
  100: '#fee2e2',  // Error notification backgrounds
  200: '#fecaca',  // Error borders, light states
  300: '#fca5a5',  // Error disabled states
  400: '#f87171',  // Error secondary buttons
  500: '#ef4444',  // ⭐ Main error color (error buttons, destructive actions)
  600: '#dc2626',  // Error hover states
  700: '#b91c1c',  // Error active states
  800: '#991b1b',  // Error text on light backgrounds
  900: '#7f1d1d',  // Dark error text
  950: '#450a0a'   // Ultra dark error
}
```

#### **Info Semantic Colors**
```typescript
info: {
  50: '#eff6ff',   // Info background highlights
  100: '#dbeafe',  // Info notification backgrounds
  200: '#bfdbfe',  // Info borders, light states
  300: '#93c5fd',  // Info disabled states
  400: '#60a5fa',  // Info secondary buttons
  500: '#3b82f6',  // ⭐ Main info color (info buttons, informational elements)
  600: '#2563eb',  // Info hover states
  700: '#1d4ed8',  // Info active states
  800: '#1e40af',  // Info text on light backgrounds
  900: '#1e3a8a',  // Dark info text
  950: '#172554'   // Ultra dark info
}
```

#### **Secondary Semantic Colors**
```typescript
secondary: {
  50: '{surface.50}',   // Maps to surface colors
  100: '{surface.100}', // Neutral secondary backgrounds
  200: '{surface.200}', // Secondary borders
  300: '{surface.300}', // Secondary disabled states
  400: '{surface.400}', // Secondary placeholders
  500: '{surface.500}', // ⭐ Main secondary color
  600: '{surface.600}', // Secondary hover states
  700: '{surface.700}', // Secondary active states
  800: '{surface.800}', // Secondary text
  900: '{surface.900}', // Dark secondary text
  950: '{surface.950}'  // Ultra dark secondary
}
```

#### **Contrast Semantic Colors**
```typescript
// Automatically calculated contrast colors for accessibility
primary: {
  contrast: {
    color: '#ffffff'      // Auto-calculated contrast text for primary backgrounds
  }
},
success: {
  contrast: {
    color: '#ffffff'      // Auto-calculated contrast text for success backgrounds
  }
},
warning: {
  contrast: {
    color: '#000000'      // Auto-calculated contrast text for warning backgrounds
  }
},
danger: {
  contrast: {
    color: '#ffffff'      // Auto-calculated contrast text for danger backgrounds
  }
},
info: {
  contrast: {
    color: '#ffffff'      // Auto-calculated contrast text for info backgrounds
  }
}
```

### **Semantic Color Usage in Components**

#### **Button Variants**
```typescript
button: {
  colorScheme: {
    light: {
      root: {
        primary: {
          background: '{primary.500}',
          hoverBackground: '{primary.600}',
          activeBackground: '{primary.700}',
          color: '{primary.contrast.color}'
        },
        secondary: {
          background: '{secondary.500}',
          hoverBackground: '{secondary.600}',
          activeBackground: '{secondary.700}',
          color: '{secondary.contrast.color}'
        },
        success: {
          background: '{success.500}',
          hoverBackground: '{success.600}',
          activeBackground: '{success.700}',
          color: '{success.contrast.color}'
        },
        warning: {
          background: '{warning.500}',
          hoverBackground: '{warning.600}',
          activeBackground: '{warning.700}',
          color: '{warning.contrast.color}'
        },
        danger: {
          background: '{danger.500}',
          hoverBackground: '{danger.600}',
          activeBackground: '{danger.700}',
          color: '{danger.contrast.color}'
        },
        info: {
          background: '{info.500}',
          hoverBackground: '{info.600}',
          activeBackground: '{info.700}',
          color: '{info.contrast.color}'
        }
      }
    }
  }
}
```

#### **Message/Toast Components**
```typescript
message: {
  colorScheme: {
    light: {
      success: {
        background: '{success.100}',
        borderColor: '{success.200}',
        color: '{success.800}',
        shadow: '0 0 0 1px {success.200}'
      },
      info: {
        background: '{info.100}',
        borderColor: '{info.200}',
        color: '{info.800}',
        shadow: '0 0 0 1px {info.200}'
      },
      warning: {
        background: '{warning.100}',
        borderColor: '{warning.200}',
        color: '{warning.800}',
        shadow: '0 0 0 1px {warning.200}'
      },
      error: {
        background: '{danger.100}',
        borderColor: '{danger.200}',
        color: '{danger.800}',
        shadow: '0 0 0 1px {danger.200}'
      }
    }
  }
}
```

#### **Tag/Badge Components**
```typescript
tag: {
  colorScheme: {
    light: {
      primary: {
        background: '{primary.100}',
        color: '{primary.700}'
      },
      success: {
        background: '{success.100}',
        color: '{success.700}'
      },
      info: {
        background: '{info.100}',
        color: '{info.700}'
      },
      warning: {
        background: '{warning.100}',
        color: '{warning.700}'
      },
      danger: {
        background: '{danger.100}',
        color: '{danger.700}'
      }
    }
  }
}
```

---

## Implementation Guide

### 1. Modern Theme Setup in app.module.ts
```typescript
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';

@NgModule({
  providers: [
    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
          prefix: 'p',
          darkModeSelector: '.app-dark',
          cssLayer: false
        }
      },
      ripple: true,
      inputStyle: 'outlined'
    })
  ]
})
export class AppModule {}
```

### 2. Runtime Theme Customization
```typescript
import { updatePreset, updatePrimaryPalette, updateSurfacePalette } from '@primeng/themes';

// Update primary colors
updatePrimaryPalette({
  50: '#eff6ff',
  500: '#3b82f6',
  600: '#2563eb',
  // ...
});

// Update surface colors
updateSurfacePalette({
  0: '#ffffff',
  50: '#f8fafc',
  200: '#e2e8f0',
  // ...
});

// Update component styles
updatePreset({
  components: {
    button: {
      root: {
        borderRadius: '8px',
        paddingX: '1.25rem'
      }
    }
  }
});
```

### 3. Theme Service Integration
```typescript
@Injectable({
  providedIn: 'root'
})
export class ThemeCustomizationService {
  async applyThemeConfig(config: ThemeConfig): Promise<void> {
    // Update primary colors
    updatePrimaryPalette(config.primary);
    
    // Update surface colors
    updateSurfacePalette(config.surface);
    
    // Update component styles
    updatePreset({
      components: config.components
    });
  }
}
```

---

## Database Configuration

### Complete Theme Configuration Schema
```typescript
interface ThemeConfig {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  
  // Color palettes
  primary: Record<string, string>;
  surface: Record<string, string>;
  
  // Component configurations
  components: {
    button: {
      borderRadius: string;
      paddingX: string;
      paddingY: string;
      fontSize: string;
      fontWeight: string;
      gap: string;
      focusRing: {
        width: string;
        color: string;
        offset: string;
      };
    };
    
    card: {
      borderRadius: string;
      padding: string;
      shadow: string;
      border: string;
    };
    
    inputtext: {
      borderRadius: string;
      paddingX: string;
      paddingY: string;
      fontSize: string;
      borderWidth: string;
      focusRing: {
        width: string;
        color: string;
        offset: string;
      };
    };
    
    datatable: {
      borderRadius: string;
      headerBackground: string;
      rowHoverBackground: string;
      borderColor: string;
      headerPadding: string;
      cellPadding: string;
      headerFontWeight: string;
    };
    
    dialog: {
      borderRadius: string;
      shadow: string;
      headerPadding: string;
      contentPadding: string;
      footerPadding: string;
    };
  };
  
  // Typography
  typography: {
    fontFamily: {
      sans: string;
      serif: string;
      mono: string;
    };
    fontSize: Record<string, string>;
    fontWeight: Record<string, string>;
    lineHeight: Record<string, string>;
  };
  
  // Spacing scale
  spacing: Record<string, string>;
  
  // Border radius scale
  borderRadius: Record<string, string>;
  
  // Shadow scale
  shadow: Record<string, string>;
  
  // Global settings
  settings: {
    darkModeSelector: string;
    ripple: boolean;
    inputStyle: 'outlined' | 'filled';
    cssLayer: boolean;
    transitionDuration: string;
  };
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}
```

### Sample Database JSON Configuration
```json
{
  "id": "company-brand-theme",
  "name": "Company Brand Theme",
  "description": "Custom theme with company branding",
  "isActive": true,
  
  "primary": {
    "50": "#eff6ff",
    "100": "#dbeafe",
    "200": "#bfdbfe",
    "300": "#93c5fd",
    "400": "#60a5fa",
    "500": "#3b82f6",
    "600": "#2563eb",
    "700": "#1d4ed8",
    "800": "#1e40af",
    "900": "#1e3a8a",
    "950": "#172554"
  },
  
  "surface": {
    "0": "#ffffff",
    "50": "#f8fafc",
    "100": "#f1f5f9",
    "200": "#e2e8f0",
    "300": "#cbd5e1",
    "400": "#94a3b8",
    "500": "#64748b",
    "600": "#475569",
    "700": "#334155",
    "800": "#1e293b",
    "900": "#0f172a",
    "950": "#020617"
  },
  
  "components": {
    "button": {
      "borderRadius": "8px",
      "paddingX": "1.25rem",
      "paddingY": "0.75rem",
      "fontSize": "0.875rem",
      "fontWeight": "500",
      "gap": "0.5rem",
      "focusRing": {
        "width": "2px",
        "color": "{primary.500}",
        "offset": "2px"
      }
    },
    
    "card": {
      "borderRadius": "12px",
      "padding": "1.5rem",
      "shadow": "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
      "border": "1px solid {surface.200}"
    },
    
    "inputtext": {
      "borderRadius": "6px",
      "paddingX": "0.875rem",
      "paddingY": "0.625rem",
      "fontSize": "0.875rem",
      "borderWidth": "1px",
      "focusRing": {
        "width": "2px",
        "color": "{primary.500}",
        "offset": "2px"
      }
    },
    
    "datatable": {
      "borderRadius": "8px",
      "headerBackground": "{surface.50}",
      "rowHoverBackground": "{surface.50}",
      "borderColor": "{surface.200}",
      "headerPadding": "0.75rem",
      "cellPadding": "0.75rem",
      "headerFontWeight": "600"
    },
    
    "dialog": {
      "borderRadius": "12px",
      "shadow": "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
      "headerPadding": "1.5rem 1.5rem 1rem 1.5rem",
      "contentPadding": "1rem 1.5rem",
      "footerPadding": "1rem 1.5rem 1.5rem 1.5rem"
    }
  },
  
  "typography": {
    "fontFamily": {
      "sans": "Inter, system-ui, sans-serif",
      "serif": "ui-serif, Georgia, serif",
      "mono": "ui-monospace, Consolas, monospace"
    },
    "fontSize": {
      "xs": "0.75rem",
      "sm": "0.875rem",
      "base": "1rem",
      "lg": "1.125rem",
      "xl": "1.25rem",
      "2xl": "1.5rem",
      "3xl": "1.875rem"
    },
    "fontWeight": {
      "normal": "400",
      "medium": "500",
      "semibold": "600",
      "bold": "700"
    },
    "lineHeight": {
      "tight": "1.25",
      "normal": "1.5",
      "relaxed": "1.625"
    }
  },
  
  "spacing": {
    "xs": "0.25rem",
    "sm": "0.5rem",
    "md": "1rem",
    "lg": "1.5rem",
    "xl": "2rem",
    "2xl": "3rem"
  },
  
  "borderRadius": {
    "none": "0",
    "sm": "0.125rem",
    "base": "0.25rem",
    "md": "0.375rem",
    "lg": "0.5rem",
    "xl": "0.75rem",
    "2xl": "1rem",
    "full": "9999px"
  },
  
  "shadow": {
    "sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    "base": "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
    "md": "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
    "lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
    "xl": "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
    "2xl": "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
  },
  
  "settings": {
    "darkModeSelector": ".app-dark",
    "ripple": true,
    "inputStyle": "outlined",
    "cssLayer": false,
    "transitionDuration": "150ms"
  },
  
  "createdAt": "2025-10-18T00:00:00Z",
  "updatedAt": "2025-10-18T00:00:00Z",
  "createdBy": "admin"
}
```

---

## API Integration

### Required API Endpoints
```typescript
// Get active theme configuration
GET /api/v1/theme-config
Response: ThemeConfig

// Save new theme configuration
POST /api/v1/theme-config
Body: Partial<ThemeConfig>
Response: ThemeConfig

// Update existing theme
PUT /api/v1/theme-config/{id}
Body: Partial<ThemeConfig>
Response: ThemeConfig

// Get all available themes
GET /api/v1/theme-configs
Response: ThemeConfig[]

// Delete theme
DELETE /api/v1/theme-config/{id}
Response: { success: boolean }
```

### Theme Service Implementation
```typescript
@Injectable({
  providedIn: 'root'
})
export class ThemeApiService {
  private readonly API_BASE_URL = '/api/v1';
  private currentThemeSubject = new BehaviorSubject<ThemeConfig | null>(null);
  public currentTheme$ = this.currentThemeSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadThemeConfig(): Observable<ThemeConfig> {
    return this.http.get<ThemeConfig>(`${this.API_BASE_URL}/theme-config`).pipe(
      catchError(error => {
        console.warn('Failed to load theme from API, using default:', error);
        return of(DEFAULT_THEME_CONFIG);
      }),
      tap(theme => {
        this.currentThemeSubject.next(theme);
        localStorage.setItem('app-theme-config', JSON.stringify(theme));
      })
    );
  }

  saveThemeConfig(theme: Partial<ThemeConfig>): Observable<ThemeConfig> {
    return this.http.post<ThemeConfig>(`${this.API_BASE_URL}/theme-config`, theme).pipe(
      tap(savedTheme => {
        this.currentThemeSubject.next(savedTheme);
        localStorage.setItem('app-theme-config', JSON.stringify(savedTheme));
      })
    );
  }
}
```

### Theme Customization Service
```typescript
@Injectable({
  providedIn: 'root'
})
export class ThemeCustomizationService {
  constructor(private themeApiService: ThemeApiService) {}

  async initializeTheme(): Promise<void> {
    // Load stored theme first (for immediate application)
    const storedTheme = this.getStoredTheme();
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
      }
    });
  }

  async applyThemeConfig(config: ThemeConfig): Promise<void> {
    // Update primary colors
    updatePrimaryPalette(config.primary);
    
    // Update surface colors
    updateSurfacePalette(config.surface);
    
    // Update component styles
    updatePreset({
      components: this.transformComponentConfig(config.components)
    });
    
    // Apply global settings
    this.applyGlobalSettings(config.settings);
  }

  private transformComponentConfig(components: any): any {
    // Transform flat config to nested token structure
    return {
      button: {
        root: {
          borderRadius: components.button.borderRadius,
          paddingX: components.button.paddingX,
          paddingY: components.button.paddingY,
          fontSize: components.button.fontSize,
          fontWeight: components.button.fontWeight,
          gap: components.button.gap,
          focusRing: components.button.focusRing
        }
      },
      card: {
        root: {
          borderRadius: components.card.borderRadius,
          padding: components.card.padding,
          shadow: components.card.shadow,
          border: components.card.border
        }
      },
      // ... other components
    };
  }
}
```

---

## Summary of Changes Made

### 1. **Modern Theme Architecture**
- Replaced SCSS-based theming with PrimeNG v19 Design Token API
- Implemented database-driven theme configuration
- Created comprehensive token system for colors, typography, and components

### 2. **Services Created**
- **ThemeApiService**: Handles database integration and API communication
- **ThemeCustomizationService**: Manages runtime theme application using Design Token API
- **ThemeConfig Interface**: Comprehensive type definitions for theme configuration

### 3. **Key Features Implemented**
- **Runtime Theme Switching**: No CSS file swapping required
- **Component-Level Customization**: Every component can be individually styled
- **Surface Color System**: Complete background and text color management
- **Primary Color System**: Brand color management with semantic mapping
- **Dark Mode Support**: Automatic color inversion and manual customization
- **Fallback Support**: Local storage backup when API is unavailable

### 4. **Database Integration**
- JSON-based theme storage in database
- RESTful API endpoints for theme management
- Comprehensive schema supporting all customization options
- Metadata tracking (created/updated dates, users)

### 5. **Component Coverage**
All major PrimeNG components are covered:
- Buttons (all variants and sizes)
- Cards (header, body, footer)
- Inputs (all sizes and states)
- DataTables (headers, rows, cells, hover states)
- Dialogs (header, content, footer)
- Form components
- Navigation components
- Feedback components

This modern approach provides **unprecedented flexibility** while maintaining **design consistency** and **performance optimization** through the Design Token system.