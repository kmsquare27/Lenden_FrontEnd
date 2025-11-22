// Flat ESLint configuration (CommonJS) for Angular + TypeScript + Templates
// - CommonJS only (no "type":"module" required)
// - Parses Angular templates with @angular-eslint/template-parser
// - Import/Prettier rules downgraded to warnings

const js = require('@eslint/js');
const tsPlugin = require('@typescript-eslint/eslint-plugin');
const tsParser = require('@typescript-eslint/parser');
const angular = require('@angular-eslint/eslint-plugin');
const angularTemplate = require('@angular-eslint/eslint-plugin-template');
const angularTemplateParser = require('@angular-eslint/template-parser');
const prettierPlugin = require('eslint-plugin-prettier');
const importPlugin = require('eslint-plugin-import');
const globals = require('globals');

module.exports = [
    // Base JS recommended
    js.configs.recommended,

    // Node/CommonJS config files (no ESM requirement)
    {
        files: ['*.config.js', '*.config.cjs', 'karma.conf.js', 'scripts/**/*.js'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: { ...globals.node },
        },
        rules: {
            // Avoid red flags on globals in config scripts
            'no-undef': 'off',
        },
    },

    // TypeScript/Angular source files
    {
        files: ['src/**/*.ts'],
        ignores: ['dist/**', 'node_modules/**', 'projects/**', 'src/assets/**'],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                project: ['./tsconfig.json'],
                sourceType: 'module',
                ecmaVersion: 'latest',
            },
            globals: {
                ...globals.browser,
                ...globals.node,
            },
        },
        plugins: {
            '@typescript-eslint': tsPlugin,
            '@angular-eslint': angular,
            import: importPlugin,
            prettier: prettierPlugin,
        },
        rules: {
            // Recommended from TS + Angular
            ...tsPlugin.configs.recommended.rules,
            ...angular.configs.recommended.rules,

            // Angular naming conventions (adjust prefix if needed)
            '@angular-eslint/directive-selector': [
                'error',
                { type: 'attribute', prefix: 'app', style: 'camelCase' },
            ],
            '@angular-eslint/component-selector': [
                'error',
                { type: 'element', prefix: 'app', style: 'kebab-case' },
            ],

            // Project preferences
            '@angular-eslint/no-output-on-prefix': 'warn',
            '@angular-eslint/prefer-standalone': 'off',
            '@angular-eslint/prefer-inject': 'off',

            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
            '@typescript-eslint/no-empty-function': 'warn',
            '@typescript-eslint/no-inferrable-types': 'off',

            'no-console': ['warn', { allow: ['warn', 'error'] }],
            'no-debugger': 'warn',
            'no-empty': 'warn',
            'prefer-const': 'error',
            'no-var': 'error',
            // Normalize to LF; kept as warn to avoid blocking commits
            'linebreak-style': ['warn', 'unix'],

            // Import rules as warnings (per request)
            'import/order': [
                'warn',
                {
                    groups: [
                        'builtin',
                        'external',
                        'internal',
                        ['parent', 'sibling', 'index'],
                        'object',
                        'type',
                    ],
                    'newlines-between': 'always',
                    alphabetize: { order: 'asc', caseInsensitive: true },
                },
            ],
            'import/newline-after-import': 'warn',
            'import/no-duplicates': 'warn',

            // Prettier as warning to not block commits
            'prettier/prettier': 'warn',
        },
    },

    // Test files
    {
        files: ['**/*.spec.ts'],
        languageOptions: {
            globals: { ...globals.jasmine },
        },
        rules: {
            'no-console': 'off',
        },
    },

    // Angular HTML templates
    {
        files: ['src/app/**/*.html'],
        ignores: ['dist/**', 'node_modules/**', 'projects/**', 'src/assets/**', 'src/index.html'],
        languageOptions: {
            // Critical: ensure templates are parsed by Angular template parser
            parser: angularTemplateParser,
        },
        plugins: {
            '@angular-eslint/template': angularTemplate,
            prettier: prettierPlugin,
        },
        rules: {
            ...angularTemplate.configs.recommended.rules,
            ...angularTemplate.configs.accessibility.rules,

            // Disable label association requirement per project preference
            '@angular-eslint/template/label-has-associated-control': 'off',
            // Disabled per project preference (handled manually in UI components)
            '@angular-eslint/template/click-events-have-key-events': 'off',
            '@angular-eslint/template/interactive-supports-focus': 'off',

            '@angular-eslint/template/no-negated-async': 'error',
            '@angular-eslint/template/use-track-by-function': 'warn',

            // Formatting as warning
            'prettier/prettier': 'warn',
        },
    },
];
