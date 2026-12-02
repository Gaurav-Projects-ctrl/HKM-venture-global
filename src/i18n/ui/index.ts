import type { Lang } from '../config';
import { en, type UI } from './en';
import { fr } from './fr';
import { es } from './es';
import { ar } from './ar';
import { ru } from './ru';

const UIS: Record<Lang, UI> = { en, fr, es, ar, ru };

export const getUI = (lang: Lang): UI => UIS[lang];

/** Fill {placeholders}: fill('Flag of {c}', { c: 'Ghana' }) */
export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

export type { UI };
