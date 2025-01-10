export const BASE_URL = "http://127.0.0.1:8000";

// export const BASE_URL = "https://lkw8xdxb-8000.inc1.devtunnels.ms";

export const GENERATE_QR_API = `${BASE_URL}/generate-qr`;

export const CHECK_EMAIL_API = `${BASE_URL}/check-email`;

export const LOGIN_API = `${BASE_URL}/login`;

export const LOGOUT_API = `${BASE_URL}/logout`;

export const CREATE_PASSWORD_API = `${BASE_URL}/create-password`;

export const FORGOT_PASSWORD_API = `${BASE_URL}/forgot-password`;

export const VALIDATE_OTP_API = `${BASE_URL}/validate-otp`;

export const VERIFY_TOKEN_API = `${BASE_URL}/verify-token`;

export const CREATE_SESSION_API = `${BASE_URL}/trainer/create-session`;

export const CHECK_AVAILABILITY_API = `${BASE_URL}/trainer/availability`;


export const getClientsApi = (userId: number | null) => {
    return `${BASE_URL}/trainer/${userId}/clients`;
  }; 

export const getTrainerScheduleApi = (userId: number | null) => {
    return `${BASE_URL}/trainer/${userId}/schedules`;
  };  

export const GET_SESSION_TYPES = `${BASE_URL}/session-types`;
