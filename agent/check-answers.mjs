/* Is every hand-written answer in _data/ask.yml backed by a line that is really on the site?
   Run a build first, then:  node agent/check-answers.mjs [folder of the built site] */
import { readFileSync } from 'node:fs';
import { locate } from '../assets/js/site/proof.js';

const site = process.argv[2] || new URL('../_site', import.meta.url).pathname;
const { pages } = JSON.parse(readFileSync(`${site}/agent.json`, 'utf8'));
const html = readFileSync(`${site}/index.html`, 'utf8');
const { answers } = JSON.parse(html.match(/id="?ask-data"?>([\s\S]*?)<\/script>/)[1]);

const ids = pages.map((p) => p.id);
const wrong = ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `two pages are called ${id}`);
for (const a of answers) {
  const page = pages.find((p) => p.id === a.page);
  if (!page) wrong.push(`no page called ${a.page} (match: ${a.match})`);
  else if (!locate(page, a.quote || '')) wrong.push(`the quote isn't on ${a.page} (match: ${a.match})`);
}
for (const w of wrong) console.error('✗', w);
console.log(`${answers.length} answers, ${pages.length} pages, ${wrong.length} problems`);
process.exitCode = wrong.length ? 1 : 0;
