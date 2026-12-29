import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve("dist");
const indexPath = path.join(distDir, "index.html");
const indexHtml = fs.readFileSync(indexPath, "utf8");

// Prevent GitHub Pages Jekyll processing
fs.writeFileSync(path.join(distDir, ".nojekyll"), "");

// Pre-populate known SPA routes so direct hits and refreshes return HTTP 200 OK
const staticRoutes = [
  "about",
  "skills",
  "projects",
  "projects/smart-sole-for-diabetic-patients",
  "projects/fire-and-smoke-sensor",
  "projects/water-level-indicator",
  "education",
  "certifications",
  "achievements",
  "contact",
  "admin",
  "admin/login",
];

for (const route of staticRoutes) {
  const dir = path.join(distDir, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), indexHtml);
}

// Fallback 404.html for any new dynamic project slugs created in the Admin CMS
const redirect404 = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Kewin B</title>
    <script>
      sessionStorage.setItem(
        "gh_spa_redirect",
        window.location.pathname + window.location.search + window.location.hash
      );
      window.location.replace("/kewin-b-portfolio/");
    </script>
  </head>
  <body></body>
</html>
`;
fs.writeFileSync(path.join(distDir, "404.html"), redirect404);

// Point GitHub Pages copy of robots.txt and sitemap.xml to the GitHub Pages URL
const ghBaseUrl = "https://kewinb26kl1orc96-svg.github.io/kewin-b-portfolio";
for (const metaFile of ["robots.txt", "sitemap.xml"]) {
  const filePath = path.join(distDir, metaFile);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, "utf8").replaceAll("https://www.kewinb.com", ghBaseUrl);
    fs.writeFileSync(filePath, content);
  }
}

console.log("Prepared GitHub Pages dist/ routes and 404 fallback.");
