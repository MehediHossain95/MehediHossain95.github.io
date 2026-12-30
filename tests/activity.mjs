// Import only aggregate numbers and known labels. Never include remote markup.
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const endpoint = 'https://raw.githubusercontent.com/MehediHossain95/MehediHossain95/main/assets/activity-dark.svg';
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const languages = new Set(['HTML','JavaScript','CSS','Dockerfile','HCL','Shell','Python','TypeScript',
  'PowerShell','Jupyter Notebook','Makefile','Go','C','C++','Java','Ruby','PHP']);

async function source() {
  if (process.argv[2]) return readFile(process.argv[2], 'utf8');
  const result = await fetch(endpoint, {redirect: 'error', signal: globalThis.AbortSignal.timeout(12000)});
  assert.ok(result.ok, 'Public activity snapshot unavailable');
  return result.text();
}

function parse(svg) {
  const stats = [...svg.matchAll(/<text [^>]*font-size="40"[^>]*>(\d{1,7})<\/text>/g)].map(m => +m[1]);
  assert.equal(stats.length, 4);
  const [total, projects, days, peak] = stats;
  assert.ok(total >= days && total >= peak && days && peak && projects);
  const [,date,summary] = svg.match(/Most recent commit on ([A-Z][a-z]{2} \d{1,2}, \d{4})\. Projects per language: ([^<]+)\.<\/desc>/) || [];
  assert.ok(date && summary);
  const usage = summary.split(', ').map(pair => {
    const [,lang,n] = pair.match(/^(.+) (\d{1,4})$/) || [];
    assert.ok(languages.has(lang) && +n > 0 && +n <= projects);
    return [lang, +n];
  });
  const history = [...svg.matchAll(/<title>([A-Z][a-z]{2}) (\d{4}) · (\d{1,7}) commits?<\/title>/g)];
  assert.ok(history.length >= 25 && history.length <= 36);
  const start = +history[0][2];
  const counts = history.map(([,month,year,n], i) => {
    assert.ok(months[i % 12] === month && +year === start + Math.floor(i / 12));
    return +n;
  });
  assert.ok(date.startsWith(history.at(-1)[1]) && date.endsWith(history.at(-1)[2]));
  return {stats, date, usage, start, counts};
}

function calendar(counts, start) {
  const highest = Math.max(...counts);
  assert.ok(highest > 0);
  const blocks = counts.map((n,i) => {
    const row = Math.floor(i / 12);
    const x = 89 + (2-row)*27 + (i%12)*36;
    const h = n ? 8 + Math.round(43 * Math.sqrt(n / highest)) : 4;
    const y = 66 + row * 49 - h;
    return '<g class="' + (n ? 'busy' : 'quiet') + '" transform="translate(' + x + ' ' + y + ')">' +
      '<title>' + months[i%12] + ' ' + (start + row) + ' · ' + n + (n===1?' commit':' commits') + '</title>' +
      '<path d="M0 0h32l-20 28h-32Z"/><path opacity=".65" d="M-20 28h32v' + h + 'h-32Z"/>' +
      '<path opacity=".4" d="M12 28l20-28v' + h + 'l-20 28Z"/></g>';
  });
  const years = [0,1,2].map(i => '<text x="' + (105-27*i) + '" y="' + (84+49*i) + '">' + (start+i) + '</text>');
  const labels = months.map((m,i) => '<text x="' + (95+36*i) + '" y="221">' + m + '</text>');
  return '<svg viewBox="0 0 582 232" aria-hidden="true">' +
    '<g text-anchor="end">' + years.join('') + '</g><g text-anchor="middle">' + labels.join('') +
    '</g>' + blocks.join('') + '</svg>';
}

function timeline(counts, total) {
  let running = total - counts.reduce((a,b) => a+b,0);
  assert.ok(running >= 0);
  const y = () => 89 - Math.round(80 * running / total);
  let path = 'M4 ' + y();
  counts.forEach((n,i) => {
    running += n;
    path += 'H' + Math.round(4 + 890 * (i+1) / counts.length) + 'V' + y();
  });
  return '<svg viewBox="0 0 900 94" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="' + path + 'V94H4Z" opacity=".12"/><path d="' + path +
    '" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/></svg>';
}

function render({stats, date, usage, start, counts}) {
  const labels = ['Commits', 'Projects', 'Active days', 'Peak in one day'];
  const max = Math.max(...usage.map(([,n]) => n));
  const rows = months.map((month,i) => '<tr><th scope="row">' + month + '</th>' +
    [0,12,24].map(offset => '<td>' + (counts[offset+i] ?? '–') + '</td>').join('') + '</tr>');
  return [
    '<div class="activity">',
    '<div class="activity-title"><h3>Selected public projects</h3><span>Latest commit · ' + date + '</span></div>',
    '<dl>' + stats.map((n,i) => '<div><dt>' + labels[i] + '</dt><dd>' + n + '</dd></div>').join('') + '</dl>',
    '<div class="charts">',
    '<div><h4>Monthly activity</h4>' + calendar(counts,start) + '</div>',
    '<div><h4>Projects by language</h4><ul>' + usage.map(([lang,n]) =>
      '<li>' + lang + '<svg class="meter" aria-hidden="true" width="100%" height="8"><rect width="' +
      Math.round(100*n/max) + '%" height="8" rx="2"/></svg><b>' + n + '</b></li>').join('') + '</ul></div>',
    '</div>',
    '<h4>Cumulative commits</h4>',
    '<div class="history">' + timeline(counts,stats[0]) + '</div>',
    '<div class="range"><span>Jan ' + start + '</span><span>' + date + '</span></div>',
    '<details><summary>Monthly counts and how to read them</summary>',
    '<p>Each block represents a month. Taller blocks mean more commits. The line tracks my running total across selected public projects, using GitHub author dates in UTC on the default branches. A project can count toward several languages.</p>',
    '<table><caption>Commits by month</caption><thead><tr><th scope="col">Month</th>' +
      [0,1,2].map(i => '<th scope="col">' + (start+i) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.join('') + '</tbody></table>',
    '</details></div>',
  ].join('\n        ');
}

const html = await readFile('index.html','utf8');
const start = '        <!-- activity:start -->';
const end = '        <!-- activity:end -->';
assert.ok(html.includes(start) && html.indexOf(end) > html.indexOf(start));
const chart = render(parse(await source()));
await writeFile('index.html', html.slice(0, html.indexOf(start) + start.length) +
  '\n        ' + chart + '\n' + html.slice(html.indexOf(end)));
