import { CourtSiteConfig } from '../types';

// One folder per court: this court's own site config (generated from the
// public court tree). Officials/contacts are filled in the admin (courts /
// leadership tables) and override these defaults at runtime where present.
export const tojikobodConfig: CourtSiteConfig = {
  "id": "tojikobod",
  "region": "dushanbe_rrp",
  "courtNameRu": "Суд Таджикабадского района",
  "name": {
    "tj": "Суди ноҳияи Тоҷикобод",
    "ru": "Суд Таджикабадского района",
    "en": "Tojikobod District Court"
  },
  "shortName": {
    "tj": "Суди ноҳияи Тоҷикобод",
    "ru": "Суд Таджикабадского района",
    "en": "Tojikobod District Court"
  },
  "cityLine": {
    "tj": "ш. Душанбе",
    "ru": "г. Душанбе",
    "en": "Dushanbe"
  },
  "about": {
    "tj": "Суди ноҳияи Тоҷикобод парвандаҳои маданӣ, оилавӣ, ҷиноятӣ, ҳуқуқвайронкунии маъмурӣ ва меҳнатиро дар ҳудуди ноҳия баррасӣ менамояд.",
    "ru": "Суд Таджикабадского района рассматривает гражданские, семейные, уголовные дела, дела об административных правонарушениях и трудовые споры на территории района.",
    "en": "Tojikobod District Court hears civil, family, criminal, administrative-offence and labour cases within the district."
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
