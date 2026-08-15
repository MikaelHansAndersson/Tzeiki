import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import { defineConfig } from "eslint/config";
import globals from "globals";
import ts from "typescript-eslint";
import unicorn from "eslint-plugin-unicorn";

/**
 * Shared base ESLint config (flat config) for TypeScript projects.
 * Framework-specific configs (e.g. Svelte) should extend this array
 * with their own plugin configs.
 */
export default defineConfig(
  js.configs.recommended,
  ts.configs.recommended,
  prettier,
  {
    plugins: { unicorn },
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      // typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
      // see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
      "no-undef": "off",
      // Never use `null`; use `undefined` instead for absence of a value (see code-style-conventions skill).
      "unicorn/no-null": "error",
    },
  },
);
