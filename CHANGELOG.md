# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Security
- fix(auth): disable password autocomplete to prevent credential caching (by Claude, 2024-03-21)
  - Added autocomplete="off" to password field in login form
  - Addresses security vulnerability ID: 42057
  - Prevents browsers from automatically caching login credentials

- fix(security): enforce HTTPS and prevent cleartext credential transmission (by Claude, 2024-03-21)
  - Added security headers to enforce HTTPS and prevent downgrade attacks
  - Implemented HSTS (HTTP Strict Transport Security)
  - Added Content Security Policy to upgrade insecure requests
  - Added additional security headers (X-Content-Type-Options, X-Frame-Options, X-XSS-Protection)
  - Addresses security vulnerability ID: 26194
  - Ensures all credentials are transmitted over HTTPS 