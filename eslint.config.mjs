import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import { plugin as shadcn } from "@shadcn/lint";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Global ignores
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "node_modules/**",
    "scripts/**",
    ".agents/**",
    "tests/**",
    ".migration/**",
  ]),

  // Base rule adjustments for existing codebase
  {
    linterOptions: {
      reportUnusedDisableDirectives: "off",
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-empty-object-type": "off",
      "@typescript-eslint/no-unused-expressions": "off",
      "react/no-unescaped-entities": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/rules-of-hooks": "warn",
      "react-hooks/exhaustive-deps": "warn",
      "react-hooks/incompatible-library": "off",
      "@next/next/no-img-element": "off",
      "@next/next/no-location-assign-relative-destination": "off",
      "prefer-const": "warn",
    },
  },

  // @shadcn/lint strict design system enforcement
  {
    plugins: {
      shadcn,
    },
    rules: {
      "shadcn/no-restyle": [
        "error",
        {
          allow: ["layout"],
        },
      ],
      "shadcn/no-arbitrary-values": [
        "error",
        {
          allow: [
            "typography",
            "spacing",
            "shape",
            "color",
            "effects",
            "motion",
            "layout",
          ],
        },
      ],
      "shadcn/no-raw-colors": [
        "error",
        {
          allow: [
            "*-amber-*",
            "*-blue-*",
            "*-emerald-*",
            "*-indigo-*",
            "*-purple-*",
            "*-violet-*",
            "*-rose-*",
            "*-red-*",
            "text-white",
            "bg-white",
            "border-white",
            "fill-white",
            "ring-*",
            "hover:*",
          ],
        },
      ],
      "shadcn/no-inline-styles": "error",
      "shadcn/no-unknown-classes": [
        "error",
        {
          allow: [
            "workspace-card",
            "hud-corner",
            "*-reveal*",
            "*-trigger*",
            "*-anim*",
            "hero-*",
            "workflow-*",
            "faq-*",
            "grid-*",
            "bento-*",
            "card-*",
            "icon-*",
            "why-*",
            "panel-*",
            "center-*",
            "progress-*",
            "status-*",
            "nav-*",
            "container-wrapper",
            "prose-neutral",
            "scroll-fade-*",
            "data-wrap:*",
            "3xl:*",
            "spotlight-glow",
            "spotlight-radial",
            "glow-orb-*",
            "glow-indigo-*",
            "entity-card-reveal",
            "cta-trigger",
            "overlay-content",
            "logo-mark",
          ],
        },
      ],
      "shadcn/require-static-classes": "error",
    },
  },

  // Scoped exemption for read-only UI primitives and shared dialog wrappers
  {
    files: [
      "components/ui/**",
      "components/shared/responsive-dialog.tsx",
    ],
    rules: {
      "shadcn/no-restyle": "off",
      "shadcn/require-static-classes": "off",
      "shadcn/no-arbitrary-values": "off",
      "shadcn/no-raw-colors": "off",
      "shadcn/no-inline-styles": "off",
      "shadcn/no-unknown-classes": "off",
    },
  },

  // Scoped exemption for dynamic metadata images and SVG preloader
  {
    files: [
      "app/icon.tsx",
      "app/apple-icon.tsx",
      "app/opengraph-image.tsx",
      "app/twitter-image.tsx",
      "components/landing/preloader.tsx",
    ],
    rules: {
      "shadcn/no-raw-colors": "off",
      "shadcn/no-inline-styles": "off",
    },
  },
]);

export default eslintConfig;
