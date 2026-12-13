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
    note: { ru: 'Официальный портрет', tj: 'Акси расмӣ', en: 'Official portrait' },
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
    note: { ru: 'Архивный портрет', tj: 'Акси бойгонӣ', en: 'Archival portrait' },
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
    note: { ru: 'Портрет, 1949 · Wikimedia Commons', tj: 'Портрет, 1949 · Wikimedia Commons', en: 'Portrait, 1949 · Wikimedia Commons' },
    credit: { label: 'Wikimedia Commons · Pravda Vostoka, 1949', url: 'https://commons.wikimedia.org/wiki/File:Mirzo_Tursunzoda_portrait.jpg' },
  },
  ayni: {
    src: '/images/heroes/cards/ayni.webp',
    note: { ru: 'Архивный портрет', tj: 'Акси бойгонӣ', en: 'Archival portrait' },
  },
};

export const heroPortraitNote = (slug: string, language: string): string => {
  const info = HERO_PORTRAITS[slug];
  if (!info) return '';
  return language === 'tj' ? info.note.tj : language === 'en' ? info.note.en : info.note.ru;
};
