export const BASE_URL = "https://wellness-backend-13yq.onrender.com";

// export const BASE_URL = "https://p3xrdbfz-8000.inc1.devtunnels.ms";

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

export const getClientsOfTrainer = (
  trainerId: number | null,
  categoryBoolean: number | null
) => {
  return `${BASE_URL}/trainer/customers?trainerId=${trainerId}&personalTraining=${categoryBoolean}`;
};

export const CREATE_WORKOUT_PLAN = `${BASE_URL}/trainer/workout-plan/create`;

export const UPDATE_WORKOUT_PLAN = `${BASE_URL}/trainer/workout-plan`;

export const GET_WORKOUT_PLAN_INFO_API = `${BASE_URL}/trainer/workout-plan/details`;

export const GET_FILTERED_WORKOUT_PLAN = `${BASE_URL}/trainer/workout-plans`;

export const DELETE_WORKOUT_PLAN_API = `${BASE_URL}/trainer/workout-plan`;

export const CREATE_METRIC_API = `${BASE_URL}/metrics`;

export const GET_METRIC_FEATURES_API = `${BASE_URL}/metric-fields`;

export const GET_UNITS_API = `${BASE_URL}/metric-units`;

export const UPDATE_METRIC_API = `${BASE_URL}/metrics`;

export const GET_METRIC_INFO_API = `${BASE_URL}/metrics`;

export const GET_ALL_METRICS_API = `${BASE_URL}/metrics`;

export const DELETE_METRIC_API = `${BASE_URL}/metrics`;

export const GET_SEARCHED_METRIC = `${BASE_URL}/metrics/search/by-name`;

export const GET_LEAD_SOURCES = `${BASE_URL}/lead-sources`;

export const GET_BRANCHES_LIST = `${BASE_URL}/branches/list`;

export const CREATE_NEW_LEAD = `${BASE_URL}/leads/create`;

export const GET_LEAD_DETAILS = `${BASE_URL}/leads/details`;

export const UPDATE_LEAD = `${BASE_URL}/leads`;

export const GET_LEADS = `${BASE_URL}/leads`;

export const GET_FUNNEL_STAGES = `${BASE_URL}/funnel-stages`;

export const GET_ENTITIES = `${BASE_URL}/entities`;

export const CREATE_FUNNEL_STAGE = `${BASE_URL}/funnel-stages/create`;

export const GET_FUNNEL_STAGE_INFO = `${BASE_URL}/funnel-stages/details`;

export const UPDATE_FUNNEL_STAGE = `${BASE_URL}/funnel-stages/update`;

export const getChecklistItemsOfStage = (stageId: number | null) => {
  return `${BASE_URL}/funnel-stages/${stageId}/checklists`;
};

export const GET_GOODIES_LIST = `${BASE_URL}/goodies/list`;

export const CREATE_GOODY = `${BASE_URL}/goodies/create`;

export const GET_GOODY_BY_ID = `${BASE_URL}/goodies`;

export const UPDATE_GOODY = `${BASE_URL}/goodies/update`;

export const GET_CRM_FEATURES = `${BASE_URL}/crm-features`;

export const UPDATE_CRM_FEATURE = `${BASE_URL}/crm-feature/update`;

export const GET_PRICING_PLANS = `${BASE_URL}/offer-plans/list`;

export const CREATE_PRICING_PLAN = `${BASE_URL}/offer-plan/create`;

export const GET_PRICING_PLAN_INFO = `${BASE_URL}/offer-plan`;

export const UPDATE_PRICING_PLAN = `${BASE_URL}/offer-plan/update`;

export const DELETE_PRICING_PLAN = `${BASE_URL}/offer-plan/delete`;

export const GET_CRM_STATS = `${BASE_URL}/crm-stats`;

export const GET_OFFER_DISCUSSED = `${BASE_URL}/offer-discussed`;

export const CREATE_OFFER_DISCUSSED = `${BASE_URL}/offer-discussed`;

