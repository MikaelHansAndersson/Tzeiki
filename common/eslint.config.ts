import baseConfig from "./eslint.js";
import { defineConfig, includeIgnoreFile } from "eslint/config";
import path from "node:path";

const gitignorePath = path.resolve(import.meta.dirname, ".gitignore");

export default defineConfig(includeIgnoreFile(gitignorePath), ...baseConfig, {
  languageOptions: {
    parserOptions: {
      tsconfigRootDir: import.meta.dirname,
    },
  },
});
