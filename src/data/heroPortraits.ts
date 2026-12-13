export interface HeroPortraitInfo {
  src: string;
  note: { ru: string; tj: string; en: string };
  credit?: { label: string; url: string };
}

/** Portrait crops of the homepage cinematic portraits, composed for 3:4 cards. */
export const HERO_PORTRAITS: Record<string, HeroPortraitInfo> = {
  rahmon: {
    src: '/images/heroes/portraits/rahmon.webp',
    note: { ru: 'Художественная визуализация', tj: 'Тасвири бадеӣ', en: 'Artistic visualization' },
    credit: { label: 'Справочный источник: Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Emomali_Rahmon_in_2026.jpg' },
  },
  makhsum: {
    src: '/images/heroes/portraits/makhsum.webp',
    note: { ru: 'Художественная визуализация', tj: 'Тасвири бадеӣ', en: 'Artistic visualization' },
    credit: { label: 'Справочный источник: Pressa.tj', url: 'https://pressa.tj/aks%D2%B3oi-nodiri-nusratullo-mahsum/' },
  },
  shotemur: {
    src: '/images/heroes/portraits/shotemur.webp',
    note: { ru: 'Художественная визуализация', tj: 'Тасвири бадеӣ', en: 'Artistic visualization' },
    credit: { label: 'Справочный источник: Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:TJS_3_2010_obverse.jpg' },
  },
  gafurov: {
    src: '/images/heroes/portraits/gafurov.webp',
    note: { ru: 'Художественная визуализация', tj: 'Тасвири бадеӣ', en: 'Artistic visualization' },
    credit: { label: 'Справочный источник: Россия в фотографии', url: 'https://russiainphoto.ru/photos/336156/' },
  },
  tursunzoda: {
    src: '/images/heroes/portraits/tursunzoda.webp',
    note: { ru: 'Художественная визуализация', tj: 'Тасвири бадеӣ', en: 'Artistic visualization' },
    credit: { label: 'Справочный источник: Sputnik Таджикистан', url: 'https://sputnik.tj/20210826/mujassama-mirzo-tursunzoda-1041897294.html' },
  },
  ayni: {
    src: '/images/heroes/portraits/ayni.webp',
    note: { ru: 'Художественная визуализация', tj: 'Тасвири бадеӣ', en: 'Artistic visualization' },
    credit: { label: 'Справочный источник: ТГМУ', url: 'https://tajmedun.tj/ru/nauka/nauchnye-publikatsii/istoriya-meditsiny/' },
  },
};

const IDENTITY_ALIASES: Record<string, string[]> = {
  ayni: ['айни', 'айнӣ', 'ayni'],
  gafurov: ['гафур', 'ғафур', 'gafurov', 'ghafurov'],
  tursunzoda: ['турсунзода', 'tursunzoda'],
  rahmon: ['рахмон', 'раҳмон', 'rahmon'],
  makhsum: ['махсум', 'makhsum'],
  shotemur: ['шотемур', 'шоҳтемур', 'shotemur'],
};

/** Resolve curated portraits by the person's name if the CMS slug is stale. */
export const heroPortraitFor = (slug: string, names: Array<string | null | undefined> = []): HeroPortraitInfo | undefined => {
  const identity = names.filter(Boolean).join(' ').toLocaleLowerCase();
  const nameMatch = Object.entries(IDENTITY_ALIASES).find(([, aliases]) =>
    aliases.some((alias) => identity.includes(alias))
  )?.[0];
  return HERO_PORTRAITS[nameMatch || slug];
};

export const heroPortraitNote = (slug: string, language: string, names: Array<string | null | undefined> = []): string => {
  const info = heroPortraitFor(slug, names);
  if (!info) return '';
  return language === 'tj' ? info.note.tj : language === 'en' ? info.note.en : info.note.ru;
};
