import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwind()],
  server: {
    fs: {
      deny: [
        "**/final_nlp_model/**",
        "**/.venv/**",
        "**/*.joblib",
        "**/.git/**",
        "**/.env*",
        "**/*.{pdf,docx,csv,pem,crt}",
      ],
    },
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
