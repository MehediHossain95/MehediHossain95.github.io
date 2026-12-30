import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

async function snapshot() {
  if (process.argv[2]) return JSON.parse(await readFile(process.argv[2], 'utf8'));
  const url = 'https://raw.githubusercontent.com/MehediHossain95/MehediHossain95/main/assets/contributions.json';
  const result = await fetch(url, {redirect: 'error', signal: globalThis.AbortSignal.timeout(12000)});
  assert.ok(result.ok, 'Contribution totals unavailable');
  return result.json();
}

const data = await snapshot();
assert.ok(Object.keys(data).sort().join(',') === 'from,restricted,through,total');
const {from, through, total, restricted} = data;
assert.ok(typeof through === 'string' && /^\d{4}-\d\d-\d\d$/.test(through));
assert.ok(from === through.slice(0, 4) + '-01-01');
const end = new Date(through);
assert.ok(end.toISOString().slice(0, 10) === through && end < new Date());
assert.ok([total, restricted].every(Number.isSafeInteger) && restricted >= 0 && total >= restricted);
const date = end.toLocaleDateString('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const html = await readFile('index.html', 'utf8');
const block = /<div class="contributions">\s*<div><h3>GitHub contributions<\/h3><p>[^<]+<\/p><\/div>\s*<div><strong>[\d,]+<\/strong> Total contributions<\/div>\s*<div><strong>[\d,]+<\/strong> Private or restricted<\/div>\s*<\/div>/g;
assert.ok(html.match(block)?.length === 1, 'Missing or duplicate contribution summary');
const summary = '<div class="contributions">\n' +
  '          <div><h3>GitHub contributions</h3><p>1 Jan – ' + date + ' · Includes organization work</p></div>\n' +
  '          <div><strong>' + total.toLocaleString('en-US') + '</strong> Total contributions</div>\n' +
  '          <div><strong>' + restricted.toLocaleString('en-US') + '</strong> Private or restricted</div>\n' +
  '        </div>';
await writeFile('index.html', html.replace(block, summary));
