import { defineConfig } from "astro/config";

export default defineConfig(({ command }) => {
  if (command === "build") {
    const configured = process.env.PUBLIC_API_BASE_URL?.trim();
    if (!configured) {
      throw new Error("PUBLIC_API_BASE_URL is required for production website builds.");
    }
    let apiUrl;
    try {
      apiUrl = new URL(configured);
    } catch {
      throw new Error("PUBLIC_API_BASE_URL must be a valid absolute URL.");
    }
    if (apiUrl.protocol !== "https:" || apiUrl.hostname === "localhost" || apiUrl.username || apiUrl.password) {
      throw new Error("PUBLIC_API_BASE_URL must use HTTPS and must not point to localhost.");
    }
  }

  return {
    output: "static",
  };
});
