// Flat ESLint configuration for ESLint v9
// Migrated from legacy .eslintrc.json
// Uses Angular ESLint + TypeScript + Prettier integration

import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import angular from '@angular-eslint/eslint-plugin';
import angularTemplate from '@angular-eslint/eslint-plugin-template';
import prettierPlugin from 'eslint-plugin-prettier';
import importPlugin from 'eslint-plugin-import';
import globals from 'globals';

export default [
    // Base JS recommended rules
    js.configs.recommended,
    // TypeScript files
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
            // TypeScript recommended rules
            ...tsPlugin.configs.recommended.rules,
            // Angular recommended rules
            ...angular.configs.recommended.rules,
            // Project specific rules
            '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'app', style: 'camelCase' }],
            '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'app', style: 'kebab-case' }],
            // Allow legacy outputs with on- prefix as warnings (can tighten later)
            '@angular-eslint/no-output-on-prefix': 'warn',
            // Prefer standalone components/directives/pipes (Angular 15+)
            '@angular-eslint/prefer-standalone': 'warn',
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
            '@typescript-eslint/no-empty-function': 'warn',
            '@typescript-eslint/no-inferrable-types': 'off',
            'no-console': ['warn', { allow: ['warn', 'error'] }],
            'no-debugger': 'warn',
            'no-empty': 'warn',
            'prefer-const': 'error',
            'no-var': 'error',
            "@angular-eslint/prefer-inject": [
                "off"
            ],
            // Import organization
            'import/order': [
                'error',
                {
                    groups: ['builtin', 'external', 'internal', ['parent', 'sibling'], 'index', 'object', 'type'],
                    pathGroups: [
                        { pattern: '@angular/**', group: 'external', position: 'before' },
                        { pattern: 'primeng/**', group: 'external', position: 'after' },
                        { pattern: 'src/**', group: 'internal', position: 'after' },
                    ],
                    pathGroupsExcludedImportTypes: ['builtin'],
                    'newlines-between': 'never',
                    alphabetize: { order: 'asc', caseInsensitive: true },
                },
            ],
            'import/newline-after-import': 'error',
            'import/no-duplicates': 'error',
            // Prettier formatting enforcement
            'prettier/prettier': 'warn',
        },
    },
    // Jasmine/Karma test files
    {
        files: ['**/*.spec.ts'],
        languageOptions: {
            globals: {
                ...globals.jasmine,
            },
        },
        rules: {
            'no-console': 'off',
        },
    },
    // HTML Angular templates
    {
        files: ['src/app/**/*.html'],
        ignores: ['dist/**', 'node_modules/**', 'projects/**', 'src/assets/**', 'src/index.html'],
        plugins: {
            '@angular-eslint/template': angularTemplate,
            prettier: prettierPlugin,
        },
        rules: {
            ...angularTemplate.configs.recommended.rules,
            ...angularTemplate.configs.accessibility.rules,
            '@angular-eslint/template/no-negated-async': 'error',
            '@angular-eslint/template/use-track-by-function': 'warn',
            'prettier/prettier': 'warn',
        },
    },
];
