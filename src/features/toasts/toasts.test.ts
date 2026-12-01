import { describe, expect, it } from 'vitest';
import { mulberry32 } from '@/shared/lib/random';
import { OCCASIONS, RELATIONS, STYLES, generateToast, render, type ToastLength } from './engine';
import bank from '@/data/toasts.json';

const LENGTHS: ToastLength[] = ['short', 'medium', 'long'];

describe('генератор тостов: шаблоны', () => {
  const papa = RELATIONS.find((r) => r.id === 'papa')!;
  const mama = RELATIONS.find((r) => r.id === 'mama')!;

  it('согласование по роду', () => {
    expect(render('Дорог[ой|ая] {name}, ты был[|а] прав[|а]', { name: 'Алексей', gender: 'm', rel: papa })).toBe('Дорогой Алексей, ты был прав');
    expect(render('Дорог[ой|ая] {name}, ты был[|а] прав[|а]', { name: 'Ольга', gender: 'f', rel: mama })).toBe('Дорогая Ольга, ты была права');
  });

  it('падежи «кто он нам»', () => {
    expect(render('За {rel_acc}! Без {rel_gen} никуда. {Rel} — лучший.', { name: 'А', gender: 'm', rel: papa })).toBe('За папу! Без папы никуда. Папа — лучший.');
  });

  it('пустое имя заменяется на «именинник/именинница»', () => {
    expect(render('{name}!', { name: '  ', gender: 'f', rel: mama })).toBe('именинница!');
  });

  it('во всех фрагментах банка скобки сбалансированы', () => {
    const walk = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(walk) : v && typeof v === 'object' ? Object.values(v).flatMap(walk) : []);
    for (const s of walk(bank)) {
      expect((s.match(/\[/g) ?? []).length, s).toBe((s.match(/\]/g) ?? []).length);
      expect((s.match(/\{/g) ?? []).length, s).toBe((s.match(/\}/g) ?? []).length);
      for (const m of s.match(/\{[^}]*\}/g) ?? []) expect(['{name}', '{rel}', '{Rel}', '{rel_gen}', '{rel_dat}', '{rel_acc}', '{rel_ins}'], s).toContain(m);
    }
  });
});

describe('генератор тостов: результат', () => {
  it('нет пустых вставок и служебных символов во всех комбинациях', () => {
    let seed = 1;
    for (const occ of OCCASIONS)
      for (const style of STYLES)
        for (const length of LENGTHS)
          for (const gender of ['m', 'f'] as const) {
            const rel = RELATIONS.find((r) => r.gender === gender)!;
            const t = generateToast(
              { occasion: occ.id, name: gender === 'm' ? 'Алексей' : 'Ольга', gender, relationId: rel.id, pathos: (seed % 5) + 1, cringe: ((seed * 3) % 5) + 1, length, style: style.id, tesha: seed % 2 === 0, army: seed % 3 === 0, unexpected: seed % 4 === 0 },
              mulberry32(seed++),
            );
            expect(t.text.length).toBeGreaterThan(40);
            expect(t.text).not.toMatch(/[[\]{}|]|undefined|null|NaN/);
            expect(t.text).not.toMatch(/ {2}/);
          }
  });

  it('женский род не даёт мужских форм в типовых местах', () => {
    for (let s = 1; s < 60; s++) {
      const t = generateToast({ occasion: 'birthday', name: 'Ольга', gender: 'f', relationId: 'mama', pathos: (s % 5) + 1, cringe: 3, length: 'long', style: 'parable', tesha: false, army: true, unexpected: true }, mulberry32(s));
      expect(t.text).not.toMatch(/Дорогой Ольга|наш мама|любимый мама|родился|сам починить|был прав/);
    }
  });

  it('длинные тосты длиннее коротких', () => {
    const base = { occasion: 'birthday' as const, name: 'Алексей', gender: 'm' as const, relationId: 'papa', pathos: 3, cringe: 2, style: 'parable' as const, tesha: false, army: false, unexpected: false };
    let shortLen = 0;
    let longLen = 0;
    for (let s = 1; s < 30; s++) {
      shortLen += generateToast({ ...base, length: 'short' }, mulberry32(s)).text.length;
      longLen += generateToast({ ...base, length: 'long' }, mulberry32(s)).text.length;
    }
    expect(longLen).toBeGreaterThan(shortLen * 2);
  });

  it('галочка «тёща» добавляет тёщу', () => {
    const t = generateToast({ occasion: 'jubilee', name: 'Алексей', gender: 'm', relationId: 'test', pathos: 2, cringe: 1, length: 'medium', style: 'soviet', tesha: true, army: false, unexpected: false }, mulberry32(7));
    expect(t.text.toLowerCase()).toContain('тёщ');
  });
});
