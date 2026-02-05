import type { StatisticsEventType } from '../common/index.js';

export interface RecordStatisticsRequest {
	autoId: string;
	eventType: StatisticsEventType;
}

export interface RecordBatchStatisticsRequest {
	autoId: string;
	events: StatisticsEventType[];
}

export interface StatisticsResponse {
	autoId: string;
	listingViewCount: number;
	phoneViewCount: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface RecordStatisticsResult {
	autoId: string;
	eventType: StatisticsEventType;
	recorded: boolean;
}

export interface RecordBatchStatisticsResult {
	autoId: string;
	eventsRecorded: StatisticsEventType[];
}

export function isValidAutoId(autoId: unknown): autoId is string {
	return typeof autoId === 'string' && autoId.trim().length > 0;
}

export function isValidEventType(eventType: unknown): eventType is StatisticsEventType {
	return eventType === 'listing_view' || eventType === 'phone_view';
}

export function isValidEventsArray(events: unknown): events is StatisticsEventType[] {
	if (!Array.isArray(events)) {
		return false;
	}
	return events.length > 0 && events.every(isValidEventType);
}
