// Builds summary.svg from public GitHub data.
// Usage: node scripts/stats.mjs <user> <output folder>
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [user, out] = process.argv.slice(2);
if (!user || !out) throw new Error("Usage: node scripts/stats.mjs <user> <output folder>");

const headers = { "User-Agent": "profile-stats", Accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function api(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

const repos = [];
for (let page = 1; ; page++) {
  const batch = await api(`/users/${user}/repos?per_page=100&page=${page}`);
  repos.push(...batch.filter((r) => !r.fork && !r.private));
  if (batch.length < 100) break;
}
const commits = (await api(`/search/commits?q=author:${user}&per_page=1`)).total_count;
const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
const recent = (await api(`/search/commits?q=author:${user}+author-date:%3E=${since}&per_page=1`)).total_count;

const bytes = {};
for (const repo of repos) {
  for (const [lang, n] of Object.entries(await api(`/repos/${repo.full_name}/languages`))) {
    bytes[lang] = (bytes[lang] ?? 0) + n;
  }
}
const total = Object.values(bytes).reduce((a, b) => a + b, 0);
const langs = Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 5);

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const pct = (n) => ((n / total) * 100).toFixed(1);
const colors = ["#e2782c", "#f0b04a", "#a8391f", "#d8c39c", "#7d5a3c", "#3d2a20"];

const stats = [
  ["Total commits", commits],
  ["Last 30 days", recent],
  ["Repos", repos.length],
  ["Languages", Object.keys(bytes).length],
];

const statSvg = stats
  .map(([label, value], i) => {
    const x = i % 2 ? 217 : 83;
    const y = i < 2 ? 39 : 101;
    return `<text x="${x}" y="${y}" font-size="27" font-weight="700" fill="#f0e6d2">${value}</text><text x="${x}" y="${y + 18}" font-size="13.5" fill="#e2782c">${label}</text>`;
  })
  .join("");

const shown = langs.reduce((sum, [, n]) => sum + n, 0);
const parts = shown < total ? [...langs, ["Other", total - shown]] : langs;
let offset = 18;
const barSvg = parts
  .map(([, n], i) => {
    const w = (n / total) * 264;
    const rect = `<rect x="${offset.toFixed(1)}" y="20" width="${w.toFixed(1)}" height="12" fill="${colors[i]}"/>`;
    offset += w;
    return rect;
  })
  .join("");
const legendSvg = parts
  .map(([name, n], i) => {
    const x = 18 + (i % 2) * 142;
    const y = 63 + Math.floor(i / 2) * 27;
    return `<circle cx="${x + 5}" cy="${y - 5}" r="5" fill="${colors[i]}"/><text x="${x + 15}" y="${y}" font-size="13.5" fill="#f0e6d2">${esc(name)}</text><text x="${x + 123}" y="${y}" font-size="13" text-anchor="end" fill="#b89f8c">${pct(n)}%</text>`;
  })
  .join("");

const card = (x, body) => `<g transform="translate(${x})"><rect x=".75" y=".75" width="298.5" height="134.5" rx="8" fill="#0e0907" stroke="#4a2614" stroke-width="1.5"/>${body}</g>`;
const statsCard = card(0, `<path d="M150 18v100M18 68h264" stroke="#4a2614"/><g text-anchor="middle">${statSvg}</g>`);
const langCard = card(308, `<defs><clipPath id="bar"><rect x="18" y="20" width="264" height="12" rx="6"/></clipPath></defs><g clip-path="url(#bar)">${barSvg}</g>${legendSvg}`);

await mkdir(out, { recursive: true });
// one image, so GitHub cannot add its own gap between the cards; the empty strip on top is the gap to the streak card
await writeFile(join(out, "summary.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 608 144" width="608" height="144" font-family="'Segoe UI',Helvetica,Arial,sans-serif" role="img" aria-label="${esc(user)} GitHub stats and most used languages">
${statsCard}
${langCard}
</svg>
`);
console.log(stats, langs.map(([l, n]) => `${l} %${pct(n)}`));
console.log(repos.map((r) => `${r.name} | ${r.language} | ${r.pushed_at.slice(0, 10)} | ${r.homepage ?? ""} | ${r.description ?? ""}`).join("\n"));
