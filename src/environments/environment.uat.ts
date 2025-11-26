export const environment = {
  production: true,
  imageBaseUrl: 'https://alpha-admin-api.len-den.com',
  baseUrl: 'https://alpha-admin-api.len-den.com',
};

// Secret key functions - secrets are not stored in variables
export function getSecretKey(): string {
  return '@Es53Cr@7eK3y';
}

export function getKeyAlgorithm(): string {
  return 'AES';
}
