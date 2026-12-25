# Papers and the agent

Chosen on 2026-12-25 from the design board (`docs/mockups/looks/`, git tag
`design-board-v1`): the **Papers** look, plus an agent that **opens the proof**
and **shows its steps**. The other ideas on the board are not part of this.

## Why

"Chat with my resume" boxes are common. What Sadhin does at work is make AI
answers checkable, so the site should do the same thing in front of the visitor:
fetch the page, mark the line, and say what was checked.

## The look

- A desk in daylight. Paper is white, action is blue, and **yellow only ever
  means "here is the proof"**. Dark mode is the same desk at night.
- One big moment: loose sheets fly about, a question files them into a row, and
  the right page is pulled out with its line marked. Then everything stops.
- Nothing woven, stitched or folk-patterned (it replaced the cloth for that reason).

## The agent

```
visitor ─► site (GitHub Pages) ─► agent/ (Cloudflare Worker) ─► Claude
              ▲                      gate, loop, checker
              └── opened / checked / answer, as each one really happens
```

1. **One source of text.** Jekyll builds `/agent.json` from the pages, projects
   and posts. The Worker and the browser both read it, so a content edit needs
   no Worker deploy.
2. **Three tools, read only.** `open_page`, `answer` and `not_here`. There is
   nothing else the model can do, and nothing private it can see.
3. **The checker is normal code** (`assets/js/site/proof.js`). The quote must be
   on a page the agent opened, and every number and quoted phrase in the answer
   must be on that page too. One failed check may be corrected; a second one
   ends in "that isn't on this site".
4. **The browser checks again** before it marks the line.
5. **Never blank.** If the Worker is not set up, is over a limit or fails, the
   answers in `_data/ask.yml` take over, with the same sheet and marked line,
   and the steps say that Sadhin wrote them.

### Limits

| What | Default | Where |
|---|---|---|
| Question length | 300 characters | `agent/src/index.js` |
| Questions per visitor per day | 12 | `agent/wrangler.jsonc` |
| Questions one visitor can have running | 2 | `agent/src/gate.js` |
| Questions for the whole site per day | 200 | `agent/wrangler.jsonc` |
| Money per month | $5 | `agent/wrangler.jsonc` |
| Model turns per question | 5 | `agent/src/ask.js` |

Each question reserves its worst case from the month's money before it starts
and gives back what it did not use (by itself after 90 seconds, if it was cut off), so a rush cannot overshoot the budget.
A model call that times out or is cut off never tells us its cost, so it counts
at its highest price (about $0.12). Calls are not retried automatically.
That worst case is about $0.58 with Claude Opus 5.6, so the agent stops for the
month once about $4.40 of the $5 is spent. Questions are not stored by us;
Anthropic keeps API requests for 30 days with this model. A visitor is counted by a scrambled address (for IPv6, the /64 network) whose
scrambling key is thrown away every day.

### Approaches considered

- **Loop in our own Worker (chosen).** We need the checker between the model
  and the visitor, live steps, and hard limits. Free to host.
- **Claude Managed Agents.** Anthropic would run the loop, but it adds session
  cost and history storage for a job that lasts two or three calls.
- **A vector database.** The whole site is about 4,200 words; a page list and
  `open_page` are enough. Revisit if the site grows past about 50,000 words.

### What the checker cannot do

It proves that the quote and the numbers are real. It cannot prove that the
sentence around them is a fair reading. The marked line is there so the visitor
can judge that.
