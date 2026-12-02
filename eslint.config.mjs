import js from "@eslint/js";
import tseslint from "typescript-eslint";
import importPlugin from "eslint-plugin-import";
import prettier from "eslint-config-prettier";

export default tseslint.config(
    {
        ignores: [
            "**/node_modules/**",
            "**/dist/**",
            "**/coverage/**",
            // frontend é lintado pelo oxlint do próprio workspace
            "frontend/**",
        ],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
        plugins: { import: importPlugin },
        rules: {
            "no-console": "warn",
            "no-return-await": "error",
            complexity: ["warn", 10],
            "import/no-cycle": "error",
            "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
        },
    },
    {
        // exceção documentada em DECISOES.md: boot log dos serviços locais
        files: ["backend/src/index.ts", "provider/src/index.ts", "webhook-receiver/src/index.ts"],
        rules: {
            "no-console": ["warn", { allow: ["log", "error"] }],
        },
    },
    prettier
);
