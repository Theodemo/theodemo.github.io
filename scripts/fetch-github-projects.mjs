#!/usr/bin/env node
/**
 * Fetches public repos from GitHub and generates markdown files
 * for the Astro content collection.
 *
 * - All project files are regenerated on each run (GitHub is the source of truth).
 * - README content is fetched and used as project detail page content.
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

// Real project periods. A repo's creation date says nothing about when the
// work was done (several repos were created long after the project ended),
// so each project's dates are set here. A repo missing from this list falls
// back to its creation date, with no end date (shown as "Ongoing").
const PROJECT_DATES = {
  clavier_midi: { start: "2020-09-01", end: "2021-06-30" },
  tir_sur_rails: { start: "2021-02-01", end: "2021-06-30" },
  data_base_studio: { start: "2021-09-01", end: "2022-01-31" },
  vuvuzela_notch_filter: { start: "2022-02-01", end: "2022-06-30" },
  mini_music_software: { start: "2022-09-01", end: "2022-12-31" },
  vatn_water_game: { start: "2023-02-01", end: "2023-06-30" },
  easy_sun_system: { start: "2023-06-01", end: "2023-09-30" },
  pmsm_vector_control: { start: "2023-09-01", end: "2024-06-30" },
  mobile_robot_ros2: { start: "2024-02-01", end: "2024-06-30" },
  stm32_midi_synth: { start: "2024-02-01", end: "2024-06-30" },
  temperature_control_stm32: { start: "2024-02-01", end: "2024-06-30" },
  mini_rtos_lpc55s69: { start: "2024-02-01", end: "2024-06-30" },
  snake_reinforcement: { start: "2024-04-01", end: "2024-05-31" },
};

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
  fir: "FIR",
  freertos: "FreeRTOS",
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
  pyqt5: "PyQt5",
  pysimcoder: "pysimCoder",
  qemu: "QEMU",
  ros2: "ROS 2",
  rs485: "RS485",
  rtos: "RTOS",
  sql: "SQL",
  sqlite: "SQLite",
  stm32: "STM32",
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
  const title = titleize(repo.name);
  const description = repo.description || `${title} project.`;
  const skills = extractSkills(repo);
  const dates = PROJECT_DATES[repo.name];
  if (!dates) {
    console.warn(`  WARNING: no dates for ${repo.name} in PROJECT_DATES, using the repo creation date.`);
  }
  const startDate = dates?.start ?? repo.created_at.slice(0, 10);
  // Only a real homepage gets a "Live Demo" button; the repo is already "View Source"
  const demoUrl = /^https?:\/\//.test(repo.homepage || "") ? repo.homepage : null;
  const image = findImage(slug);

  const lines = [
    "---",
    AUTO_MARKER,
    `title: "${title}"`,
    `description: >-`,
    `  ${description}`,
  ];

  if (image) {
    lines.push(`image: '@assets/projects/${slug}/${image}'`);
  }

  lines.push(`startDate: ${startDate}`);
  if (dates?.end) lines.push(`endDate: ${dates.end}`);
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
