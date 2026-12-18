import { CourtSiteConfig } from '../types';

// One folder per court: this court's own site config (generated from the
// public court tree). Officials/contacts are filled in the admin (courts /
// leadership tables) and override these defaults at runtime where present.
export const istaravshanConfig: CourtSiteConfig = {
  "id": "istaravshan",
  "region": "sugd",
  "courtNameRu": "Суд города Истаравшан",
  "name": {
    "tj": "Суди шаҳри Истаравшан",
    "ru": "Суд города Истаравшан",
    "en": "Istaravshan City Court"
  },
  "shortName": {
    "tj": "Суди шаҳри Истаравшан",
    "ru": "Суд города Истаравшан",
    "en": "Istaravshan City Court"
  },
  "cityLine": {
    "tj": "Вилояти Суғд",
    "ru": "Согдийская область",
    "en": "Sughd Region"
  },
  "about": {
    "tj": "Суди шаҳри Истаравшан парвандаҳои маданӣ, оилавӣ, ҷиноятӣ, ҳуқуқвайронкунии маъмурӣ ва меҳнатиро дар ҳудуди шаҳр баррасӣ менамояд.",
    "ru": "Суд города Истаравшан рассматривает гражданские, семейные, уголовные дела, дела об административных правонарушениях и трудовые споры на территории города.",
    "en": "Istaravshan City Court hears civil, family, criminal, administrative-offence and labour cases within the city."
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
