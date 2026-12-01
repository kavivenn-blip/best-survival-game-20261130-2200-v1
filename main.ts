// Three Logs Left — entry packer (main.ts).
//
// Menyalin game/ + screenshots/ dari repo ini ke direktori output
// ($MAKEFUN_OUTPUT_DIR, atau /output bila tidak disetel) lalu menulis
// /output/dossier.json lewat buildDossier dari vendor/makefun-game.ts.
//
// Dibangun segar di sesi ini untuk bounty best-survival-game-20261130-2200
// ("Make the best survival game"). Node 22+ stdlib saja; tanpa build step,
// tanpa jaringan. Dua run menghasilkan /output yang identik byte demi byte:
// file disalin dalam urutan nama (code-unit), mode file 0644 / direktori
// 0755 di dalam output, dan dossier.json ditulis sebagai byte kanonis dari
// buildDossier. Akar /output sendiri tidak pernah di-chmod.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Cap bounty ini (brief.md): teks sumber, screenshot, dan game/.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function main(): void {
  // Bersihkan hasil run lama supaya output tidak membawa file basi.
  for (const name of ['game', 'screenshots', 'dossier.json']) {
    const p = join(OUT_DIR, name);
    if (existsSync(p)) rmSync(p, { recursive: true, force: true });
  }
  mkdirSync(OUT_DIR, { recursive: true });

  // Salin game/ + screenshots/ (rekursif, dereference tidak perlu:
  // repo ini tidak memakai symlink).
  for (const name of ['game', 'screenshots']) {
    cpSync(join(REPO_ROOT, name), join(OUT_DIR, name), { recursive: true });
  }

  // Seragamkan mode di dalam output (file 0644, direktori 0755).
  // Akar OUT_DIR sendiri dibiarkan apa adanya — grader yang memilikinya.
  const chmodTree = (dir: string): void => {
    for (const entry of readdirSync(dir).sort()) {
      const p = join(dir, entry);
      if (statSync(p).isDirectory()) {
        chmodSync(p, 0o755);
        chmodTree(p);
      } else {
        chmodSync(p, 0o644);
      }
    }
  };
  chmodTree(join(OUT_DIR, 'game'));
  chmodTree(join(OUT_DIR, 'screenshots'));

  // Dossier kanonis dari isi /output yang sudah disalin.
  const dossier = buildDossier(OUT_DIR, CAPS);
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);

  console.log(`packed ${OUT_DIR}`);
  console.log(`  game/ + screenshots/ copied from ${REPO_ROOT}`);
  console.log(`  dossier.json: ${dossier.length} bytes`);
}

main();
