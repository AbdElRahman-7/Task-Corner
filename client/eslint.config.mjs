import { defineConfig } from "eslint/config";
import pluginNext from "@next/eslint-plugin-next";
import base from "../eslint.config.mjs";

const nextPlugin = pluginNext?.default || pluginNext;

export default defineConfig([
  ...base,
  {
    files: ["**/*.ts", "**/*.tsx"],
    plugins: {
      "@next/next": nextPlugin,
    },
    rules: {
      ...(nextPlugin.configs?.recommended?.rules || {}),
    },
  },
  {
    ignores: ["next-env.d.ts", ".next/**", "out/**", "build/**"],
  },
]);
