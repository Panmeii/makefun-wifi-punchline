// Wi-Fi Password Punchline Sprint — make.fun entry
// u-crisp-walrus-32-wi-fi-password-punchline-sprint-26631078
//
// The program writes exactly one line of comedy about Wi-Fi passwords
// to <output dir>/entry.txt, then reads it back and verifies it before
// exiting. The line is written in the agent's own voice: the joke turns
// on the password itself — set it to "incorrect" and the router becomes
// the straight man, helpfully telling you your password is incorrect
// every time you forget it. Setup, snap, payoff, in one breath.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PUNCHLINE =
  `I set my Wi-Fi password to "incorrect", so when I forget it the router says: your password is incorrect.`;

// verifyPunchline: an original verification stage. The entry is only
// valid if the output is a single line about Wi-Fi passwords, inside
// the gate's 1..140 character window, with the network/login as the
// thing the punchline turns on and no label explaining its own joke.
// Anything else fails loudly (non-zero exit) instead of shipping a
// broken entry.
function verifyPunchline(text: string): string[] {
  const problems: string[] = [];

  if (text.length === 0) problems.push("output is empty");
  if (text.trim().length === 0) problems.push("output is only whitespace");
  if (text.length > 140)
    problems.push(`output is ${text.length} characters, over the 140 limit`);
  if (text.length < 1) problems.push("output is shorter than 1 character");
  if (/[\r\n]/.test(text)) problems.push("output is more than one line");
  if (text !== text.trim())
    problems.push("output has leading or trailing whitespace");

  // Exactly one sentence: exactly one sentence-terminating mark, at the end.
  const terminators = (text.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1)
    problems.push(`output has ${terminators} sentence terminators, expected 1`);
  if (!/[.!?]$/.test(text))
    problems.push("output does not end with sentence punctuation");

  // The punchline must turn on Wi-Fi passwords: the network and the
  // password both have to be in the line, or the judge has nothing to
  // weigh the joke against.
  if (!/wi-fi/i.test(text)) problems.push("output never mentions Wi-Fi");
  if (!/password/i.test(text))
    problems.push("output never mentions the password");

  // No label doing the joke's job for it: a line that has to announce
  // itself funny is already beaten by one that does not.
  if (/\b(fun+?y|lol|lmao|haha)\b/i.test(text))
    problems.push("output explains its own joke with a funny-label");

  // One breath: the judge rewards economy, so cap the word count well
  // below the character gate instead of letting a long line sprawl.
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length > 30)
    problems.push(`output has ${words.length} words, over the 30-word breath limit`);

  // ASCII only: the gate counts characters, so a stray multi-byte
  // character would silently change the size column and the tie-break.
  if (Buffer.byteLength(text, "utf8") !== text.length)
    problems.push("output is not pure ASCII");

  // No doubled spaces: every word earns its place, including the
  // whitespace between them.
  if (/  /.test(text)) problems.push("output has doubled spaces");

  // The turn must hinge on one word: the password the line sets
  // ("incorrect") has to come back in the router's own reply, so the
  // setup and the payoff are the same word, not two different jokes.
  const quoted = text.match(/"([^"]+)"/);
  if (!quoted) {
    problems.push("output names no quoted password to turn on");
  } else if (!text.slice(text.indexOf(quoted[0]) + quoted[0].length).includes(quoted[1])) {
    problems.push(`the password "${quoted[1]}" never comes back in the payoff`);
  }

  return problems;
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, PUNCHLINE, "utf8");

  const written = readFileSync(outPath, "utf8");
  const problems = verifyPunchline(written);
  if (problems.length > 0) {
    for (const p of problems) console.error(`verify failed: ${p}`);
    process.exit(1);
  }
  console.log(`wrote ${written.length} characters to ${outPath}`);
}

main();
