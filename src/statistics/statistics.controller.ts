import {
	recordStatisticsEvent,
	recordBatchStatisticsEvents,
	getStatisticsByAutoId,
	getAllStatistics,
} from './statistics.service.js';
import { isValidAutoId, isValidEventType, isValidEventsArray } from './statistics.types.js';
import {
	HTTP_STATUS,
	ERROR_CODES,
	createSuccessResponse,
	createErrorResponse,
} from '../common/index.js';
import type { RecordStatisticsRequest, RecordBatchStatisticsRequest } from './statistics.types.js';
import type Router from '@koa/router';
import type { RouterContext } from '@koa/router';

export function registerStatisticsRoutes(router: Router): void {
	router.get('/statistics', handleGetAllStatistics);
	router.get('/statistics/:autoId', handleGetStatistics);
	router.post('/statistics', handleRecordStatistics);
	router.post('/statistics/batch', handleRecordBatchStatistics);
}

async function handleGetAllStatistics(ctx: RouterContext): Promise<void> {
	const statistics = await getAllStatistics();
	ctx.status = HTTP_STATUS.OK;
	ctx.body = createSuccessResponse(statistics);
}

async function handleGetStatistics(ctx: RouterContext): Promise<void> {
	const autoId = ctx.params['autoId'];

	if (!isValidAutoId(autoId)) {
		ctx.status = HTTP_STATUS.BAD_REQUEST;
		ctx.body = createErrorResponse('Invalid autoId parameter', ERROR_CODES.VALIDATION_ERROR);
		return;
	}

	const statistics = await getStatisticsByAutoId(autoId);

	if (!statistics) {
		ctx.status = HTTP_STATUS.NOT_FOUND;
		ctx.body = createErrorResponse(
			`Statistics not found for autoId: ${autoId}`,
			ERROR_CODES.NOT_FOUND,
		);
		return;
	}

	ctx.status = HTTP_STATUS.OK;
	ctx.body = createSuccessResponse(statistics);
}

async function handleRecordStatistics(ctx: RouterContext): Promise<void> {
	const body = ctx.request.body as RecordStatisticsRequest | undefined;

	if (!body || !isValidAutoId(body.autoId)) {
		ctx.status = HTTP_STATUS.BAD_REQUEST;
		ctx.body = createErrorResponse(
			'Invalid or missing autoId in request body',
			ERROR_CODES.VALIDATION_ERROR,
		);
		return;
	}

	if (!isValidEventType(body.eventType)) {
		ctx.status = HTTP_STATUS.BAD_REQUEST;
		ctx.body = createErrorResponse(
			'Invalid eventType. Must be "listing_view" or "phone_view"',
			ERROR_CODES.VALIDATION_ERROR,
		);
		return;
	}

	const result = await recordStatisticsEvent(body.autoId, body.eventType);
	ctx.status = HTTP_STATUS.CREATED;
	ctx.body = createSuccessResponse(result);
}

async function handleRecordBatchStatistics(ctx: RouterContext): Promise<void> {
	const body = ctx.request.body as RecordBatchStatisticsRequest | undefined;

	if (!body || !isValidAutoId(body.autoId)) {
		ctx.status = HTTP_STATUS.BAD_REQUEST;
		ctx.body = createErrorResponse(
			'Invalid or missing autoId in request body',
			ERROR_CODES.VALIDATION_ERROR,
		);
		return;
	}

	if (!isValidEventsArray(body.events)) {
		ctx.status = HTTP_STATUS.BAD_REQUEST;
		ctx.body = createErrorResponse(
			'Invalid events array. Must contain at least one valid event type ("listing_view" or "phone_view")',
			ERROR_CODES.VALIDATION_ERROR,
		);
		return;
	}

	const result = await recordBatchStatisticsEvents(body.autoId, body.events);
	ctx.status = HTTP_STATUS.CREATED;
	ctx.body = createSuccessResponse(result);
}
