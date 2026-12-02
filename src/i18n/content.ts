// ─────────────────────────────────────────────────────────────
//  Site content (src/data/site.ts) in the visitor's language.
//  site.ts stays the English source of truth; each language file in
//  ./content/ supplies the translated text, matched by slug and order.
// ─────────────────────────────────────────────────────────────
import * as site from '../data/site';
import type { Vertical, ProductGroup } from '../data/site';
import type { Lang } from './config';
import { getUI } from './ui';
import { fr } from './content/fr';
import { es } from './content/es';
import { ar } from './content/ar';
import { ru } from './content/ru';

/** Translatable text of one vertical page (same order as in site.ts) */
export type VerticalText = Omit<Vertical, 'slug' | 'image' | 'index' | 'icon' | 'groups'> & {
  groups: Omit<ProductGroup, 'href'>[];
};

export interface ContentText {
  company: { tagline: string; hours: string; whatsappMessage: string };
  founders: { role: string; bio: string }[];
  /** Keyed by slug: pharmaceuticals, chemicals, frozen-foods, medical-supplies */
  verticals: Record<string, VerticalText>;
}

const TEXT: Record<Exclude<Lang, 'en'>, ContentText> = { fr, es, ar, ru };

// ISO codes for every country named on the site; names are translated with Intl.DisplayNames
const ISO: Record<string, string> = {
  Ghana: 'GH', Nigeria: 'NG', 'Côte d’Ivoire': 'CI', 'Sierra Leone': 'SL', Guinea: 'GN', Mali: 'ML',
  Gabon: 'GA', Kenya: 'KE', Tanzania: 'TZ', Malawi: 'MW', Liberia: 'LR', Libya: 'LY', Madagascar: 'MG',
  Rwanda: 'RW', Zambia: 'ZM', Congo: 'CG', Senegal: 'SN', 'Burkina Faso': 'BF', Benin: 'BJ', Togo: 'TG',
  Yemen: 'YE', Afghanistan: 'AF', Cambodia: 'KH', Philippines: 'PH', 'Sri Lanka': 'LK', Myanmar: 'MM',
  Mongolia: 'MN', Iraq: 'IQ', Iran: 'IR', Tajikistan: 'TJ', Russia: 'RU', Armenia: 'AM', Georgia: 'GE',
  Guatemala: 'GT', Honduras: 'HN', Nicaragua: 'NI', Ecuador: 'EC', Peru: 'PE', Bolivia: 'BO',
  'Dominican Republic': 'DO',
};

const countryName = (name: string, lang: Lang) => {
  if (lang === 'en' || !ISO[name]) return name;
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(ISO[name]) ?? name;
  } catch {
    return name;
  }
};

const mergeVertical = (v: Vertical, t?: VerticalText): Vertical => {
  if (!t) return v;
  return {
    ...v,
    ...t,
    groups: v.groups.map((g, i) => ({ ...g, ...(t.groups[i] ?? {}) })),
  };
};

/** Everything from site.ts that has visible text, in the given language */
export const getContent = (lang: Lang) => {
  const ui = getUI(lang);
  const tr = lang === 'en' ? undefined : TEXT[lang];
  const company = tr ? { ...site.company, ...tr.company } : site.company;
  const verticals = site.verticals.map((v) => mergeVertical(v, tr?.verticals[v.slug]));
  const medicalSupplies = mergeVertical(site.medicalSupplies, tr?.verticals['medical-supplies']);
  const founders = site.founders.map((f, i) => ({ ...f, ...(tr?.founders[i] ?? {}) }));
  const certifications = site.certifications.map((c) => ({ ...c, scope: ui.certs.scopes[c.scope] ?? c.scope }));
  const presence = site.presence.map((p) => ({ ...p, name: countryName(p.name, lang) }));
  const registeredMarkets = site.registeredMarkets.map((r, i) => ({
    ...r,
    region: ui.presence.regions[i] ?? r.region,
    countries: r.countries.map((c) => countryName(c, lang)),
  }));
  const waLink = (msg = company.whatsappMessage) =>
    `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(msg)}`;
  return { company, verticals, medicalSupplies, founders, certifications, presence, registeredMarkets, waLink };
};
