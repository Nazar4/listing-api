import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';

async function runMigrations() {
	const config = {
		host: process.env['DB_HOST'] ?? 'localhost',
		port: Number(process.env['DB_PORT']) || 3306,
		user: process.env['DB_USERNAME'] ?? 'root',
		password: process.env['DB_PASSWORD'] ?? '',
		database: process.env['DB_NAME'] ?? 'listing',
	};
	const migrationsDir = path.join(import.meta.dirname, '..', 'migrations');

	console.log('Connecting to database...');
	const connection = await mysql.createConnection({
		host: config.host,
		port: config.port,
		user: config.user,
		password: config.password,
		database: config.database,
		multipleStatements: true,
	});

	try {
		const files = fs
			.readdirSync(migrationsDir)
			.filter((file) => file.endsWith('.sql'))
			.sort();

		if (files.length === 0) {
			console.log('No migration files found.');
			return;
		}

		for (const file of files) {
			const filePath = path.join(migrationsDir, file);
			const sql = fs.readFileSync(filePath, 'utf-8');

			console.log(`Running migration: ${file}`);
			await connection.query(sql);
			console.log(`Completed migration: ${file}`);
		}

		console.log('All migrations completed successfully!');
	} finally {
		await connection.end();
	}
}

runMigrations().catch((error) => {
	console.error('Migration failed:', error);
	process.exit(1);
});