export const AUTO_GENERATE_OFFER = `${BASE_URL}/offer/auto-generate`;

export const GET_LOST_REASONS = `${BASE_URL}/lost-reasons`;

export const GET_SUCCESS_RECOVERY_RATE = `${BASE_URL}/lost-leads/success-recovery`;

export const GET_STAGE_WISE_LOSS = (month: any, year: any) => {
  return `${BASE_URL}/lost-leads/stage-wise?month=${month}&year=${year}`;
};

export const REPHRASE_TEXT = `${BASE_URL}/leads/paraphrase`;

export const GET_LEAD_SUMMARY_API = `${BASE_URL}/leads/metrics/lead-summary`;

export const GET_CONVERSION_RATE_API = `${BASE_URL}/leads/metrics/conversion-rate`;

export const GET_CALLS_SUMMARY_API = `${BASE_URL}/leads/metrics/calls-summary`;

export const GET_ENGAGEMENT_SUMMARY_API = `${BASE_URL}/leads/metrics/engagement-summary`;

export const GET_MONTHLY_TARGET_PERFORMANCE = `${BASE_URL}/leads/metrics/monthly-target-performance`;

export const GET_WINBACK_RATE_API = `${BASE_URL}/lost-leads/winback-rate`;

export const GET_LOST_REASONS_COUNT = `${BASE_URL}/lost-reasons/count/1`;

export const LOST_LEADS_SUMMARY = `${BASE_URL}/lost-leads/lost-summary/1`;

export const GET_ENGAGEMENT_METRICS_API = `${BASE_URL}/engagement-metrics/re-engagement-items`;

export const GET_LOST_CUSTOMER_REPEAT_RATE = `${BASE_URL}/lost-leads/lost-repeat-metrics/1`;

export const ACTIVE_INDEX_API = `${BASE_URL}/post-payment/metrics/activity-index`;

export const ATTENDANCE_DISTRIBUTION_API = `${BASE_URL}/post-payment/metrics/attendance-distribution`;

export const ENGAGEMENT_METRICS_API = `${BASE_URL}/post-payment/metrics/engagement`;

export const PERSONAL_TRAINING_METRICS_API = `${BASE_URL}/post-payment/metrics/pt-key-metrics`;

export const GYM_FOOTFALL_HEATMAP_API = `${BASE_URL}/post-payment/metrics/attendance-heatmap`;

export const POST_PAYMENT_MEMBERS_LIST_API = `${BASE_URL}/post-payment/members/list`;

export const getPaymentHistoryApi = (userId: string) => {
  return `${BASE_URL}/post-payment/members/${userId}/payment-history`;
};

export const getMemberActivityApi = (userId: string) =>
  `${BASE_URL}/post-payment/members/${userId}/activity`;

export const getRenewalsHistoryApi = (userId: string) =>
  `${BASE_URL}/post-payment/members/${userId}/renewals-history`;

export const getEngagementMetricsApi = (userId: string) =>
  `${BASE_URL}/post-payment/members/${userId}/engagement-metrics`;

export const getAttendanceDistributionApi = (userId: string) =>
  `${BASE_URL}/post-payment/members/${userId}/attendance-distribution`;

export const CREATE_FEEDBACK_FORM_API = `${BASE_URL}/post-payment/feedback-form/create`;

export const GENERATE_FEEDBACK_QUESTIONS_API = `${BASE_URL}/post-payment/feedback/generate-questions`;

export const REGENERATE_FEEDBACK_QUESTION_API = `${BASE_URL}/post-payment/feedback/regenerate-question`;

export const GET_FEEDBACK_FORMS_API = `${BASE_URL}/post-payment/feedback-form/list`;

export const get_feedback_form_details_api = (id: number, branchId: number) =>
  `${BASE_URL}/post-payment/feedback-form/${id}?branchId=${branchId}`;

