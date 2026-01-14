import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),

  {
    rules: {
      // JS / TS unused stuff
      "no-unused-vars": "warn",
      "@typescript-eslint/no-unused-vars": "warn",

      // Warn on `any`
      "@typescript-eslint/no-explicit-any": "warn",

      // Turn off annoying strict rules
      "react/react-in-jsx-scope": "off",
      "react-hooks/exhaustive-deps": "off",

      // Allow console logs
      "no-console": "off",

      // Downgrade common Next.js pain points
      "@next/next/no-img-element": "warn",
    },
  },
];

export default eslintConfig;

