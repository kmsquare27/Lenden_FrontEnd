// custom-aura-theme-preset.config.ts
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';
import { palette } from '@primeng/themes';

// Generate color palettes from primary color
const primaryPalette = palette('#44355B');  // Deep Purple
const secondaryPalette = palette('#ECA72C'); // Warm Amber (complements purple)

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
    purple: {
      50: primaryPalette[50],
      100: primaryPalette[100],
      200: primaryPalette[200],
      300: primaryPalette[300],
      400: primaryPalette[400],
      500: primaryPalette[500],   // #44355B base
      600: primaryPalette[600],
      700: primaryPalette[700],
      800: primaryPalette[800],
      900: primaryPalette[900],
      950: primaryPalette[950],
    },
    amber: {
      50: secondaryPalette[50],
      100: secondaryPalette[100],
      200: secondaryPalette[200],
      300: secondaryPalette[300],
      400: secondaryPalette[400],
      500: secondaryPalette[500],  // #ECA72C base
      600: secondaryPalette[600],
      700: secondaryPalette[700],
      800: secondaryPalette[800],
      900: secondaryPalette[900],
      950: secondaryPalette[950],
    },
  },

  semantic: {
    // Set primary colors to custom purple palette
    primary: {
      50: '{purple.50}',
      100: '{purple.100}',
      200: '{purple.200}',
      300: '{purple.300}',
      400: '{purple.400}',
      500: '{purple.500}',
      600: '{purple.600}',
      700: '{purple.700}',
      800: '{purple.800}',
      900: '{purple.900}',
      950: '{purple.950}',
    },
    
    // Color scheme for light and dark modes
    colorScheme: {
      light: {
        primary: {
          color: '{primary.600}',
          contrastColor: '#ffffff',
          hoverColor: '{primary.700}',
          activeColor: '{primary.800}',
        },
        surface: {
          0: '#ffffff',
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
          0: '#ffffff',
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
            color: '#ffffff',
            hoverColor: '#ffffff',
            activeColor: '#ffffff',
            focusRing: {
              width: '0',
              style: 'none',
              color: 'transparent',
              offset: '0',
            },
          },
          secondary: {
            background: '{amber.500}',
            hoverBackground: '{amber.600}',
            activeBackground: '{amber.700}',
            borderColor: 'transparent',
            hoverBorderColor: 'transparent',
            activeBorderColor: 'transparent',
            color: '#ffffff',
            hoverColor: '#ffffff',
            activeColor: '#ffffff',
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
          secondary: {
            background: '{amber.400}',
            hoverBackground: '{amber.300}',
            activeBackground: '{amber.200}',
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
      headerCell: {
        background: '{primary.600}',
        borderColor: '{primary.700}',
        color: '#ffffff',
        hoverBackground: '{primary.700}',
        selectedBackground: '{primary.700}',
        hoverColor: '#ffffff',
        selectedColor: '#ffffff',
        gap: '0.5rem',
        padding: '1rem 1rem',
        focusRing: {
          width: '0',
          style: 'none',
          color: 'transparent',
          offset: '0',
        },
      },
      bodyCell: {
        borderColor: '{surface.200}',
        padding: '1rem 1rem',
      },
      colorScheme: {
        light: {
          headerCell: {
            background: '{primary.600}',
            borderColor: '{primary.700}',
            color: '#ffffff',
            hoverBackground: '{primary.700}',
            selectedBackground: '{primary.700}',
            hoverColor: '#ffffff',
            selectedColor: '#ffffff',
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
