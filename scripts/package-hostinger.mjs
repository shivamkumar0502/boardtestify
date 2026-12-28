// Hostinger ke public_html ke liye frontend/dist taiyar karta hai.
// VITE_API_URL=https://<backend>/api npm run build && node scripts/package-hostinger.mjs
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
const dist = new URL("../frontend/dist/", import.meta.url);
// Hostinger can drop the hidden .htaccess on extract; these copies keep the
// main links working without it.
for (const route of [
  "free-test",
  "login",
  "register",
  "phone-login",
  "forgot-password",
  "reset-password",
  "app",
  "app/tests",
]) {
  mkdirSync(new URL(`${route}/`, dist), { recursive: true });
  copyFileSync(
    new URL("index.html", dist),
    new URL(`${route}/index.html`, dist),
  );
}
writeFileSync(
  new URL(".htaccess", dist),
  `DirectoryIndex index.html
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]
RewriteRule ^ index.html [L]
</IfModule>
<IfModule mod_headers.c>
<FilesMatch "\\.(html|json)$|^sw\\.js$">
Header set Cache-Control "no-cache"
</FilesMatch>
</IfModule>
`,
);
console.log("frontend/dist Hostinger ke liye taiyar hai.");
