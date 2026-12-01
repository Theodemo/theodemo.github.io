#!/usr/bin/env node
/**
 * Fetches public repos from GitHub and generates markdown files
 * for the Astro content collection.
 *
 * - All project files are regenerated on each run (GitHub is the source of truth).
 * - README content is fetched and used as project detail page content.
 * - Each repo can set its dates, title, card image and "featured" flag in a
 *   `.portfolio.json` file at its root (see SETTINGS_FILE below).
 * - Supports GitHub token for higher rate limits.
 * - Paginates through all repos.
 * - Fails gracefully so the build is never blocked.
 *
 * Usage: node scripts/fetch-github-projects.mjs
 *
 * Env:
 *   GITHUB_USER  - GitHub username (default: "Theodemo")
 *   GITHUB_TOKEN - GitHub token (optional, auto-provided in Actions)
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// ── Config ──────────────────────────────────────────────

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.resolve(ROOT, "../src/content/projects");
const ASSETS_DIR = path.resolve(ROOT, "../src/assets/projects");

const USER = process.env.GITHUB_USER || "Theodemo";
const TOKEN = process.env.GITHUB_TOKEN || "";

const AUTO_MARKER = "# auto-generated: true";
const IMAGE_EXT = /\.(png|jpe?g|webp|svg|gif)$/i;

const IGNORED_REPOS = [
  "theodemo.github.io",
  "Theodemo",
  ".github",
];

// Per-project settings, read from this file at the root of each repo.
// A repo's creation date says nothing about when the work was done, so the
// dates live here. Every field is optional:
// {
//   "title": "Scientific Calculator on the LPC55S69",
//   "startDate": "2024-02",          (YYYY, YYYY-MM or YYYY-MM-DD)
//   "endDate": "2024-06",            (leave it out for an ongoing project)
//   "image": "docs/img/main.png",    (card image, path inside the repo)
//   "featured": true
// }
// Without a start date, the repo creation date is used (with a warning).
// A card image in src/assets/projects/<slug>/ is used when "image" is not set.
const SETTINGS_FILE = ".portfolio.json";

// ── Helpers ─────────────────────────────────────────────

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Words that must keep a specific spelling once titleized
const SPECIAL_WORDS = {
  adsr: "ADSR",
  ai: "AI",
  ansi: "ANSI",
  ascii: "ASCII",
  dsp: "DSP",
  fatfs: "FatFs",
  fft: "FFT",
  fir: "FIR",
  freertos: "FreeRTOS",
  i2c: "I2C",
  iir: "IIR",
  iot: "IoT",
  json: "JSON",
  lpc55s69: "LPC55S69",
  ltspice: "LTspice",
  mcuxpresso: "MCUXpresso",
  midi: "MIDI",
  nxp: "NXP",
  pcb: "PCB",
  pi: "PI",
  pid: "PID",
  pmsm: "PMSM",
  powerquad: "PowerQuad",
  pyqt5: "PyQt5",
  pysimcoder: "pysimCoder",
  qemu: "QEMU",
  ros2: "ROS 2",
  rs485: "RS485",
  rtos: "RTOS",
  sql: "SQL",
  sqlite: "SQLite",
  stm32: "STM32",
  uart: "UART",
  uml: "UML",
  vco: "VCO",
  wav: "WAV",
};

// Whole names (repo names or topics) with a fixed display form
const SPECIAL_NAMES = {
  "micro-ros": "micro-ROS",
  "ansi-escape-codes": "ANSI Escape Codes",
  "raspberry-pi": "Raspberry Pi",
  "cortex-m33": "Cortex-M33",
  "q-learning": "Q-Learning",
};

function titleize(name) {
  if (SPECIAL_NAMES[name.toLowerCase()]) return SPECIAL_NAMES[name.toLowerCase()];
  return name
    .replace(/[_-]/g, " ")
    .split(" ")
    .map((w) => SPECIAL_WORDS[w.toLowerCase()] || w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function extractSkills(repo) {
  const skills = [];
  if (repo.language) skills.push(repo.language);
  if (repo.topics) {
    for (const topic of repo.topics) {
      skills.push(titleize(topic));
    }
  }
  if (skills.length === 0) skills.push("Programming");
  return [...new Set(skills)];
}

// ── GitHub API ──────────────────────────────────────────

function buildHeaders() {
  const headers = { Accept: "application/vnd.github+json" };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  return headers;
}

async function fetchAllRepos() {
  const repos = [];
  const headers = buildHeaders();
  let page = 1;

  while (true) {
    const url = `https://api.github.com/users/${USER}/repos?per_page=100&sort=updated&page=${page}`;
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}`);

    const batch = await res.json();
    if (batch.length === 0) break;
    repos.push(...batch);

    const link = res.headers.get("link") || "";
    if (!link.includes('rel="next"')) break;
    page++;
  }

  return repos;
}

// ── README fetch ───────────────────────────────────────

async function fetchReadme(repo) {
  const headers = buildHeaders();
  const url = `https://api.github.com/repos/${repo.full_name}/readme`;
  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    return Buffer.from(data.content, "base64").toString("utf-8");
  } catch {
    return null;
  }
}

// ── Per-project settings ───────────────────────────────

async function fetchSettings(repo) {
  const url = `https://api.github.com/repos/${repo.full_name}/contents/${SETTINGS_FILE}`;
  try {
    const res = await fetch(url, { headers: buildHeaders() });
    if (!res.ok) return {};
    const data = await res.json();
    return JSON.parse(Buffer.from(data.content, "base64").toString("utf-8"));
  } catch (err) {
    console.warn(`  WARNING: unreadable ${SETTINGS_FILE} in ${repo.name} (${err.message}), ignored.`);
    return {};
  }
}

// "2024", "2024-02" or "2024-02-15" -> "2024-02-15" (missing parts default to 01)
function toIsoDate(value) {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(String(value ?? "").trim());
  return m ? `${m[1]}-${m[2] ?? "01"}-${m[3] ?? "01"}` : null;
}

// Real image signatures: a Git LFS pointer or an HTML error page must never
// reach the Astro image pipeline, or the whole build fails.
function looksLikeImage(buf, ext) {
  if (ext === ".png") return buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  if (ext === ".jpg" || ext === ".jpeg") return buf[0] === 0xff && buf[1] === 0xd8;
  if (ext === ".gif") return buf.subarray(0, 4).toString() === "GIF8";
  if (ext === ".webp") return buf.subarray(8, 12).toString() === "WEBP";
  if (ext === ".svg") return /<svg[\s>]/i.test(buf.subarray(0, 2048).toString());
  return false;
}

// Downloads the card image named in .portfolio.json into the assets folder
async function downloadCover(repo, repoPath, slug) {
  const ext = path.extname(repoPath).toLowerCase();
  if (!IMAGE_EXT.test(ext)) return null;
  const branch = repo.default_branch || "main";
  const cleanPath = repoPath.replace(/^\.?\//, "").split("/").map(encodeURIComponent).join("/");
  const url = `https://raw.githubusercontent.com/${repo.full_name}/${branch}/${cleanPath}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (!looksLikeImage(buf, ext)) throw new Error("not an image file");
    const dir = path.join(ASSETS_DIR, slug);
    fs.mkdirSync(dir, { recursive: true });
    const file = `cover${ext}`;
    fs.writeFileSync(path.join(dir, file), buf);
    return file;
  } catch (err) {
    console.warn(`  WARNING: card image ${repoPath} of ${repo.name} not used (${err.message}).`);
    return null;
  }
}

// ── README cleanup ─────────────────────────────────────

// The project page already shows the title as its <h1>: drop the README's
// own leading "# Title" so it doesn't appear twice.
function stripLeadingTitle(readmeContent) {
  return readmeContent.replace(/^\s*#[ \t]+[^\n]*\n?/, "");
}

function fixReadmeImagePaths(readmeContent, repo) {
  const branch = repo.default_branch || "main";
  const rawBase = `https://raw.githubusercontent.com/${repo.full_name}/${branch}`;
  const blobBase = `https://github.com/${repo.full_name}/blob/${branch}`;
  // Convert relative paths to absolute GitHub URLs:
  // - images ![alt](path) and <img src="path"> -> raw files
  // - links [text](path), e.g. README.fr.md or a source file -> GitHub page
  //   (anchors #..., mailto: and absolute URLs are left untouched)
  return readmeContent
    .replace(/!\[([^\]]*)\]\((?!https?:\/\/)([^)]+)\)/g, `![$1](${rawBase}/$2)`)
    .replace(/<img\s([^>]*?)src="(?!https?:\/\/)([^"]+)"/g, `<img $1src="${rawBase}/$2"`)
    .replace(/(?<!!)\[([^\]]*)\]\((?!https?:\/\/|#|mailto:)([^)]+)\)/g, `[$1](${blobBase}/$2)`);
}

// ── Image lookup ────────────────────────────────────────

function findImage(slug) {
  const dir = path.join(ASSETS_DIR, slug);
  if (!fs.existsSync(dir)) return null;

const files = fs.readdirSync(dir);
const main = files.find((f) => /^main\./i.test(f) && IMAGE_EXT.test(f));
const fallback = files.find((f) => IMAGE_EXT.test(f));
return main || fallback || null;
}

// ── Markdown generation ─────────────────────────────────

async function buildMarkdown(repo) {
  const slug = slugify(repo.name);
  const settings = await fetchSettings(repo);
  const title = (settings.title || titleize(repo.name)).replace(/"/g, '\\"');
  const description = repo.description || `${title} project.`;
  const skills = extractSkills(repo);

  let startDate = toIsoDate(settings.startDate);
  if (!startDate) {
    console.warn(`  WARNING: no startDate in ${SETTINGS_FILE} of ${repo.name}, using the repo creation date.`);
    startDate = repo.created_at.slice(0, 10);
  }
  const endDate = toIsoDate(settings.endDate);

  // Only a real homepage gets a "Live Demo" button; the repo is already "View Source"
  const demoUrl = /^https?:\/\//.test(repo.homepage || "") ? repo.homepage : null;
  const image =
    (settings.image && (await downloadCover(repo, settings.image, slug))) || findImage(slug);

  const lines = ["---", AUTO_MARKER];
  if (settings.featured === true) lines.push("featured: true");
  lines.push(`title: "${title}"`, `description: >-`, `  ${description}`);

  if (image) {
    lines.push(`image: '@assets/projects/${slug}/${image}'`);
  }

  lines.push(`startDate: ${startDate}`);
  if (endDate) lines.push(`endDate: ${endDate}`);
  lines.push(`skills:`, ...skills.map((s) => `  - ${s}`));
  if (demoUrl) lines.push(`demoLink: ${demoUrl}`);
  lines.push(`sourceLink: ${repo.html_url}`, `---`, "");

  // Fetch README content from GitHub
  const readme = await fetchReadme(repo);
  if (readme) {
    lines.push(fixReadmeImagePaths(stripLeadingTitle(readme), repo));
  } else {
    lines.push(description, "");
  }

  return { slug, content: lines.join("\n") };
}

// ── Main ────────────────────────────────────────────────

async function main() {
  console.log(`Fetching repos for ${USER}...`);
  if (TOKEN) {
    console.log("  Authenticated (higher rate limit).");
  } else {
    console.log("  No GITHUB_TOKEN — unauthenticated (60 req/h).");
  }

  const repos = await fetchAllRepos();
  console.log(`  Found ${repos.length} repos.`);

  fs.mkdirSync(CONTENT_DIR, { recursive: true });

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const repo of repos) {
    if (repo.fork || IGNORED_REPOS.includes(repo.name)) {
      skipped++;
      continue;
    }

    const { slug, content } = await buildMarkdown(repo);
    const filePath = path.join(CONTENT_DIR, `${slug}.md`);

    const exists = fs.existsSync(filePath);
    fs.writeFileSync(filePath, content, "utf-8");

    if (exists) {
      console.log(`  UPDATED: ${slug}.md`);
      updated++;
    } else {
      console.log(`  CREATED: ${slug}.md`);
      created++;
    }
  }

  console.log(`\nDone — created: ${created}, updated: ${updated}, skipped: ${skipped}`);
}

main().catch((err) => {
  console.error("Warning: failed to fetch GitHub projects:", err.message);
  console.error("Build continues with existing project files.");
  process.exit(0);
});
