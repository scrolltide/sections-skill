// Proves the skill's pattern code works as written. Run: node tools/test-patterns.mjs [--modules <node_modules>]
//
// 1. Every fenced code block in patterns/*.md whose first line names a path (// src/sections/...)
//    is written to .test/ at that path, byte for byte.
// 2. demo/ (a page that stacks every worked section, each wrapped in data-section) is copied in.
// 3. tsc --noEmit with strict settings, then esbuild bundles it.
// 4. The skill's own scripts/sectioncheck.mjs runs against the build, hostile host included.
// 5. sectioncheck must also fail a page with four planted faults.
//
// Needs react, react-dom, @types/react, @types/react-dom, typescript, esbuild and playwright(-core):
// `npm install` here, or point --modules at a node_modules folder that has them.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = 'scrolltide-sections';
const skillDir = join(root, 'skills', SKILL);
const test = join(root, '.test');
const i = process.argv.indexOf('--modules');
const modules = resolve(i > -1 ? process.argv[i + 1] : join(root, 'node_modules'));
if (!existsSync(join(modules, 'react'))) {
  console.error(`no react in ${modules}: run npm install, or pass --modules <node_modules>`);
  process.exit(2);
}

rmSync(test, { recursive: true, force: true });
mkdirSync(test, { recursive: true });

let written = 0;
for (const f of readdirSync(join(skillDir, 'patterns')).filter((f) => f.endsWith('.md'))) {
  const md = readFileSync(join(skillDir, 'patterns', f), 'utf8');
  for (const [, body] of md.matchAll(/```(?:ts|tsx|css|js)\n([\s\S]*?)\n```/g)) {
    const path = /^(?:\/\/|\/\*)\s*(src\/[\w./-]+)/.exec(body)?.[1];
    if (!path) continue;
    const out = join(test, path);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, body + '\n');
    written++;
  }
}
cpSync(join(root, 'demo'), test, { recursive: true });
execFileSync(process.platform === 'win32' ? 'cmd' : 'ln', process.platform === 'win32' ? ['/c', 'mklink', '/J', join(test, 'node_modules'), modules] : ['-s', modules, join(test, 'node_modules')], { stdio: 'ignore' });
console.log(`${written} files from patterns/, plus demo/`);

const bin = (name) => join(modules, '.bin', process.platform === 'win32' ? `${name}.cmd` : name);
const run = (cmd, args, label) => {
  try {
    execFileSync(cmd, args, { cwd: test, stdio: 'pipe', shell: process.platform === 'win32' });
    console.log(`ok    ${label}`);
  } catch (e) {
    console.error(`FAIL  ${label}\n${String(e.stdout || '')}${String(e.stderr || '')}`);
    process.exit(1);
  }
};
run(bin('tsc'), ['--noEmit', '-p', 'tsconfig.json'], 'typecheck (strict)');
run(bin('esbuild'), ['src/main.tsx', '--bundle', '--format=esm', '--jsx=automatic', '--outdir=dist', '--loader:.css=css', '--log-level=warning'], 'bundle');
cpSync(join(test, 'index.html'), join(test, 'dist', 'index.html'));

const check = (target, out) => {
  try {
    return { code: 0, out: execFileSync(process.execPath, [join(skillDir, 'scripts', 'sectioncheck.mjs'), target, out], { cwd: test, encoding: 'utf8' }) };
  } catch (e) {
    return { code: e.status, out: String(e.stdout) };
  }
};

const good = check(join(test, 'dist'), join(test, 'shots'));
console.log(good.out);
if (good.code !== 0) {
  console.error('FAIL  sectioncheck found blocking problems in the worked sections');
  process.exit(1);
}

// The checker must also fail what it claims to catch: a section stylesheet with a bare h2 rule (it
// restyles the host's headings), a paragraph that relies on inheriting its colour (a host's p rule
// wins), a fixed poster scaled to a phone with no phone layout, and content that never reveals.
mkdirSync(join(test, 'broken'), { recursive: true });
writeFileSync(
  join(test, 'broken', 'index.html'),
  `<!doctype html><html><head><meta charset="utf-8"><title>broken</title><style>
html, body { margin: 0; background: #111; }
.bd { background: #222; color: #eee; font: 16px/1.5 system-ui; padding: 40px; }
h2 { font-size: 40px; color: #fff; }
.bd__late { opacity: 0; }
.bp { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: #333; }
.bp__stage { position: absolute; top: 0; left: 0; width: 1600px; height: 900px; transform-origin: 0 0; color: #fff; font: 16px system-ui; padding: 60px; }
</style></head><body>
<div data-section="leaky"><section class="bd"><h2>Leaky heading</h2><p>A paragraph with no class of its own.</p><p class="bd__late">Waits for a reveal that never comes.</p></section></div>
<div data-section="poster"><div class="bp"><div class="bp__stage">Body text drawn at 16px on a 1600px canvas.</div></div></div>
<script>
const fit = () => document.querySelectorAll('.bp').forEach((b) => (b.firstElementChild.style.transform = 'scale(' + b.clientWidth / 1600 + ')'));
fit();
addEventListener('resize', fit);
</script></body></html>`,
);
const bad = check(join(test, 'broken'), join(test, 'shots-broken'));
const expected = [/styles? the host's own elements/, /a hostile host restyles it/, /text renders at [\d.]+px on a 390px phone/, /content stays hidden under reduced motion/];
const missed = expected.filter((re) => !re.test(bad.out));
if (bad.code !== 1 || missed.length) {
  console.error(`FAIL  sectioncheck missed planted faults: ${missed.map(String).join(', ') || `exit code ${bad.code}`}\n${bad.out}`);
  process.exit(1);
}
console.log('ok    sectioncheck catches all four planted faults');
