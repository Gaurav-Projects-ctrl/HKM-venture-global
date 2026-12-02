// ─────────────────────────────────────────────────────────────
//  Languages. English lives at the site root (/about), the others
//  under a prefix (/fr/about, /es/about, /ar/about, /ru/about).
// ─────────────────────────────────────────────────────────────

export const LANGS = ['en', 'fr', 'es', 'ar', 'ru'] as const;
export type Lang = (typeof LANGS)[number];
export const OTHER_LANGS = LANGS.filter((l) => l !== 'en') as Exclude<Lang, 'en'>[];

export const LANG_NAMES: Record<Lang, string> = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  ar: 'العربية',
  ru: 'Русский',
};

export const OG_LOCALE: Record<Lang, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  es: 'es_ES',
  ar: 'ar_AR',
  ru: 'ru_RU',
};

export const isRtl = (lang: Lang) => lang === 'ar';

/** Pages that exist in every language. Everything else (legal pages, the Google Ads
 *  landing page, 404) is English only, and links to it are never prefixed. */
export const TRANSLATED_PATHS = [
  '/',
  '/about',
  '/contact',
  '/products',
  '/products/pharmaceuticals',
  '/products/chemicals',
  '/products/frozen-foods',
  '/products/medical-supplies',
];

/** Language of the page being rendered, from its URL */
export const getLang = (url: URL): Lang => {
  const seg = url.pathname.split('/')[1];
  return (OTHER_LANGS as string[]).includes(seg) ? (seg as Lang) : 'en';
};

/** Path without the language prefix and trailing slash: '/fr/about/' → '/about' */
export const stripLang = (pathname: string): string => {
  const parts = pathname.split('/');
  if ((OTHER_LANGS as string[]).includes(parts[1])) parts.splice(1, 1);
  const p = parts.join('/').replace(/\/$/, '');
  return p || '/';
};

const isTranslated = (path: string) => TRANSLATED_PATHS.includes(path.replace(/\/$/, '') || '/');

/**
 * Link to a page in the given language. Keeps #hash, leaves in-page anchors,
 * external links and English-only pages untouched.
 *   localize('/about', 'fr')        → '/fr/about'
 *   localize('/#services', 'fr')    → '/fr/#services'
 *   localize('/privacy-policy','fr')→ '/privacy-policy'
 */
export const localize = (href: string, lang: Lang): string => {
  if (lang === 'en' || !href.startsWith('/')) return href;
  const [path, hash] = href.split('#');
  if (!isTranslated(path)) return href;
  const p = path === '/' || path === '' ? `/${lang}/` : `/${lang}${path}`;
  return hash !== undefined ? `${p}#${hash}` : p;
};

/** The same page in another language (falls back to that language's home page) */
export const switchLang = (pathname: string, to: Lang): string => {
  const base = stripLang(pathname);
  if (!isTranslated(base)) return to === 'en' ? '/' : `/${to}/`;
  if (to === 'en') return base;
  return base === '/' ? `/${to}/` : `/${to}${base}`;
};

/** Static paths for the translated route files under src/pages/[lang]/ */
export const langPaths = () => OTHER_LANGS.map((lang) => ({ params: { lang } }));
