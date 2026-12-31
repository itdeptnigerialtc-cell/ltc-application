
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    tailwindcss(),

    VitePWA({
      registerType: "prompt",

      manifest: {
        name: "Nigeria LTC App",
        short_name: "Nigeria LTC",
        description: "Nigeria Light Training Center Application",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#ffffff",

        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
        ],
      },

      workbox: {
        navigateFallback: "/index.html",

        // Load our custom Web Push notification handlers.
        importScripts: ["/push-sw.js"],
      },
    }),
  ],
});
