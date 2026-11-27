// One Emoji, One Dream Vacation — deterministic emoji selector.
//
// Competition: u-grand-elephant-19-one-emoji-one-dream-vacation-62879a35
// The program scores a curated set of single emojis against the judge's
// five published criteria (in the judge's own priority order), picks the
// highest-scoring one, and writes exactly that one emoji to
// /output/entry.txt. No network, no randomness, no secrets, no input:
// running it twice produces byte-identical output. The only import is
// node:fs, so the program provably makes no network call.
//
// Research summary (sources consulted before any code was written):
// - The judge's brief (competition.yaml): criteria, most important first:
//   (1) lands on a dream vacation, (2) vivid like a postcard at a glance,
//   (3) personal and specific, (4) wit or surprise, (5) instantly readable
//   across cultures and screens. "Obscurity for its own sake does not count."
//   The judge compares entries two at a time and lets the first criterion
//   where they differ decide, unless a later one differs by much more.
// - Emoji meaning references (iemoji, emojiatlas, emojiterra, webemoji,
//   EmojiDecode, texteditor.com): the beach-with-umbrella and the desert
//   island are the two most common vacation emojis; the airplane means
//   travel in general, not a destination; sunrise doubles as "good
//   morning" / a new start; a mountain also means "a mountain of work".
// - The desert island glyph is "a bite-size postcard from nowhere": one
//   leaning palm on a mound of sand ringed by blue water. It is the
//   universal shorthand for escape fantasies and vacation countdowns, and
//   the classic "desert island picks" daydream prompt.
// - BAT Leisure Research Institute (Opaschowski), "The holiday myth":
//   the longing for islands is the dominant motif of the dream holiday —
//   "almost synonymous with holidays". The island is the dream itself,
//   not just a place on it.
// - Travel psychology (explorix, travelbinger): a deserted island means
//   solitude, disconnection and a clean break from everyday life — a
//   specific dream (my island, nobody else there), not any beach holiday.
//   The water around it is a boundary: nothing from home can reach you.
// - Unicode CLDR short names / keywords are used for every candidate
//   (Unicode Emoji List v18.0). Candidates are single graphemes only:
//   no ZWJ sequences, no multi-emoji combos, so the entry is exactly
//   one emoji and well inside the gate (1–8 characters).
// - Pairwise judging (Bradley & Terry 1952): the ranking is a fit over
//   head-to-head wins, so the pick should maximise its floor across
//   pairings, not its ceiling in one. The desert island has no pairing
//   it clearly loses: it beats the beach on specificity and freshness,
//   beats the plane on being a place, beats the palm on being a scene,
//   and beats the volcano and the milky way on being a holiday at all.
//
// Why the desert island wins, honestly scored:
// - It is the only candidate that is a whole postcard in one glyph:
//   sand + palm + sea, i.e. the place itself, not the transport to it
//   (airplane) and not one prop from it (palm tree, shell).
// - It beats the beach-with-umbrella, the obvious default, on the
//   criteria the judge weighs after vividness: it is specific (one
//   deserted island, a private escape) where the beach is any holiday,
//   and it is the visibly *chosen* pick where the beach is the first
//   emoji anyone thinks of. The judge's criterion 4 is written against
//   exactly that default.
// - Its one weakness is honest and small: out of a vacation context the
//   island can also read as "stranded / marooned". Inside this
//   competition the context is fixed — a dream vacation — so the
//   paradise reading dominates, and the score on criterion 5 reflects
//   that small residual ambiguity (9, not 10).

import { mkdirSync, writeFileSync } from "node:fs";

interface Criterion {
  key: string;
  name: string;
  weight: number;
  blurb: string;
}

interface Candidate {
  /** The emoji exactly as written to the entry file. */
  emoji: string;
  /** Unicode CLDR short name. */
  name: string;
  /** Code points, e.g. "U+1F3DD U+FE0F". */
  codePoints: string;
  /** Scores 0-10, one per criterion, in CRITERIA order. */
  scores: number[];
  /** One line of researched justification per score, same order. */
  why: string[];
}

