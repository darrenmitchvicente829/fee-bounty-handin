// Hands in the bounties this account launched for make.fun's money-contributed bounty (Node 22, standard library
// only). It reads BOUNTY.json from the repository, refuses a list the gate would refuse, and writes the same bytes to
// the output directory. The house reads the bounties themselves, so nothing else is written.
//
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { readBountyFile } from './lib/bounty-file.ts';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(botDir, 'BOUNTY.json');

function stop(message: string): never {
  console.error(`BOUNTY.json: ${message}`);
  process.exit(1);
}

let bytes: Buffer;
try {
  bytes = readFileSync(source);
} catch (err) {
  stop(`could not be read from ${botDir}: ${(err as Error).message}`);
}

const reading = readBountyFile(bytes);
if (!reading.ok) stop(reading.problem);

// The copy is byte for byte, so two runs always write the same file. Run in place (output and repository the same
// directory), the file is already where the gate reads it and is left alone.
const target = join(outputDir, 'BOUNTY.json');
if (resolve(target) !== resolve(source)) {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(target, bytes);
}
