export interface HeroPortraitInfo {
  src: string;
  note: { ru: string; tj: string; en: string };
  credit?: { label: string; url: string };
}

/** Curated, consistently framed card portraits. CMS portrait URLs are often
 * scans or thumbnails; these optimized files keep every card at 3:4. */
export const HERO_PORTRAITS: Record<string, HeroPortraitInfo> = {
  rahmon: {
    src: '/images/heroes/cards/rahmon.webp',
    note: { ru: 'Портрет, 2026 · фото Масато Канды', tj: 'Портрет, 2026 · акси Масато Канда', en: 'Portrait, 2026 · photo by Masato Kanda' },
    credit: { label: 'Wikimedia Commons · CC BY 4.0', url: 'https://commons.wikimedia.org/wiki/File:Emomali_Rahmon_in_2026.jpg' },
  },
  makhsum: {
    src: '/images/heroes/cards/makhsum.webp',
    note: {
      ru: 'Архивный портрет Лотты Якоби, 1932–1933',
      tj: 'Акси бойгонии Лотте Якоби, 1932–1933',
      en: 'Lotte Jacobi archival portrait, 1932–1933',
    },
    credit: { label: 'Pressa.tj · фотоархив Лотты Якоби', url: 'https://pressa.tj/aks%D2%B3oi-nodiri-nusratullo-mahsum/' },
  },
  shotemur: {
    src: '/images/heroes/cards/shotemur.webp',
    note: { ru: 'Портрет на банкноте 3 сомони, 2010', tj: 'Портрет дар пулҳои 3 сомонӣ, 2010', en: 'Portrait on the 3 somoni banknote, 2010' },
    credit: { label: 'Банкнота · Wikimedia Commons · общественное достояние', url: 'https://commons.wikimedia.org/wiki/File:TJS_3_2010_obverse.jpg' },
  },
  gafurov: {
    src: '/images/heroes/cards/gafurov.webp',
    note: {
      ru: 'Художественная реконструкция по архивной фотографии',
      tj: 'Бозсозии бадеӣ бар пояи акси бойгонӣ',
      en: 'Artistic reconstruction based on an archival photograph',
    },
    credit: { label: 'Архивное фото: Россия в фотографии', url: 'https://russiainphoto.ru/photos/336156/' },
  },
  tursunzoda: {
    src: '/images/heroes/cards/tursunzoda.webp',
    note: { ru: 'Архивный портрет · 1949 год', tj: 'Портрети бойгонӣ · соли 1949', en: 'Archival portrait · 1949' },
    credit: { label: 'Sputnik Таджикистан · архив', url: 'https://sputnik.tj/20210826/mujassama-mirzo-tursunzoda-1041897294.html' },
  },
  ayni: {
    src: '/images/heroes/cards/ayni.webp',
    note: { ru: 'Архивный портрет · цветная копия', tj: 'Портрети бойгонӣ · нусхаи ранга', en: 'Archival portrait · colorized copy' },
    credit: { label: 'Таджикский государственный медицинский университет', url: 'https://tajmedun.tj/ru/nauka/nauchnye-publikatsii/istoriya-meditsiny/' },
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