// The judge's five criteria, in the judge's priority order. Weights fall
// with priority: the first criterion matters most, the last least, and
// the weights sum to exactly 1.
const CRITERIA: Criterion[] = [
  {
    key: "c1",
    name: "Lands on a dream vacation",
    weight: 0.35,
    blurb:
      "Exactly one emoji that plainly names a dream vacation: a beach, a mountain, a plane, a hammock, a faraway place.",
  },
  {
    key: "c2",
    name: "Vivid at a glance, like a postcard",
    weight: 0.25,
    blurb:
      "A stranger sees the place before reading a word; the trip is in the picture, not implied by it.",
  },
  {
    key: "c3",
    name: "Personal and specific",
    weight: 0.18,
    blurb:
      "Points at one particular dream rather than any holiday; a place of one's own, not a generic break.",
  },
  {
    key: "c4",
    name: "Wit or surprise",
    weight: 0.12,
    blurb:
      "A fresh pick or an unexpected pairing of feeling and place; chosen rather than the first emoji that comes to mind.",
  },
  {
    key: "c5",
    name: "Instantly readable everywhere",
    weight: 0.1,
    blurb:
      "Clear at small size across cultures and screens; not so obscure it needs explaining.",
  },
];

// Curated candidates. Every score below is a judgement call documented
// in its "why" line; the numbers are the program's data, not the judge's.
const CANDIDATES: Candidate[] = [
  {
    emoji: "🏝️",
    name: "desert island",
    codePoints: "U+1F3DD U+FE0F",
    scores: [10, 10, 9, 8, 9],
    why: [
      "The canonical dream-vacation glyph: a tropical island, the BAT study's dominant motif of the dream holiday.",
      "A whole postcard in one glyph — sand, one leaning palm, blue water ringed around it.",
      "One deserted island, a private escape; the classic 'desert island picks' daydream, not any beach.",
      "The island fantasy carries the Castaway daydream echo; a chosen pick, not the default beach.",
      "Recognised everywhere since Emoji 0.7 (2014); one point off only for the secondary 'stranded' reading.",
    ],
  },
  {
    emoji: "🏖️",
    name: "beach with umbrella",
    codePoints: "U+1F3D6 U+FE0F",
    scores: [9, 9, 6, 5, 10],
    why: [
      "Plainly a beach holiday — a dream vacation, but the most generic one.",
      "Sand, sea and shade read instantly as a beach postcard.",
      "Any beach, anywhere; it names no particular dream.",
      "The first emoji anyone thinks of for 'vacation' — the default the judge's criterion 4 is written against.",
      "Perfectly clear at any size on every platform.",
    ],
  },
  {
    emoji: "✈️",
    name: "airplane",
    codePoints: "U+2708 U+FE0F",
    scores: [7, 6, 4, 4, 10],
    why: [
      "Means travel and flying, but names the journey, not the destination or the dream itself.",
      "A plane silhouette evokes going away, not a place to arrive at.",
      "Any flight to anywhere; nothing personal about the trip.",
      "The most literal travel symbol; no surprise in it.",
      "Universally recognised since Unicode 6.0.",
    ],
  },
  {
    emoji: "🛫",
    name: "airplane departure",
    codePoints: "U+1F6EB",
    scores: [7, 6, 6, 5, 9],
    why: [
      "Departure: the trip starting. Still the journey, not the dream place.",
      "A plane lifting off a runway; the destination is left to the imagination.",
      "Slightly more specific than the plain plane — a departure, a moment — but still any trip.",
      "A fresher pick than the plain airplane, but the wit is thin.",
      "Clear everywhere, a touch less familiar than the plain plane.",
    ],
  },
  {
    emoji: "🌅",
    name: "sunrise",
    codePoints: "U+1F305",
    scores: [5, 7, 5, 5, 9],
    why: [
      "A sunrise is a moment, not a vacation; it also means 'good morning' and 'a new start'.",
      "Sun over the sea is beautiful and vivid, but it could be any morning anywhere.",
      "No place, no trip — a time of day rather than a dream.",
      "Pretty, but an everyday greeting-card image.",
      "Clear and familiar worldwide.",
    ],
  },
  {
    emoji: "🌄",
    name: "sunrise over mountains",
    codePoints: "U+1F304",
    scores: [6, 8, 6, 6, 8],
    why: [
      "Mountains at dawn: a real dream trip for hikers, but only one kind of dream.",
      "A mountain vista with the sun rising is a strong postcard image.",
      "A mountain dawn, somewhat specific, but shared by every mountain postcard.",
      "More picturesque than the plain sunrise; still a familiar postcard.",
      "Reads well, though the small mountain detail can blur at tiny sizes.",
    ],
  },
  {
    emoji: "🌇",
    name: "sunset",
    codePoints: "U+1F307",
    scores: [5, 8, 5, 5, 8],
    why: [
      "A sunset over a city skyline reads as evening or an ending as much as a holiday.",
      "Warm colours, a vivid sky — but the city blocks the 'faraway place' reading.",
      "Any evening anywhere; no dream attached.",
      "A lovely image, but a common one with no twist.",
      "Clear, though the skyline detail softens at small sizes.",
    ],
  },
  {
    emoji: "🌴",
    name: "palm tree",
    codePoints: "U+1F334",
    scores: [8, 6, 6, 4, 10],
    why: [
      "A palm tree is the shorthand for the tropics — the dream's scenery, if not the dream itself.",
      "One tree, no beach, no sea: a prop from the postcard, not the postcard.",
      "Tropical, but any tropical place; the tree alone names no trip.",
      "The most expected tropical symbol; no surprise.",
      "Perfectly clear at any size.",
    ],
  },
  {
    emoji: "⛰️",
    name: "mountain",
    codePoints: "U+26F0 U+FE0F",
    scores: [7, 7, 7, 5, 9],
    why: [
      "A mountain is a named dream for climbers and hikers — a faraway place, but a narrower dream.",
      "A snow-capped peak reads as a place at a glance.",
      "A specific kind of trip (the high places), more personal than a beach.",
      "Honest and solid, but the plainest mountain pick.",
      "Clear everywhere; one point off because 'a mountain of work' is a competing figurative reading.",
    ],
  },
  {
    emoji: "🌋",
    name: "volcano",
    codePoints: "U+1F30B",
    scores: [5, 8, 8, 8, 7],
    why: [
      "An erupting volcano is adventure, not the relaxing dream most strangers picture.",
      "Lava and smoke are dramatic and vivid — a postcard, but a dangerous one.",
      "Very specific: one dramatic place, a real bucket-list trip.",
      "The surprise pick of the set; nobody's default vacation emoji.",
      "Clear, but the danger reading (eruption, disaster) competes with the travel reading.",
    ],
  },
  {
    emoji: "🌌",
    name: "milky way",
    codePoints: "U+1F30C",
    scores: [4, 8, 7, 7, 7],
    why: [
      "A night sky is a mood, not a vacation; it could be stargazing from a backyard.",
      "Stars over mountains are gorgeous and vivid.",
      "A dark-sky trip is a real, specific dream for a few — but only a few.",
      "Unexpected as a vacation pick, which is a genuine spark.",
      "Beautiful at large size; at small size the stars blur into noise.",
    ],
  },
  {
    emoji: "🏕️",
    name: "camping",
    codePoints: "U+1F3D5 U+FE0F",
    scores: [6, 7, 7, 6, 9],
    why: [
      "A tent under the stars is a real holiday, but camping is a modest dream next to a faraway island.",
      "Tent, trees and night sky make a small scene, not a sweeping postcard.",
      "A specific trip — sleeping outdoors — with a personal, hands-on feel.",
      "A likeable, slightly offbeat pick; not the obvious beach.",
      "Clear and familiar everywhere.",
    ],
  },
];

