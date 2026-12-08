import { readFile, writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';

const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
const date = process.argv[2] ?? dayFormat.format(new Date());
assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
const html = await readFile('index.html', 'utf8');
const rules = html.match(/\/\* Public calendar rules: begin \*\/([\s\S]*?)\/\* Public calendar rules: end \*\//)[1];
const daily = runInNewContext(rules + '\npublicDaily(targetDate)', {targetDate: date});
const label = new Intl.DateTimeFormat('ko-KR', {timeZone:'UTC', month:'long',day:'numeric',weekday:'long'}).format(new Date(date+'T00:00:00Z'));
let ranks;
try {
  ranks = JSON.parse(await readFile('rankings/'+date+'.json', 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
let rankingText = '<p>'+date+' 기준 순위 준비 중</p>';
if (ranks) {
  assert.equal(ranks.targetDate, date);
  assert.equal(ranks.dayPillar, daily.pillar);
  assert.equal(ranks.timezone, 'Asia/Seoul');
  const rows = ranks.entries.filter(entry => entry.rank <= 3).map(entry => {
    assert.match(entry.birthDate, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Number.isInteger(entry.rank) && entry.rank > 0 && Number.isFinite(entry.score));
    return '<li>'+(entry.tied ? '공동 ' : '')+entry.rank+'위 · '+entry.birthDate+' · '+entry.score+'점</li>';
  });
  if (rows.length) rankingText = '<p>'+date+' 한국시간 기준 · 양력 생일 대표 순위</p><ol>'+rows.join('')+'</ol>';
}
function replaceOnce(source, pattern, value) {
  assert.equal([...source.matchAll(new RegExp(pattern.source,'gs'))].length, 1, 'Missing or duplicated snapshot slot: '+pattern);
  return source.replace(pattern, () => value);
}
let next = replaceOnce(html, /<time id="home-date"[^>]*>[^<]*<\/time>/, '<time id="home-date" class="home-date" datetime="'+date+'">'+label+' · 한국시간</time>');
next = replaceOnce(next, /<p id="home-line">[^<]*<\/p>/, '<p id="home-line">'+daily.line+'</p>');
next = replaceOnce(next, /<noscript id="static-ranks">.*?<\/noscript>/s, '<noscript id="static-ranks">'+rankingText+'</noscript>');
const sitemap = await readFile('sitemap.xml','utf8');
const nextMap = replaceOnce(sitemap, /(<loc>https:\/\/saju-today\.com\/<\/loc><lastmod>)[^<]+<\/lastmod>/, '<loc>https://saju-today.com/</loc><lastmod>'+date+'</lastmod>');
await writeFile('index.html',next);
await writeFile('sitemap.xml',nextMap);
