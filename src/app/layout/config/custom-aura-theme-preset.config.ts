// my-aura-full-preset.ts
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

// Custom preset extending Aura with full structure for all components
const AuraCustomPreset = definePreset(Aura, {
  primitive: {
    // optional override of base primitives like colors, spacing, borderRadius
    borderRadius: '0.5rem',
    fontFamily: "'Inter', sans-serif",
  },

  semantic: {
    // override of semantic color tokens and schemes
    primary: {
      50: '{teal.50}',
      100: '{teal.100}',
      200: '{teal.200}',
      300: '{teal.300}',
      400: '{teal.400}',
      500: '{teal.500}',
      600: '{teal.600}',
      700: '{teal.700}',
      800: '{teal.800}',
      900: '{teal.900}',
      950: '{teal.950}',
    },
    colorScheme: {
      light: {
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
        text: {
          color: '{surface.900}'
        },
        focusRing: {
          width: '2px',
          style: 'solid',
          color: '{primary.color}',
          offset: '2px'
        },
      },
      dark: {
        surface: {
          0: '#000000',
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
        text: {
          color: '{surface.100}'
        },
        focusRing: {
          width: '2px',
          style: 'solid',
          color: '{primary.color}',
          offset: '2px'
        },
      },
    },
  },

  components: {
    // === Input & Form Components ===
    autocomplete: {},
    cascadeselect: {},
    checkbox: {},
    colorpicker: {},
    datepicker: {},
    editor: {},
    floatlabel: {},
    iconfield: {},
    inputgroup: {},
    inputmask: {},
    inputnumber: {},
    inputotp: {},
    inputswitch: {},
    inputtext: {},
    listbox: {},
    multiselect: {},
    password: {},
    radiobutton: {},
    rating: {},
    select: {},
    selectbutton: {},
    slider: {},
    textarea: {},
    toggleswitch: {},
    treeselect: {},

    // === Button Components ===
    button: {},
    speeddial: {},
    splitbutton: {},

    // === Data Components ===
    dataview: {},
    orderlist: {},
    orgchart: {},
    paginator: {},
    picklist: {},
    table: {},
    timeline: {},
    tree: {},
    treetable: {},
    virtualscroller: {},

    // === Panel Components ===
    accordion: {},
    divider: {},
    fieldset: {},
    panel: {},
    scrollpanel: {},
    splitter: {},
    stepper: {},
    tabs: {},
    toolbar: {},

    // === Overlay Components ===
    confirmpopup: {},
    dialog: {},
    drawer: {},
    dynamicdialog: {},
    overlaypanel: {},
    popover: {},
    tooltip: {},

    // === File Components ===
    fileupload: {},

    // === Menu Components ===
    breadcrumb: {},
    contextmenu: {},
    dock: {},
    menu: {},
    menubar: {},
    megamenu: {},
    panelmenu: {},
    steps: {},
    tieredmenu: {},

    // === Chart Components ===
    chartjs: {},

    // === Message Components ===
    message: {},
    toast: {},

    // === Media Components ===
    carousel: {},
    galleria: {},
    image: {},
    imagecompare: {},

    // === Misc Components ===
    animateonscroll: {},
    autofocus: {},
    avatar: {},
    badge: {},
    blockui: {},
    chip: {},
    focustrap: {},
    fluid: {},
    inplace: {},
    metergroup: {},
    scrolltop: {},
    skeleton: {},
    progressbar: {},
    progressspinner: {},
    ripple: {},
    styleclass: {},
    tag: {},
    terminal: {},
  },
});

export default AuraCustomPreset;
