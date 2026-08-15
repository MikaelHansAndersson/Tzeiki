import type { Config } from 'prettier';
import baseConfig from '@tzeiki/common/prettier';

const config: Config = {
	...baseConfig,
	plugins: ['prettier-plugin-svelte'],
	overrides: [{ files: '*.svelte', options: { parser: 'svelte' } }]
};

export default config;
