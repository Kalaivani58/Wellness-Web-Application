export const BASE_URL = "http://127.0.0.1:8000";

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

export const NOTIFICATION_API = `${BASE_URL}/notifications`;

export const getClientsApi = (trainerId: number | null) => {
  return `${BASE_URL}/trainer/${trainerId}/clients`;
};

export const getTrainerScheduleApi = (trainerId: number | null) => {
  return `${BASE_URL}/trainer/${trainerId}/schedules`;
};

export const GET_SESSION_TYPES = `${BASE_URL}/session-types`;

export const GET_WORKOUT_SUB_CATEGORIES = `${BASE_URL}/library/sub-categories`;

export const WORKOUT_API = `${BASE_URL}/library/workouts`;

export const GET_WORKOUT_INFO_API = `${BASE_URL}/library/workouts/details`;

export const DELETE_WORKOUT_API = `${BASE_URL}/library/workouts/delete`;

export const CREATE_WORKOUT_API = `${BASE_URL}/library/workouts/upload`;

export const UPDATE_WORKOUT_API = `${BASE_URL}/library/workouts/edit`;

export const SEARCH_WORKOUT_API = `${BASE_URL}/library/workouts/search`;

export const getClientsOfTrainer = (trainerId: number | null, categoryBoolean:number | null) => {
  
  return `${BASE_URL}/trainer/customers?trainerId=${trainerId}&personalTraining=${categoryBoolean}`;
};

export const CREATE_WORKOUT_PLAN = `${BASE_URL}/trainer/workout-plan/create`;

export const UPDATE_WORKOUT_PLAN = `${BASE_URL}/trainer/workout-plan`;

export const GET_WORKOUT_PLAN_INFO_API = `${BASE_URL}/trainer/workout-plan/details`;

export const GET_FILTERED_WORKOUT_PLAN = `${BASE_URL}/trainer/workout-plans`;

export const DELETE_WORKOUT_PLAN_API = `${BASE_URL}/trainer/workout-plan`;