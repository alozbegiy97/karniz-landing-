import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { ru: absolute("ru"), ky: absolute("ky") };
  return [
    { url: languages.ru, alternates: { languages } },
    { url: languages.ky, alternates: { languages } },
  ];
}
