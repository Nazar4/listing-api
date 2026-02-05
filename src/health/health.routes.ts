import Router from '@koa/router';
import { registerHealthRoutes } from './health.controller.js';

export function createHealthRouter(): Router {
	const router = new Router();
	registerHealthRoutes(router);
	return router;
}
