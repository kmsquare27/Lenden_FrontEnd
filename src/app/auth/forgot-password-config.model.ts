// reset-password-config.model.ts
export interface ResetPasswordConfigResponse {
  responseCode: string;
  responseMessage: string;
  data: ResetPasswordConfig;
  authUrl: string | null;
}

export interface ResetPasswordConfig {
  captchaEnabled: boolean;
  otpLength: number;
  otpExpirationTimeInMin: number;
  securityQuestionExpirationTimeInMin: number;
}
