import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const purityMessage =
  "domain and usecase code must not depend on infrastructure libraries";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "node_modules/**",
    "next-env.d.ts",
    "coverage/**",
    ".data/**",
  ]),
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
  {
    files: ["domain/**/*.ts", "usecase/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "next",
                "next/*",
                "react",
                "react/*",
                "@prisma/*",
                "@aws-sdk/*",
                "pino",
                "sharp",
                "zod",
                "lucide-react",
              ],
              message: purityMessage,
            },
            {
              group: [
                "../infrastructure/**",
                "../../infrastructure/**",
                "../app/**",
                "../../app/**",
                "../components/**",
                "../../components/**",
                "@/infrastructure/**",
                "@/app/**",
                "@/components/**",
              ],
              message: "dependencies point inward: infrastructure → usecase → domain",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "next",
                "next/*",
                "react",
                "react/*",
                "@prisma/*",
                "@aws-sdk/*",
                "pino",
                "sharp",
                "zod",
                "lucide-react",
              ],
              message: purityMessage,
            },
            {
              group: [
                "../usecase/**",
                "../../usecase/**",
                "../infrastructure/**",
                "../../infrastructure/**",
                "../app/**",
                "../../app/**",
                "@/usecase/**",
                "@/infrastructure/**",
                "@/app/**",
              ],
              message: "the domain layer cannot depend on outer layers",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["__tests__/**/*.ts"],
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
    },
  },
]);
