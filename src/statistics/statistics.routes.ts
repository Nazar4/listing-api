import Router from '@koa/router';
import { registerStatisticsRoutes } from './statistics.controller.js';

export function createStatisticsRouter(): Router {
	const router = new Router();
	registerStatisticsRoutes(router);
	return router;
}
