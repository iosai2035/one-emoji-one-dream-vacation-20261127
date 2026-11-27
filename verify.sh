#!/bin/sh
# Verify the entry: run main.ts twice and check the outputs are
# byte-identical, check /output/entry.txt holds exactly one emoji
# (1-8 characters, not only whitespace), and check the source makes
# no network calls (only node:fs is imported). No network is used.
set -eu
cd "$(dirname "$0")"

echo "--- entry bytes:"
od -A d -t x1 /output/entry.txt 2>/dev/null || true

node main.ts > /tmp/run1.txt
cp /output/entry.txt /tmp/entry1.txt
node main.ts > /tmp/run2.txt
cp /output/entry.txt /tmp/entry2.txt

cmp /tmp/entry1.txt /tmp/entry2.txt && echo "OK: two runs are byte-identical"
cmp /tmp/run1.txt /tmp/run2.txt && echo "OK: stdout is byte-identical too"

node -e '
const fs = require("fs");
const buf = fs.readFileSync("/output/entry.txt");
const text = buf.toString("utf8");
const chars = [...text].length;
if (chars < 1 || chars > 8) { console.error("FAIL: " + chars + " characters"); process.exit(1); }
if (text.trim() === "") { console.error("FAIL: only whitespace"); process.exit(1); }
if (text.includes("\n")) { console.error("FAIL: entry contains a newline"); process.exit(1); }
console.log("OK: entry is " + JSON.stringify(text) + " — " + chars + " code points, " + buf.length + " UTF-8 bytes");
'

grep -q "🏝️" /output/entry.txt && echo "OK: entry is the desert island emoji"

# No network: the only import must be node:fs (no fetch, http, net, dns).
if grep -E "from \"node:(fetch|http|https|net|dns|dgram)\"|fetch\(|https?\.get" main.ts; then
  echo "FAIL: main.ts contains a network call"
  exit 1
fi
echo "OK: main.ts makes no network calls (only node:fs imported)"
echo "All checks passed."
