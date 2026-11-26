import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Full page loads on purpose: the taste-skill kit (public/assets) starts its nav, motion and
      // moments on page load only, so a client-side <Link> navigation would leave them asleep.
      "@next/next/no-html-link-for-pages": "off",
      // Kit photographs carry their own srcset and data-source attributes, read by the skill's checker.
      "@next/next/no-img-element": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // the taste-skill kit, copied as is (never edited)
    "public/assets/**",
  ]),
]);

export default eslintConfig;
