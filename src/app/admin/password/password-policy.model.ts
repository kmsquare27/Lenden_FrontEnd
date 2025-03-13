export interface PasswordPolicy {
  platformType: number;
  maxRepeatPasswords: number;
  minPasswordChangePeriod: number;
  failedAttemptsAllowed: number;
  isActive: boolean;
  maxPasswordLength: number;
  minPasswordLength: number;
}
export interface PasswordRestriction {
  minLength: number;
  maxLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumber: boolean;
  requireSpecialChar: boolean;
}
export interface RestrictedPassword {
  password: string;
  platformType: number;
  active: boolean;
  createdBy: string;
  createdDate: string;
}
