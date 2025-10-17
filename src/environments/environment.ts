export const environment = {
  production: false,
  imageBaseUrl: 'https://dev-admin-api.telecash.finance',
  baseUrl: 'https://dev-admin-api.telecash.finance',
};

export function getSecretKey(): string {
  return 'TELE_c@sh_123';
}

export function getKeyAlgorithm(): string {
  return 'AES';
}
