/**
 * Säugetiere in Seitenansicht (Blick nach rechts). Feld 124 × 100, Boden bei y = 96.
 * Gezeichneter Ersatz für die Fotos.
 */
import { ell, eye, fill, inside, line, lin, rnd, soft, type G } from './art-util';

interface Equine {
  coat: readonly [string, string, string];
  far: string;
  /** Unterbeine */
  sock: string;
  mane: string;
  muzzle: string;
  belly: string | null;
  earLen: number;
  maneUp: boolean;
  tail: 'voll' | 'quaste' | 'halb';
  headScale: number;
  cross: boolean;
}

const HORSE: Equine = { coat: ['#a75f2e', '#8a4a22', '#5f2f12'], far: '#4a2710', sock: '#2a1a10', mane: '#22130a', muzzle: '#4a2c1c', belly: null, earLen: 10, maneUp: false, tail: 'voll', headScale: 1, cross: false };
const DONKEY: Equine = { coat: ['#a59d93', '#8b837a', '#655e57'], far: '#575049', sock: '#77706a', mane: '#3f3934', muzzle: '#e9e2d6', belly: '#ddd7cb', earLen: 22, maneUp: true, tail: 'quaste', headScale: 1.14, cross: true };
const MULE_STYLE: Equine = { coat: ['#7d5436', '#62402a', '#432a1a'], far: '#362115', sock: '#2b1c12', mane: '#1f140c', muzzle: '#cdb89c', belly: '#8f6c4c', earLen: 17, maneUp: true, tail: 'halb', headScale: 1.06, cross: false };

const FRONT = 'M75 55C77 63 79.5 67 80 73C79 76 79.5 78 80 80L80.3 89L79 92L78 96L87.5 96L85.5 90L84.3 86L84.6 79C85.8 76 85.6 74 85 72C87 67 89 62 89 54Z';
const HIND = 'M24 48C24 58 31 62 30 68C28 70 27.5 73 29 75L31.5 79L31.8 89L30 92L29 96L39 96L37 90L35.6 87L36.2 79C37 73 41 67 47 62L48 48Z';

function leg(g: G, d: string, dx: number, top: string, sock: string, from: number): void {
  g.save();
  g.translate(dx, 0);
  fill(g, d, lin(g, 0, 50, 0, 96, [top, top, sock, sock]));
  // Huf
  inside(g, d, () => {
    g.fillStyle = '#231a14';
    g.fillRect(from, 91, 24, 6);
  });
  g.restore();
}

