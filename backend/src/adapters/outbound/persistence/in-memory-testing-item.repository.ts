import type { TestingItem } from '@tzeiki/common/dtos/testing-item';
import type { TestingItemRepository } from '../../../application/ports/testing-item-repository.port.js';

export class InMemoryTestingItemRepository implements TestingItemRepository {
	private readonly items: TestingItem[] = [];

	async save(item: TestingItem): Promise<TestingItem> {
		this.items.push(item);
		return item;
	}
}
