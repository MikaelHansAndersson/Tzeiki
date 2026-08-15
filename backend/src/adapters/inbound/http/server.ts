import { fastifyCors } from '@fastify/cors';
import { fastify as createFastify } from 'fastify';
import type { CreateTestingItemUseCase } from '../../../application/use-cases/create-testing-item.js';
import { registerTestingRoutes } from './routes/testing.routes.js';

export type ServerDependencies = {
	createTestingItem: CreateTestingItemUseCase;
};

export const buildServer = async (dependencies: ServerDependencies) => {
	const fastify = createFastify({
		logger: true
	});

	await fastify.register(fastifyCors, {
		origin: ['http://localhost:5173']
	});

	fastify.get('/health', async () => {
		return { status: 'ok' };
	});

	registerTestingRoutes(fastify, dependencies.createTestingItem);

	return fastify;
};
