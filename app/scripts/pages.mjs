// Builds one HTML page per 3D app from shell.html + apps.json (run before vite).
import fs from 'fs';
const meta = JSON.parse(fs.readFileSync(new URL('./apps.json', import.meta.url)));
const shell = fs.readFileSync(new URL('../shell.html', import.meta.url), 'utf8');
fs.mkdirSync(new URL('../apps/', import.meta.url), { recursive: true });
for (const [app, m] of Object.entries(meta)) {
  let s = shell;
  for (const [k, v] of [['TITLE', m.title], ['BRAND', m.brand], ['SEARCH', m.search], ['LOADING', m.loading], ['BRANDSVG', m.svg], ['APP', app]])
    s = s.split(`%%${k}%%`).join(v);
  fs.writeFileSync(new URL(`../apps/${app}.html`, import.meta.url), s);
}
// Sky Explorer has its own page (older code, not on the shared engine yet)
fs.copyFileSync(new URL('../sky.html', import.meta.url), new URL('../apps/sky.html', import.meta.url));
console.log('pages:', Object.keys(meta).join(', '));
