import mysql from 'mysql2/promise';
import type { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export interface DatabaseConfig {
	readonly host: string;
	readonly port: number;
	readonly user: string;
	readonly password: string;
	readonly database: string;
}

let connectionPool: Pool | null = null;

export function createDatabaseConfig(): DatabaseConfig {
	return {
		host: process.env['DB_HOST'] ?? 'localhost',
		port: Number(process.env['DB_PORT']) || 3306,
		user: process.env['DB_USERNAME'] ?? 'root',
		password: process.env['DB_PASSWORD'] ?? '',
		database: process.env['DB_NAME'] ?? 'listing',
	};
}

export function initializeDatabase(config: DatabaseConfig): Pool {
	if (connectionPool) {
		return connectionPool;
	}

	connectionPool = mysql.createPool({
		host: config.host,
		port: config.port,
		user: config.user,
		password: config.password,
		database: config.database,
		waitForConnections: true,
		connectionLimit: 10,
		queueLimit: 0,
	});

	return connectionPool;
}

export function getPool(): Pool {
	if (!connectionPool) {
		throw new Error('Database not initialized.');
	}
	return connectionPool;
}

export async function query<T extends RowDataPacket[]>(
	sql: string,
	params?: unknown[],
): Promise<T> {
	const pool = getPool();
	const [rows] = await pool.query<T>(sql, params);
	return rows;
}

export async function execute(sql: string, params?: unknown[]): Promise<ResultSetHeader> {
	const pool = getPool();
	const [result] = await pool.execute<ResultSetHeader>(sql, params);
	return result;
}

export async function closeDatabaseConnection(): Promise<void> {
	if (connectionPool) {
		await connectionPool.end();
		connectionPool = null;
	}
}

export async function checkDatabaseConnection(): Promise<boolean> {
	if (!connectionPool) {
		return false;
	}

	try {
		const connection = await connectionPool.getConnection();
		await connection.ping();
		connection.release();
		return true;
	} catch {
		return false;
	}
}
