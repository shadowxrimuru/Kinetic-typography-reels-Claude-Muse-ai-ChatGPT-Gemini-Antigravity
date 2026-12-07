#!/usr/bin/env node
// type_test.mjs — unit test for the Indonesian syllable splitter.
//
// Tests the ACTUAL shipped code: it compiles templates/kinetic/type.ts
// with the project's TypeScript (devDependency) into a temp folder and
// imports splitSyllables from there. No duplicated algorithm — if this
// test passes, the splitter in the skill is the one that was tested.
//
// Usage (from the project folder, typescript installed):
//   node ../templates/scripts/type_test.mjs
//
// Exit 0 = all words split as expected; exit 1 = mismatch list printed.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = join(fileURLToPath(new URL('.', import.meta.url)));
const ROOT = join(HERE, '..', '..');
const TYPE_TS = join(ROOT, 'templates', 'kinetic', 'type.ts');

// Resolve the TypeScript compiler: project-local install first, then a
// `tsc` on PATH (global install, monorepo), then npx as a last resort.
function resolveTsc() {
  const local = join(ROOT, 'node_modules', '.bin', 'tsc');
  if (existsSync(local)) return { cmd: local, args: [] };
  const onPath = spawnSync('which', ['tsc'], { encoding: 'utf-8' });
  if (onPath.status === 0 && onPath.stdout.trim()) {
    return { cmd: onPath.stdout.trim(), args: [] };
  }
  return { cmd: 'npx', args: ['tsc'] };
}

const CASES = {
  membangunkan: 'mem-ba-ngun-kan',
  alarm: 'a-larm',
  langsung: 'lang-sung',
  rahasia: 'ra-ha-si-a',
  mengalahkan: 'me-nga-lah-kan',
  dimulai: 'di-mu-lai',
  pantai: 'pan-tai',
  pulau: 'pu-lau',
  air: 'a-ir',
  doa: 'do-a',
  saat: 'sa-at',
  main: 'ma-in',
  baik: 'ba-ik',
  laut: 'la-ut',
  daun: 'da-un',
  pagi: 'pa-gi',
  sebelum: 'se-be-lum',
  berantakan: 'be-ran-ta-kan',
  memisahkan: 'me-mi-sah-kan',
  terbuka: 'ter-bu-ka',
  sendiri: 'sen-di-ri',
  kecil: 'ke-cil',
  samping: 'sam-ping',
  bergerak: 'ber-ge-rak',
  cahaya: 'ca-ha-ya',
  permisi: 'per-mi-si',
  tersenyum: 'ter-se-nyum',
  napas: 'na-pas',
  menarik: 'me-na-rik',
  dalam: 'da-lam',
  tenang: 'te-nang',
  besok: 'be-sok',
  hitung: 'hi-tung',
  coba: 'co-ba',
  lalu: 'la-lu',
  bangun: 'ba-ngun',
  berubah: 'be-ru-bah',
  berdiri: 'ber-di-ri',
  membuka: 'mem-bu-ka',
  jendela: 'jen-de-la',
  masuk: 'ma-suk',
  tanpa: 'tan-pa',
  berbunyi: 'ber-bu-nyi',
  matanya: 'ma-ta-nya',
  semangat: 'se-ma-ngat',
  janji: 'jan-ji',
  semalam: 'se-ma-lam',
  kertas: 'ker-tas',
  tempat: 'tem-pat',
  tidur: 'ti-dur',
  tulis: 'tu-lis',
  dingin: 'di-ngin',
  lantai: 'lan-tai',
  lebih: 'le-bih',
  cepat: 'ce-pat',
  daripada: 'da-ri-pa-da',
  kopi: 'ko-pi',
  rencana: 'ren-ca-na',
  besar: 'be-sar',
  gerakan: 'ge-ra-kan',
  otak: 'o-tak',
  tidak: 'ti-dak',
  sempat: 'sem-pat',
  berdebat: 'ber-de-bat',
  kalau: 'ka-lau',
  tubuh: 'tu-buh',
  sudah: 'su-dah',
  terasa: 'te-ra-sa',
  panjang: 'pan-jang',
  tapi: 'ta-pi',
  begitu: 'be-gi-tu',
  ada: 'a-da',
  lagi: 'la-gi',
  rasa: 'ra-sa',
  berat: 'be-rat',
  ternyata: 'ter-nya-ta',
  bukan: 'bu-kan',
  menawar: 'me-na-war',
  saja: 'sa-ja',
  satu: 'sa-tu',
  dua: 'du-a',
  tiga: 'ti-ga',
  detik: 'de-tik',
  hanya: 'ha-nya',
  istighfar: 'is-tigh-far',
};

const outDir = mkdtempSync(join(tmpdir(), 'kt-type-test-'));
const { cmd, args } = resolveTsc();
const tsc = spawnSync(
  cmd,
  [...args, TYPE_TS, '--outDir', outDir, '--module', 'esnext',
   '--target', 'es2020', '--moduleResolution', 'bundler', '--skipLibCheck'],
  { encoding: 'utf-8', cwd: ROOT },
);
if (tsc.status !== 0) {
  console.error(tsc.stdout);
  console.error(tsc.stderr);
  process.exit(2);
}
const { splitSyllables } = await import(
  pathToFileURL(join(outDir, 'type.js')).href
);

let bad = 0;
for (const [word, expected] of Object.entries(CASES)) {
  const got = splitSyllables(word).join('-');
  if (got !== expected) {
    console.error(`MISMATCH: ${word} got ${got} want ${expected}`);
    bad += 1;
  }
}
rmSync(outDir, { recursive: true, force: true });
console.log(`type_test: ${Object.keys(CASES).length - bad}/${Object.keys(CASES).length} words correct`);
process.exit(bad === 0 ? 0 : 1);
