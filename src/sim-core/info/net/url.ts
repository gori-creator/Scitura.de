/**
 * Webadressen (URL) für den Unterricht zerlegen: nur http und https, ohne
 * Benutzername. Jeder Teil kommt mit seinem genauen Text zurück, damit die
 * Anzeige die Adresse unverändert einfärben kann.
 */
import { parseIpv4 } from './ipv4';

export type UrlPartId = 'scheme' | 'host' | 'port' | 'path' | 'query' | 'hash';

export interface UrlSegment {
  /** `sep` = Trennzeichen (://, :) ohne eigene Bedeutung. */
  id: UrlPartId | 'sep';
  text: string;
}

export interface UrlParts {
  scheme: 'http' | 'https';
  host: string;
  /** Angegebener Port oder der übliche des Protokolls. */
  port: number;
  portGiven: boolean;
  path: string;
  query: string;
  hash: string;
  segments: UrlSegment[];
}

export type UrlError = 'empty' | 'space' | 'noScheme' | 'badScheme' | 'noHost' | 'badHost' | 'user' | 'badPort';

export const DEFAULT_PORTS = { http: 80, https: 443 } as const;

/** Name aus Teilen mit Buchstaben, Ziffern und Bindestrich (nicht am Rand). */
function validHost(host: string): boolean {
  if (/^[\d.]+$/.test(host)) return parseIpv4(host) !== null;
  return host.length <= 253 && host.split('.').every((l) => /^[a-z0-9äöüß]([a-z0-9äöüß-]{0,61}[a-z0-9äöüß])?$/i.test(l));
}

export function splitUrl(input: string): UrlParts | { error: UrlError } {
  const s = input.trim();
  if (!s) return { error: 'empty' };
  if (/\s/.test(s)) return { error: 'space' };
  const m = /^([a-z][a-z0-9+.-]*):\/\//i.exec(s);
  if (!m) return { error: 'noScheme' };
  const scheme = m[1]!.toLowerCase();
  if (scheme !== 'http' && scheme !== 'https') return { error: 'badScheme' };
  const rest = s.slice(m[0].length);
  const cut = rest.search(/[/?#]/);
  const authority = cut < 0 ? rest : rest.slice(0, cut);
  const tail = cut < 0 ? '' : rest.slice(cut);
  if (authority.includes('@')) return { error: 'user' };
  const colon = authority.indexOf(':');
  const host = colon < 0 ? authority : authority.slice(0, colon);
  if (!host) return { error: 'noHost' };
  if (!validHost(host)) return { error: 'badHost' };
  const segments: UrlSegment[] = [
    { id: 'scheme', text: m[1]! },
    { id: 'sep', text: '://' },
    { id: 'host', text: host },
  ];
  let port: number = DEFAULT_PORTS[scheme];
  if (colon >= 0) {
    const p = authority.slice(colon + 1);
    if (!/^\d{1,5}$/.test(p) || Number(p) < 1 || Number(p) > 65535) return { error: 'badPort' };
    port = Number(p);
    segments.push({ id: 'sep', text: ':' }, { id: 'port', text: p });
  }
  const h = tail.indexOf('#');
  const hash = h < 0 ? '' : tail.slice(h);
  const before = h < 0 ? tail : tail.slice(0, h);
  const q = before.indexOf('?');
  const query = q < 0 ? '' : before.slice(q);
  const path = q < 0 ? before : before.slice(0, q);
  if (path) segments.push({ id: 'path', text: path });
  if (query) segments.push({ id: 'query', text: query });
  if (hash) segments.push({ id: 'hash', text: hash });
  return { scheme, host: host.toLowerCase(), port, portGiven: colon >= 0, path, query, hash, segments };
}

export interface HostParts {
  /** Endung, z. B. „example“. */
  tld: string;
  /** Eingetragener Bereich: Endung und der Teil davor, z. B. „schule.example“. */
  domain: string;
  /** Alles links davon, z. B. „www“ oder „a.b“; leer, wenn nichts davor steht. */
  sub: string;
}

/**
 * Name von rechts gelesen. Vereinfachung: Der eingetragene Bereich hat genau
 * zwei Teile (bei Endungen wie „co.uk“ wären es drei). `null` bei IP-Adressen
 * und Namen ohne Punkt.
 */
export function hostParts(host: string): HostParts | null {
  if (parseIpv4(host)) return null;
  const l = host.split('.');
  if (l.length < 2 || l.some((x) => !x)) return null;
  return { tld: l[l.length - 1]!, domain: l.slice(-2).join('.'), sub: l.slice(0, -2).join('.') };
}
