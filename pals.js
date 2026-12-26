// Vincenzo's World: the gorillas people make to live in the world. They are kept with the artifact, so they appear on every device
// signed in to it. If that store can't be reached, they wait on this device and move over the next time it can.
import { cleanLook } from './character.js';
const KEY = 'canopy.pals', newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export class Pals {
  constructor(changed) { this.changed = changed; this.shared = false; this.remote = new Map(); this.local = new Map(); this.busy = new Map(); this.col = null;
    try { for (const [id, l, at] of JSON.parse(localStorage.getItem(KEY)) || []) this.local.set(id, { id, look: cleanLook(l), at: +at || 0 }); } catch {}
    this.connect(); }
  get list() { return [...new Map([...this.remote, ...this.local]).values()].sort((a, b) => b.at - a.at); } // newest first
  keep() { try { localStorage.setItem(KEY, JSON.stringify([...this.local.values()].map(p => [p.id, p.look, p.at]))); } catch {} }
  async connect() { let db = null; try { db = await window.claude?.use?.('db'); } catch {} if (!db) return; this.col = db.collection('gorillas');
    this.col.orderBy('at', 'desc').limit(1000).onSnapshot(s => { this.remote = new Map(s.docs.map(d => { const v = d.data() || {}; return [d.id, { id: d.id, look: cleanLook(v), at: +v.at || 0 }]; }));
      if (!s.metadata.fromCache && !this.shared) { this.shared = true; for (const p of this.local.values()) this.push(p); } this.changed(); }, () => { this.shared = false; this.col = null; this.changed(); }); }
  push(p) { // one write at a time for each gorilla
    const run = (this.busy.get(p.id) || Promise.resolve()).then(async () => { if (!this.col || this.local.get(p.id) !== p) return; await this.col.doc(p.id).set({ ...p.look, at: p.at }); if (this.local.get(p.id) === p) { this.remote.set(p.id, p); this.local.delete(p.id); this.keep(); this.changed(); } }).catch(() => {}); this.busy.set(p.id, run); return run; }
  save(id, look) { const old = id && (this.local.get(id) || this.remote.get(id)), p = { id: id || newId(), look: cleanLook(look), at: old?.at || Date.now() }; this.local.set(p.id, p); this.keep(); this.changed(); if (this.shared) this.push(p); return p.id; }
  async remove(id) { const was = this.remote.get(id); this.local.delete(id); this.remote.delete(id); this.keep(); this.changed(); if (!was || !this.col) return true;
    try { await this.busy.get(id); await this.col.doc(id).delete(); return true; } catch { this.remote.set(id, was); this.changed(); return false; } }
}
