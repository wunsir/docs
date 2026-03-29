import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function normalizeBase(value: string) {
  return value.endsWith("/") ? value : `${value}/`;
}

function resolveBase() {
  const explicitBase = process.env.VITE_PUBLIC_BASE_PATH;

  if (explicitBase) {
    return normalizeBase(explicitBase);
  }

  const repository = process.env.GITHUB_REPOSITORY?.split("/")[1];
  return repository ? `/${repository}/` : "/";
}

export default defineConfig({
  base: resolveBase(),
  plugins: [react()],
});

