import fs from 'node:fs';

// Top-10 word frequency: count lowercase a-z words, print '<word> <count>'
// sorted by count descending, then word ascending. File mode reads
// <input>/<id>.in and writes <output>/<id>.out; with no input file it
// falls back to stdin/stdout for the public sample check.
function solve(text) {
  const counts = new Map();
  const n = text.length;
  let start = -1;
  for (let i = 0; i <= n; i++) {
    const c = i < n ? text.charCodeAt(i) : 32;
    if (c >= 97 && c <= 122) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      const word = text.slice(start, i);
      counts.set(word, (counts.get(word) || 0) + 1);
      start = -1;
    }
  }
  const top = [];
  let worstWord = '';
  let worstCount = -1;
  for (const [word, count] of counts) {
    if (top.length < 10) {
      top.push([word, count]);
      if (top.length === 10) {
        top.sort(cmp);
        worstWord = top[9][0];
        worstCount = top[9][1];
      }
    } else if (count > worstCount || (count === worstCount && word < worstWord)) {
      top[9] = [word, count];
      top.sort(cmp);
      worstWord = top[9][0];
      worstCount = top[9][1];
    }
  }
  if (top.length < 10) top.sort(cmp);
  return top.map(([w, c]) => w + ' ' + c).join('\n');
}

function cmp(a, b) {
  return b[1] - a[1] || (a[0] < b[0] ? -1 : 1);
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
let names = [];
try {
  names = fs.readdirSync(inDir).filter((name) => name.endsWith('.in'));
} catch {}

if (names.length) {
  fs.mkdirSync(outDir, { recursive: true });
  for (const name of names) {
    const text = fs.readFileSync(inDir + '/' + name, 'latin1');
    const out = solve(text);
    fs.writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out ? out + '\n' : '');
  }
} else {
  const out = solve(fs.readFileSync(0, 'latin1'));
  if (out) process.stdout.write(out + '\n');
}
