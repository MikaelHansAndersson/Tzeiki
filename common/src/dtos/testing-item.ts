import { z } from "zod";

export const testingItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
});

export type TestingItem = z.infer<typeof testingItemSchema>;

export const createTestingItemRequestSchema = testingItemSchema.omit({
  id: true,
});

export type CreateTestingItemRequest = z.infer<
  typeof createTestingItemRequestSchema
>;

export const createTestingItemResponseSchema = testingItemSchema;

export type CreateTestingItemResponse = z.infer<
  typeof createTestingItemResponseSchema
>;
