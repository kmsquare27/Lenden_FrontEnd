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
export interface VerifyCodeResponse {
  responseCode: string;
  responseMessage: string;
  data: {
    sessionKey: string;
    securityQuestions: {
      [key: string]: string;
    };
  };
  authUrl: string | null;
}

export interface SecurityQuestionPayload {
  sessionKey: string;
  dateOfBirth?: string;
  phoneNumber?: string;
}
export interface UpdatePasswordPayload {
  password: string;
  confirmPassword: string;
  sessionKey: string;
}
