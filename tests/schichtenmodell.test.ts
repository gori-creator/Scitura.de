import { describe, expect, it } from 'vitest';
import {
  APPS,
  buildWrap,
  cleanText,
  compare,
  FIELD_ITEMS,
  fields,
  frame,
  lossFrom,
  lossText,
  maxPayload,
  MAX_LOSSES,
  msgKey,
  OSI,
  overhead,
  parseLosses,
  parsePlacement,
  path,
  placementText,
  PROTOCOL_ITEMS,
  runTcp,
  runUdp,
  scoreSort,
  sections,
  sortRound,
  SORT_SIZE,
  USES,
  type HeaderId,
  type Msg,
  type Run,
} from '../src/simulations/informatik/schichtenmodell/model';
import def from '../src/simulations/informatik/schichtenmodell';
import { PRESETS } from '../src/simulations/informatik/schichtenmodell/presets';
import { STRINGS } from '../src/simulations/informatik/schichtenmodell/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/schichtenmodell/tasks';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import type { ParamDef } from '../src/sim-core/types';

const TEXTS = ['', 'x', 'GET /kurs.html', 'Hallo Welt!', 'äöü ß €', '   Leerzeichen   drumherum   ', 'ein sehr langer Text, der gekürzt wird'];

describe('Verpacken und Auspacken', () => {
  for (const app of APPS)
    for (const routers of [1, 2])
      it(`${app.id}, ${routers} Router: die Nachricht kommt unverändert an`, () => {
        for (const raw of TEXTS) {
          const text = cleanText(raw, app, 'de');
          const steps = buildWrap(app, text, routers);
          const last = steps[steps.length - 1]!;
          expect(last.kind).toBe('done');
          expect(last.at).toBe(path(routers).length - 1);
          expect(last.packet.text).toBe(text);
          expect([...last.packet.parts]).toEqual(['d']);
          expect([...steps[0]!.packet.parts]).toEqual(['d']);
          expect(steps.every((s) => s.packet.text === text)).toBe(true);
        }
      });

  it('baut und entfernt die Köpfe wie ein Stapel: außen zuerst wieder weg', () => {
    for (const routers of [1, 2]) {
      const stack: HeaderId[] = ['d'];
      /** Ein Teil, der im Schritt gezeigt und erst danach abgenommen wird. */
      let remove: HeaderId[] = [];
      for (const s of buildWrap(APPS[0]!, 'abc', routers)) {
        for (const part of remove) expect(stack.pop()).toBe(part);
        remove = [];
        if (s.kind === 'add') stack.push(s.part!);
        if (s.kind === 'add' && s.part === 'l') stack.push('f');
        if (s.kind === 'check') remove = ['f', 'l'];
        if (s.kind === 'read' && s.at === path(routers).length - 1) remove = [s.part!];
        expect(new Set(stack)).toEqual(s.packet.parts);
      }
      expect(stack).toEqual(['d']);
    }
  });

  it('Router arbeiten nur in Internet- und Netzzugangsschicht', () => {
    for (const routers of [1, 2])
      for (const s of buildWrap(APPS[1]!, 'x', routers)) {
        if (s.at > 0 && s.at < path(routers).length - 1) expect(s.layer).toBeGreaterThanOrEqual(2);
        if (s.at > 0 && s.at < path(routers).length - 1) expect(s.packet.parts.has('t')).toBe(true);
      }
  });

  it('wechselt die MAC je Abschnitt, die IP bleibt, die TTL sinkt je Router um 1', () => {
    for (const routers of [1, 2]) {
      const list = sections(routers);
      expect(list).toHaveLength(routers + 1);
      expect(new Set(list.map((s) => `${s.srcMac}>${s.dstMac}`)).size).toBe(routers + 1);
      expect(new Set(list.flatMap((s) => [s.srcMac, s.dstMac])).size).toBe(2 * (routers + 1));
      expect(new Set(list.map((s) => `${s.srcIp}>${s.dstIp}`)).size).toBe(1);
      expect(list.map((s) => s.ttl)).toEqual(Array.from({ length: routers + 1 }, (_, i) => 64 - i));
      // Die Schritte benutzen genau diese Adressen
      for (const s of buildWrap(APPS[0]!, 'x', routers).filter((x) => x.kind === 'send')) {
        const sec = list[s.section - 1]!;
        expect(s.packet.srcMac).toBe(sec.srcMac);
        expect(s.packet.dstMac).toBe(sec.dstMac);
        expect(s.packet.ttl).toBe(sec.ttl);
      }
    }
  });

  it('nutzt nur Adressen aus Dokumentationsbereichen und lokal verwaltete MAC', () => {
    for (const s of sections(2)) {
      expect(s.srcIp).toMatch(/^192\.0\.2\./);
      expect(s.dstIp).toMatch(/^198\.51\.100\./);
      expect(s.srcMac).toMatch(/^02:/);
      expect(s.dstMac).toMatch(/^02:/);
    }
  });

  it('verdeckt bei Aufgabenlinks die MAC-Adressen', () => {
    const step = buildWrap(APPS[0]!, 'x', 1).find((s) => s.kind === 'send')!;
    const shown = fields('l', step.packet, 1, false).map((f) => f.value.de);
    const hidden = fields('l', step.packet, 1, true).map((f) => f.value.de);
    expect(shown[0]).toBe(step.packet.dstMac);
    expect(hidden.slice(0, 2)).toEqual(['?', '?']);
  });

  it('nennt Felder je nach Verfahren: UDP ohne Sequenznummer', () => {
    const tcp = buildWrap(APPS[0]!, 'x', 1)[1]!.packet;
    const udp = buildWrap(APPS[1]!, 'x', 1)[1]!.packet;
    expect(fields('t', tcp).map((f) => f.name.de)).toContain('Sequenznummer');
    expect(fields('t', udp).map((f) => f.name.de)).not.toContain('Sequenznummer');
  });
});

