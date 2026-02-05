import 'dotenv/config';
import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import { PORT } from './common/index.js';
import { createDatabaseConfig, initializeDatabase, closeDatabaseConnection } from './db/index.js';
import { createHealthRouter } from './health/index.js';
import { createErrorHandlerMiddleware } from './middleware/index.js';
import { createRequestLoggerMiddleware } from './middleware/request-logger.middleware.js';
import { createStatisticsRouter } from './statistics/index.js';

function bootstrap(): void {
	const app = new Koa();
	const port = Number(process.env['PORT'] ?? PORT);

	app.use(createRequestLoggerMiddleware());
	app.use(createErrorHandlerMiddleware());
	app.use(bodyParser());

	const databaseConfig = createDatabaseConfig();
	initializeDatabase(databaseConfig);
	console.log('Database connection established');

	const healthRouter = createHealthRouter();
	const statisticsRouter = createStatisticsRouter();

	app.use(healthRouter.routes());
	app.use(healthRouter.allowedMethods());
	app.use(statisticsRouter.routes());
	app.use(statisticsRouter.allowedMethods());

	const server = app.listen(port, () => {
		console.log(`Server is running on http://localhost:${port}`);
	});

	const handleShutdown = (signal: string): void => {
		console.log(`Received ${signal}. Starting graceful shutdown...`);

		server.close(() => {
			console.log('HTTP server closed');
		});

		closeDatabaseConnection()
			.then(() => {
				console.log('Database connection closed');
				process.exit(0);
			})
			.catch((error) => {
				console.error('Error closing database connection:', error);
				process.exit(1);
			});
	};

	process.on('SIGTERM', () => {
		handleShutdown('SIGTERM');
	});
	process.on('SIGINT', () => {
		handleShutdown('SIGINT');
	});
}

try {
	bootstrap();
} catch (error) {
	console.error('Failed to start the application:', error);
	process.exit(1);
}
