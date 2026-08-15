import { InMemoryTestingItemRepository } from './adapters/outbound/persistence/in-memory-testing-item.repository.js';
import { buildServer } from './adapters/inbound/http/server.js';
import { CreateTestingItemUseCase } from './application/use-cases/create-testing-item.js';

const testingItemRepository = new InMemoryTestingItemRepository();
const createTestingItem = new CreateTestingItemUseCase(testingItemRepository);

const start = async () => {
	const fastify = await buildServer({ createTestingItem });

	try {
		await fastify.listen({ port: 3000 });
	} catch (err) {
		fastify.log.error(err);
		process.exit(1);
	}
};

start();
