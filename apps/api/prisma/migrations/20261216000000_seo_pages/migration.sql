CREATE TABLE "seo_pages" (
  "path" TEXT PRIMARY KEY,
  "title" TEXT NOT NULL,
  "titleKey" TEXT NOT NULL UNIQUE,
  "description" TEXT NOT NULL,
  "intro" TEXT NOT NULL,
  "image" TEXT NOT NULL,
  "indexed" BOOLEAN NOT NULL,
  "sitemap" BOOLEAN NOT NULL
);
