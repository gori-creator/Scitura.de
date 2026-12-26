import { describe, expect, it } from 'vitest';
import { keepTogether, parseSubText, toleranceDigits } from '../src/sim-core';

const sub = (s: string) => parseSubText(s).map((p) => (p.sub ? `[${p.text}]` : p.text)).join('');

describe('Schreibweise in Aufgaben', () => {
  it('setzt bei Reaktionsgrößen nur r oder f tief', () => {
    expect(sub('Δ_rH = 40 kJ/mol')).toBe('Δ[r]H = 40 kJ/mol');
    expect(sub('Δ_fG° und Δ_rS°')).toBe('Δ[f]G° und Δ[r]S°');
    expect(sub('Δ_{r}H')).toBe('Δ[r]H');
  });
  it('lässt andere Indizes, wie sie sind', () => {
    expect(sub('F_res, v_rel, E_A')).toBe('F[res], v[rel], E[A]');
    expect(sub('Fe_2O_3')).toBe('Fe[2]O[3]');
    expect(sub('Δ_rot')).toBe('Δ[rot]');
  });
  it('hält Zahl und Einheit, Zahl und Formel und gruppierte Zahlen zusammen', () => {
    const show = (s: string) => keepTogether(s).replace(/\u00a0/g, '~');
    expect(show('ΔrS° = 108,7 J/(mol·K)')).toBe('ΔrS° = 108,7~J/(mol·K)');
    expect(show('−150 kJ/mol')).toBe('−150~kJ/mol');
    expect(show('stecken in 3 Al₂O₃?')).toBe('stecken in 3~Al₂O₃?');
    expect(show('(0,000 000 001 m)')).toBe('(0,000~000~001~m)');
    expect(show('rund 37 000 Gt')).toBe('rund 37~000 Gt');
    expect(show('in 3 Minuten und 5 Atome')).toBe('in 3 Minuten und 5 Atome');
    expect(show('mit U = 34,0 V und I = 9,00 A')).toBe('mit U~=~34,0~V und I~=~9,00~A');
    expect(show('auf 1 cm². Licht mit 808 nm')).toBe('auf 1~cm². Licht mit 808~nm');
    expect(show('nach 10 s 16,7 mL')).toBe('nach 10~s 16,7~mL');
  });
  it('zeigt kleine Toleranzen nie als 0', () => {
    for (const t of [0.004, 0.02, 0.027, 0.5, 0.95]) expect(Number(t.toFixed(toleranceDigits(t)))).toBeGreaterThan(0);
    expect(toleranceDigits(0)).toBe(0);
    expect(toleranceDigits(2)).toBe(1);
    expect(toleranceDigits(25)).toBe(0);
  });
});