function equine(g: G, s: Equine): void {
  // ferne Beine
  leg(g, FRONT, -9, s.far, s.sock, 70);
  leg(g, HIND, 10, s.far, s.sock, 24);
  // Schweif
  if (s.tail === 'voll') {
    fill(g, 'M30 40C16 41 14 56 13 70C12 80 9 85 11 90C19 90 24 82 24 74C24 62 28 52 36 45Z', lin(g, 10, 40, 30, 90, ['#3a2212', s.mane]));
    line(g, 'M27 45C19 55 19 72 15 85M31 44C23 56 23 68 21 78', 'rgba(150,100,60,0.45)', 0.8);
  } else {
    line(g, 'M29 42C21 46 19 58 20 72', s.coat[2], 4);
    if (s.tail === 'quaste') fill(g, 'M18 68C24 70 25 78 19 88C13 84 14 72 18 68Z', s.mane);
    else fill(g, 'M19 55C28 60 27 76 17 90C11 82 13 62 19 55Z', s.mane);
  }
  // Rumpf und Hals
  const body = 'M29 40C40 36 52 42 62 41.5C68 41 72 37 76 35C82 27 87 17 96 12L103 16C101 22 101.5 28 99 33C93 39 91 45 90.5 52C91 60 86 65 80 66C70 69 56 69 45 66C38 68 30 66 26 60C20 52 21 43 29 40Z';
  fill(g, body, lin(g, 0, 20, 0, 70, s.coat));
  inside(g, body, () => {
    soft(g, 37, 48, 18, 16, '255,225,190', 0.3);
    soft(g, 80, 48, 14, 19, '255,225,190', 0.24);
    soft(g, 58, 48, 24, 11, '255,225,190', 0.18);
    if (s.belly) ell(g, 58, 69, 30, 8, s.belly);
    line(g, 'M43 64C46 58 45 50 40 45M78 62C75 55 76 46 80 41', 'rgba(20,10,5,0.22)', 1.2);
    if (s.cross) {
      line(g, 'M73 35C74 43 75 50 76 55', '#4a423a', 2.6);
      line(g, 'M29 40C44 38 60 43 74 37', '#4a423a', 2);
    }
  });
  // nahe Beine
  leg(g, FRONT, 0, s.coat[1], s.sock, 72);
  leg(g, HIND, 0, s.coat[1], s.sock, 24);
  // Mähne
  if (s.maneUp) {
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      // Kamm des Halses (kubische Kurve vom Widerrist zum Genick)
      const u = 1 - t;
      const x = u * u * u * 76 + 3 * u * u * t * 82 + 3 * u * t * t * 87 + t * t * t * 97;
      const y = u * u * u * 35.5 + 3 * u * u * t * 27 + 3 * u * t * t * 17 + t * t * t * 12;
      line(g, `M${x + 0.5} ${y + 1}L${x - 4 - rnd(i, 3)} ${y - 3 - rnd(i) * 1.5}`, s.mane, 1.9);
    }
  } else {
    fill(g, 'M73 37C80 27 86 14 97 10L101 15C94 17 93 23 91 25C90 28 88 28 88 32C86 34 85 37 79 41Z', s.mane);
    line(g, 'M78 35q3 4 2 8M83 28q4 3 3 8M89 20q4 3 3 7', s.mane, 2);
  }
  // Kopf
  g.save();
  g.translate(98, 15);
  g.scale(s.headScale, s.headScale);
  g.translate(-98, -15);
  // ferne Ohren
  const L = s.earLen;
  fill(g, `M99 12C${99 + L * 0.02} ${12 - L * 0.5} ${100 + L * 0.1} ${12 - L * 0.85} ${101 + L * 0.2} ${11 - L}C${104 + L * 0.2} ${12 - L * 0.7} 104 ${12 - L * 0.3} 103.5 13Z`, s.far);
  const head = 'M95 13C99 9 106 11 108 17C111 23 115 28 118 33C121 38 118 43 112.5 42C108 41 107 38 102 36C97 35 92 30 92.5 23C92.5 18 93 15 95 13Z';
  fill(g, head, lin(g, 92, 12, 112, 40, [s.coat[0], s.coat[1], s.coat[2]]));
  inside(g, head, () => {
    ell(g, 116, 38.5, 8, 7, s.muzzle, 0.7);
    line(g, 'M94 24C97 31 104 30 106 25', 'rgba(20,10,5,0.25)', 1.2);
  });
  // nahes Ohr
  const ear = `M94 14C${92 - L * 0.12} ${14 - L * 0.4} ${92 - L * 0.2} ${14 - L * 0.8} ${93 - L * 0.22} ${12 - L}C${97 - L * 0.08} ${13 - L * 0.8} ${101} ${14 - L * 0.35} 99.5 12.5Z`;
  fill(g, ear, s.coat[1]);
  fill(g, `M95.5 12C${94.5 - L * 0.1} ${12 - L * 0.4} ${93.5 - L * 0.15} ${12 - L * 0.6} ${94 - L * 0.18} ${13 - L * 0.82}C${97} ${12 - L * 0.55} 98.5 ${12 - L * 0.3} 98 11.5Z`, s.cross ? '#e0d4c2' : 'rgba(20,10,5,0.45)');
  if (s.cross) ell(g, 103, 21, 3.6, 2.8, '#e9e2d6');
  eye(g, 103, 21, 1.9);
  ell(g, 115.6, 36.2, 1.3, 1.7, '#150d08', -0.6);
  line(g, 'M118 40C114 40 112 40 110 39', 'rgba(20,10,5,0.6)', 0.8);
  if (!s.maneUp) fill(g, 'M97 10C103 10 107 16 106 22C103 17 100 15 96 14Z', s.mane);
  g.restore();
}

export const drawHorse = (g: G): void => equine(g, HORSE);
export const drawDonkey = (g: G): void => equine(g, DONKEY);
export const drawMule = (g: G): void => equine(g, MULE_STYLE);

