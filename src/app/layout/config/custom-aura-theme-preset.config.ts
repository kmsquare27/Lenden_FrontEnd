// custom-aura-theme-preset.config.ts
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';
import { palette } from '@primeng/themes';

// Generate color palettes from primary color
const primaryPalette = palette('#3A82F6');

// Custom preset extending Aura with specific customizations
const AuraCustomPreset = definePreset(Aura, {
  primitive: {
    borderRadius: {
      none: '0',
      xs: '2px',
      sm: '4px',
      md: '6px',
      lg: '8px',
      xl: '12px',
    },
    // Custom primary and secondary color palettes
    blue: {
      50: primaryPalette[50],
      100: primaryPalette[100],
      200: primaryPalette[200],
      300: primaryPalette[300],
      400: primaryPalette[400],
      500: primaryPalette[500],   // #3A82F6 base
      600: primaryPalette[600],
      700: primaryPalette[700],
      800: primaryPalette[800],
      900: primaryPalette[900],
      950: primaryPalette[950],
    },
  },

  semantic: {
    // Set primary colors to custom #3A82F6 palette
    primary: {
      50: '{blue.50}',
      100: '{blue.100}',
      200: '{blue.200}',
      300: '{blue.300}',
      400: '{blue.400}',
      500: '{blue.500}',
      600: '{blue.600}',
      700: '{blue.700}',
      800: '{blue.800}',
      900: '{blue.900}',
      950: '{blue.950}',
    },
    
    // Color scheme for light and dark modes
    colorScheme: {
      light: {
        primary: {
          color: '{primary.600}',
          contrastColor: '{surface.0}',
          hoverColor: '{primary.700}',
          activeColor: '{primary.800}',
        },
        surface: {
          0: '#FFFFFF',
          50: '{zinc.50}',
          100: '{zinc.100}',
          200: '{zinc.200}',
          300: '{zinc.300}',
          400: '{zinc.400}',
          500: '{zinc.500}',
          600: '{zinc.600}',
          700: '{zinc.700}',
          800: '{zinc.800}',
          900: '{zinc.900}',
          950: '{zinc.950}',
        },
        // Disable focus ring globally
        focusRing: {
          width: '0',
          style: 'none',
          color: 'transparent',
          offset: '0',
        },
      },
      dark: {
        primary: {
          color: '{primary.400}',
          contrastColor: '{surface.900}',
          hoverColor: '{primary.300}',
          activeColor: '{primary.200}',
        },
        surface: {
          0: '{surface.0}',
          50: '{slate.50}',
          100: '{slate.100}',
          200: '{slate.200}',
          300: '{slate.300}',
          400: '{slate.400}',
          500: '{slate.500}',
          600: '{slate.600}',
          700: '{slate.700}',
          800: '{slate.800}',
          900: '{slate.900}',
          950: '{slate.950}',
        },
        // Disable focus ring in dark mode
        focusRing: {
          width: '0',
          style: 'none',
          color: 'transparent',
          offset: '0',
        },
      },
    },
  },

  components: {
    // === Button Customization - No border, no focus ring ===
    button: {
      colorScheme: {
        light: {
          root: {
            borderRadius: '{border.radius.md}',
          },
          primary: {
            background: '{primary.600}',
            hoverBackground: '{primary.700}',
            activeBackground: '{primary.800}',
            borderColor: 'transparent',
            hoverBorderColor: 'transparent',
            activeBorderColor: 'transparent',
            color: '{surface.0}',
            hoverColor: '{surface.0}',
            activeColor: '{surface.0}',
            focusRing: {
              width: '0',
              style: 'none',
              color: 'transparent',
              offset: '0',
            },
          },
          outlined: {
            primary: {
              borderColor: '{primary.600}',
              color: '{primary.600}',
            },
          },
        },
        dark: {
          root: {
            borderRadius: '{border.radius.md}',
          },
          primary: {
            background: '{primary.400}',
            hoverBackground: '{primary.300}',
            activeBackground: '{primary.200}',
            borderColor: 'transparent',
            hoverBorderColor: 'transparent',
            activeBorderColor: 'transparent',
            color: '{surface.900}',
            hoverColor: '{surface.900}',
            activeColor: '{surface.900}',
            focusRing: {
              width: '0',
              style: 'none',
              color: 'transparent',
              offset: '0',
            },
          },
        },
      },
    },

    // === DataTable Customization - Custom header styling ===
    datatable: {
      shape: {
        borderRadius: '{border.radius.md}'
      },
      headerCell: {
        background: '{surface.50}',
        borderColor: '{surface.100}',
        // color: '{surface.0}',
        hoverBackground: '{primary.100}',
        selectedBackground: '{primary.100}',
        hoverColor: '{surface.0}',
        selectedColor: '{surface.0}',
        gap: '0.5rem',
        padding: '1rem 1rem',
        borderRadius: '{border.radius.md}',
        focusRing: {
          width: '0',
          style: 'none',
          color: 'transparent',
          offset: '0',
        },
      },
      bodyCell: {
        borderColor: '{surface.200}',
        padding: '0.5rem 0.5rem',
      },
      colorScheme: {
        light: {
          headerCell: {
            background: '{surface.50}',
            borderColor: '{surface.100}',
            // color: '{surface.0}',
            hoverBackground: '{primary.100}',
            selectedBackground: '{primary.100}',
            hoverColor: '{surface.0}',
            selectedColor: '{surface.0}',
          },
          bodyCell: {
            background: '{surface.0}',
            hoverBackground: '{surface.50}',
            selectedBackground: '{primary.50}',
            color: '{surface.700}',
            hoverColor: '{surface.700}',
            selectedColor: '{primary.700}',
            borderColor: '{surface.200}',
          },
        },
        dark: {
          headerCell: {
            background: '{primary.400}',
            borderColor: '{primary.500}',
            color: '{surface.900}',
            hoverBackground: '{primary.300}',
            selectedBackground: '{primary.300}',
            hoverColor: '{surface.900}',
            selectedColor: '{surface.900}',
          },
          bodyCell: {
            background: '{surface.800}',
            hoverBackground: '{surface.700}',
            selectedBackground: '{primary.900}/10',
            color: '{surface.0}',
            hoverColor: '{surface.0}',
            selectedColor: '{primary.300}',
            borderColor: '{surface.700}',
          },
        },
      },
    },

    // All other components use Aura defaults
    // Only listing to show structure - will inherit from Aura
    autocomplete: {},
    cascadeselect: {},
    checkbox: {},
    colorpicker: {},
    datepicker: {},
    dialog: {},
    dropdown: {},
    inputtext: {},
    menu: {},
    paginator: {},
    panel: {},
    tabs: {},
    toast: {},
    toolbar: {},
    // ... all other components inherit Aura defaults
  },
});

export default AuraCustomPreset;
