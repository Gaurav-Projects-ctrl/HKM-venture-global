// One import for components:  const { lang, t, c, L } = useI18n(Astro);
import { getLang, localize, isRtl, type Lang } from './config';
import { getUI, fill } from './ui';
import { getContent } from './content';

export const useI18n = (astro: { url: URL }) => {
  const lang: Lang = getLang(astro.url);
  return {
    lang,
    rtl: isRtl(lang),
    /** Interface text */
    t: getUI(lang),
    /** Site content (products, founders, company details) */
    c: getContent(lang),
    /** Localised link: L('/about') → '/fr/about' on French pages */
    L: (href: string) => localize(href, lang),
    fill,
  };
};

export * from './config';
export { fill };
