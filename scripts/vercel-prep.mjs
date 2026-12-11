import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const apiDir = path.join(rootDir, 'api');
const indexHtmlPath = path.join(distDir, 'index.html');
const shellInDist = path.join(distDir, '_shell.html');
const shellInApi = path.join(apiDir, '_shell.html');

if (!fs.existsSync(indexHtmlPath)) {
  throw new Error('dist/index.html not found after vite build');
}

const html = fs.readFileSync(indexHtmlPath, 'utf8');
fs.mkdirSync(apiDir, { recursive: true });
fs.writeFileSync(shellInDist, html, 'utf8');
fs.writeFileSync(shellInApi, html, 'utf8');
fs.rmSync(indexHtmlPath, { force: true });

const distSitemap = path.join(distDir, 'sitemap.xml');
if (fs.existsSync(distSitemap)) {
  fs.copyFileSync(distSitemap, path.join(apiDir, '_fallback_sitemap.xml'));
  fs.rmSync(distSitemap, { force: true });
}

const distRobots = path.join(distDir, 'robots.txt');
if (fs.existsSync(distRobots)) {
  fs.rmSync(distRobots, { force: true });
}

console.log('Vercel SSR prep completed.');
