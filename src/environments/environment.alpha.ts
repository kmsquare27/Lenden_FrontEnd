export const environment = {
  production: true,
  imageBaseUrl: 'https://alpha-admin-api.telecash.finance',
  baseUrl: 'https://alpha-admin-api.telecash.finance',
};

// Secret key functions - secrets are not stored in variables
export function getSecretKey(): string {
  return 'TELE_c@sh_123';
}

export function getKeyAlgorithm(): string {
  return 'AES';
}
