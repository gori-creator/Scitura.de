import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type ParamDef, type Rect } from '../../../sim-core';
import type { View } from './common';
import {
  DEFAULT_FRAMES,
  DEVICE_NAME,
  DEVICES,
  diagnose,
  framesCode,
  framesOf,
  HOSTS,
  IPV6_SAMPLE,
  MAX_FRAMES,
  parseFrames,
  PING_CASES,
  runSwitch,
  subnetOf,
  clampPrefix,
  compressIpv6,
  parseIpv6,
  type AddrSource,
  type DevId,
  type HomeConfig,
  type HostKey,
  type Link,
  type PingCase,
} from './model';
import { PRESETS } from './presets';
import { causeText, deviceIndex, drawHome, homeMessage, type HomeState } from './scene-home';
import { drawNat, natMessage, natStepCount, type NatPart, type NatState } from './scene-nat';
import { drawPing, pingMessage, pingStepCount, type PingState } from './scene-ping';
import { drawQuiz } from './scene-quiz';
import { drawSubnet, subnetMessage, type SubnetState } from './scene-subnet';
import { drawSwitch, switchMessage, switchStepCount, type SwitchState } from './scene-switch';
import { STRINGS } from './strings';
import { checkTask, makeTask, type NetTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'heim' | 'subnetz' | 'mac' | 'ping' | 'nat' | 'ueben';

/** Sekunden je Schritt beim Abspielen und davon die Dauer der Bewegung. */
const STEP_TIME = 2.6;
const MOVE = 1.3;

type Values = Record<string, unknown>;
const isHome = (v: Values) => v.mode === 'heim';
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => v.mode === 'mac' || v.mode === 'ping' || (v.mode === 'nat' && v.na === 'nat');
const selected = (n: number) => (v: Values) => isHome(v) && String(v.ge) === String(n);

const shown = (n: number, key: string, def: string | number) => (v: Values) => isHome(v) && (selected(n)(v) || (v[key] !== undefined && v[key] !== def));
const manualShown = (n: number, key: string, def: string | number) => (v: Values) => v[`q${n}`] === 'manual' && shown(n, key, def)(v);

const DEFAULT_IP = ['192.168.1.20', '192.168.1.21', '192.168.1.30', '192.168.1.40'];
const DEFAULT_LINK: Link[] = ['wlan', 'wlan', 'cable', 'cable'];

/**
 * Regler je Gerät: sichtbar beim gewählten Gerät und bei jedem abweichenden Wert.
 * Der zweite Teil ist nötig, weil nur sichtbare Regler in geteilten Links stehen.
 */
function deviceParams(): ParamDef[] {
  return DEVICES.flatMap((id, i): ParamDef[] => {
    const n = i + 1;
    const name = DEVICE_NAME[id];
    return [
      {
        key: `v${n}`,
        type: 'choice',
        label: L(`${name.de}: Verbindung`, `${name.en}: connection`),
        options: [
          { value: 'none', label: L('nicht verbunden', 'not connected') },
          { value: 'cable', label: L('Kabel zum Switch', 'cable to switch') },
          { value: 'wlan', label: L('WLAN', 'Wi-Fi') },
        ],
        default: DEFAULT_LINK[i]!,
        visibleIf: shown(n, `v${n}`, DEFAULT_LINK[i]!),
      },
      {
        key: `q${n}`,
        type: 'choice',
        label: L('Adresse', 'Address'),
        options: [
          { value: 'auto', label: L('automatisch (DHCP)', 'automatic (DHCP)') },
          { value: 'manual', label: L('von Hand', 'by hand') },
        ],
        default: 'auto',
        visibleIf: shown(n, `q${n}`, 'auto'),
      },
      { key: `a${n}`, type: 'text', label: L('IP-Adresse', 'IP address'), default: DEFAULT_IP[i]!, maxLength: 15, visibleIf: manualShown(n, `a${n}`, DEFAULT_IP[i]!) },
      { key: `n${n}`, type: 'number', label: L('Präfix der Maske', 'Mask prefix'), min: 8, max: 30, step: 1, default: 24, visibleIf: manualShown(n, `n${n}`, 24) },
      { key: `g${n}`, type: 'text', label: L('Standardgateway', 'Default gateway'), default: '192.168.1.1', maxLength: 15, visibleIf: manualShown(n, `g${n}`, '192.168.1.1') },
    ];
  });
}

/**
 * Adressen im Netz: Heimnetz mit Fehlersuche, IPv4 und Subnetz, Switch und
 * ARP, Ping, NAT und IPv6, Aufgaben.
 */
export default defineSimulation({
  id: 'netzwerk-adressen',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.45, aspectNarrow: 0.6, aspectPhone: 0.54 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'heim', label: L('Heimnetz bauen', 'Build a home network') },
        { value: 'subnetz', label: L('IP und Subnetz', 'IP and subnet') },
        { value: 'mac', label: L('MAC und Switch', 'MAC and switch') },
        { value: 'ping', label: L('Ping', 'Ping') },
        { value: 'nat', label: L('Privat und öffentlich', 'Private and public') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'heim',
    },
    {
      key: 'ge',
      type: 'choice',
      label: L('Gerät einstellen', 'Device settings'),
      options: DEVICES.map((id, i) => ({ value: String(i + 1), label: DEVICE_NAME[id] })),
      default: '1',
      visibleIf: isHome,
    },
    ...deviceParams(),
    { key: 'dc', type: 'boolean', label: L('DHCP-Server im Router an', 'DHCP server in the router on'), default: true, visibleIf: isHome },
    { key: 'ip', type: 'text', label: L('Adresse A', 'Address A'), default: '192.168.1.77', maxLength: 15, visibleIf: (v) => v.mode === 'subnetz' },
    { key: 'ib', type: 'text', label: L('Adresse B', 'Address B'), default: '192.168.1.200', maxLength: 15, visibleIf: (v) => v.mode === 'subnetz' },
    { key: 'pf', type: 'number', label: L('Präfix /n der Maske', 'Mask prefix /n'), min: 8, max: 30, step: 1, default: 24, visibleIf: (v) => v.mode === 'subnetz' },
    {
      key: 'ma',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'switch', label: L('Switch lernt', 'Switch learns') },
        { value: 'arp', label: L('ARP: Wer hat …?', 'ARP: who has …?') },
      ],
      default: 'switch',
      visibleIf: (v) => v.mode === 'mac',
    },
    { key: 'fr', type: 'text', label: L('Gesendete Rahmen', 'Frames sent'), default: DEFAULT_FRAMES, maxLength: 16, control: false },
    {
      key: 'vo',
      type: 'choice',
      label: L('Neuer Rahmen von', 'New frame from'),
      options: HOSTS.map((h) => ({ value: h, label: L(h, h) })),
      default: 'B',
      visibleIf: (v) => v.mode === 'mac' && v.ma !== 'arp',
    },
    {
      key: 'an',
      type: 'choice',
      label: L('an (ARP: gesuchtes Gerät)', 'to (ARP: device sought)'),
      options: HOSTS.map((h) => ({ value: h, label: L(h, h) })),
      default: 'C',
      visibleIf: (v) => v.mode === 'mac',
    },
    {
      key: 'pz',
      type: 'choice',
      // Der Name des Falls verrät die Ursache: in Aufgabenlinks ausblenden
      spoiler: true,
      label: L('Fall', 'Case'),
      options: [
        { value: 'ok', label: L('Drucker im eigenen Netz', 'printer in the same network') },
        { value: 'far', label: L('Server im Internet', 'server on the internet') },
        { value: 'off', label: L('Drucker ist aus', 'printer is off') },
        { value: 'firewall', label: L('Drucker blockiert Ping', 'printer blocks ping') },
        { value: 'net', label: L('PC im falschen Netz', 'PC in wrong network') },
        { value: 'gateway', label: L('falsches Gateway', 'wrong gateway') },
      ],
      default: 'ok',
      visibleIf: (v) => v.mode === 'ping',
    },
    {
      key: 'na',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'nat', label: L('NAT im Router', 'NAT in the router') },
        { value: 'home', label: L('zwei Wohnungen', 'two flats') },
        { value: 'v6', label: L('IPv6-Schreibweise', 'IPv6 notation') },
      ],
      default: 'nat',
      visibleIf: (v) => v.mode === 'nat',
    },
    { key: 'v6', type: 'text', label: L('IPv6-Adresse', 'IPv6 address'), default: '', maxLength: 39, placeholder: L(IPV6_SAMPLE, IPV6_SAMPLE), visibleIf: (v) => v.mode === 'nat' && v.na === 'v6' },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '1', maxLength: 2, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'send', label: L('Rahmen senden', 'Send frame'), visibleIf: (v) => v.mode === 'mac' && v.ma !== 'arp' },
    { id: 'clear', label: L('Tabelle und Rahmen leeren', 'Clear table and frames'), visibleIf: (v) => v.mode === 'mac' && v.ma !== 'arp' },
    { id: 'fix', label: L('Alles auf DHCP', 'Set all to DHCP'), visibleIf: isHome },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'heim'
      ? L('Gerät antippen und unten Verbindung und Adresse einstellen.', 'Tap a device and set its connection and address below.')
      : v.mode === 'subnetz'
        ? L('Ein Bit in der Maske antippen oder das Präfix verschieben: Die Grenze wandert.', 'Tap a bit of the mask or move the prefix: the boundary moves.')
        : v.mode === 'mac'
          ? L('Mit „Nächster Schritt“ verfolgen, wie der Switch lernt. Eigene Rahmen senden.', 'Use “Next step” to watch the switch learn. Send your own frames.')
          : v.mode === 'ping'
            ? L('Fall wählen, dann Schritt für Schritt oder abspielen.', 'Choose a case, then go step by step or press play.')
            : v.mode === 'nat'
              ? L('Verfolge, wie der Router Adressen übersetzt.', 'Follow how the router translates addresses.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 520);
    const p = ctx.params;
    const all = p as unknown as Values;
    const mode = () => p.mode as Mode;
    /** Verdeckt: „Weiter“ oder Abspielen wurde versucht und ist gesperrt. */
    let blocked = false;
    const tr = (key: string, vars: Record<string, string | number> = {}) =>
      // Gesperrt steht an der Stelle des Denkanstoßes, wie es weitergeht
      ctx.t(blocked && key === 'guess' ? 'locked' : key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;

    // Üben
    let task: NetTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');

    const config = (): HomeConfig =>
      Object.fromEntries(
        DEVICES.map((id, i): [DevId, HomeConfig[DevId]] => {
          const n = i + 1;
          return [id, { link: String(all[`v${n}`]) as Link, source: String(all[`q${n}`]) as AddrSource, ip: String(all[`a${n}`]), prefix: clampPrefix(all[`n${n}`]), gateway: String(all[`g${n}`]) }];
        }),
      ) as HomeConfig;
    const homeState = (): HomeState => ({ cfg: config(), dhcp: Boolean(p.dc), selected: deviceIndex(p.ge), hidden: veiled() });
    const subnetState = (): SubnetState => ({ a: String(p.ip).trim(), b: String(p.ib).trim(), prefix: clampPrefix(p.pf), hidden: veiled() });
    const frames = () => parseFrames(String(p.fr));
    const target = (): HostKey => (HOSTS.includes(p.an as HostKey) ? (p.an as HostKey) : 'C');
    const pingCase = (): PingCase => (PING_CASES.includes(p.pz as PingCase) ? (p.pz as PingCase) : 'ok');
    const natPart = () => p.na as NatPart;
    const length = (): number => {
      if (mode() === 'mac') return switchStepCount({ mode: p.ma as 'switch' | 'arp', frames: frames(), target: target() });
      if (mode() === 'ping') return pingStepCount(pingCase());
      return natStepCount(natPart());
    };
    const step = (): number => Math.max(1, Math.min(length(), /^\d+$/.test(String(p.st)) ? Number(p.st) : 1));
    const move = () => (clockT !== null && clockT < MOVE && !prefersReducedMotion() ? clockT / MOVE : null);
    const switchState = (): SwitchState => ({ mode: p.ma as 'switch' | 'arp', frames: frames(), step: step(), move: move(), target: target(), hidden: veiled() });
    const pingState = (): PingState => ({ kind: pingCase(), step: step(), move: move(), hidden: veiled() });
    const natState = (): NatState => ({ part: natPart(), step: step(), move: move(), ipv6: String(p.v6).trim(), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'heim':
          return homeMessage(tv, homeState());
        case 'subnetz':
          return subnetMessage(tv, subnetState());
        case 'mac':
          return switchMessage(tv, switchState());
        case 'ping':
          return pingMessage(tv, pingState());
        case 'nat':
          return natMessage(tv, natState());
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    /** Kurzes Ergebnis unter der Bühne. */
    function result(): string | null {
      switch (mode()) {
        case 'heim': {
          const s = homeState();
          const list = diagnose(s.cfg, s.dhcp);
          return causeText(tv, list[s.selected]!);
        }
        case 'subnetz': {
          const s = subnetState();
          const sub = subnetOf(s.a, s.prefix);
          return sub ? `${tr('sNet')}: ${sub.network}, ${tr('sBroadcast')}: ${sub.broadcast}, ${tr('sHosts')}: ${ctx.fmt.num(sub.hosts)}` : null;
        }
        case 'mac': {
          if (p.ma === 'arp') return null;
          const run = runSwitch(framesOf(frames()), 4);
          const last = run[run.length - 1];
          return last ? `${tr('swTable')}: ${last.table.length}` : null;
        }
        case 'nat': {
          if (natPart() !== 'v6') return null;
          const g = parseIpv6(String(p.v6).trim() || IPV6_SAMPLE);
          return g ? compressIpv6(g) : null;
        }
        default:
          return null;
      }
    }

    function refresh(): void {
      const names: Record<Mode, string> = {
        heim: 'canvasHeim',
        subnetz: 'canvasSubnet',
        mac: p.ma === 'arp' ? 'canvasArp' : 'canvasSwitch',
        ping: 'canvasPing',
        nat: natPart() === 'v6' ? 'canvasV6' : natPart() === 'home' ? 'canvasHomes' : 'canvasNat',
        ueben: 'canvasQuiz',
      };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      // Verdeckt nicht weiter: Sonst fehlt nach dem Aufdecken der Anfang
      if (veiled() && next > step()) {
        blocked = true;
        ctx.announce(message());
        return;
      }
      if (String(p.st) !== String(next)) ctx.set({ st: String(next) });
      ctx.announce(veiled() ? message() : `${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    function tap(id: string): void {
      const rest = id.slice(id.indexOf('-') + 1);
      blocked = false;
      if (id.startsWith('dev-')) ctx.set({ ge: String(Number(rest) + 1) });
      else if (id.startsWith('bit-')) ctx.set({ pf: clampPrefix(rest) });
      else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        refresh();
        return;
      }
      refresh();
      ctx.announce(message());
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

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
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

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        blocked = false;
        const flow = ['mode', 'ma', 'an', 'pz', 'na'];
        // Andere Ansicht oder anderer Fall: Der Ablauf beginnt von vorn
        if (source === 'input' && any(...flow)) ctx.set({ st: '1' });
        if (fresh || any(...flow, 'fr')) {
          ctx.clock.pause();
          clockT = null;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'send') {
          const list = frames();
          if (p.vo !== p.an) {
            const next = [...list, [p.vo as HostKey, p.an as HostKey] as [HostKey, HostKey]].slice(-MAX_FRAMES);
            ctx.set({ fr: framesCode(next), st: String(1 + 2 * next.length - 1) });
            ctx.announce(message());
          } else ctx.announce(tr('swSame'));
        } else if (id === 'clear') {
          ctx.set({ fr: '', st: '1' });
          ctx.announce(message());
        } else if (id === 'fix') {
          ctx.set({ q1: 'auto', q2: 'auto', q3: 'auto', q4: 'auto', dc: true });
          ctx.announce(message());
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!hasSteps(all) || veiled()) {
          ctx.clock.pause();
          if (hasSteps(all)) {
            blocked = true;
            ctx.announce(message());
            refresh();
          }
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
        blocked = false;
        if (hasSteps(all)) goTo(1);
        refresh();
      },
      hiddenChange() {
        blocked = false;
        refresh();
      },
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
        if (m === 'heim') drawHome(v, r, homeState());
        else if (m === 'subnetz') drawSubnet(v, r, subnetState());
        else if (m === 'mac') drawSwitch(v, r, switchState());
        else if (m === 'ping') drawPing(v, r, pingState());
        else if (m === 'nat') drawNat(v, r, natState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        const targets: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = targets.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
