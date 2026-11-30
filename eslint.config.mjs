import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import reactHooks from "eslint-plugin-react-hooks";

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    plugins: { "react-hooks": reactHooks },
    rules: {
      // Existing effects intentionally fetch/sync client-only data (localStorage,
      // cart/API/auth state) on mount. Keep the React Compiler guidance visible
      // without blocking builds; these should be refactored deliberately.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
