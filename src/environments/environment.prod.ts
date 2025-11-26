export const environment = {
  production: true,
  imageBaseUrl: 'https://admin-api.len-den.com',
  baseUrl: 'https://admin-api.len-den.com',
};

export function getSecretKey(): string {
  return '@Es53Cr@7eK3y';
}

export function getKeyAlgorithm(): string {
  return 'AES';
}