export const update_feedback_form_api = (id: number) =>
  `${BASE_URL}/post-payment/feedback-form/update/${id}`;

export const delete_feedback_form_api = (id: number, branchId: number) =>
  `${BASE_URL}/post-payment/feedback-form/delete/${id}?branchId=${branchId}`;

export const GET_PT_RECIPIENT_OPTIONS_API = `${BASE_URL}/post-payment/feedback/pt-recipient-options`;

export const GET_GT_RECIPIENT_OPTIONS_API = `${BASE_URL}/post-payment/feedback/gt-recipient-options`;

export const GET_CLASSES_RECIPIENT_OPTIONS_API = `${BASE_URL}/post-payment/feedback/classes-recipient-options`;

export const GET_ENGAGEMENT_RECIPIENT_OPTIONS_API = `${BASE_URL}/post-payment/feedback/engagement-recipient-options`;

export const GET_FEEDBACK_RESPONSES_API = `${BASE_URL}/post-payment/feedback/responses`;

export const getPtSessionSummaryApi = (userId: string) =>
  `${BASE_URL}/post-payment/members/${userId}/pt-session-summary`;

export const getPtUpcomingSessionsApi = (userId: string) =>
  `${BASE_URL}/post-payment/members/${userId}/pt-upcoming-sessions`;

export const getPtRenewalHistoryApi = (userId: string) =>
  `${BASE_URL}/post-payment/members/${userId}/pt-renewal-history`;

export const getPtCancellationRateApi = (userId: string) =>
  `${BASE_URL}/post-payment/members/${userId}/pt-cancellation-rate`;

export const GET_FEEDBACK_OVERVIEW_API = `${BASE_URL}/post-payment/feedback/analytics/overview`;

export const GET_FEEDBACK_BY_SERVICE_API = `${BASE_URL}/post-payment/feedback/analytics/by-service`;

export const GET_RATING_DISTRIBUTION_API = `${BASE_URL}/post-payment/feedback/analytics/rating-distribution`;

export const GET_SENTIMENT_ANALYSIS_API = `${BASE_URL}/post-payment/feedback/analytics/sentiment`;

export const GET_SENTIMENT_COUNTS_API = `${BASE_URL}/post-payment/feedback/analytics/sentiment-counts`;

export const GET_CATEGORY_WISE_RATINGS_API = `${BASE_URL}/post-payment/feedback/analytics/category-wise`;

export const get_service_types_with_categories_api = (branchId: number) =>
  `${BASE_URL}/post-payment/services/types-with-categories?branchId=${branchId}`;

export const get_service_types_api = (branchId: number, moduleType: string) =>
  `${BASE_URL}/post-payment/services/types?branchId=${branchId}&moduleType=${moduleType}`;

export const update_service_type_api = (serviceTypeId: number) =>
  `${BASE_URL}/post-payment/services/types/${serviceTypeId}`;

export const update_service_type_info_api = (serviceTypeId: number) =>
  `${BASE_URL}/post-payment/services/types/${serviceTypeId}/info`;

export const update_feedback_threshold_api = (serviceTypeId: number) =>
  `${BASE_URL}/post-payment/services/types/${serviceTypeId}/thresholds`;

export const GET_APPROVED_OFFER_LIST_API = `${BASE_URL}/offers/list/approved`;

export const GET_OFFERS_UTILIZATION_API = `${BASE_URL}/offers/offers/utilization`;

export const CREATE_OFFER_RULE_API = `${BASE_URL}/offer-rules/create`;

export const CREATE_OFFER_CODE_API = `${BASE_URL}/offers/create`;

export const offers_rule = (ruleId: number) =>
  `${BASE_URL}/offers/rules/${ruleId}`;

export const GET_OFFERS_LIST_API = `${BASE_URL}/offers/list`;

export const GENERATE_OFFER_CODE_API = `${BASE_URL}/offers/generate-offer`;

export const GET_TARGET_AUDIENCE_API = `${BASE_URL}/offers/service-type/target-audiences`;

