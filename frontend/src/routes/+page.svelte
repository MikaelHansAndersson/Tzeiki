<script lang="ts">
	import {
		createTestingItemResponseSchema,
		type CreateTestingItemRequest,
		type CreateTestingItemResponse
	} from '@tzeiki/common/dtos/testing-item';

	const BACKEND_URL = 'http://localhost:3000';

	let result = $state<CreateTestingItemResponse | undefined>(undefined);
	let error = $state<string | undefined>(undefined);
	let loading = $state(false);

	const sendTestRequest = async () => {
		loading = true;
		error = undefined;
		result = undefined;

		const body: CreateTestingItemRequest = {
			name: 'Example name',
			description: 'Example description'
		};

		try {
			const response = await fetch(`${BACKEND_URL}/testing`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body)
			});

			if (!response.ok) {
				throw new Error(`Request failed with status ${response.status}`);
			}

			result = createTestingItemResponseSchema.parse(await response.json());
		} catch (err) {
			error = err instanceof Error ? err.message : 'Unknown error';
		} finally {
			loading = false;
		}
	};
</script>

<h1>Welcome to SvelteKit</h1>
<p>Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation</p>

<button onclick={sendTestRequest} disabled={loading}>
	{loading ? 'Sending...' : 'Send test request'}
</button>

{#if result}
	<pre>{JSON.stringify(result, undefined, 2)}</pre>
{/if}

{#if error}
	<p style="color: red">{error}</p>
{/if}
