export const BASE_URL = "http://127.0.0.1:8000";


export const GENERATE_QR_API = `${BASE_URL}/generate-qr` as const;

export const CHECK_EMAIL_API = `${BASE_URL}/check-email` as const;

export const LOGIN_API = `${BASE_URL}/login` as const;

export const LOGOUT_API = `${BASE_URL}/logout` as const;

export const CREATE_PASSWORD_API = `${BASE_URL}/create-password` as const;

export const FORGOT_PASSWORD_API = `${BASE_URL}/forgot-password` as const;

export const VALIDATE_OTP_API = `${BASE_URL}/validate-otp` as const;

export const VERIFY_TOKEN_API = `${BASE_URL}/verify-token` as const;
