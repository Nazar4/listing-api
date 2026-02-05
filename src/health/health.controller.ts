import { HTTP_STATUS } from '../common/index.js';
import { checkDatabaseConnection } from '../db/index.js';
import type { Router, RouterContext } from '@koa/router';

export interface HealthResponse {
	status: 'healthy' | 'unhealthy';
	timestamp: string;
	services: {
		database: 'connected' | 'disconnected';
	};
}

export function registerHealthRoutes(router: Router): void {
	router.get('/health', handleHealthCheck);
}

async function handleHealthCheck(ctx: RouterContext): Promise<void> {
	const isDatabaseConnected = await checkDatabaseConnection();

	const healthResponse: HealthResponse = {
		status: isDatabaseConnected ? 'healthy' : 'unhealthy',
		timestamp: new Date().toISOString(),
		services: {
			database: isDatabaseConnected ? 'connected' : 'disconnected',
		},
	};

	ctx.status = isDatabaseConnected ? HTTP_STATUS.OK : HTTP_STATUS.INTERNAL_SERVER_ERROR;
	ctx.body = healthResponse;
}
