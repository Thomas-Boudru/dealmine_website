import { defineConfig, globalIgnores } from "eslint/config";
import nextPlugin from "@next/eslint-plugin-next";

export default defineConfig([
  {
    ...nextPlugin.configs["core-web-vitals"],
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "node_modules/**",
    ".chrome-solar-check/**",
  ]),
]);