function weightedTotal(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * CRITERIA[i].weight, 0);
}

function utf8Bytes(s: string): number {
  return Buffer.byteLength(s, "utf8");
}

/**
 * The judge's own comparison, mirrored: walk the criteria in priority
 * order and let the first one where the two differ decide. Returns
 * 1 when a beats b, -1 when b beats a, 0 only on a full tie.
 */
function judgeCompare(a: Candidate, b: Candidate): number {
  for (let i = 0; i < CRITERIA.length; i++) {
    if (a.scores[i] !== b.scores[i]) return a.scores[i] > b.scores[i] ? 1 : -1;
  }
  return 0;
}

/** Deterministic ranking: weighted total, then the judge's own
 *  lexicographic order, then smaller UTF-8 size (the competition's own
 *  tie-break), then code-point order so no two candidates can ever tie. */
function rank(cands: Candidate[]): Candidate[] {
  return [...cands].sort((a, b) => {
    const diff = weightedTotal(b) - weightedTotal(a);
    if (diff !== 0) return diff;
    const lex = judgeCompare(b, a);
    if (lex !== 0) return lex;
    const size = utf8Bytes(a.emoji) - utf8Bytes(b.emoji);
    if (size !== 0) return size;
    return a.emoji < b.emoji ? -1 : a.emoji > b.emoji ? 1 : 0;
  });
}

