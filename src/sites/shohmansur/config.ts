import { CourtSiteConfig } from '../types';

// One folder per court: this court's own site config (generated from the
// public court tree). Officials/contacts are filled in the admin (courts /
// leadership tables) and override these defaults at runtime where present.
export const shohmansurConfig: CourtSiteConfig = {
  "id": "shohmansur",
  "region": "dushanbe_rrp",
  "courtNameRu": "Суд района Шохмансур",
  "name": {
    "tj": "Суди ноҳияи Шоҳмансур",
    "ru": "Суд района Шохмансур",
    "en": "Shohmansur District Court"
  },
  "shortName": {
    "tj": "Суди ноҳияи Шоҳмансур",
    "ru": "Суд района Шохмансур",
    "en": "Shohmansur District Court"
  },
  "cityLine": {
    "tj": "ш. Душанбе",
    "ru": "г. Душанбе",
    "en": "Dushanbe"
  },
  "about": {
    "tj": "Суди ноҳияи Шоҳмансур парвандаҳои маданӣ, оилавӣ, ҷиноятӣ, ҳуқуқвайронкунии маъмурӣ ва меҳнатиро дар ҳудуди ноҳия баррасӣ менамояд.",
    "ru": "Суд района Шохмансур рассматривает гражданские, семейные, уголовные дела, дела об административных правонарушениях и трудовые споры на территории района.",
    "en": "Shohmansur District Court hears civil, family, criminal, administrative-offence and labour cases within the district."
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
