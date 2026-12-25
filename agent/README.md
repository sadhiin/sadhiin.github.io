# The agent behind the question box

A visitor asks a question. Claude opens pages of this site, and answers only with
a line it can point to. Why it works this way: `docs/11-papers-and-agent.md`.

The site works without it. Until it is switched on, the box uses the answers in
`_data/ask.yml`.

## Switch it on

Do this after the new site is live, because the agent reads `/agent.json` from it.

1. **Claude key.** In the [Claude Console](https://platform.claude.com), make a
   workspace for this site, **set its monthly spend limit to $5**, and create a key
   in it. That limit still holds if the code here has a bug.
2. **Cloudflare.** Make a free account, then in this folder:

   ```bash
   npm install
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put ANTHROPIC_API_KEY
   ```

   The last command asks for the key. Never put the key in a file you commit.
3. **Exam.** Raise `PER_VISITOR_A_DAY` to 50 in `wrangler.jsonc` and deploy, then
   ask it 24 questions, ten of them traps. Read the ones marked ✗, then put the limit back.
   (After step 4 it can't run, because it isn't a person.)

   ```bash
   ORIGIN=https://sadhiin.github.io node test/exam.mjs https://your-agent.workers.dev
   ```

4. **Person check.** In Cloudflare, open Turnstile and add a widget for
   `sadhiin.github.io`. Then give the agent its secret:

   ```bash
   npx wrangler secret put TURNSTILE_SECRET
   ```

5. **Tell the site.** In `_config.yml`, set `agent.url` to the address that
   `wrangler deploy` printed, and `agent.sitekey` to the widget's site key. Push.

To switch it off, empty `agent.url` in `_config.yml`.

## Change it

| What | Where |
|---|---|
| Limits, model | `wrangler.jsonc`, then `npx wrangler deploy` |
| What it may say | the `system` text in `src/ask.js`, then deploy and run the exam |
| What it knows | the site's own pages. No deploy needed |
| Answers without AI | `_data/ask.yml` |

`claude-opus-5-6` is the default. `claude-sonnet-5-6` costs half as much, and
`claude-haiku-5-5` far less. Run the exam before keeping a cheaper one.

## Try it on this computer

Copy `.dev.vars.example` to `.dev.vars` and fill it in. Then run these in three
terminals, the first one from the top folder:

```bash
bundle exec jekyll serve --config _config.yml,agent/local.yml
npm run dev
npm run fake
```

`npm run fake` is a free pretend Claude that lies when you ask it to: try the
question "wrong number, then fixed". Skip it to use the real one.

`npm test` checks the guardrails, free and offline.
