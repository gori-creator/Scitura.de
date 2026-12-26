/** Beispiele im Menü. Kennungen und Werte stehen in geteilten Links. */
const L = (de: string, en: string) => ({ de, en });

export const PRESETS = [
  {
      id: 'einfach',
      label: L('2x + 1 < 7', '2x + 1 < 7'),
      values: { mode: 'loesen', a: 2, b: 1, rel: 'lt', c: 0, d: 7, t: 1 },
    },
    {
      id: 'dreh',
      label: L('Zeichen dreht sich: −2x + 4 ≥ 0', 'Sign reverses: −2x + 4 ≥ 0'),
      values: { mode: 'loesen', a: -2, b: 4, rel: 'ge', c: 0, d: 0, t: 0 },
    },
    {
      id: 'beide',
      label: L('3x − 2 > x + 4', '3x − 2 > x + 4'),
      values: { mode: 'loesen', a: 3, b: -2, rel: 'gt', c: 1, d: 4, t: 5 },
    },
    {
      id: 'tarif',
      label: L('Tarifvergleich', 'Comparing tariffs'),
      values: { mode: 'loesen', a: 0.5, b: 2, rel: 'lt', c: 1, d: 0, t: 6 },
    },
    {
      id: 'immer',
      label: L('Immer wahr: x + 1 > x', 'Always true: x + 1 > x'),
      values: { mode: 'loesen', a: 1, b: 1, rel: 'gt', c: 1, d: 0, t: 2 },
    },
    {
      id: 'nie',
      label: L('Nie wahr: 2x < 2x − 3', 'Never true: 2x < 2x − 3'),
      values: { mode: 'loesen', a: 2, b: 0, rel: 'lt', c: 2, d: -3, t: 0 },
    },
    {
      id: 'waage',
      label: L('Waage: 2x + 1 < 7 durchprobieren', 'Balance: try out 2x + 1 < 7'),
      values: { mode: 'waage', a: 2, b: 1, rel: 'lt', c: 0, d: 7, t: -4 },
    },
    {
      id: 'waageDreh',
      label: L('Waage: −x + 2 ≤ 2x − 4', 'Balance: −x + 2 ≤ 2x − 4'),
      values: { mode: 'waage', a: -1, b: 2, rel: 'le', c: 2, d: -4, t: 0 },
    },
    {
      id: 'zwischen',
      label: L('−2 < x ≤ 3', '−2 < x ≤ 3'),
      values: { mode: 'doppelt', lo: -2, lr: 'lt', hi: 3, hr: 'le', op: 'und' },
    },
    {
      id: 'oder',
      label: L('x < −3 oder x > 4', 'x < −3 or x > 4'),
      values: {
        mode: 'doppelt',
        lo: 4,
        lr: 'lt',
        hi: -3,
        hr: 'lt',
        op: 'oder',
      },
    },
    {
      id: 'leer',
      label: L('x > 5 und x < 1: leer', 'x > 5 and x < 1: empty'),
      values: { mode: 'doppelt', lo: 5, lr: 'lt', hi: 1, hr: 'lt', op: 'und' },
    },
    {
      id: 'handy',
      label: L('Handytarif oder Flatrate', 'Phone plan or flat rate'),
      values: { mode: 'alltag', sc: 'handy', mh: 60 },
    },
    {
      id: 'fitness',
      label: L('Zwei Fitnessstudios', 'Two gyms'),
      values: { mode: 'alltag', sc: 'fitness', mf: 3 },
    },
    {
      id: 'sparen',
      label: L('Sparen für ein Fahrrad', 'Saving for a bike'),
      values: { mode: 'alltag', sc: 'sparen', ws: 10 },
    },
    {
      id: 'taxi',
      label: L('Taxi mit 25 € Budget', 'Taxi with a €25 budget'),
      values: { mode: 'alltag', sc: 'taxi', km: 5 },
    },
    {
      id: 'aufzug',
      label: L('Aufzug mit Höchstlast', 'Lift with maximum load'),
      values: { mode: 'alltag', sc: 'aufzug', kb: 10 },
    },
    {
      id: 'unter',
      label: L('Halbebene y < 0,5x + 1', 'Half-plane y < 0.5x + 1'),
      values: { mode: 'halbebene', m: 0.5, n: 1, rel: 'lt', px: 2, py: 1 },
    },
    {
      id: 'ueber',
      label: L('Halbebene y ≥ −x + 2', 'Half-plane y ≥ −x + 2'),
      values: { mode: 'halbebene', m: -1, n: 2, rel: 'ge', px: 3, py: 0 },
    },
    {
      id: 'quiz',
      label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'),
      values: { mode: 'ueben', qn: 1, qa: '' },
    },
    { id: 'spiegel', label: L('Spiegeln: 1 < 4 mal (−1)', 'Mirror: 1 < 4 times (−1)'), values: { mode: 'spiegeln', sa: 1, sb: 4, so: 'mal', sk: -1 } },
    { id: 'spiegelMinus', label: L('Subtrahieren dreht nichts um', 'Subtracting reverses nothing'), values: { mode: 'spiegeln', sa: 1, sb: 4, so: 'minus', sk: 6 } },
    { id: 'spiegelDurch', label: L('Geteilt durch (−2)', 'Divided by (−2)'), values: { mode: 'spiegeln', sa: -6, sb: 4, so: 'durch', sk: -2 } },
    { id: 'rand', label: L('x > 3 gegen x ≥ 3', 'x > 3 versus x ≥ 3'), values: { mode: 'loesen', a: 1, b: 0, rel: 'ge', c: 0, d: 3, t: 3 } },
    { id: 'groesse', label: L('Mindestgröße für die Achterbahn', 'Minimum height for the roller coaster'), values: { mode: 'alltag', sc: 'groesse', gm: 12 } },
    { id: 'kino', label: L('Kinokarten mit 50 €', 'Cinema tickets with €50'), values: { mode: 'alltag', sc: 'kino', kk: 3 } },
];
