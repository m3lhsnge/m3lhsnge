// Generates the tech, project and contact cards: node scripts/cards.mjs
// Logos: Simple Icons (CC0)
import { mkdirSync, writeFileSync } from "node:fs";

const BG = "#0e0907", LINE = "#4a2614", EMBER = "#e2782c", CREAM = "#f0e6d2", MUTED = "#b89f8c";
const FONT = `font-family="'Segoe UI',Helvetica,Arial,sans-serif"`;

// one row per category
const tech = [
  [["React", "react"], ["Astro", "astro"], ["HTML", "html5"], ["CSS", "css3"]], // frontend
  [["TypeScript", "typescript"], ["JavaScript", "javascript"], ["Python", "python"], ["Git", "git"]], // languages and tools
  [["Java", "openjdk"], ["Spring Boot", "springboot"], ["FastAPI", "fastapi"], ["Node.js", "nodedotjs"]], // backend
  [["PostgreSQL", "postgresql"], ["Supabase", "supabase"], ["MSSQL", "microsoftsqlserver"], ["SQLAlchemy", "sqlalchemy"]], // data
  [["Flutter", "flutter"], ["C++", "cplusplus"], ["Arduino", "arduino"], ["ESP8266", "espressif"]], // mobile and embedded
];
// repo, name, description, stack
const projects = [
  ["furniture-store-demo", "Nordic Living", "Furniture store demo", "React, TypeScript, Supabase"],
  ["boya-satis-uygulamasi-demo", "Paint Recipe System", "Recipe, cost and color tool", "FastAPI, PostgreSQL"],
  ["fishing_boat", "Smart Bait Boat", "Wi-Fi controlled RC boat", "Flutter, C++, ESP8266"],
  ["Exam-Platform-", "AkaDeneme", "AI-powered exam platform", "React, Supabase"],
  ["SmartLibrarySystem", "Smart Library", "Library management system", "Java, Spring Boot"],
  ["CoffeeOrderingWebSite", "Coffee Ordering", "Online coffee ordering", "Spring Boot, Thymeleaf"],
];
const links = [["portfolio", "Portfolio", "html5"], ["linkedin", "LinkedIn", "linkedin"], ["instagram", "Instagram", "instagram"], ["email", "Email", "gmail"]];

const slugs = [...new Set([...tech.flat().map((x) => x[1]), ...links.map((x) => x[2])])];
const icons = Object.fromEntries(await Promise.all(slugs.map(async (s) => {
  const r = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@11/icons/${s}.svg`);
  if (!r.ok) throw new Error(`${s}: ${r.status}`);
  return [s, (await r.text()).match(/ d="([^"]+)"/)[1]];
})));
icons.portfolio = "M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm7.6 7h-3a15 15 0 0 0-1.5-4A9 9 0 0 1 19.600 8ZM12 3.100c.8 1.100 1.600 2.800 2.100 4.900H9.900c.5-2.100 1.300-3.800 2.100-4.900ZM3.300 14a9 9 0 0 1 0-4h3.500a19 19 0 0 0 0 4H3.300Zm1.100 2h3a15 15 0 0 0 1.500 4 9 9 0 0 1-4.500-4Zm3-8h-3a9 9 0 0 1 4.500-4 15 15 0 0 0-1.500 4ZM12 20.900c-.8-1.100-1.600-2.800-2.100-4.900h4.200c-.5 2.100-1.300 3.800-2.100 4.900Zm2.500-6.900h-5a17 17 0 0 1 0-4h5a17 17 0 0 1 0 4Zm.6 6a15 15 0 0 0 1.500-4h3a9 9 0 0 1-4.500 4Zm2.100-6a19 19 0 0 0 0-4h3.500a9 9 0 0 1 0 4h-3.500Z";
const icon = (s, x, y, size, fill) => `<path transform="translate(${x} ${y}) scale(${size / 24})" fill="${fill}" d="${icons[s]}"/>`;
const frame = (w, h, rx) => `<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${rx}" fill="${BG}" stroke="${LINE}" stroke-width="1.5"/>`;
const svg = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${FONT} role="img" aria-label="${label}">${body}</svg>\n`;

mkdirSync("assets/projects", { recursive: true });
mkdirSync("assets/links", { recursive: true });

// title and logos share one image that is exactly as tall as the stats cards next to it (26% vs 70% of the page width)
const TW = 234, TH = 327, SIZE = 32, WIDE = 44, FIRST = 54;
const colX = (c) => SIZE / 2 + (c * (TW - SIZE / 2 - WIDE / 2)) / 3, rowY = (r) => FIRST + (r * (TH - SIZE / 2 - FIRST)) / (tech.length - 1);
// no background, so GitHub's light theme gets its own dark logos
for (const [file, color] of [["tech", CREAM], ["tech-light", "#3b2418"]]) writeFileSync(`assets/${file}.svg`, svg(TW, TH, "Techs I like to use: " + tech.flat().map((x) => x[0]).join(", "), `<text x="0" y="15" font-size="15" font-weight="700" fill="${color}">Techs I like to use</text>` + tech.map((row, r) => row.map(([, slug], c) => {
  const size = slug === "sqlalchemy" ? WIDE : SIZE, x = colX(c), y = rowY(r); // SQLAlchemy's logo is a wide wordmark
  return (c ? `<path d="M${((colX(c - 1) + x) / 2).toFixed(1)} ${(y - 16).toFixed(1)}v32" stroke="${EMBER}" stroke-opacity=".55" stroke-width="1.5"/>` : "") + icon(slug, +(x - size / 2).toFixed(2), +(y - size / 2).toFixed(2), size, color);
}).join("")).join("")));

const W = 274, H = 92;
for (const [repo, name, desc, stack] of projects) {
  writeFileSync(`assets/projects/${repo}.svg`, svg(W, H, `${name}: ${desc}`, `<defs><radialGradient id="g" cx="${W}" cy="${H}" r="190" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${EMBER}" stop-opacity=".20"/><stop offset="1" stop-color="${EMBER}" stop-opacity="0"/></radialGradient></defs>` +
    frame(W, H, 8.5) + `<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="7.5" fill="url(#g)"/>
<text x="18" y="32" font-family="Palatino,'Palatino Linotype','Book Antiqua',Georgia,serif" font-size="16.500" font-weight="700" fill="#f0b366">${name}</text><text x="18" y="53" font-size="12.500" fill="${CREAM}">${desc}</text><text x="18" y="73" font-size="11.500" fill="${MUTED}">${stack}</text>`));
}
for (const [file, name, s] of links) {
  const w = 52 + name.length * 8.2;
  writeFileSync(`assets/links/${file}.svg`, svg(Math.round(w), 36, name, frame(Math.round(w), 36, 8) + icon(file === "portfolio" ? "portfolio" : s, 13, 10, 16, EMBER) + `<text x="38" y="23" font-size="14" font-weight="600" fill="${CREAM}">${name}</text>`));
}
