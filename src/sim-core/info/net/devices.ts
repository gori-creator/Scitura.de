/** Einfache Gerätesymbole für Netzpläne; Farbe und Schrift kommen vom Aufrufer. */
import { roundRect } from '../../draw';

export type DeviceKind = 'laptop' | 'phone' | 'tablet' | 'home' | 'router' | 'provider' | 'dns' | 'server';

/** Zeichnet ein Gerät um (x, y) in ein Quadrat der Seitenlänge `s`. */
export function drawDevice(g: CanvasRenderingContext2D, kind: DeviceKind, x: number, y: number, s: number, line: string, fill: string): void {
  g.save();
  g.translate(x, y);
  g.scale(s / 40, s / 40);
  g.strokeStyle = line;
  g.fillStyle = fill;
  g.lineWidth = 2;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const box = (a: number, b: number, w: number, h: number, r = 2) => {
    roundRect(g, a, b, w, h, r);
    g.fill();
    g.stroke();
  };
  const seg = (...p: number[]) => {
    g.beginPath();
    g.moveTo(p[0]!, p[1]!);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i]!, p[i + 1]!);
    g.stroke();
  };
  const dot = (a: number, b: number, r = 1.4) => {
    g.beginPath();
    g.arc(a, b, r, 0, Math.PI * 2);
    g.fillStyle = line;
    g.fill();
    g.fillStyle = fill;
  };
  const arc = (a: number, b: number, r: number, from: number, to: number) => {
    g.beginPath();
    g.arc(a, b, r, from, to);
    g.stroke();
  };
  switch (kind) {
    case 'laptop':
      box(-13, -13, 26, 18);
      g.beginPath();
      g.moveTo(-18, 11);
      g.lineTo(18, 11);
      g.lineTo(14, 5);
      g.lineTo(-14, 5);
      g.closePath();
      g.fill();
      g.stroke();
      break;
    case 'phone':
      box(-8, -16, 16, 32, 3);
      dot(0, 12);
      break;
    case 'tablet':
      box(-12, -16, 24, 32, 3);
      dot(0, 12);
      break;
    case 'home':
      box(-16, 2, 32, 12, 3);
      dot(-10, 8);
      dot(-5, 8);
      seg(10, 2, 10, -8);
      arc(10, -8, 5, Math.PI * 1.2, Math.PI * 1.8);
      arc(10, -8, 9, Math.PI * 1.2, Math.PI * 1.8);
      break;
    case 'router':
      g.beginPath();
      g.arc(0, 0, 16, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      // Vier Pfeile: hinein und hinaus
      seg(-12, 0, -4, 0);
      seg(-7, -3, -4, 0, -7, 3);
      seg(12, 0, 4, 0);
      seg(7, -3, 4, 0, 7, 3);
      seg(0, -4, 0, -12);
      seg(-3, -9, 0, -12, 3, -9);
      seg(0, 4, 0, 12);
      seg(-3, 9, 0, 12, 3, 9);
      break;
    case 'provider':
      box(-15, -8, 30, 22);
      seg(-17, -8, 0, -17, 17, -8);
      for (const a of [-9, -3, 3, 9]) seg(a, -3, a, 10);
      break;
    case 'dns':
      box(-14, -16, 28, 32, 2);
      seg(-9, -16, -9, 16);
      for (const b of [-9, -3, 3, 9]) seg(-4, b, 9, b);
      break;
    case 'server':
      for (const b of [-16, -5, 6]) {
        box(-14, b, 28, 10, 2);
        dot(-9, b + 5);
        seg(0, b + 5, 9, b + 5);
      }
      break;
  }
  g.restore();
}
