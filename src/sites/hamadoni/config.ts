import { CourtSiteConfig } from '../types';

// One folder per court: this court's own site config (generated from the
// public court tree). Officials/contacts are filled in the admin (courts /
// leadership tables) and override these defaults at runtime where present.
export const hamadoniConfig: CourtSiteConfig = {
  "id": "hamadoni",
  "region": "khatlon",
  "courtNameRu": "Суд района М.С.А. Хамадони",
  "name": {
    "tj": "Суди ноҳияи Мир Сайид Алии Ҳамадонӣ",
    "ru": "Суд района М.С.А. Хамадони",
    "en": "Mir Sayid Alii Hamadoni District Court"
  },
  "shortName": {
    "tj": "Суди ноҳияи Мир Сайид Алии Ҳамадонӣ",
    "ru": "Суд района М.С.А. Хамадони",
    "en": "Mir Sayid Alii Hamadoni District Court"
  },
  "cityLine": {
    "tj": "Вилояти Хатлон",
    "ru": "Хатлонская область",
    "en": "Khatlon Region"
  },
  "about": {
    "tj": "Суди ноҳияи Мир Сайид Алии Ҳамадонӣ парвандаҳои маданӣ, оилавӣ, ҷиноятӣ, ҳуқуқвайронкунии маъмурӣ ва меҳнатиро дар ҳудуди ноҳия баррасӣ менамояд.",
    "ru": "Суд района М.С.А. Хамадони рассматривает гражданские, семейные, уголовные дела, дела об административных правонарушениях и трудовые споры на территории района.",
    "en": "Mir Sayid Alii Hamadoni District Court hears civil, family, criminal, administrative-offence and labour cases within the district."
  },
  "contacts": {
    "address": {
      "tj": "",
      "ru": "",
      "en": ""
    },
    "email": "",
    "phones": []
  },
  "externalUrl": "",
  "leadership": [],
  "receptionSchedule": [],
  "receptionNote": {
    "tj": "Ҷадвали қабули шаҳрвандон дар ҳоли аниқкунӣ аст. Муроҷиатҳо тавассути интернет-қабулгоҳ қабул карда мешаванд.",
    "ru": "График приёма граждан уточняется. Обращения принимаются через интернет-приёмную.",
    "en": "The citizen reception schedule is being updated. Appeals are accepted through the online reception desk."
  }
};
