import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import importPlugin from "eslint-plugin-import";
import { defineConfig } from "eslint/config";

const files = ["**/*.{js,mjs,cjs,ts,mts,cts}"];
export default defineConfig([
  {
    ignores: ["mobilengine.ts", "eslint.config.ts", "mebt/**", "Mebt/**", "ts/**", "**/rfs/**", "**/upgrade_sql/**", "rfs_tests/**", "Data/**", "dist/**", ".cache/**"],
  },
  {
    files: files,
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.browser }
  },
  ...tseslint.configs.recommended
    .map(config => {
      if (!config.rules) return config;

      const warningRules = Object.fromEntries(
        Object.entries(config.rules).map(([ruleName, ruleConfig]) => {
          if (Array.isArray(ruleConfig)) {
            // Handle rule configs with options: ["error", {...}] -> ["warn", {...}]
            return [ruleName, [1, ...ruleConfig.slice(1)]];
          } else if (ruleConfig === "error" || ruleConfig === 2) {
            return [ruleName, 1];
          } else {
            return [ruleName, ruleConfig];
          }
        })
      );

      return {
        ...config,
        files: files,
        rules: warningRules
      };
    }),
  {
    files: files,
    plugins: {
      import: importPlugin
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": [
        "warn",
        {
          "prefer": "type-imports",
          "fixStyle": "separate-type-imports"
        }
      ],
      "import/no-unresolved": ["error", { ignore: ["^@vitejs/", "^@mobilengine-com/"] }]
    }
  },
  {
    files: ["rfs/**/*.{js,mjs,cjs,ts,mts,cts}"],
    rules: {
      "import/no-unresolved": "off"
    }
  }
]);
