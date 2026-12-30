import { defineConfig } from "astro/config";
if (process.env.LIKAWA_RELEASE === "public")
  throw Error(
    "Private preview only. Review docs/CONTENT.md before enabling public builds.",
  );
export default defineConfig({
  devToolbar: { enabled: false },
  trailingSlash: "always",
  i18n: { defaultLocale: "id", locales: ["id", "en"] },
});
