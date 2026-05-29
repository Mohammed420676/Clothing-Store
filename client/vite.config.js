import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/",
  server: {
    host: true,
    port: 5173,
    allowedHosts: ["chilly-lands-own.loca.lt"],
    proxy: {
      "/api": {
        target: "http://localhost:5000", // <--- CHANGED THIS FROM 3001 TO 5000
        changeOrigin: true,
        // It's often good practice to add a rewrite rule, though your backend might handle it
        // rewrite: (path) => path.replace(/^\/api/, ''), // Add this if your backend expects '/register' instead of '/api/register'
      },
    },
  },
  build: {
    outDir: "../server/public",
    emptyOutDir: true,
    assetsDir: "assets",
    rollupOptions: {
      output: {
        manualChunks: undefined,
        assetFileNames: "assets/[name].[hash][extname]",
        entryFileNames: "assets/[name].[hash].js",
      },
    },
  },
});
