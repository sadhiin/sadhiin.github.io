/* Counts questions and money. There is one Gate for the whole site, so two
   questions can't both take the last place. It never sees what was asked. */
import { DurableObject } from 'cloudflare:workers';

const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

export class Gate extends DurableObject {
  /* The counts so far, with a fresh start each day and each month. */
  now() {
    const date = new Date().toISOString();
    const s = this.ctx.storage.kv.get('counts') || {};
    if (s.day !== date.slice(0, 10)) Object.assign(s, { day: date.slice(0, 10), total: 0, seen: {}, salt: crypto.randomUUID() });
    if (s.month !== date.slice(0, 7)) Object.assign(s, { month: date.slice(0, 7), dollars: 0 });
    this.ctx.storage.kv.put('counts', s);
    return s;
  }

  /* Returns '' when the question may go ahead, or the reason it may not. */
  async take(address, { visitor, day, month }, reserve) {
    /* Visitors are counted by a scrambled address. The salt is replaced every day, so it can't be traced later. */
    const bytes = new TextEncoder().encode(this.now().salt + address);
    const who = hex(await crypto.subtle.digest('SHA-256', bytes)).slice(0, 20);
    const s = this.now();
    if ((s.seen[who] || 0) >= visitor) return 'visitor';
    if (s.total >= day) return 'day';
    if (s.dollars + reserve > month) return 'month';
    s.seen[who] = (s.seen[who] || 0) + 1;
    s.total++;
    s.dollars += reserve;
    this.ctx.storage.kv.put('counts', s);
    return '';
  }

  /* Give back what was set aside and not used. */
  giveBack(dollars) {
    const s = this.now();
    s.dollars = Math.max(0, s.dollars - dollars);
    this.ctx.storage.kv.put('counts', s);
  }
}
