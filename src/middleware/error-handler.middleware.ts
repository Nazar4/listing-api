import { HTTP_STATUS, ERROR_CODES, createErrorResponse } from '../common/index.js';
import type { Next, ParameterizedContext } from 'koa';

export function createErrorHandlerMiddleware(): (
	ctx: ParameterizedContext,
	next: Next,
) => Promise<void> {
	return async (ctx: ParameterizedContext, next: Next): Promise<void> => {
		try {
			await next();
		} catch (error: unknown) {
			const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';

			console.error(`[Error] ${ctx.method} ${ctx.url}:`, error);

			ctx.status = HTTP_STATUS.INTERNAL_SERVER_ERROR;
			ctx.body = createErrorResponse(errorMessage, ERROR_CODES.INTERNAL_ERROR);
		}
	};
}
