import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The Sanity Studio has its own toolchain.
    "studio/**",
    // Plain Node tests (npm test), run with type stripping.
    "tests/**",
    // The launch films are browser scripts rendered by their own tooling, not part of the site.
    "launch-film/**",
  ]),
]);

export default eslintConfig;
