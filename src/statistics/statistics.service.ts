import { STATISTICS_EVENT_TYPES } from '../common/index.js';
import { query, execute } from '../db/index.js';
import type {
	RecordStatisticsResult,
	RecordBatchStatisticsResult,
	StatisticsResponse,
} from './statistics.types.js';
import type { StatisticsEventType } from '../common/index.js';
import type { RowDataPacket } from 'mysql2/promise';

interface StatisticsRow extends RowDataPacket {
	auto_id: string;
	listing_view_count: number;
	phone_view_count: number;
	created_at: Date;
	updated_at: Date;
}

export async function recordStatisticsEvent(
	autoId: string,
	eventType: StatisticsEventType,
): Promise<RecordStatisticsResult> {
	const isListingView = eventType === STATISTICS_EVENT_TYPES.LISTING_VIEW;
	const isPhoneView = eventType === STATISTICS_EVENT_TYPES.PHONE_VIEW;

	const sql = `
		INSERT INTO listing_statistics (auto_id, listing_view_count, phone_view_count)
		VALUES (?, ?, ?)
		ON DUPLICATE KEY UPDATE
			listing_view_count = listing_view_count + ?,
			phone_view_count = phone_view_count + ?
	`;

	const listingIncrement = isListingView ? 1 : 0;
	const phoneIncrement = isPhoneView ? 1 : 0;

	await execute(sql, [autoId, listingIncrement, phoneIncrement, listingIncrement, phoneIncrement]);

	return {
		autoId,
		eventType,
		recorded: true,
	};
}

export async function recordBatchStatisticsEvents(
	autoId: string,
	events: StatisticsEventType[],
): Promise<RecordBatchStatisticsResult> {
	const listingViewIncrement = events.filter(
		(e) => e === STATISTICS_EVENT_TYPES.LISTING_VIEW,
	).length;
	const phoneViewIncrement = events.filter((e) => e === STATISTICS_EVENT_TYPES.PHONE_VIEW).length;

	const sql = `
		INSERT INTO listing_statistics (auto_id, listing_view_count, phone_view_count)
		VALUES (?, ?, ?)
		ON DUPLICATE KEY UPDATE
			listing_view_count = listing_view_count + ?,
			phone_view_count = phone_view_count + ?
	`;

	await execute(sql, [
		autoId,
		listingViewIncrement,
		phoneViewIncrement,
		listingViewIncrement,
		phoneViewIncrement,
	]);

	return {
		autoId,
		eventsRecorded: events,
	};
}

export async function getStatisticsByAutoId(autoId: string): Promise<StatisticsResponse | null> {
	const sql = `
		SELECT auto_id, listing_view_count, phone_view_count, created_at, updated_at
		FROM listing_statistics
		WHERE auto_id = ?
	`;

	const rows = await query<StatisticsRow[]>(sql, [autoId]);
	const record = rows[0];

	if (!record) {
		return null;
	}

	return {
		autoId: record.auto_id,
		listingViewCount: record.listing_view_count,
		phoneViewCount: record.phone_view_count,
		createdAt: record.created_at,
		updatedAt: record.updated_at,
	};
}

export async function getAllStatistics(): Promise<StatisticsResponse[]> {
	const sql = `
		SELECT auto_id, listing_view_count, phone_view_count, created_at, updated_at
		FROM listing_statistics
	`;

	const rows = await query<StatisticsRow[]>(sql);

	return rows.map((row) => ({
		autoId: row.auto_id,
		listingViewCount: row.listing_view_count,
		phoneViewCount: row.phone_view_count,
		createdAt: row.created_at,
		updatedAt: row.updated_at,
	}));
}
