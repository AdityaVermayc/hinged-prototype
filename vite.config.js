import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// If deploying to GitHub Pages at https://<user>.github.io/<repo>/,
// set base to "/<repo>/". If deploying via Vercel/Netlify (custom domain
// or root path), leave it as "/".
export default defineConfig({
  plugins: [react()],
  base: "/hinged-prototype/",
});
