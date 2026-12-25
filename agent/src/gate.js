/* Counts questions and money. There is one Gate for the whole site, so two
   questions can't both take the last place. It never sees what was asked. */
import { DurableObject } from 'cloudflare:workers';

const AT_ONCE = 2; /* questions one visitor may have running */
const HOLD = 90000; /* longer than any question may run (LONGEST_RUN in index.js) */

const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

/* One home gets a whole IPv6 /64 and can use any address in it, so only that part counts. */
export function network(address) {
  if (!address.includes(':')) return address;
  if (address.includes('.')) return address.split(':').at(-1); /* IPv4 written as IPv6 */
  const [head, tail] = address.split('::').map((s) => (s ? s.split(':') : []));
  const all = tail ? [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail] : head;
  return all.slice(0, 4).map((h) => parseInt(h, 16).toString(16)).join(':');
}

export class Gate extends DurableObject {
  /* The counts so far, with a fresh start each day and each month. */
  now() {
    const date = new Date().toISOString();
    const s = this.ctx.storage.kv.get('counts') || {};
    if (s.day !== date.slice(0, 10)) Object.assign(s, { day: date.slice(0, 10), total: 0, seen: {}, salt: crypto.randomUUID() });
    if (s.month !== date.slice(0, 7)) Object.assign(s, { month: date.slice(0, 7), dollars: 0 });
    /* Money set aside for running questions. One that was cut off can't give it back, so it runs out by itself. */
    s.held ||= {};
    for (const [id, h] of Object.entries(s.held)) if (h.until <= Date.now()) this.close(s, id);
    this.ctx.storage.kv.put('counts', s);
    return s;
  }

  /* Returns { id } when the question may go ahead, or { full } with the reason it may not. */
  async take(address, { visitor, day, month }, reserve) {
    /* Visitors are counted by a scrambled address. The salt is replaced every day, so it can't be traced later. */
    const bytes = new TextEncoder().encode(this.now().salt + network(address));
    const who = hex(await crypto.subtle.digest('SHA-256', bytes)).slice(0, 20);
    const s = this.now();
    const held = Object.values(s.held);
    if ((s.seen[who] || 0) >= visitor) return { full: 'visitor' };
    if (held.filter((h) => h.who === who).length >= AT_ONCE) return { full: 'at once' };
    if (s.total >= day) return { full: 'day' };
    if (held.reduce((sum, h) => sum + h.dollars, s.dollars + reserve) > month) return { full: 'month' };
    const id = crypto.randomUUID();
    s.seen[who] = (s.seen[who] || 0) + 1;
    s.total++;
    s.held[id] = { who, dollars: reserve, until: Date.now() + HOLD };
    this.ctx.storage.kv.put('counts', s);
    return { id };
  }

  /* A model call is about to start and could cost this much. */
  calling(id, dollars) {
    const s = this.now();
    if (!s.held[id]) throw new Error('this question is already over');
    s.held[id].calling = dollars;
    this.ctx.storage.kv.put('counts', s);
  }

  /* What that call really cost. */
  spend(id, dollars) {
    const s = this.now();
    s.dollars += dollars;
    if (s.held[id]) Object.assign(s.held[id], { calling: 0, dollars: Math.max(0, s.held[id].dollars - dollars) });
    this.ctx.storage.kv.put('counts', s);
  }

  /* The question is over: let go of what was set aside and not spent. */
  done(id) {
    const s = this.now();
    this.close(s, id);
    this.ctx.storage.kv.put('counts', s);
  }

  /* A call that never told us its cost may still be billed, so it counts at its highest price. */
  close(s, id) {
    s.dollars += s.held[id]?.calling || 0;
    delete s.held[id];
  }
}
