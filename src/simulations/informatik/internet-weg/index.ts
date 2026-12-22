import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { hostParts, splitUrl } from '../../../sim-core/info';
import type { View } from './common';
import { DEVICES, dnsSteps, HTTP, loadSum, NAT_STEPS, nodeOf, offCode, PUBLIC_IP, routeTo, SERVICES, siteOf, SITES, TRIP, type DnsCache, type NodeId, type PageCase, type ServiceId, type SiteId, NODES, parseOff } from './model';
import { PRESETS } from './presets';
import { addrMessage, drawAddr, type AddrState } from './scene-addr';
import { dnsMessage, drawDns, type DnsState } from './scene-dns';
import { drawHttp, drawLoad, httpMessage, loadMessage, timeText, type HttpState, type LoadState } from './scene-http';
import { drawNet, netMessage, type NetState } from './scene-net';
import { drawQuiz } from './scene-quiz';
import { drawTrip, tripMessage, type TripState } from './scene-trip';
import { drawUrl, PARTS, urlMessage, type UrlState } from './scene-url';
import { STRINGS } from './strings';
import { checkTask, makeTask, type NetTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'reise' | 'netz' | 'url' | 'dns' | 'http' | 'adressen' | 'ueben';

/** Sekunden je Schritt beim Abspielen und davon die Dauer der Bewegung. */
const STEP_TIME = 4.5;
const MOVE = 2;

/** Beispieladresse, solange das Eingabefeld leer ist. */
export const SAMPLE_URL = { de: 'https://www.schule.example/klassen/7b.html?tag=montag#mittag', en: 'https://www.school.example/classes/7b.html?day=monday#lunch' } as const;

type Values = Record<string, unknown>;
const isHttp = (v: Values) => v.mode === 'http' && v.ht === 'ablauf';
const isLoad = (v: Values) => v.mode === 'http' && v.ht === 'zeit';
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => v.mode === 'reise' || v.mode === 'dns' || isHttp(v) || v.mode === 'adressen';

/**
 * Wie eine Webseite zu dir kommt: Stationen im Netz, Umwege bei Ausfällen,
 * Webadressen, Namensauflösung, Anfrage und Antwort, Ladezeit, Absender und
 * Ports im Heimnetz, Aufgaben.
 */
export default defineSimulation({
  id: 'internet-weg',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reise', label: L('Die ganze Reise', 'The whole trip') },
        { value: 'netz', label: L('Netz und Umwege', 'Network and detours') },
        { value: 'url', label: L('Adresse zerlegen', 'Take an address apart') },
        { value: 'dns', label: L('Namen auflösen (DNS)', 'Resolve names (DNS)') },
        { value: 'http', label: L('Anfrage und Antwort', 'Request and response') },
        { value: 'adressen', label: L('Absender und Ports', 'Senders and ports') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'reise',
    },
    {
      key: 'zi',
      type: 'choice',
      label: L('Ziel', 'Destination'),
      options: [
        { value: 'a', label: L('Server A', 'Server A') },
        { value: 'b', label: L('Server B', 'Server B') },
      ],
      default: 'a',
      visibleIf: (v) => v.mode === 'netz',
    },
    { key: 'aus', type: 'text', label: L('Ausgefallene Geräte', 'Failed devices'), default: '', maxLength: 12, control: false },
    {
      key: 'ad',
      type: 'text',
      label: L('Webadresse', 'Web address'),
      default: '',
      maxLength: 90,
      placeholder: L('https://…', 'https://…'),
      help: L('Leer lassen für das Beispiel. Die Adresse wird nur zerlegt, nicht aufgerufen.', 'Leave empty for the example. The address is only taken apart, not opened.'),
      visibleIf: (v) => v.mode === 'url',
    },
    { key: 'te', type: 'text', label: L('Teil', 'Part'), default: '', maxLength: 8, control: false },
    {
      key: 'hn',
      type: 'choice',
      label: L('Name', 'Name'),
      options: (Object.keys(SITES) as SiteId[]).map((id) => ({ value: id, label: siteOf(id).ip ? siteOf(id).host : L(`${siteOf(id).host.de} (Tippfehler)`, `${siteOf(id).host.en} (typo)`) })),
      default: 'schule',
      visibleIf: (v) => v.mode === 'dns',
    },
    {
      key: 'ca',
      type: 'choice',
      label: L('Wer kennt die Antwort schon?', 'Who already knows the answer?'),
      options: [
        { value: 'leer', label: L('niemand', 'nobody') },
        { value: 'helfer', label: L('der DNS-Helfer', 'the DNS helper') },
        { value: 'browser', label: L('der Browser', 'the browser') },
      ],
      default: 'leer',
      visibleIf: (v) => v.mode === 'dns',
    },
    {
      key: 'ht',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'ablauf', label: L('Ablauf', 'Sequence') },
        { value: 'zeit', label: L('Ladezeit', 'Loading time') },
      ],
      default: 'ablauf',
      visibleIf: (v) => v.mode === 'http',
    },
    {
      key: 'pg',
      type: 'choice',
      label: L('Was passiert?', 'What happens?'),
      options: [
        { value: 'start', label: L('Seite laden', 'load a page') },
        { value: 'fehlt', label: L('Seite fehlt', 'page is missing') },
        { value: 'umzug', label: L('Seite umgezogen', 'page has moved') },
        { value: 'wieder', label: L('zweiter Besuch', 'second visit') },
      ],
      default: 'start',
      visibleIf: isHttp,
    },
    {
      key: 'pi',
      type: 'number',
      label: L('Umlaufzeit (Ping)', 'Round trip time (ping)'),
      unit: 'ms',
      min: 10,
      max: 300,
      step: 10,
      default: 40,
      help: L('So lange braucht eine Nachricht zum Server und zurück.', 'This is how long a message takes to the server and back.'),
      visibleIf: isLoad,
    },
    { key: 'bw', type: 'number', label: L('Datenrate', 'Data rate'), unit: 'Mbit/s', min: 1, max: 200, step: 1, default: 50, visibleIf: isLoad },
    { key: 'bi', type: 'number', label: L('Bilder auf der Seite', 'Images on the page'), min: 0, max: 8, step: 1, default: 2, visibleIf: isLoad },
    {
      key: 'ge',
      type: 'choice',
      label: L('Wer fragt?', 'Who is asking?'),
      options: DEVICES.map((d, i) => ({ value: String(i + 1), label: d.name })),
      default: '1',
      visibleIf: (v) => v.mode === 'adressen',
    },
    {
      key: 'so',
      type: 'choice',
      label: L('Welcher Dienst?', 'Which service?'),
      options: (Object.keys(SERVICES) as ServiceId[]).map((id) => ({ value: id, label: SERVICES[id].name })),
      default: 'web',
      visibleIf: (v) => v.mode === 'adressen',
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '1', maxLength: 2, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'repair', label: L('Alles einschalten', 'Switch everything on'), visibleIf: (v) => v.mode === 'netz' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'netz'
      ? L('Gerät antippen: Es fällt aus. Noch einmal antippen schaltet es wieder ein.', 'Tap a device: it fails. Tap it again to switch it back on.')
      : v.mode === 'url'
        ? L('Einen Teil antippen oder links eine eigene Adresse eingeben.', 'Tap a part or enter an address of your own.')
        : v.mode === 'dns'
          ? L('Mit „Nächster Schritt“ jede Frage und Antwort verfolgen. Dann den Zwischenspeicher ändern.', 'Follow each question and answer with “Next step”. Then change the cache.')
          : v.mode === 'adressen'
            ? L('Gerät antippen und mit „Nächster Schritt“ auf den Absender achten.', 'Tap a device and watch the sender with “Next step”.')
            : v.mode === 'ueben'
              ? L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.')
              : isLoad(v)
                ? L('Umlaufzeit und Datenrate ändern: Was bremst mehr?', 'Change round trip time and data rate: which one slows things down more?')
                : L('Mit „Nächster Schritt“ weitergehen oder abspielen.', 'Go on with “Next step” or press play.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Angaben', 'Details') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) =>
      ctx
        .t(key)
        .replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m))
        .replace(/(\d) (ms|kB|s|Mbit\/s)(?![\wäöü])/g, '$1\u00a0$2');
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    let picked: NodeId | null = null;

    // Üben
    let task: NetTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const length = (): number => (p.mode === 'reise' ? TRIP.length : p.mode === 'dns' ? dnsSteps(p.hn as SiteId, p.ca as DnsCache).length : p.mode === 'adressen' ? NAT_STEPS : HTTP[p.pg as PageCase].length);
    const step = (): number => {
      const k = /^\d+$/.test(String(p.st)) ? Number(p.st) : 1;
      return Math.max(Math.min(1, length()), Math.min(length(), k));
    };
    const move = () => (clockT !== null && clockT < MOVE && !prefersReducedMotion() ? clockT / MOVE : null);

    const tripState = (): TripState => ({ step: step(), move: move() });
    const netState = (): NetState => ({ target: p.zi as 'a' | 'b', off: parseOff(String(p.aus)), picked, hidden: veiled() });
    const urlText = () => String(p.ad).trim() || SAMPLE_URL[ctx.lang];
    const urlState = (): UrlState => ({ url: urlText(), part: PARTS.find((x) => x === p.te) ?? null, hidden: veiled() });
    const dnsState = (): DnsState => ({ site: p.hn as SiteId, cache: p.ca as DnsCache, step: step(), move: move(), hidden: veiled() });
    const httpState = (): HttpState => ({ page: p.pg as PageCase, step: step(), move: move(), hidden: veiled() });
    const loadState = (): LoadState => ({ ping: Number(p.pi), rate: Number(p.bw), images: Number(p.bi), hidden: veiled() });
    const addrState = (): AddrState => ({ device: Number(p.ge) - 1, service: p.so as ServiceId, step: step(), move: move(), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'reise':
          return tripMessage(tv, tripState()).text;
        case 'netz':
          return netMessage(tv, netState()).text;
        case 'url':
          return urlMessage(tv, urlState()).text;
        case 'dns':
          return dnsMessage(tv, dnsState()).text;
        case 'http':
          return isLoad(p) ? loadMessage(tv, loadState()) : httpMessage(tv, httpState()).text;
        case 'adressen':
          return addrMessage(tv, addrState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      if (String(p.st) !== String(next)) ctx.set({ st: String(next) });
      if (length()) ctx.announce(`${veiled() ? tr('stepOnly', { i: next }) : tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const rest = id.slice(id.indexOf('-') + 1);
      if (id.startsWith('node-')) {
        const n = NODES.find((x) => x.id === rest);
        if (n) {
          picked = n.id;
          if (n.code) {
            const off = parseOff(String(p.aus));
            if (!off.delete(n.id)) off.add(n.id);
            ctx.set({ aus: offCode(off) });
          }
        }
      } else if (id.startsWith('part-')) ctx.set({ te: p.te === rest ? '' : rest });
      else if (id.startsWith('msg-')) {
        ctx.clock.pause();
        clockT = null;
        goTo(Number(rest));
        refresh();
        return;
      } else if (id.startsWith('dev-')) ctx.set({ ge: String(Number(rest) + 1) as '1', st: '1' });
      else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        refresh();
        return;
      }
      ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || solved) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    /** Zusatzangaben und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      const lang = ctx.lang;
      switch (mode()) {
        case 'netz': {
          const s = netState();
          const route = routeTo(s.target, s.off);
          const list = [...s.off].map((id) => nodeOf(id).name[lang]).join(', ');
          return { key: list ? tr('nFail', { l: list }) : tr('nFailNone'), res: route ? tr('nStops', { n: route.path.length - 2, t: route.ms }) : tr('nNo') };
        }
        case 'url': {
          const u = splitUrl(urlText());
          if ('error' in u) return { key: null, res: null };
          return { key: veiled() ? null : `${tr('uName_port')}: ${u.port}`, res: `${tr('uName_host')}: ${u.host} · Domain: ${hostParts(u.host)?.domain ?? '–'}` };
        }
        case 'dns': {
          const site = siteOf(String(p.hn));
          return { key: site.host[lang], res: `${tr('dCount', { n: length() })} · ${site.ip || '–'}` };
        }
        case 'http': {
          if (isLoad(p)) {
            const s = loadState();
            const t = loadSum(s.ping, s.rate, s.images);
            return { key: veiled() ? null : tr('lCalcWait', { n: s.images + 4, p: s.ping, t: timeText(tv, t.wait) }), res: timeText(tv, t.total) };
          }
          const list = HTTP[p.pg as PageCase];
          const last = list[Math.min(list.length, step() + (list[step() - 1]!.dir === 'hin' ? 1 : 0)) - 1]!;
          return { key: list[step() - 1]!.dir === 'hin' ? list[step() - 1]!.label[lang] : null, res: last.label[lang] };
        }
        case 'adressen': {
          const s = addrState();
          return { key: `${DEVICES[s.device]!.name[lang]}: ${DEVICES[s.device]!.ip}`, res: tr('aSees', { pub: `${PUBLIC_IP}:${DEVICES[s.device]!.outPort}` }) };
        }
        default:
          return { key: null, res: null };
      }
    }
    function refresh(): void {
      const names: Record<Mode, string> = { reise: 'canvasTrip', netz: 'canvasNet', url: 'canvasUrl', dns: 'canvasDns', http: isLoad(p) ? 'canvasLoad' : 'canvasHttp', adressen: 'canvasAddr', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      const d = details();
      ctx.readout('info', message());
      ctx.readout('key', d.key);
      ctx.readout('res', d.res);
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Andere Ansicht oder anderer Fall: Der Ablauf beginnt von vorn
        if (source === 'input' && any('mode', 'hn', 'ca', 'pg', 'ht', 'ge', 'so')) ctx.set({ st: '1' });
        if (fresh || any('mode', 'hn', 'ca', 'pg', 'ht', 'ge', 'so')) {
          ctx.clock.pause();
          clockT = null;
        }
        if (fresh || any('mode', 'zi')) picked = null;
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'repair') {
          picked = null;
          ctx.set({ aus: '' });
          ctx.announce(message());
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!hasSteps(p) || !length()) {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= STEP_TIME) {
          if (step() >= length()) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            goTo(step() + 1);
          }
        }
        refresh();
      },
      resetTime() {
        clockT = null;
        if (hasSteps(p)) goTo(1);
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          still: false,
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'reise') drawTrip(v, r, tripState());
        else if (m === 'netz') drawNet(v, r, netState());
        else if (m === 'url') drawUrl(v, r, urlState());
        else if (m === 'dns') drawDns(v, r, dnsState());
        else if (m === 'http') {
          if (isLoad(p)) drawLoad(v, r, loadState());
          else drawHttp(v, r, httpState());
        } else if (m === 'adressen') drawAddr(v, r, addrState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
