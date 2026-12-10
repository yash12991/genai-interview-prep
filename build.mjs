import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const WEBSITE_SRC_DIR = path.join(ROOT_DIR, 'website');
const OUTPUT_DIR = path.join(ROOT_DIR, 'docs');
const ASSETS_OUT_DIR = path.join(OUTPUT_DIR, 'assets');
const DATA_OUT_DIR = path.join(OUTPUT_DIR, 'data');

const TRACKS = [
  {
    id: 'genai',
    label: 'GenAI Prep',
    title: 'GenAI Interview Preparation',
    description:
      'Complete GenAI study hub with visual architecture diagrams, LaTeX math formulas, code examples, and interview Q&As.',
    dir: path.join(ROOT_DIR, 'GenAI Interview Preparation'),
  },
  {
    id: 'webdev',
    label: 'Web Dev Prep',
    title: 'Web Development Interview Prep',
    description:
      'Structured into Frontend (HTML/CSS/JS, React, Next.js), Backend (Node.js/Express, APIs, SQL/NoSQL, Redis), and System Design — each with Theory, Code & SVG diagrams.',
    dir: path.join(ROOT_DIR, 'Web Dev Interview Preparation'),
  },
];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function cleanDir(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
  ensureDir(dirPath);
}

function copyRecursive(src, dest) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  ensureDir(dest);
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function estimateReadingMinutes(markdown) {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function buildTrack(track) {
  if (!fs.existsSync(track.dir)) {
    console.warn(`Track directory not found (skipping): ${track.dir}`);
    return {
      ...track,
      dir: undefined,
      stats: { totalModules: 0, totalNotes: 0, completedNotes: 0 },
      modules: [],
    };
  }

  const moduleDirs = fs
    .readdirSync(track.dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const modules = [];
  let totalNotes = 0;
  let completedNotes = 0;

  for (const modName of moduleDirs) {
    const modPath = path.join(track.dir, modName);
    const modSlug = slugify(modName);
    const modAssetsDir = path.join(ASSETS_OUT_DIR, track.id, modSlug);

    const files = fs
      .readdirSync(modPath, { withFileTypes: true })
      .filter((f) => f.isFile() && !f.name.startsWith('.'))
      .map((f) => f.name)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const assetFiles = files.filter((f) => /\.(svg|png|jpe?g|webp|gif)$/i.test(f));
    if (assetFiles.length > 0) {
      ensureDir(modAssetsDir);
      for (const asset of assetFiles) {
        fs.copyFileSync(path.join(modPath, asset), path.join(modAssetsDir, asset));
      }
    }

    const mdFiles = files.filter((f) => f.endsWith('.md'));
    const notes = [];

    for (const mdFile of mdFiles) {
      const filePath = path.join(modPath, mdFile);
      let rawContent = fs.readFileSync(filePath, 'utf-8');
      const hasContent = rawContent.trim().length > 0;

      if (hasContent && assetFiles.length > 0) {
        for (const asset of assetFiles) {
          const escaped = asset.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const relRegex = new RegExp(`(\\]\\()(\\.\\/)?${escaped}(\\))`, 'g');
          rawContent = rawContent.replace(relRegex, `$1./assets/${track.id}/${modSlug}/${asset}$3`);
        }
      }

      const cleanTitle = mdFile.replace(/\.md$/, '');
      const noteSlug = `${track.id}/${modSlug}/${slugify(cleanTitle)}`;

      totalNotes += 1;
      if (hasContent) completedNotes += 1;

      notes.push({
        id: noteSlug,
        trackId: track.id,
        fileName: mdFile,
        title: cleanTitle,
        module: modName,
        moduleSlug: modSlug,
        hasContent,
        readingMinutes: hasContent ? estimateReadingMinutes(rawContent) : 0,
        content: rawContent,
      });
    }

    modules.push({
      name: modName,
      slug: modSlug,
      totalCount: notes.length,
      completedCount: notes.filter((n) => n.hasContent).length,
      notes,
    });
  }

  return {
    id: track.id,
    label: track.label,
    title: track.title,
    description: track.description,
    stats: {
      totalModules: modules.length,
      totalNotes,
      completedNotes,
    },
    modules,
  };
}

function build() {
  cleanDir(OUTPUT_DIR);
  ensureDir(ASSETS_OUT_DIR);
  ensureDir(DATA_OUT_DIR);

  if (fs.existsSync(WEBSITE_SRC_DIR)) {
    copyRecursive(WEBSITE_SRC_DIR, OUTPUT_DIR);
  }

  const tracks = TRACKS.map(buildTrack);
  const summary = tracks
    .map((t) => `${t.label}: ${t.stats.totalModules} modules, ${t.stats.completedNotes}/${t.stats.totalNotes} notes`)
    .join(' | ');

  const payload = {
    generatedAt: new Date().toISOString(),
    tracks,
  };

  fs.writeFileSync(path.join(DATA_OUT_DIR, 'notes.json'), JSON.stringify(payload), 'utf-8');
  fs.writeFileSync(path.join(OUTPUT_DIR, '.nojekyll'), '', 'utf-8');

  console.log(`Built docs/ successfully — ${summary}`);
}

build();
