import * as esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const PUBLIC_DIR = path.join(__dirname, 'public');
const VENDOR_LUCIDE = path.join(__dirname, 'vendor', 'lucide-react.mjs');
const VENDOR_TAILWIND = path.join(__dirname, 'vendor', 'tailwindcss.js');

fs.mkdirSync(DIST_DIR, { recursive: true });

const lucidePlugin = {
  name: 'lucide-vendor-alias',
  setup(build) {
    build.onResolve({ filter: /^lucide-react$/ }, () => ({
      path: VENDOR_LUCIDE
    }));
  }
};

const watch = process.argv.includes('--watch');

const ctx = await esbuild.context({
  entryPoints: [path.join(__dirname, 'src', 'main.jsx')],
  bundle: true,
  format: 'esm',
  minify: !watch,
  sourcemap: watch,
  outfile: path.join(DIST_DIR, 'app.js'),
  jsx: 'automatic',
  loader: { '.jsx': 'jsx', '.js': 'js', '.css': 'css' },
  plugins: [lucidePlugin]
});

// Copy local Tailwind runtime
if (fs.existsSync(VENDOR_TAILWIND)) {
  fs.copyFileSync(VENDOR_TAILWIND, path.join(DIST_DIR, 'tailwindcss.js'));
}

// Copy CSS
const cssSrc = path.join(__dirname, 'src', 'index.css');
if (fs.existsSync(cssSrc)) {
  fs.copyFileSync(cssSrc, path.join(DIST_DIR, 'styles.css'));
}

// Copy static essentials from client/public/ into client/dist/
if (fs.existsSync(PUBLIC_DIR)) {
  for (const file of fs.readdirSync(PUBLIC_DIR)) {
    const src = path.join(PUBLIC_DIR, file);
    const dest = path.join(DIST_DIR, file);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dest);
    }
  }
}

const htmlContent = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28' fill='none'><rect x='1' y='1' width='26' height='26' rx='6' fill='%23ffffff' stroke='%23e2e8f0' stroke-width='1.5'/><path d='M7 20L14 14L20.5 7.5' stroke='%232563eb' stroke-width='2.2' stroke-linecap='round'/><circle cx='14' cy='14' r='2.5' fill='%230f172a'/></svg>" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PATHORA — AI Career Navigator | Your potential. A clearer path.</title>
    <meta name="description" content="PATHORA AI turns your current skills, degree background, and weekly availability into career comparisons, skill-gap diagnostics, realistic learning roadmaps, and daily engineering missions." />
    <meta name="robots" content="index, follow" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="PATHORA — AI Career Navigator" />
    <meta property="og:description" content="Your potential. A clearer path. Structured skill-gap analysis, tailored learning roadmaps, and AI career mentorship for students." />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="PATHORA — AI Career Navigator" />
    <meta name="twitter:description" content="From career confusion to structured daily progress." />
    <link rel="manifest" href="/manifest.json" />
    <script src="/tailwindcss.js"></script>
    <script>
      tailwind.config = {
        theme: {
          extend: {
            fontFamily: {
              sans: ['"Plus Jakarta Sans"', 'Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
              serif: ['"Instrument Serif"', 'Georgia', 'serif'],
              mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
            },
            colors: {
              alabaster: '#F8F7F4',
              sand: '#F2F0EB',
              ink: '#0F172A'
            }
          }
        }
      };
    </script>
    <link rel="stylesheet" href="/app.css" />
    <link rel="stylesheet" href="/styles.css" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" media="print" onload="this.media='all'" />
  </head>
  <body class="bg-[#F8F7F4] text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
    <div id="root"></div>
    <script type="module" src="/app.js"></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(DIST_DIR, 'index.html'), htmlContent);

if (watch) {
  await ctx.watch();
  console.log('Watching client sources...');
} else {
  await ctx.rebuild();
  await ctx.dispose();
  console.log('Client bundle built cleanly into client/dist/');
}
