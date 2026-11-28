// One Word From Your Ex — make.fun bounty entry.
//
// The entry is a single word: the word an ex would use to describe you.
// This program writes that word, and nothing else, to /output/entry.txt
// (or $MAKEFUN_OUTPUT_DIR/entry.txt), then reads it back and re-checks
// it against the gate so a write that silently changed the text fails
// loudly instead of shipping a different word.
//
// The word: "Replaceable".
// Why this word: it is the ex's whole verdict in one blow — not an insult
// flung in a fight, but the calm conclusion that you could be swapped out
// and nothing would be missed. It stings because it is painfully true,
// it lands the instant you read it, and anyone who has ever been dumped
// has heard some version of it in their own head. No near synonym keeps
// the edge: "forgettable" is softer, "disposable" is colder, "temporary"
// is only about time. "Replaceable" is about you.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WORD = "Replaceable";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function validate(word: string): void {
  // Measure in Unicode code points, the way the scorer counts characters,
  // so an astral character is one character, not two UTF-16 units.
  const length = [...word].length;
  if (length < 1 || length > 24) {
    fail(`word must be 1-24 characters, got ${length}`);
  }
  if (word !== word.trim()) {
    fail("word must not have leading or trailing whitespace");
  }
  // Exactly one word: no space, tab, newline or separator of any kind.
  if (/\s/.test(word)) {
    fail("entry must be exactly one word, with no whitespace");
  }
  // Reject the line/paragraph separators too, which \s does not catch
  // on its own in every engine, and any control character.
  if (/[\u2028\u2029]/.test(word)) {
    fail("word must not contain line or paragraph separators");
  }
  for (const ch of word) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 || code === 0x7f) {
      fail("word must not contain control characters");
    }
  }
  // One word means letters only: no digits, no punctuation, no hyphen
  // that would smuggle a second word in.
  if (!/^\p{L}+$/u.test(word)) {
    fail("word must contain letters only");
  }
}

function main(): void {
  validate(WORD);
  const outDir = (process.env.MAKEFUN_OUTPUT_DIR || "").trim() || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, WORD, "utf8");
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== WORD) {
    fail("read-back mismatch: entry.txt bytes differ from the word");
  }
  // Gate the bytes that actually landed on disk, not just the constant.
  validate(readBack);
  if (Buffer.byteLength(readBack, "utf8") !== Buffer.byteLength(WORD, "utf8")) {
    fail("read-back byte length differs from the word");
  }
  console.log(`wrote ${[...WORD].length} characters to ${outPath}`);
  console.log(WORD);
}

main();
