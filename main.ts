// Late excuse, one line, no garnish.
//
// A held door is the smallest polite act there is, so the joke lets that
// courtesy run away with the narrator: the man coming through is a groom
// carrying his own wedding cake, and gratitude promotes the door-holder
// straight to best man, speech due Saturday. The program only has to
// deliver that sentence intact and refuse to ship anything the gate
// would reject.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const LINE =
  "Sorry, I held the door for a groom carrying his own cake, so now I'm his best man and my speech is Saturday.";

const TARGET = "/output/entry.txt";
const LIMIT = 200;

function guard(text: string): void {
  if (text.trim() === "") {
    throw new Error("blank excuses convince nobody");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("the excuse has to fit on a single line");
  }
  const count = [...text].length;
  if (count > LIMIT) {
    throw new Error(`line runs ${count} characters, past the ${LIMIT} cap`);
  }
  if (text !== text.trim()) {
    throw new Error("stray whitespace at either end of the line");
  }
}

function emit(): void {
  guard(LINE);
  mkdirSync(dirname(TARGET), { recursive: true });
  writeFileSync(TARGET, LINE + "\n", "utf8");
}

// Read the result back before calling it done. A truncated write on the
// server would mean the judge never sees the line at all, so any drift
// between what was meant and what landed should stop the run loudly.
function confirm(): void {
  const landed = readFileSync(TARGET, "utf8");
  if (landed !== LINE + "\n") {
    throw new Error("written entry drifted from the intended line");
  }
  const rows = landed.replace(/\n$/, "").split("\n");
  if (rows.length !== 1) {
    throw new Error(`expected one row, found ${rows.length}`);
  }
  guard(rows[0]);
}

// Second pass over the sentence itself, separate from the file checks:
// the excuse only works if every load-bearing piece survives editing.
// The apology opens it, the groom and his cake set the trap, and the
// best-man speech on Saturday is the consequence that must stay last,
// so each anchor is required and their order is verified explicitly.
function auditAnchors(text: string): void {
  const anchors = ["Sorry,", "groom", "cake", "best man", "Saturday."];
  let cursor = -1;
  for (const anchor of anchors) {
    const at = text.indexOf(anchor, cursor + 1);
    if (at === -1) {
      throw new Error(`missing or misplaced anchor: ${anchor}`);
    }
    cursor = at;
  }
  if (!text.endsWith("Saturday.")) {
    throw new Error("the line must stop on the Saturday punchline");
  }
}

emit();
confirm();
auditAnchors(LINE);
