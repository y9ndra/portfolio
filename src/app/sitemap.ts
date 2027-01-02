import type { MetadataRoute } from "next";
import { BLOGS, OPEN_SOURCE, PROJECTS } from "@/data/portfolio";
import { siteUrl } from "./site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/beyond-code",
    "/projects",
    "/my-desk",
    ...PROJECTS.map(({ id }) => "/projects/" + id),
    "/open-source",
    ...OPEN_SOURCE.map(({ org }) => "/open-source/" + org),
    ...BLOGS.map(({ id }) => "/blog/" + id),
  ].map(path => ({ url: new URL(path, siteUrl).href }));
}
