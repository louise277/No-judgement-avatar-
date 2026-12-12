import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Jede Seite hängt vom eingeloggten Konto ab, deshalb rendern wir dynamisch
  // und verzichten bewusst auf Cache Components (einfacher zu warten).
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
