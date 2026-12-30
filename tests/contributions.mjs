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
assert.ok(Object.keys(data).sort().join(',') === 'from,monthly,restricted,through,total');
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
const {monthly} = data;
assert.ok(Array.isArray(monthly) && monthly.length === end.getUTCMonth() + 1);
assert.ok(monthly.every(n => Number.isSafeInteger(n) && n >= 0));
assert.ok(monthly.reduce((sum, n) => sum + n, 0) === restricted);
const peak = Math.max(1, ...monthly);
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const bars = monthly.map((n, i) => {
  const h = 100 * n / peak;
  return `<li>${months[i]}<svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><rect y="${100-h}" width="10" height="${h}"/></svg> ${n}</li>`;
});

function insert(page, key, content) {
  const start = '<!-- ' + key + ':start -->';
  const end = '<!-- ' + key + ':end -->';
  const a = page.indexOf(start);
  const b = page.indexOf(end);
  assert.ok(a >= 0 && b > a && page.lastIndexOf(start) === a && page.lastIndexOf(end) === b);
  return page.slice(0, a + start.length) + '\n          ' + content + '\n          ' + page.slice(b);
}
let page = insert(html.replace(block, summary), 'monthly', '<ul class="monthly-bars">' + bars.join('') + '</ul>');
try {
  const url = 'https://raw.githubusercontent.com/MehediHossain95/MehediHossain95/main/README.md';
  const readme = process.argv[3] ? await readFile(process.argv[3], 'utf8') :
    await fetch(url, {redirect: 'error', signal: globalThis.AbortSignal.timeout(12000)}).then(r => {
      assert.ok(r.ok);
      return r.text();
    });
  const line = readme.match(/<!-- project-names:start -->\r?\n([^\r\n]+)\r?\n<!-- project-names:end -->/);
  assert.ok(line);
  const names = line[1].split(' · ').map(token => {
    assert.ok(/^\x60[A-Za-z0-9_.-]{1,100}\x60$/.test(token));
    return '<li>' + token.slice(1, -1) + '</li>';
  });
  page = insert(page, 'project-names', '<ul class="project-names">' + names.join('') + '</ul>');
} catch {
  console.warn('::warning::Keeping the checked-in project names');
}
await writeFile('index.html', page);
