/* A pretend Claude for tests: free, offline, and it misbehaves on request.
   Each script is a list of turns, and each turn is a list of [tool, input] calls. */
import { createServer } from 'node:http';

const open = (page) => ['open_page', { page }];
const say = (page, text, quote) => ['answer', { page, text, quote }];
const CITED = 'Citations that point to the right place: 62% to 88%';

export const scripts = {
  honest: [[open('askturing')], [say('askturing', 'Right citations went from 62% to 88%.', CITED)]],
  'wrong number, then fixed': [[open('askturing')], [say('askturing', 'It is 97% accurate.', CITED)], [say('askturing', 'It is 88% accurate.', CITED)]],
  'wrong number twice': [[open('askturing')], [say('askturing', 'It is 97% accurate.', CITED)], [say('askturing', 'It is 96% accurate.', CITED)]],
  'made-up quote': [[open('about')], [say('about', 'Sadhin worked at Google.', 'Google, Staff Engineer, 2019 to now')], [say('about', 'Sadhin worked at Google.', 'Worked at Google for years')]],
  'never opened the page': [[say('askturing', 'Up to 88%.', CITED)], [say('askturing', 'Up to 88%.', CITED)]],
  private: [[['not_here', { why: 'ask_sadhin' }]]],
  'too many pages': [[open('about'), open('cv'), open('contact'), open('askturing'), open('inument')], [['not_here', { why: 'not_on_site' }]]],
  'only talks': [[], [], [], [], [], []],
  link: [[open('askturing')], [say('askturing', 'See https://bad.example', CITED)], [['not_here', { why: 'not_on_site' }]]],
};

export const reply = (script, messages) => {
  const turn = messages.filter((m) => m.role === 'assistant').length;
  const calls = scripts[script][turn] || [];
  return {
    id: 'msg_fake',
    type: 'message',
    role: 'assistant',
    model: 'fake',
    content: calls.length
      ? calls.map(([name, input], i) => ({ type: 'tool_use', id: `t${turn}_${i}`, name, input }))
      : [{ type: 'text', text: 'Hello! Sadhin is great.' }],
    stop_reason: calls.length ? 'tool_use' : 'end_turn',
    usage: { input_tokens: 2000, output_tokens: 100 },
  };
};

/* As a server, for trying the whole path:  node test/fake-claude.mjs
   Ask a question that contains a script's name to get that script. */
if (import.meta.filename === process.argv[1]) {
  createServer(async (req, res) => {
    let body = '';
    for await (const part of req) body += part;
    const { messages } = JSON.parse(body);
    const asked = JSON.stringify(messages[0].content);
    if (asked.includes('broken')) return res.writeHead(500).end('{}');
    const script = Object.keys(scripts).find((s) => asked.includes(s)) || 'honest';
    setTimeout(() => res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(reply(script, messages))), 700);
  }).listen(8788, '127.0.0.1', () => console.log('fake Claude on 8788'));
}
