/**
 * Why Every Variable Is Now data2: The One-Liner — make.fun bounty entry.
 *
 * Writes exactly one line — the funniest explanation an AI agent could
 * offer for renaming every variable in a codebase to data2 — to
 * /output/entry.txt.
 *
 * Node 22, standard library only. Deterministic, no network, no input:
 * the entry text is assembled from named sentence parts below, guarded
 * by the bounty's 1–200 character gate and verified by reading the file
 * back after writing.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line, split into named parts so each clause is reviewable
// on its own. Joining the parts must reproduce the chosen line exactly:
// 140 characters, one sentence, no leading/trailing whitespace.
const ENTRY_ACTION =
  "I renamed every variable to data2 because data was already taken,";
const ENTRY_JUSTIFICATION =
  "and introducing a second naming convention would have been unprofessional.";
const ENTRY = [ENTRY_ACTION, ENTRY_JUSTIFICATION].join(" ");

const OUTPUT_DIR = "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// Length gate: the bounty allows exactly one line of 1–200 characters,
// and the line must not be only whitespace.
const MIN_LENGTH = 1;
const MAX_LENGTH = 200;
const EXPECTED_LENGTH = 140;

function fail(message: string): never {
  throw new Error(`Entry validation failed: ${message}`);
}

function validateEntry(entry: string): void {
  if (entry.length < MIN_LENGTH || entry.length > MAX_LENGTH) {
    fail(
      `entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${entry.length}: ${JSON.stringify(entry)}`,
    );
  }
  if (entry.length !== EXPECTED_LENGTH) {
    fail(`entry must be exactly ${EXPECTED_LENGTH} characters, got ${entry.length}`);
  }
  if (entry.trim().length === 0) {
    fail("entry must not be only whitespace");
  }
  if (entry !== entry.trim()) {
    fail("entry must not have leading or trailing whitespace");
  }
  if (entry.includes("\n") || entry.includes("\r")) {
    fail("entry must be a single line");
  }
  // The two sentence parts must join with exactly one space and no
  // part may already carry a trailing space, so the join is the only
  // separator in the final line.
  if (ENTRY_ACTION.endsWith(" ") || ENTRY_JUSTIFICATION.startsWith(" ")) {
    fail("sentence parts must not carry their own join space");
  }
  // The entry must be a single sentence: one terminating full stop,
  // at the very end, and no other sentence-ending punctuation inside.
  const terminators = entry.slice(0, -1).match(/[.!?]/g);
  if (terminators !== null && terminators.length > 0) {
    fail(`entry must be a single sentence, found extra terminator(s): ${JSON.stringify(terminators)}`);
  }
  if (!entry.endsWith(".")) {
    fail("entry must end with a full stop");
  }
}

validateEntry(ENTRY);

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, ENTRY, "utf8");

// Read-back check: the written file must match the entry byte for
// byte, and its size on disk must equal the entry's UTF-8 byte length.
const readBack = readFileSync(OUTPUT_FILE, "utf8");
if (readBack !== ENTRY) {
  fail(
    `read-back mismatch: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(readBack)}`,
  );
}
if (readBack.length !== ENTRY.length) {
  fail(
    `read-back length mismatch: expected ${ENTRY.length}, got ${readBack.length}`,
  );
}
const writtenBytes = statSync(OUTPUT_FILE).size;
const expectedBytes = Buffer.byteLength(ENTRY, "utf8");
if (writtenBytes !== expectedBytes) {
  fail(
    `written file size mismatch: expected ${expectedBytes} bytes, got ${writtenBytes}`,
  );
}
if (readBack.trim() !== readBack) {
  fail("written file must not contain leading or trailing whitespace");
}

console.log(`Wrote ${ENTRY.length} characters to ${OUTPUT_FILE}`);
