/* Checks the built files: titles, descriptions, canonical links, structured data, image sizes, banned words. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const files = readdirSync(dist, { recursive: true }).map((f) => f.replaceAll('\\', '/'));
const bad = [];
const titles = new Map();
const types = {};
for (const f of files.filter((x) => x.endsWith('.html'))) {
  const html = readFileSync(dist + f, 'utf8');
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  if (!title) bad.push(`${f}: no title`);
  if (titles.has(title)) bad.push(`${f}: same title as ${titles.get(title)}`);
  titles.set(title, f);
  const d = html.match(/<meta name="description" content="(.*?)"/)?.[1] ?? '';
  if (d.length < 20 || d.length > 190) bad.push(`${f}: description is ${d.length} characters`);
  if (!/rel="canonical"|content="noindex"/.test(html)) bad.push(`${f}: no canonical`);
  if (/href="\/[^"]+\/"/.test(html)) bad.push(`${f}: link with trailing slash`);
  for (const [, json] of html.matchAll(/ld\+json">(.*?)<\/script>/gs)) { const t = JSON.parse(json)['@type']; types[t] = (types[t] ?? 0) + 1; }
  const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  const banned = text.match(/video call|weaver|\bloom|handwoven|handloom|pure silk|certified|\baward|\breviews\b|people viewing/i);
  if (banned) bad.push(`${f}: contains "${banned[0]}"`);
}
let biggest = 0;
for (const f of files.filter((x) => /\.(webp|jpe?g|png|avif)$/.test(x))) {
  const size = statSync(dist + f).size;
  biggest = Math.max(biggest, size);
  if (size > 200 * 1024) bad.push(`${f}: ${Math.round(size / 1024)} KB`);
}
console.log(`${titles.size} pages, biggest image ${Math.round(biggest / 1024)} KB, structured data:`, types);
console.log(bad.length ? bad.join('\n') : 'OK');
process.exitCode = bad.length ? 1 : 0;
