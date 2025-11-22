#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Read environment variables from OS
const production = process.env.NG_PRODUCTION === 'true';
const imageBaseUrl = process.env.NG_IMAGE_BASE_URL || 'https://dev-admin-api.telecash.finance';
const baseUrl = process.env.NG_BASE_URL || 'https://dev-admin-api.telecash.finance';
const secretKey = process.env.NG_SECRET_KEY || 'TELE_c@sh_123';
const keyAlgorithm = process.env.NG_KEY_ALGORITHM || 'AES';

// Template for environment file
const environmentTemplate = `// This file is auto-generated during build time from OS environment variables
// Do not edit manually - it will be overwritten

export const environment = {
  production: ${production},
  imageBaseUrl: '${imageBaseUrl}',
  baseUrl: '${baseUrl}',
};

// Secret key functions - secrets are not stored in variables
export function getSecretKey(): string {
  return '${secretKey}';
}

export function getKeyAlgorithm(): string {
  return '${keyAlgorithm}';
}
`;

// Write the environment file - go up one level from scripts folder to project root
const envPath = path.join(__dirname, '..', 'src', 'environments', 'environment.ts');
fs.writeFileSync(envPath, environmentTemplate);

console.log('Environment file generated successfully with OS environment variables');
console.log('Production:', production);
console.log('Base URL:', baseUrl);
console.log('Image Base URL:', imageBaseUrl);
