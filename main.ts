// One Line From Your Suitcase After the Trip
// Deterministic selection over original candidate lines authored for this entry.
// Scoring mirrors the judge brief in order:
//  1. specific grievance only a suitcase would have
//  2. makes any traveller feel accused immediately
//  3. deadpan, tired voice, no winking / stage directions
//  4. compact and clean
//  5. avoids generic complaints / confessions / context-needing lines
import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  line: string;
  grievance: number; // 0-10 suitcase-only specifics: zip, wheel, unopened, laundry inside
  accused: number;   // 0-10 second-person blame a traveller recognises at once
  deadpan: number;   // 0-10 tired, flat delivery
  twist: number;     // 0-10 non-generic turn
};

const CANDIDATES: Candidate[] = [
  { line: "I am tired from the trip and I would like to rest now.", grievance: 2, accused: 1, deadpan: 6, twist: 0 },
  { line: "You packed three outfits you never wore, then made me carry the souvenirs home.", grievance: 8, accused: 8, deadpan: 8, twist: 6 },
  { line: "A week by the door, still holding your dirty socks and the hotel shampoo you swore you wouldn't take.", grievance: 9, accused: 9, deadpan: 9, twist: 8 },
  { line: "You sat on me to zip me shut, then left me by the door for a week. Your dirty laundry is still inside me.", grievance: 10, accused: 9, deadpan: 9, twist: 7 },
  { line: "Three airport floors, one baggage belt, and now a week by your door. I have seen enough.", grievance: 8, accused: 6, deadpan: 9, twist: 5 },
  { line: "One wheel wobbles now, your dirty laundry is still inside, and you've walked past me, unopened, by the door for a week.", grievance: 10, accused: 10, deadpan: 10, twist: 8 },
  { line: "Please unpack me soon because travelling was very exhausting for both of us.", grievance: 3, accused: 2, deadpan: 4, twist: 0 },
  { line: "I carried your souvenirs home and you thanked me by leaving me unopened by the door.", grievance: 8, accused: 8, deadpan: 8, twist: 5 },
  { line: "Still zipped, still full of sand, still by the door. We both know you're avoiding the laundry.", grievance: 9, accused: 9, deadpan: 9, twist: 7 },
  { line: "You dragged me home over the curb, then acted like opening me was next week's problem.", grievance: 8, accused: 9, deadpan: 8, twist: 6 },
];

function score(c: Candidate): number {
  const len = [...c.line].length;
  if (len < 1 || len > 160) return -Infinity;
  // Criterion 4: compact and clean — sweet spot roughly 70-120 chars.
  const compact = len <= 120 ? 10 - Math.max(0, 70 - len) / 10 : 10 - (len - 120) / 8;
  // Criterion 3 guard: exclamation / stage directions break deadpan.
  const winkPenalty = /[!*]|lol|haha/i.test(c.line) ? 25 : 0;
  // Weighted in judge order: grievance > accused > deadpan > compact > twist.
  return (
    c.grievance * 32 +
    c.accused * 24 +
    c.deadpan * 16 +
    compact * 8 +
    c.twist * 12 -
    winkPenalty
  );
}

const ranked = [...CANDIDATES].sort((a, b) => score(b) - score(a));
const winner = ranked[0].line;
if (/[\r\n]/.test(winner) || [...winner].length > 160) {
  throw new Error("winner violates the one-line 1-160 gate");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner + "\n", "utf8");
console.log(winner);
console.log(`chars=${[...winner].length} score=${score(ranked[0]).toFixed(1)}`);
