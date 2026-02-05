export interface SuccessResponse<T> {
	readonly success: true;
	readonly data: T;
}

export interface ErrorResponse {
	readonly success: false;
	readonly error: {
		readonly message: string;
		readonly code: string;
	};
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

export function createSuccessResponse<T>(data: T): SuccessResponse<T> {
	return {
		success: true,
		data,
	};
}

export function createErrorResponse(message: string, code: string): ErrorResponse {
	return {
		success: false,
		error: {
			message,
			code,
		},
	};
}
