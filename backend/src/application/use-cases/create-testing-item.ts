import type { CreateTestingItemRequest, TestingItem } from '@tzeiki/common/dtos/testing-item';
import { randomUUID } from 'node:crypto';
import type { TestingItemRepository } from '../ports/testing-item-repository.port.js';

export class CreateTestingItemUseCase {
	constructor(private readonly repository: TestingItemRepository) {}

	async execute(request: CreateTestingItemRequest): Promise<TestingItem> {
		const item: TestingItem = {
			id: randomUUID(),
			name: request.name,
			description: request.description
		};

		return this.repository.save(item);
	}
}