/* ------------------------------------------------------------------ */

/** Unabhängig vom Modell: Was bekommt der Empfänger aus den Sendungen? */
function replay(run: Run): { delivered: number[]; acks: number[] } {
  const data = run.events
    .flatMap((e) => (e.type === 'msg' && e.msg.kind === 'data' && !e.msg.lost ? [e.msg] : []))
    .sort((a, b) => a.arrival - b.arrival || a.sent - b.sent);
  const have = new Set<number>();
  const delivered: number[] = [];
  const acks: number[] = [];
  let next = 1;
  for (const m of data) {
    have.add(m.n);
    while (have.has(next)) delivered.push(next++);
    acks.push(next);
  }
  return { delivered, acks };
}

function checkRun(run: Run, n: number, windowSize: number): void {
  const ids = Array.from({ length: n }, (_, i) => i + 1);
  expect(run.complete).toBe(true);
  expect(run.delivered.map((d) => d.n)).toEqual(ids);
  const r = replay(run);
  expect(r.delivered).toEqual(ids);
  const msgs = run.events.flatMap((e) => (e.type === 'msg' ? [e.msg] : []));
  expect(msgs.filter((m) => m.kind === 'ack').map((m) => m.n)).toEqual(r.acks);
  // Erst verbinden, dann senden
  const synack = msgs.find((m) => m.kind === 'synack' && !m.lost)!;
  for (const m of msgs.filter((x) => x.kind === 'data')) expect(m.sent).toBeGreaterThanOrEqual(synack.arrival);
  // Ereignisse in Sendereihenfolge, Ankunft 10 ms später
  for (let i = 1; i < run.events.length; i++) expect(run.events[i]!.t).toBeGreaterThanOrEqual(run.events[i - 1]!.t);
  for (const m of msgs) expect(m.arrival - m.sent).toBe(10);
  // Nie mehr als das Fenster unbestätigt unterwegs
  for (const m of msgs.filter((x) => x.kind === 'data' && x.attempt === 1)) {
    const acked = Math.max(1, ...msgs.filter((a) => a.kind === 'ack' && !a.lost && a.arrival <= m.sent).map((a) => a.n));
    expect(m.n - acked).toBeLessThan(windowSize);
  }
  // Jede Wiederholung folgt auf einen Zeitablauf
  const again = msgs.filter((m) => (m.kind === 'data' || m.kind === 'syn') && m.attempt > 1).length;
  expect(run.events.filter((e) => e.type === 'timeout')).toHaveLength(again);
  expect(run.retransmits).toBe(again);
}

