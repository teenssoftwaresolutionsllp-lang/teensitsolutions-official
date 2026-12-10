import fs from "fs";
import path from "path";
import { getSeoPageContent } from "@/lib/seo-content";

export interface ScriptItem {
  src: string | null;
  content: string;
  type?: string;
}

export interface PageData {
  route: string;
  slugKey: string;
  relPath: string;
  title: string;
  description: string;
  bodyClass: string;
  headStyles: string[];
  bodyHtml: string;
  scripts?: ScriptItem[];
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  seoContentHtml?: string;
}

export interface RouteIndexItem {
  route: string;
  slugKey: string;
  title: string;
  description: string;
  relPath: string;
}

export function routeToSlugKey(route: string): string {
  if (route === "/" || route === "") return "__home__";
  if (route === "/404") return "__404__";
  return route.replace(/^\//, "").replace(/\//g, "___");
}export function getAllRoutes(): RouteIndexItem[] {
  try {
    const routesPath = path.join(process.cwd(), "data", "routes.json");

    if (!fs.existsSync(routesPath)) return [];

    const content = fs.readFileSync(routesPath, "utf-8");

    return JSON.parse(content) as RouteIndexItem[];
  } catch (err) {
    console.error("Error reading routes.json:", err);
    return [];
  }
}

export function getPageData(route: string): PageData | null {
  try {
    const slugKey = routeToSlugKey(route);
    const filePath = path.join(
      process.cwd(),
      "data",
      "pages",
      `${slugKey}.json`,
    );
    if (!fs.existsSync(filePath)) return null;
    const content = fs.readFileSync(filePath, "utf-8");
    const pageData = JSON.parse(content) as PageData;
    const pageDataWithUpdatedHours = {
      ...pageData,
      bodyHtml: pageData.bodyHtml.replace(
        "Mon – Sat: 9 am – 6 pm,<br>Sunday: CLOSED",
        "Mon – Sat: 9 am – 6 pm,<br>Night Shift: 7:30 pm – 4:30 am,<br>Sunday: CLOSED",
      ),
    };
    const seoContent = getSeoPageContent(route);

    return seoContent
      ? {
          ...pageDataWithUpdatedHours,
          metaTitle: seoContent.metaTitle,
          metaDescription: seoContent.metaDescription,
          focusKeyword: seoContent.focusKeyword,
          seoContentHtml: seoContent.contentHtml,
        }
      : pageDataWithUpdatedHours;
  } catch (err) {
    console.error(`Error reading page data for route ${route}:`, err);
    return null;
  }
}