/** Deutsche Dogge, gelb mit dunkler Maske und hängenden Ohren */
export function drawDogge(g: G): void {
  const far = '#9b6b34';
  const front = 'M72 52C74 62 75 68 75.5 75L76 89C75.5 92 74 93 75 96L86 96C87 93 84 92 81.5 90L81.5 75C83 68 86 62 87 52Z';
  const hind = 'M26 44C24 55 33 61 34 68C33 72 29 77 27.5 80C27 84 28.5 87 29 90C28 92 27 93 28 96L39 96C40 93 36 92 34.5 90L34 82C38 77 44 72 46 65C49 60 50 54 48 46Z';
  g.save();
  g.translate(-9, 0);
  fill(g, front, far);
  g.restore();
  g.save();
  g.translate(10, 0);
  fill(g, hind, far);
  g.restore();
  // Rute
  fill(g, 'M31 40C20 42 16 54 14 66C13 72 11 75 9 77C13 78 16 75 17 70C20 60 23 50 33 47Z', lin(g, 8, 40, 30, 76, ['#c99350', '#a8743a']));
  const body = 'M29 39C42 39 60 39 71 34C77 29 81 22 87 16C91 9 103 9 108 16C111 18 116 18 119.5 20C121 23 121 29 118.5 32C115 35 108 36 103 34C99 33 97 31 95 31C90 37 89 44 88 52C87 62 80 66 72 64C62 62 53 55 43 55C35 57 27 53 25 47C24 42 26 40 29 39Z';
  fill(g, body, lin(g, 0, 15, 0, 66, ['#e2b370', '#c99350', '#a8743a']));
  fill(g, front, lin(g, 0, 50, 0, 96, ['#c99350', '#d5a463']));
  fill(g, hind, lin(g, 0, 44, 0, 96, ['#c99350', '#c08a48']));
  inside(g, body, () => {
    ell(g, 118, 27, 12, 11, '#3a2a1e');
    ell(g, 108, 30, 9, 6, 'rgba(58,42,30,0.75)');
    soft(g, 80, 56, 11, 15, '255,238,205', 0.55);
    soft(g, 38, 46, 17, 12, '255,238,205', 0.35);
    line(g, 'M44 54C46 47 42 42 37 40M75 58C71 50 72 43 76 38', 'rgba(70,40,10,0.22)', 1.2);
  });
  line(g, 'M119 29C114 30 110 31 106 34', 'rgba(20,12,6,0.7)', 0.9);
  ell(g, 119, 22.5, 2.8, 2.3, '#15100c');
  fill(g, 'M95 13C90 14 87 22 88 29C89 33 93 33 95 29C98 25 101 19 101 15Z', lin(g, 88, 12, 100, 32, ['#a8743a', '#5c3c1e']));
  eye(g, 104.5, 18, 1.7);
  line(g, 'M101.5 15.5q3 -1.6 6 0', 'rgba(70,40,10,0.6)', 0.9);
  line(g, 'M31 96v-3M35 96v-3M78 96v-3M82 96v-3', 'rgba(60,35,10,0.6)', 0.8);
}

/** Dackel: langer Rücken, kurze Beine, lange Hängeohren */
export function drawDackel(g: G): void {
  const front = 'M74 76C75 83 77 86 77.5 90C76.5 92 75.5 93 76.5 96L89 96C90.5 93 86 92 84 90C84.5 86 88 82 89 74Z';
  const hind = 'M28 70C26 79 33 82 33 86C31 89 28.5 92 29 96L42 96C43.5 93 39 92 38 90C39 86 46 83 47 76L46 68Z';
  g.save();
  g.translate(-8, -1);
  fill(g, front, '#4e200b');
  g.restore();
  g.save();
  g.translate(8, -1);
  fill(g, hind, '#4e200b');
  g.restore();
  fill(g, 'M29 66C19 65 13 58 8 47C7 45 10 45 11 47C17 56 22 61 32 61Z', '#7c3314');
  const body = 'M29 61C45 58 64 60 79 58C84 54 87 46 94 43C99 40 107 41 109 47C113 50 118 52 121 55C123 58 121 61 117 61C111 62 107 62 104 62C100 63 98 65 96 67C94 77 88 83 79 84C66 85 54 80 44 80C36 82 26 80 23 73C21 67 24 62 29 61Z';
  fill(g, body, lin(g, 0, 42, 0, 84, ['#b0541f', '#8a3a15', '#66260c']));
  fill(g, front, lin(g, 0, 74, 0, 96, ['#8a3a15', '#9d4a1c']));
  fill(g, hind, lin(g, 0, 68, 0, 96, ['#8a3a15', '#94431a']));
  inside(g, body, () => {
    ell(g, 58, 63, 30, 3.4, 'rgba(255,200,150,0.22)');
    ell(g, 88, 74, 6, 8, 'rgba(255,200,150,0.2)');
    line(g, 'M44 79C47 72 43 66 36 63M76 80C72 74 73 66 78 61', 'rgba(40,12,0,0.25)', 1.2);
  });
  ell(g, 120.3, 56, 2.6, 2.2, '#1a0f0a');
  line(g, 'M119 60C114 59.5 110 60 106 61', 'rgba(30,10,0,0.55)', 0.8);
  fill(g, 'M96 45C90 48 88 60 91 69C93 74 99 74 101 69C104 62 105 52 103 46C101 43 98 43 96 45Z', lin(g, 90, 44, 102, 72, ['#7c3314', '#531d08']));
  eye(g, 107, 48.5, 1.7);
  line(g, 'M32 96v-3M36 96v-3M80 96v-3M84 96v-3', 'rgba(40,12,0,0.6)', 0.8);
}

/** weicher Bodenschatten unter einem Tier */
export function groundShadow(g: G, x: number, y: number, rx: number): void {
  ell(g, x, y, rx, rx * 0.09, 'rgba(0,0,0,0.2)');
}