describe('TCP', () => {
  const POOL = ['s0.1', 'y0.1', 'z0.1', 'd1.1', 'd2.1', 'd3.1', 'd4.1', 'a2.1', 'a3.1', 'a4.1', 'a5.1'];

  it('kommt bei allen Verlustmustern bis 4 Pakete vollständig und in Reihenfolge an', () => {
    for (let mask = 0; mask < 1 << POOL.length; mask++) {
      const lost = new Set(POOL.filter((_, i) => (mask >> i) & 1));
      const n = 1 + (mask % 4);
      const windowSize = [1, 2, 4][Math.floor(mask / 4) % 3]!;
      for (const [count, win] of [
        [4, windowSize],
        [n, 4],
      ] as const)
        checkRun(
          runTcp(count, win, (m) => lost.has(m.key)),
          count,
          win,
        );
    }
  });

  it('übersteht auch den Verlust von Wiederholungen', () => {
    for (const vl of ['d2.1,d2.2', 'd2.1,d2.2,d2.3', 's0.1,s0.2', 'y0.1,y0.2', 'd1.1,a1.1,a1.2', 'd4.1,d4.2,a5.1']) {
      const lost = parseLosses(vl);
      for (const win of [1, 2, 4]) checkRun(runTcp(4, win, (m) => lost.has(m.key)), 4, win);
    }
  });

  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    const run = runTcp(4, 4, (m) => m.key === 'd2.1');
    const acks = run.events.flatMap((e) => (e.type === 'msg' && e.msg.kind === 'ack' ? [e.msg.n] : []));
    expect(acks).toEqual([2, 2, 2, 5]);
    expect(run.retransmits).toBe(1);
    // SYN, SYN-ACK, ACK
    expect(run.events.slice(0, 3).map((e) => (e.type === 'msg' ? e.msg.kind : ''))).toEqual(['syn', 'synack', 'ack0']);
    expect(runTcp(3, 4, () => false).end).toBe(36);
    expect(run.end).toBe(82);
  });

  it('braucht bei verlorener Bestätigung mit Nachfolger keine Wiederholung', () => {
    const run = runTcp(3, 4, (m) => m.key === 'a2.1');
    expect(run.retransmits).toBe(0);
    expect(run.complete).toBe(true);
  });

  it('nummeriert die Sendungen wie die Verlustliste', () => {
    expect(msgKey('data', 2, 1)).toBe('d2.1');
    expect(msgKey('synack', 0, 2)).toBe('y0.2');
    expect(msgKey('ack0', 0, 1)).toBe('z0.1');
    expect(msgKey('ack', 3, 2)).toBe('a3.2');
  });

  it('liest Verlustlisten aus Links streng', () => {
    expect([...parseLosses('d2.1,x,d9.1,;,d3.0,a2.1,d2.1')]).toEqual(['d2.1', 'a2.1']);
    expect(parseLosses(Array.from({ length: 30 }, (_, i) => `d${i % 6}.${1 + (i % 9)}`).join(',')).size).toBe(MAX_LOSSES);
    expect(lossText(parseLosses('d2.1,a2.1'))).toBe('d2.1,a2.1');
  });
});

describe('UDP und Vergleich', () => {
  it('UDP liefert genau die nicht verlorenen Pakete, ohne Wiederholung', () => {
    for (let mask = 0; mask < 64; mask++) {
      const run = runUdp(6, (m) => Boolean((mask >> (m.n - 1)) & 1));
      expect(run.delivered.map((d) => d.n)).toEqual([1, 2, 3, 4, 5, 6].filter((n) => !((mask >> (n - 1)) & 1)));
      expect(run.retransmits).toBe(0);
    }
  });

  it('benutzt für beide dieselbe Verlustfolge und ist reproduzierbar', () => {
    for (const use of USES)
      for (let seed = 1; seed <= 99; seed++) {
        const c = compare(use, seed, 25);
        const first = (run: Run, kind: Msg['kind']) => run.events.flatMap((e) => (e.type === 'msg' && e.msg.kind === kind && e.msg.attempt === 1 && e.msg.lost ? [e.msg.n] : []));
        expect(first(c.tcp, 'data')).toEqual(c.lost);
        expect(first(c.udp, 'udp')).toEqual(c.lost);
        expect(c.tcp.complete).toBe(true);
        expect(c.udp.delivered).toHaveLength(use.count - c.lost.length);
        expect(c.lateUdp).toEqual([]);
        expect(compare(use, seed, 25).lost).toEqual(c.lost);
      }
  });

  it('verliert bei 0 % nichts und ist bei TCP dann ohne Wiederholung', () => {
    for (const use of USES) {
      const c = compare(use, 8, 0);
      expect(c.lost).toEqual([]);
      expect(c.tcp.retransmits).toBe(0);
      expect(c.lateTcp).toEqual([]);
    }
  });

  it('trifft mit höherem Verlust mehr Pakete (gleicher Wurf)', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const low = lossFrom(seed, 10);
      const high = lossFrom(seed, 40);
      for (let n = 1; n <= 10; n++) if (low({ kind: 'data', n, attempt: 1 })) expect(high({ kind: 'data', n, attempt: 1 })).toBe(true);
    }
    expect(lossFrom(3, 40)({ kind: 'ack', n: 2, attempt: 1 })).toBe(false);
  });

  it('zeigt beim Beispiel Videoanruf, dass TCP zu spät liefert', () => {
    const c = compare(USES.find((u) => u.id === 'anruf')!, 8, 20);
    expect(c.lost).toEqual([3, 5, 10]);
    expect(c.lateTcp.length).toBeGreaterThan(c.lost.length);
    expect(c.udp.delivered).toHaveLength(7);
    expect(c.udp.end).toBeLessThan(c.tcp.end);
  });
});

