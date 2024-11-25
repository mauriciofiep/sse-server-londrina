// src/interfaces/auth.ts

export interface LoginResponseData {
  data: {
    token: string;
  };
  message?: string;
}

export interface ForgotPasswordResponseData {
  message?: string;
}

export interface VerifyEmailResponseData {
  message?: string;
}

export interface ResetPasswordResponseData {
  message?: string;
}

export interface SendEmailVerificationNotificationResponseData {
  message?: string;
}
