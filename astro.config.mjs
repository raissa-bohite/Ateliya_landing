// @ts-check
import { defineConfig } from "astro/config";

import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";

import react from "@astrojs/react";

// https://astro.build/config
export default defineConfig({
  site: "https://ateliya.com",
  // Site 100% statique (vitrine) — prérendu complet.
  output: "static",
  vite: {
    plugins: [tailwindcss()],
    // Le build et astro check peuvent précompiler React pendant que le serveur
    // de développement tourne. Seul le runtime de développement fournit jsxDEV.
    cacheDir: process.env.NODE_ENV === "production"
      ? "node_modules/.vite-prod"
      : "node_modules/.vite-dev",
    optimizeDeps: {
      include: ["gsap", "gsap/ScrollTrigger", "lenis", "lucide-react"],
    },
  },
  integrations: [sitemap(), mdx(), react()],
});