export const GET_OFFERS_METRICS_BASE_API = `${BASE_URL}/offers/metrics/basic`;

export const GET_OFFERS_METRICS_PRE_SALES = `${BASE_URL}/offers/metrics/pre-sales`;

export const GET_OFFERS_METRICS_MEMBERSHIP_RENEWAL =  `${BASE_URL}/offers/metrics/offers/membership-renewal`;

export const GET_OFFERS_METRICS_PT_SUBSCRIPTION =   `${BASE_URL}/offers/metrics/pt-subscription`;

export const GET_OFFERS_METRICS_PT_RENEWAL =   `${BASE_URL}/offers/metrics/pt-renewal`;

export const GET_OFFERS_METRICS_CLASS_BOOKING =   `${BASE_URL}/offers/metrics/class-booking`;

export const GET_VENDOR_ITEMS_API = `${BASE_URL}/vendor-management/vendor-items/list`;

export const CREATE_VENDOR_ITEM_API = `${BASE_URL}/vendor-management/vendor-items/create`;

export const UPDATE_VENDOR_ITEM_API = `${BASE_URL}/vendor-management/vendor-items/update`;

export const DELETE_VENDOR_ITEM_API = `${BASE_URL}/vendor-management/vendor-items/delete`;

export const GET_VENDOR_EQUIPMENTS_API = `${BASE_URL}/vendor-management/vendor-equipment/list`;

export const CREATE_VENDOR_EQUIPMENT_API = `${BASE_URL}/vendor-management/vendor-equipment/create`;

export const UPDATE_VENDOR_EQUIPMENT_API = `${BASE_URL}/vendor-management/vendor-equipment/update`;

export const DELETE_VENDOR_EQUIPMENT_API = `${BASE_URL}/vendor-management/vendor-equipment/delete`;

export const GET_INVENTORY_ITEMS_API = `${BASE_URL}/inventory/promo-inv/promo-items/list`;

export const CREATE_INVENTORY_ITEM_API = `${BASE_URL}/inventory/promo-inv/create`;

export const UPDATE_INVENTORY_ITEM_API = `${BASE_URL}/inventory/promo-inv/update`;

export const DELETE_INVENTORY_ITEM_API = `${BASE_URL}/inventory/promo-inv/delete`;

export const GET_INVENTORY_ISSUED_ITEMS_API = `${BASE_URL}/inventory/promo-inv/promo-issues/list`;

export const GET_MOST_ISSUED_ITEMS_API = `${BASE_URL}/inventory/promo-inv/analytics/most-issued-items`;

export const GET_ITEM_USAGE_BY_SERVICE_API = `${BASE_URL}/inventory/promo-inv/analytics/item-usage-by-service`;

export const GET_STOCK_USAGE_OVER_TIME_API = `${BASE_URL}/inventory/promo-inv/analytics/stock-usage-over-time`;

export const GET_INVENTORY_EQUIPMENTS_API = `${BASE_URL}/inventory/ops-inv/equipment/list`;

export const CREATE_INVENTORY_EQUIPMENT_API = `${BASE_URL}/inventory/ops-inv/create`; 

export const UPDATE_INVENTORY_EQUIPMENT_API = `${BASE_URL}/inventory/ops-inv/update`;

export const DELETE_INVENTORY_EQUIPMENT_API = `${BASE_URL}/inventory/ops-inv/delete`;

export const GET_INVENTORY_ISSUED_EQUIPMENTS_API = `${BASE_URL}/inventory/ops-inv/issue/list`;

export const GET_EQUIPMENT_RATINGS_API = `${BASE_URL}/inventory/promo-inv/analytics/stock-usage-over-time`;

export const GET_MAINTENANCE_COSTS_API = `${BASE_URL}/inventory/ops-inv/analytics/maintenance-cost-over-months`;