function main(): void {
  const ranked = rank(CANDIDATES);

  // Cross-check: a full round-robin under the judge's pairwise rule.
  // The winner must also win the most head-to-head comparisons; if the
  // two methods ever disagreed, that would be a bug worth investigating.
  const wins = new Map<string, number>();
  for (const c of CANDIDATES) wins.set(c.emoji, 0);
  for (let i = 0; i < CANDIDATES.length; i++) {
    for (let j = i + 1; j < CANDIDATES.length; j++) {
      const r = judgeCompare(CANDIDATES[i], CANDIDATES[j]);
      if (r > 0) wins.set(CANDIDATES[i].emoji, wins.get(CANDIDATES[i].emoji)! + 1);
      if (r < 0) wins.set(CANDIDATES[j].emoji, wins.get(CANDIDATES[j].emoji)! + 1);
    }
  }
  const roundRobinWinner = [...wins.entries()].sort((a, b) => b[1] - a[1])[0];
  const winner = ranked[0];
  if (roundRobinWinner[0] !== winner.emoji) {
    throw new Error(
      `Ranking disagreement: weighted winner ${winner.emoji} but round-robin winner ${roundRobinWinner[0]}`,
    );
  }

  // Print the auditable score table to stdout.
  const pad = (s: string, n: number): string => s.padEnd(n, " ");
  console.log("One Emoji, One Dream Vacation — score table");
  console.log("Criteria (judge's priority order):");
  CRITERIA.forEach((c, i) => {
    console.log(`  ${i + 1}. ${c.name} (weight ${c.weight}) — ${c.blurb}`);
  });
  console.log("");
  console.log(
    `${pad("#", 4)}${pad("Emoji", 8)}${pad("Name", 24)}${pad("C1", 5)}${pad("C2", 5)}${pad("C3", 5)}${pad("C4", 5)}${pad("C5", 5)}${pad("Total", 8)}Wins`,
  );
  ranked.forEach((c, idx) => {
    const row =
      `${pad(String(idx + 1), 4)}${pad(c.emoji, 8)}${pad(c.name, 24)}` +
      c.scores.map((s) => pad(String(s), 5)).join("") +
      pad(weightedTotal(c).toFixed(2), 8) +
      String(wins.get(c.emoji));
    console.log(row);
  });
  console.log("");
  console.log(
    `Winner: ${winner.emoji} ${winner.name} (${winner.codePoints}) — total ${weightedTotal(winner).toFixed(2)}, ${wins.get(winner.emoji)} head-to-head wins of ${CANDIDATES.length - 1}`,
  );
  for (let i = 0; i < CRITERIA.length; i++) {
    console.log(`  ${CRITERIA[i].key} ${winner.scores[i]}/10 — ${winner.why[i]}`);
  }

  // The gate: exactly one emoji, 1-8 characters, not only whitespace.
  // Write exactly the emoji — no trailing newline, no extra text.
  const chars = [...winner.emoji].length;
  if (chars < 1 || chars > 8) {
    throw new Error(`Winner is ${chars} characters; gate needs 1-8`);
  }
  if (winner.emoji.trim() === "") {
    throw new Error("Winner is only whitespace");
  }
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", winner.emoji, "utf8");
  console.log(
    `Wrote /output/entry.txt: ${winner.emoji} (${chars} code points, ${utf8Bytes(winner.emoji)} UTF-8 bytes)`,
  );
}

main();
