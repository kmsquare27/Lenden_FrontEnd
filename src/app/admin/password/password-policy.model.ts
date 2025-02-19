export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumber: boolean;
  requireSpecialChar: boolean;
  passwordHistoryLimit: number;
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
