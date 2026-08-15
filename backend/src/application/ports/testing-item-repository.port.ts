import type { TestingItem } from '@tzeiki/common/dtos/testing-item';

export type TestingItemRepository = {
	save(item: TestingItem): Promise<TestingItem>;
};
