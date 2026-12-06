import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  {
    ignores: ["index.js", "**/*.d.ts", "indexes/**", "coverage/**"],
  },
  {
    files: ["**/*.{js,mjs,ts}"],
    languageOptions: { globals: globals.node },
    extends: [js.configs.recommended],
  },
  {
    files: ["**/*.js"],
    languageOptions: { sourceType: "commonjs" },
  },
  {
    files: ["**/*.ts"],
    extends: [tseslint.configs.recommended],
    // Preserve TypeScript's CommonJS imports without compiler interop helpers.
    rules: {
      "@typescript-eslint/no-require-imports": [
        "error",
        { allowAsImport: true },
      ],
    },
  },
]);
