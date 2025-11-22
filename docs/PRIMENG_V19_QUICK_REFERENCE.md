# PrimeNG v19 Theme Tokens - Quick Reference

## 🎨 Essential Color Tokens

### Primary Colors (Brand)
```typescript
primary: {
  50: '#eff6ff',   // Lightest - backgrounds, highlights
  500: '#3b82f6',  // ⭐ Main brand color
  600: '#2563eb',  // Hover states
  700: '#1d4ed8',  // Active/pressed states
  900: '#1e3a8a'   // High contrast text
}
```

### Surface Colors (Backgrounds & Text)
```typescript
surface: {
  0: '#ffffff',    // ⭐ Component backgrounds (cards, modals)
  50: '#f8fafc',   // ⭐ Page backgrounds
  200: '#e2e8f0',  // ⭐ Borders, dividers
  500: '#64748b',  // ⭐ Secondary text
  700: '#334155'   // ⭐ Primary text, headings
}
```

## 🏗️ Component Token Patterns

### Button Customization
```typescript
button: {
  root: {
    borderRadius: '8px',        // Corner rounding
    paddingX: '1.25rem',        // Horizontal padding
    paddingY: '0.75rem',        // Vertical padding
    fontSize: '0.875rem',       // Text size
    fontWeight: '500',          // Text weight
    gap: '0.5rem',              // Icon-text spacing
    focusRing: {
      width: '2px',
      color: '{primary.500}',
      offset: '2px'
    }
  }
}
```

### Card Customization
```typescript
card: {
  root: {
    borderRadius: '12px',       // Corner rounding
    padding: '1.5rem',          // Internal spacing
    shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    border: '1px solid {surface.200}'
  }
}
```

### Input Customization
```typescript
inputtext: {
  root: {
    borderRadius: '6px',        // Corner rounding
    paddingX: '0.875rem',       // Horizontal padding
    paddingY: '0.625rem',       // Vertical padding
    fontSize: '0.875rem',       // Text size
    borderWidth: '1px',         // Border thickness
    focusRing: {
      width: '2px',
      color: '{primary.500}',
      offset: '2px'
    }
  }
}
```

## 🚀 Runtime API Usage

### Initialize Theme (App Startup)
```typescript
async ngOnInit() {
  await this.themeService.initializeTheme();
}
```

### Change Brand Colors
```typescript
// Quick brand color change
await this.themeService.updateBrandColor('blue');
await this.themeService.updateBrandColor('green');

// Custom primary palette
updatePrimaryPalette({
  50: '#eff6ff',
  500: '#3b82f6',
  600: '#2563eb'
});
```

### Change Surface Colors
```typescript
// Quick surface scheme change
await this.themeService.updateSurfaceColors('slate');
await this.themeService.updateSurfaceColors('gray');

// Custom surface palette
updateSurfacePalette({
  0: '#ffffff',
  50: '#f8fafc',
  200: '#e2e8f0'
});
```

### Update Component Styles
```typescript
updatePreset({
  components: {
    button: {
      root: {
        borderRadius: '12px',
        paddingX: '2rem'
      }
    },
    card: {
      root: {
        shadow: '0 8px 16px rgba(0,0,0,0.1)'
      }
    }
  }
});
```

### Toggle Dark Mode
```typescript
this.themeService.toggleDarkMode();
```

## 📱 Component Usage Examples

### Status Badges
```html
<span class="status-badge" 
      [style.background]="'var(--p-primary-50)'"
      [style.color]="'var(--p-primary-700)'">
  Active
</span>
```

### Custom Card
```html
<div class="p-card" 
     [style.border-radius]="'12px'"
     [style.box-shadow]="'0 4px 12px rgba(0,0,0,0.1)'">
  <div class="p-card-header">Title</div>
  <div class="p-card-body">Content</div>
</div>
```

### Form Controls
```html
<input class="p-inputtext"
       [style.border-radius]="'8px'"
       [style.padding]="'0.75rem 1rem'"
       placeholder="Search...">
```

## 💾 Database Configuration

### Minimal Theme Config
```json
{
  "name": "Custom Theme",
  "primary": {
    "500": "#3b82f6",
    "600": "#2563eb",
    "700": "#1d4ed8"
  },
  "surface": {
    "0": "#ffffff",
    "50": "#f8fafc",
    "200": "#e2e8f0",
    "700": "#334155"
  },
  "components": {
    "button": {
      "borderRadius": "8px",
      "paddingX": "1.25rem"
    }
  }
}
```

## 🎯 Common Use Cases

### 1. Brand Color Update
```typescript
// Update to company blue
await this.themeService.updateBrandColor('blue');

// Save to database
await this.themeService.saveCurrentTheme('Company Blue Theme');
```

### 2. Dark Mode Toggle
```typescript
// Simple toggle
this.themeService.toggleDarkMode();

// Programmatic dark mode
document.documentElement.classList.add('app-dark');
```

### 3. Component Rounding
```typescript
updatePreset({
  components: {
    button: { root: { borderRadius: '12px' } },
    card: { root: { borderRadius: '16px' } },
    inputtext: { root: { borderRadius: '8px' } }
  }
});
```

### 4. Load Theme from API
```typescript
this.themeApiService.loadThemeConfig().subscribe(theme => {
  this.themeService.applyThemeConfig(theme);
});
```

## 🔧 Token Reference

### Most Used Tokens
- `{primary.500}` - Main brand color
- `{primary.600}` - Hover states
- `{surface.0}` - Component backgrounds
- `{surface.50}` - Page backgrounds
- `{surface.200}` - Borders
- `{surface.700}` - Text color

### Component-Specific
- **Buttons**: `borderRadius`, `paddingX`, `paddingY`, `fontSize`, `fontWeight`
- **Cards**: `borderRadius`, `padding`, `shadow`, `border`
- **Inputs**: `borderRadius`, `paddingX`, `paddingY`, `fontSize`, `focusRing`
- **Tables**: `headerBackground`, `rowHoverBackground`, `borderColor`

### Typography
- **Font Sizes**: `xs`, `sm`, `base`, `lg`, `xl`, `2xl`, `3xl`
- **Font Weights**: `normal`, `medium`, `semibold`, `bold`
- **Line Heights**: `tight`, `normal`, `relaxed`

This modern approach eliminates the need for SCSS theme files and provides real-time customization through the Design Token API! 🎉