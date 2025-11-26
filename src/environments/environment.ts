export const environment = {
  production: false,  
  imageBaseUrl: 'https://dev-admin-api.len-den.com',
  baseUrl: 'https://dev-admin-api.len-den.com',
};

export function getSecretKey(): string {
  return '@Es53Cr@7eK3y';
}

export function getKeyAlgorithm(): string {
  return 'AES';
}
