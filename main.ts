// Lumbung Keluarga — hand-in program (Node 22, standard library only).
//
// What it does, in order:
//   1. Works out the output directory: MAKEFUN_OUTPUT_DIR when set, else
//      /output (the grader's writable directory).
//   2. Copies this repository's app/ (the static budget site) and
//      screenshots/ (four real renders of it) into the output directory,
//      file by file in sorted order, so two runs write identical bytes.
//   3. Writes /output/dossier.json with buildDossier from the kit's
//      vendored library (vendor/makefun-frontend.ts, unchanged), using the
//      bounty gate's caps: at most 4 screenshots of 256 KiB each, app/ at
//      most 993 entries / 16 MiB, dossier text at most 160 KiB.
//
// It reads nothing from the network and writes nothing outside the output
// directory. Run it from a fresh copy with no flags:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

function copyTree(sourceDir, targetDir) {
  mkdirSync(targetDir, { recursive: true });
  const entries = readdirSync(sourceDir).sort();
  for (const name of entries) {
    const from = join(sourceDir, name);
    const to = join(targetDir, name);
    const info = statSync(from);
    if (info.isDirectory()) {
      copyTree(from, to);
    } else if (info.isFile()) {
      mkdirSync(dirname(to), { recursive: true });
      copyFileSync(from, to);
    }
    // Anything that is neither a plain file nor a directory is skipped:
    // the gate only accepts plain files and directories under app/.
  }
}

copyTree(join(repoRoot, "app"), join(outputDir, "app"));
copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log("Lumbung Keluarga handed in to " + outputDir);