export const GET_EQUIPMENT_CONDITION_STATUS_API = `${BASE_URL}/inventory/ops-inv/analytics/equipment-condition-status`;

export const CREATE_SURVEY_API = `${BASE_URL}/survey-management/survey/create`;

export const GET_SURVEY_AUDIENCE_API = `${BASE_URL}/survey-management/survey/audiences`;

export const GET_SURVEY_CATEGORIES_API = `${BASE_URL}/survey-management/survey/categories`;

export const GENERATE_SURVEY_QUESTIONS_API = `${BASE_URL}/survey-management/survey/generate-questions`;

export const REGENERATE_SURVEY_QUESTION_API = `${BASE_URL}/survey-management/survey/regenerate-question`;

export const GET_SURVEY_RESPONSES_API = `${BASE_URL}/survey-management/survey/responses`;

export const GET_ACTIVE_SURVEYS_API = `${BASE_URL}/survey-management/survey/list`;

export const DELETE_SURVEY_API = `${BASE_URL}/survey-management/survey/delete`;

export const GET_SURVEY_TREND_API = `${BASE_URL}/survey-management/survey/survey-trend`;

export const GET_SURVEY_OVERVIEW_API = `${BASE_URL}/survey-management/survey/analytics/overview`;

export const GET_SURVEY_CONFIDENCE_DISTRIBUTION_API = `${BASE_URL}/survey-management/survey/analytics/confidence-distribution`;

export const GET_INVENTORY_SETTINGS_API = `${BASE_URL}/inventory/settings`;

export const CREATE_INVENTORY_SETTINGS_API = `${BASE_URL}/inventory/settings/create`;

export const updateInventorySettingsApi = (branchId: number | string) => {
  return `${BASE_URL}/inventory/settings/update/${branchId}`;
};

export const CREATE_PRODUCT_MASTER_API = `${BASE_URL}/product/master/create`;

export const updateProductMasterApi = (productId: number) =>
  `${BASE_URL}/product/master/update/${productId}`;

export const CREATE_VENDOR_API = `${BASE_URL}/vendor/create`;

export const updateVendorApi = (vendorId: number) =>
  `${BASE_URL}/vendor/update/${vendorId}`;

export const updateVendorProductApi = (productId: number) =>
  `${BASE_URL}/vendor/product/update/${productId}`;

export const GET_VENDOR_LIST_API = `${BASE_URL}/vendor/list`;

export const GET_VENDOR_PRODUCTS_API = `${BASE_URL}/vendor/products`;

export const getProductMasterApi = (entityId: number) =>
  `${BASE_URL}/product/master/${entityId}/all`;

export const createVendorProductApi = (vendorId: number) =>
  `${BASE_URL}/vendor/product/create/${vendorId}`;

export const CREATE_ORDER_API = `${BASE_URL}/management/orders/create`;
export const GET_ALL_ORDERS_API = `${BASE_URL}/management/orders/all`;

export const updateOrderApi = (orderId: string | number) =>
  `${BASE_URL}/management/orders/update/${orderId}`;

export const getOrderByIdApi = (orderId: string | number) =>
  `${BASE_URL}/management/orders/${orderId}`;

export const GET_VENDOR_ORDER_PERFORMANCE_API = `${BASE_URL}/vendor/dashboard/order-performance`;

export const GET_VENDOR_PERFORMANCE_API = `${BASE_URL}/vendor/dashboard/vendor-performance`;

export const GET_VENDOR_PRODUCT_ORDER_VOLUME_API = `${BASE_URL}/vendor/dashboard/product-order-volume`;

export const GET_VENDOR_PRICE_COMPARISON_API = `${BASE_URL}/vendor/dashboard/price-comparison`;

export const GET_VENDOR_PRICE_FLUCTUATION_API = `${BASE_URL}/vendor/dashboard/price-fluctuation`;

export const GET_VENDOR_SCORECARD_API = `${BASE_URL}/vendor/dashboard/vendor-scorecard`;