/* ------------------------------------------------------------------ */

/** Eigene Rechnung: Pakete einzeln füllen und Rahmen addieren. */
function ownOverhead(bytes: number, t: 'tcp' | 'udp'): { total: number; frames: number } {
  const header = t === 'tcp' ? 20 : 8;
  let left = bytes;
  let total = 0;
  let frames = 0;
  while (left > 0) {
    const chunk = Math.min(left, 1500 - 20 - header);
    total += Math.max(46, 20 + header + chunk) + 14 + 4;
    left -= chunk;
    frames++;
  }
  return { total, frames };
}

describe('Overhead', () => {
  it('stimmt mit eigener Rechnung überein', () => {
    const list = [1, 2, 5, 17, 18, 19, 38, 39, 100, 1459, 1460, 1461, 1472, 1473, 2920, 4000, 50000, 99999, 100000];
    for (let n = 1; n <= 3000; n++) list.push(n);
    for (const t of ['tcp', 'udp'] as const)
      for (const n of list) {
        const o = overhead(n, t);
        const own = ownOverhead(n, t);
        expect([o.total, o.count]).toEqual([own.total, own.frames]);
        expect(o.overhead).toBe(own.total - n);
        expect(o.share).toBeCloseTo((own.total - n) / own.total, 12);
      }
  });

  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(overhead(100, 'tcp').total).toBe(158);
    expect(overhead(1, 'udp').total).toBe(64);
    expect(frame(1, 'udp').padding).toBe(17);
    expect(overhead(4000, 'tcp').total).toBe(4174);
    expect(overhead(50000, 'tcp').count).toBe(35);
    expect([maxPayload('tcp'), maxPayload('udp')]).toEqual([1460, 1472]);
  });

  it('fängt unsinnige Werte ab', () => {
    for (const n of [-5, 0, Number.NaN]) expect(overhead(n, 'tcp').data).toBe(1);
    expect(overhead(1e12, 'udp').data).toBe(100000);
    expect(overhead(2.6, 'udp').data).toBe(3);
  });
});

/* ------------------------------------------------------------------ */

