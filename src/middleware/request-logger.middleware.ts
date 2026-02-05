import crypto from 'node:crypto';
import type { Next, ParameterizedContext } from 'koa';

export function createRequestLoggerMiddleware(): (
	ctx: ParameterizedContext,
	next: Next,
) => Promise<void> {
	return async (ctx: ParameterizedContext, next: Next): Promise<void> => {
		const requestId = crypto.randomUUID();

		const startTime = Date.now();

		console.log(`[${requestId}] --> ${ctx.method} ${ctx.url}`);

		await next();

		const duration = Date.now() - startTime;
		console.log(`[${requestId}] <-- ${ctx.method} ${ctx.url} ${ctx.status} ${duration}ms`);
	};
}
