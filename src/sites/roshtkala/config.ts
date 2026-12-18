import { CourtSiteConfig } from '../types';

// One folder per court: this court's own site config (generated from the
// public court tree). Officials/contacts are filled in the admin (courts /
// leadership tables) and override these defaults at runtime where present.
export const roshtkalaConfig: CourtSiteConfig = {
  "id": "roshtkala",
  "region": "gbao",
  "courtNameRu": "Суд Рошткалинского района",
  "name": {
    "tj": "Суди ноҳияи Роштқалъа",
    "ru": "Суд Рошткалинского района",
    "en": "Roshtqala District Court"
  },
  "shortName": {
    "tj": "Суди ноҳияи Роштқалъа",
    "ru": "Суд Рошткалинского района",
    "en": "Roshtqala District Court"
  },
  "cityLine": {
    "tj": "ВМКБ",
    "ru": "ГБАО",
    "en": "GBAO"
  },
  "about": {
    "tj": "Суди ноҳияи Роштқалъа парвандаҳои маданӣ, оилавӣ, ҷиноятӣ, ҳуқуқвайронкунии маъмурӣ ва меҳнатиро дар ҳудуди ноҳия баррасӣ менамояд.",
    "ru": "Суд Рошткалинского района рассматривает гражданские, семейные, уголовные дела, дела об административных правонарушениях и трудовые споры на территории района.",
    "en": "Roshtqala District Court hears civil, family, criminal, administrative-offence and labour cases within the district."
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
