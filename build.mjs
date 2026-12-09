import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const CONTENT_DIR = path.join(ROOT_DIR, 'GenAI Interview Preparation');
const WEBSITE_SRC_DIR = path.join(ROOT_DIR, 'website');
const OUTPUT_DIR = path.join(ROOT_DIR, 'docs');
const ASSETS_OUT_DIR = path.join(OUTPUT_DIR, 'assets');
const DATA_OUT_DIR = path.join(OUTPUT_DIR, 'data');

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

function build() {
  if (!fs.existsSync(CONTENT_DIR)) {
    console.error(`Content directory not found: ${CONTENT_DIR}`);
    process.exit(1);
  }

  cleanDir(OUTPUT_DIR);
  ensureDir(ASSETS_OUT_DIR);
  ensureDir(DATA_OUT_DIR);

  // Copy static website shell (index.html, styles.css, app.js)
  if (fs.existsSync(WEBSITE_SRC_DIR)) {
    copyRecursive(WEBSITE_SRC_DIR, OUTPUT_DIR);
  }

  const moduleDirs = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const modules = [];
  let totalNotes = 0;
  let completedNotes = 0;

  for (const modName of moduleDirs) {
    const modPath = path.join(CONTENT_DIR, modName);
    const modSlug = slugify(modName);
    const modAssetsDir = path.join(ASSETS_OUT_DIR, modSlug);

    const files = fs
      .readdirSync(modPath, { withFileTypes: true })
      .filter((f) => f.isFile() && !f.name.startsWith('.'))
      .map((f) => f.name)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    // Copy any SVG/PNG/JPG assets in this module folder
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

      // Rewrite relative asset links (e.g. ./diagram.svg or diagram.svg) to ./assets/<modSlug>/diagram.svg
      if (hasContent && assetFiles.length > 0) {
        for (const asset of assetFiles) {
          const escaped = asset.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const relRegex = new RegExp(`(\\]\\()(\\.\\/)?${escaped}(\\))`, 'g');
          rawContent = rawContent.replace(relRegex, `$1./assets/${modSlug}/${asset}$3`);
        }
      }

      const cleanTitle = mdFile.replace(/\.md$/, '');
      const noteSlug = `${modSlug}/${slugify(cleanTitle)}`;

      totalNotes += 1;
      if (hasContent) completedNotes += 1;

      notes.push({
        id: noteSlug,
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

  const payload = {
    generatedAt: new Date().toISOString(),
    stats: {
      totalModules: modules.length,
      totalNotes,
      completedNotes,
    },
    modules,
  };

  fs.writeFileSync(path.join(DATA_OUT_DIR, 'notes.json'), JSON.stringify(payload), 'utf-8');

  // Create .nojekyll for GitHub Pages
  fs.writeFileSync(path.join(OUTPUT_DIR, '.nojekyll'), '', 'utf-8');

  console.log(
    `Built docs/ successfully: ${modules.length} modules, ${completedNotes}/${totalNotes} populated notes.`
  );
}

build();
