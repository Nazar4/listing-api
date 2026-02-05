export const HTTP_STATUS = {
	OK: 200,
	CREATED: 201,
	BAD_REQUEST: 400,
	NOT_FOUND: 404,
	INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_CODES = {
	VALIDATION_ERROR: 'VALIDATION_ERROR',
	NOT_FOUND: 'NOT_FOUND',
	INTERNAL_ERROR: 'INTERNAL_ERROR',
	DATABASE_ERROR: 'DATABASE_ERROR',
} as const;

export const PORT = 3000;

export const STATISTICS_EVENT_TYPES = {
	LISTING_VIEW: 'listing_view',
	PHONE_VIEW: 'phone_view',
} as const;

export type StatisticsEventType =
	(typeof STATISTICS_EVENT_TYPES)[keyof typeof STATISTICS_EVENT_TYPES];
