import { getRequestConfig } from "next-intl/server";
export const locales = ["es", "en"] as const;
export const defaultLocale = "es";
export default getRequestConfig(async ({requestLocale}) => {
  const locale = await requestLocale === "en" ? "en" : "es";
  return {locale, messages: (await import(`../messages/${locale}.json`)).default};
});