describe('Zuordnen', () => {
  it('hat gültige Schichten und Begründungen in beiden Sprachen', () => {
    for (const item of [...PROTOCOL_ITEMS, ...FIELD_ITEMS]) {
      expect([0, 1, 2, 3]).toContain(item.layer);
      expect(item.why.de && item.why.en && item.label.de && item.label.en).toBeTruthy();
    }
    expect(OSI.map((o) => o.no)).toEqual([7, 6, 5, 4, 3, 2, 1]);
    expect(OSI.map((o) => o.layer)).toEqual([0, 0, 0, 1, 2, 3, 3]);
  });

  it('gibt je Runde verschiedene Karten ohne Wiederholung', () => {
    for (const set of ['prot', 'feld'] as const)
      for (let r = 1; r <= 99; r++) {
        const items = sortRound(set, r);
        expect(items).toHaveLength(SORT_SIZE);
        expect(new Set(items.map((i) => i.id)).size).toBe(SORT_SIZE);
      }
    expect(sortRound('osi', 1)).toHaveLength(7);
    expect(sortRound('prot', 1).map((i) => i.id)).not.toEqual(sortRound('prot', 2).map((i) => i.id));
  });

  it('wertet Zuordnungen aus und liest kaputte Links', () => {
    const items = sortRound('prot', 3);
    const right = items.map((i) => i.layer + 1);
    expect(scoreSort(items, right)).toEqual({ right: 8, placed: 8 });
    expect(parsePlacement(placementText(right), 8)).toEqual(right);
    expect(parsePlacement('9x-7', 6)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(parsePlacement('', 3)).toEqual([0, 0, 0]);
    expect(scoreSort(items, parsePlacement('', 8))).toEqual({ right: 0, placed: 0 });
  });
});

/* ------------------------------------------------------------------ */

const numbers = (s: string): number[] => (s.replace(/(\d)\u202f(?=\d)/g, '$1').match(/\d+(\.\d{3})?/g) ?? []).map((x) => Number(x.replace('.', '')));

describe('Aufgaben 1 bis 999', () => {
  const tasks = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('hat 12 Arten auf zwei Niveaus', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(tasks.filter((t) => t.kind <= 6).every((t) => t.level === 'basic')).toBe(true);
    expect(tasks.filter((t) => t.kind > 6).every((t) => t.level === 'advanced')).toBe(true);
  });

  it('nimmt die Lösung an, keine doppelten Antworten, falsche werden abgelehnt', () => {
    for (const t of tasks) {
      const right = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, right)).toBe('ok');
      const wrong = t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(t.answer + 1);
      expect(checkTask(t, wrong)).toBe('wrong');
      expect(checkTask(t, '')).toBe('invalid');
      expect(checkTask(t, 'abc')).toBe('invalid');
      expect(checkTask(t, '-3')).toBe('invalid');
      if (t.options) {
        for (const lang of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(checkTask(t, '99')).toBe('invalid');
      } else {
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(numbers(t.solution.de)).toContain(t.answer);
      }
      expect(t.question.de && t.question.en && t.solution.de && t.solution.en).toBeTruthy();
    }
  });

  it('rechnet die Zahlenaufgaben unabhängig nach', () => {
    for (const t of tasks) {
      const q = t.question.de;
      if (t.kind === 9) {
        const d = Number(q.match(/trägt (\d+) B/)![1]);
        expect(t.answer).toBe(ownOverhead(d, q.includes('TCP') ? 'tcp' : 'udp').total);
      }
      if (t.kind === 10) {
        const d = Number(q.match(/trägt (\d+) B/)![1]);
        const total = ownOverhead(d, q.includes('über TCP') ? 'tcp' : 'udp').total;
        expect(t.answer).toBe(Math.round((100 * (total - d)) / total));
      }
      if (t.kind === 11) expect(t.answer).toBe(ownOverhead(numbers(q)[0]!, q.includes('TCP') ? 'tcp' : 'udp').frames);
      if (t.kind === 12) {
        if (q.includes('ACK')) expect(t.answer).toBe(Number(q.match(/Nur Paket (\d)/)![1]));
        else {
          const n = Number(q.match(/überträgt (\d) Datenpakete/)![1]);
          expect(t.answer).toBe(n + (q.includes('gehen die Pakete') ? 2 : 1));
        }
      }
    }
  });

  it('prüft Adressen an den Abschnitten gegen die Wegtabelle', () => {
    for (const t of tasks.filter((x) => x.kind === 7)) {
      const k = Number(t.question.de.match(/Abschnitt (\d)/)![1]);
      const sec = sections(2)[k - 1]!;
      const given = t.options![t.answer]!.de;
      const want = t.question.de.includes('Ziel-IP') ? sec.dstIp : t.question.de.includes('Ziel-MAC') ? sec.dstMac : sec.srcMac;
      expect(given).toBe(want);
    }
  });

  it('wechselt innerhalb jeder Art ab', () => {
    for (let k = 1; k <= TASK_COUNT; k++) expect(new Set(tasks.filter((t) => t.kind === k).map((t) => t.question.de)).size).toBeGreaterThan(3);
  });

  it('fängt Nummern außerhalb ab', () => {
    expect(makeTask(0).n).toBe(1);
    expect(makeTask(1e9).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
});

/* ------------------------------------------------------------------ */

describe('Beispiele und Texte', () => {
  const params = new Map((def.params as readonly ParamDef[]).map((p) => [p.key, p]));

  it('setzt jeden Wert der Beispiele wirklich', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const p = params.get(key);
        expect(p, `${preset.id}: ${key}`).toBeDefined();
        expect(valuesEqual(sanitize(p!, value), value as never), `${preset.id}: ${key}`).toBe(true);
      }
  });

  it('hat in den Beispielen gültige Verlustlisten und Schritte', () => {
    for (const preset of PRESETS) {
      const v = preset.values as Record<string, unknown>;
      if (typeof v.vl === 'string' && v.vl) expect(lossText(parseLosses(v.vl))).toBe(v.vl);
      if (v.mode === 'tcp' && v.vl) {
        const lost = parseLosses(String(v.vl));
        const run = runTcp(Number(v.np), Number(v.fn), (m) => lost.has(m.key));
        expect(run.events.filter((e) => e.type === 'msg' && e.msg.lost)).toHaveLength(lost.size);
      }
      if (v.mode === 'packen' && v.st) expect(Number(v.st)).toBeLessThanOrEqual(buildWrap(APPS[0]!, 'x', Number(v.ro ?? 1)).length);
    }
  });

  it('hat in beiden Sprachen dieselben Texte mit denselben Platzhaltern', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    const holes = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort();
    for (const key of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[key]), key).toEqual(holes(STRINGS.de[key]));
  });
});
