import { createTestingItemRequestSchema } from '@tzeiki/common/dtos/testing-item';
import type { FastifyInstance } from 'fastify';
import type { CreateTestingItemUseCase } from '../../../../application/use-cases/create-testing-item.js';

export const registerTestingRoutes = (
	fastify: FastifyInstance,
	createTestingItem: CreateTestingItemUseCase
) => {
	fastify.post('/testing', async (request, reply) => {
		const result = createTestingItemRequestSchema.safeParse(request.body);

		if (!result.success) {
			return reply.status(400).send({ error: result.error.message });
		}

		return createTestingItem.execute(result.data);
	});
};
